package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"sync"
	"time"
)

// Server answers the website, the models folder and a small JSON API.
type Server struct {
	root   string // the kit folder
	site   string // root/webia
	models string // root/models

	mu   sync.Mutex
	addr string // host:port it listens on, for the host check

	jobs    *Jobs
	engines *engines
	client  *http.Client

	// allowHTTP lets downloads use plain http (tests only).
	allowHTTP bool
	// proxyHosts are the hosts /api/proxy may read from.
	proxyHosts map[string]bool
}

// NewServer checks the kit folder and makes the models folder if needed.
func NewServer(root string) (*Server, error) {
	abs, err := filepath.Abs(root)
	if err != nil {
		return nil, err
	}
	site := filepath.Join(abs, "webia")
	if _, err := os.Stat(filepath.Join(site, "index.html")); err != nil {
		return nil, fmt.Errorf("no Webia website in %s (expected webia/index.html)", abs)
	}
	models := filepath.Join(abs, "models")
	if err := os.MkdirAll(models, 0o755); err != nil {
		return nil, fmt.Errorf("can't make the models folder: %w", err)
	}
	s := &Server{
		root:   abs,
		site:   site,
		models: models,
		client: &http.Client{Timeout: 0},
		proxyHosts: map[string]bool{
			"huggingface.co":            true,
			"modelscope.cn":             true,
			"www.modelscope.cn":         true,
			"api.github.com":            true,
			"gitlab.com":                true,
			"hf-mirror.com":             true,
			"www.modelscope.ai":         true,
			"modelscope.ai":             true,
			"raw.githubusercontent.com": true,
		},
	}
	s.jobs = newJobs(s)
	s.engines = newEngines()
	return s, nil
}

// SetAddr records the address the server listens on.
func (s *Server) SetAddr(addr string) {
	s.mu.Lock()
	s.addr = addr
	s.mu.Unlock()
}

func (s *Server) port() string {
	s.mu.Lock()
	defer s.mu.Unlock()
	_, port, _ := net.SplitHostPort(s.addr)
	return port
}

// ServeHTTP sets the headers every answer needs, refuses requests that did not
// come from this computer's own Webia page, and routes the rest.
func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	h := w.Header()
	// Cross-origin isolation lets llama.cpp run on several threads in the tab.
	h.Set("Cross-Origin-Opener-Policy", "same-origin")
	h.Set("Cross-Origin-Embedder-Policy", "require-corp")
	h.Set("Cross-Origin-Resource-Policy", "same-origin")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("X-Webia", version)

	if !s.hostAllowed(r.Host) {
		http.Error(w, "Webia only answers on localhost.", http.StatusForbidden)
		return
	}
	if r.Method != http.MethodGet && r.Method != http.MethodHead && !s.originAllowed(r) {
		http.Error(w, "This request did not come from the Webia page.", http.StatusForbidden)
		return
	}

	p := r.URL.Path
	switch {
	case p == "/api/retrofind":
		retrofind(w, r)
	case p == "/api/info":
		s.info(w, r)
	case p == "/api/models":
		s.listModels(w, r)
	case strings.HasPrefix(p, "/api/models/"):
		s.deleteModel(w, r, strings.TrimPrefix(p, "/api/models/"))
	case p == "/api/import":
		s.importModel(w, r)
	case p == "/api/download":
		s.startDownload(w, r)
	case p == "/api/jobs":
		s.listJobs(w, r)
	case strings.HasPrefix(p, "/api/jobs/"):
		s.cancelJob(w, r, strings.TrimPrefix(p, "/api/jobs/"))
	case p == "/api/proxy":
		s.proxy(w, r)
	case p == "/api/kit.zip":
		s.kit(w, r)
	case p == "/api/engines" || strings.HasPrefix(p, "/api/engines/"):
		s.handleEngines(w, r, strings.TrimPrefix(strings.TrimPrefix(p, "/api/engines"), "/"))
	case strings.HasPrefix(p, "/engine/v1/"):
		s.engineProxy(w, r)
	case strings.HasPrefix(p, "/api/"):
		http.NotFound(w, r)
	case strings.HasPrefix(p, "/models/"):
		// Never cached: the stick is the copy. A cached model would also fill the computer's
		// disk, and a cached file makes the browser answer byte-range requests with all of it.
		h.Set("Cache-Control", "no-store")
		s.static(w, r, s.models, strings.TrimPrefix(p, "/models/"))
	default:
		h.Set("Cache-Control", "no-cache")
		s.static(w, r, s.site, strings.TrimPrefix(p, "/"))
	}
}

// hostAllowed stops DNS rebinding: a page on another site that resolves its
// name to 127.0.0.1 still sends its own name as Host.
func (s *Server) hostAllowed(host string) bool {
	name, port, err := net.SplitHostPort(host)
	if err != nil {
		return false
	}
	if p := s.port(); p != "" && port != p {
		return false
	}
	return name == "localhost" || name == "127.0.0.1" || name == "[::1]" || name == "::1"
}

// originAllowed stops other websites from asking this server to download or
// delete things: a browser always sends Origin on such requests.
func (s *Server) originAllowed(r *http.Request) bool {
	o := r.Header.Get("Origin")
	if o == "" {
		// Not from a browser page (curl, tests). Sec-Fetch-Site from a browser
		// would be set; refuse if it says cross-site.
		return r.Header.Get("Sec-Fetch-Site") != "cross-site"
	}
	u, err := url.Parse(o)
	if err != nil {
		return false
	}
	return u.Scheme == "http" && s.hostAllowed(u.Host)
}

// static serves one file from base. Folders give their index.html; there are
// no folder listings. macOS's ._ files are never served.
func (s *Server) static(w http.ResponseWriter, r *http.Request, base, rel string) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		w.Header().Set("Allow", "GET, HEAD")
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	clean := path.Clean("/" + rel)
	for _, part := range strings.Split(clean, "/") {
		if strings.HasPrefix(part, ".import-") || strings.HasPrefix(part, "._") || part == ".git" {
			http.NotFound(w, r)
			return
		}
	}
	full := filepath.Join(base, filepath.FromSlash(clean))
	fi, err := os.Stat(full)
	if err == nil && fi.IsDir() {
		full = filepath.Join(full, "index.html")
		fi, err = os.Stat(full)
	}
	if err != nil || fi.IsDir() {
		http.NotFound(w, r)
		return
	}
	f, err := os.Open(full)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	defer f.Close()
	if ct := contentType(full); ct != "" {
		w.Header().Set("Content-Type", ct)
	}
	http.ServeContent(w, r, fi.Name(), fi.ModTime(), f)
}

func contentType(name string) string {
	switch strings.ToLower(filepath.Ext(name)) {
	case ".html":
		return "text/html; charset=utf-8"
	case ".js", ".mjs":
		return "text/javascript; charset=utf-8"
	case ".css":
		return "text/css; charset=utf-8"
	case ".json", ".webmanifest":
		return "application/json"
	case ".wasm":
		return "application/wasm"
	case ".svg":
		return "image/svg+xml"
	case ".gguf", ".onnx", ".bin", ".safetensors", ".onnx_data":
		return "application/octet-stream"
	case ".txt", ".md":
		return "text/plain; charset=utf-8"
	}
	return ""
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func jsonError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

func (s *Server) info(w http.ResponseWriter, r *http.Request) {
	free, _ := freeBytes(s.models)
	writeJSON(w, http.StatusOK, map[string]any{
		"server":  "webia-serve",
		"version": version,
		"models":  s.models,
		"root":    s.root,
		"free":    free,
	})
}

// File is one file of a model, relative to the models folder.
type File struct {
	Path string `json:"path"`
	Size int64  `json:"size"`
}

// Model is a folder in models/ with a webia.json, or a loose .gguf file.
type Model struct {
	ID       string          `json:"id"`
	Manifest json.RawMessage `json:"manifest,omitempty"`
	Files    []File          `json:"files"`
}

var idPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$`)

func (s *Server) listModels(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		jsonError(w, http.StatusMethodNotAllowed, "GET only")
		return
	}
	models, err := scanModels(s.models)
	if err != nil {
		jsonError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, models)
}

// scanModels lists the models folder: every folder (one level, or two for
// owner/repo layouts) and every loose .gguf file.
func scanModels(dir string) ([]Model, error) {
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, err
	}
	out := []Model{}
	for _, e := range entries {
		name := e.Name()
		if strings.HasPrefix(name, ".") {
			continue
		}
		if !e.IsDir() {
			if strings.HasSuffix(strings.ToLower(name), ".gguf") {
				fi, err := e.Info()
				if err == nil {
					out = append(out, Model{ID: name, Files: []File{{Path: name, Size: fi.Size()}}})
				}
			}
			continue
		}
		if _, err := os.Stat(filepath.Join(dir, name, "import.part")); err == nil {
			continue
		}
		m := Model{ID: name}
		if raw, err := os.ReadFile(filepath.Join(dir, name, "webia.json")); err == nil && json.Valid(raw) {
			m.Manifest = raw
		}
		_ = filepath.WalkDir(filepath.Join(dir, name), func(p string, d os.DirEntry, err error) error {
			if err != nil {
				return nil
			}
			base := d.Name()
			if strings.HasPrefix(base, ".") {
				if d.IsDir() {
					return filepath.SkipDir
				}
				return nil
			}
			if d.IsDir() || base == "webia.json" || strings.HasSuffix(base, ".part") {
				return nil
			}
			fi, err := d.Info()
			if err != nil {
				return nil
			}
			rel, _ := filepath.Rel(dir, p)
			m.Files = append(m.Files, File{Path: filepath.ToSlash(rel), Size: fi.Size()})
			return nil
		})
		if len(m.Files) > 0 {
			out = append(out, m)
		}
	}
	sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })
	return out, nil
}

func (s *Server) deleteModel(w http.ResponseWriter, r *http.Request, id string) {
	if r.Method != http.MethodDelete {
		jsonError(w, http.StatusMethodNotAllowed, "DELETE only")
		return
	}
	id, _ = url.PathUnescape(id)
	if !idPattern.MatchString(id) {
		jsonError(w, http.StatusBadRequest, "bad model id")
		return
	}
	if s.jobs.busy(id) {
		jsonError(w, http.StatusConflict, "this model is still downloading")
		return
	}
	full := filepath.Join(s.models, id)
	if _, err := os.Stat(full); err != nil {
		jsonError(w, http.StatusNotFound, "no such model")
		return
	}
	if err := os.RemoveAll(full); err != nil {
		jsonError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"deleted": true})
}

// safeRel checks a path inside a model folder: relative, no .., no hidden parts.
func safeRel(p string) (string, error) {
	if p == "" || strings.Contains(p, "\\") || strings.HasPrefix(p, "/") {
		return "", errors.New("bad file path")
	}
	clean := path.Clean(p)
	if clean != p {
		return "", errors.New("bad file path")
	}
	for _, part := range strings.Split(clean, "/") {
		if part == ".." || part == "." || strings.HasPrefix(part, ".") || part == "webia.json" {
			return "", errors.New("bad file path")
		}
	}
	return clean, nil
}

// proxy reads a listing (JSON or text, at most 8 MB) from a known model host
// for the page, when that host sends no CORS header (ModelScope's file list).
func (s *Server) proxy(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		jsonError(w, http.StatusMethodNotAllowed, "GET only")
		return
	}
	target, err := url.Parse(r.URL.Query().Get("url"))
	if err != nil || target.Scheme != "https" || !s.proxyHosts[strings.ToLower(target.Hostname())] {
		jsonError(w, http.StatusBadRequest, "Webia only reads listings from Hugging Face, ModelScope, GitHub and GitLab")
		return
	}
	req, _ := http.NewRequestWithContext(r.Context(), http.MethodGet, target.String(), nil)
	req.Header.Set("User-Agent", "webia-serve/"+version)
	req.Header.Set("Accept", "application/json, text/plain, */*")
	c := http.Client{Timeout: 30 * time.Second}
	resp, err := c.Do(req)
	if err != nil {
		jsonError(w, http.StatusBadGateway, err.Error())
		return
	}
	defer resp.Body.Close()
	if ct := resp.Header.Get("Content-Type"); ct != "" {
		w.Header().Set("Content-Type", ct)
	}
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(resp.StatusCode)
	_, _ = io.Copy(w, io.LimitReader(resp.Body, 8<<20))
}

// Only an explicit search can send text to Retrofind. Never follow a redirect with the query.
func retrofind(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.Header().Set("Allow", "POST")
		jsonError(w, 405, "POST required")
		return
	}
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1600))
	q := strings.TrimSpace(string(body))
	if err != nil || q == "" || len([]rune(q)) > 400 {
		jsonError(w, 400, "Expected a query of 1 to 400 characters")
		return
	}
	client := http.Client{Timeout: 22 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	req, _ := http.NewRequestWithContext(r.Context(), "GET", "http://127.0.0.1:8898/api/search?q="+url.QueryEscape(q), nil)
	resp, err := client.Do(req)
	if err != nil {
		jsonError(w, 502, "Cannot reach Retrofind")
		return
	}
	defer resp.Body.Close()
	var data struct {
		Results []struct {
			Title   string `json:"title"`
			Content string `json:"content"`
			URL     string `json:"url"`
		} `json:"results"`
	}
	if resp.StatusCode != 200 || json.NewDecoder(io.LimitReader(resp.Body, 2<<20)).Decode(&data) != nil || data.Results == nil {
		jsonError(w, 502, "Invalid Retrofind response")
		return
	}
	writeJSON(w, 200, data)
}
