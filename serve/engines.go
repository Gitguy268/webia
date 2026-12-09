package main

// Native engines: programs that run next to the browser instead of in it, for models too big for a
// tab. webia-serve downloads them onto the stick (engines/<system>/<name>/), starts one at a time on
// 127.0.0.1 and passes its OpenAI API through at /engine/v1/, so the page stays same-origin.

import (
	"archive/tar"
	"archive/zip"
	"bytes"
	"compress/gzip"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"os/exec"
	"path"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"time"
)

type engineAsset struct {
	URL    string
	Size   int64
	SHA256 string // pinned here: the release's own SHA256SUMS comes from the same place as the file
}

type engineSpec struct {
	Name, Label string
	Port        int
	Assets      map[string]engineAsset // GOOS/GOARCH; none means it is not downloaded by Webia
}

const (
	colibriRel   = "https://github.com/JustVugg/colibri/releases/download/v2.4.0/"
	mistralrsRel = "https://github.com/EricLBuehler/mistral.rs/releases/download/v0.9.5/"
	musicmRel    = "https://github.com/Gitguy268/Music-M.rs/releases/download/v0.1.0/"
)

var engineSpecs = []engineSpec{
	{Name: "colibri", Label: "colibri 2.4.0", Port: 7381, Assets: map[string]engineAsset{
		"darwin/arm64":  {colibriRel + "colibri-v2.4.0-macos-arm64.tar.gz", 7137869, "987a337afdf6de744b5d47ca641457ae0431c8347b12bd51aed3fc9a9f0369ef"},
		"linux/amd64":   {colibriRel + "colibri-v2.4.0-linux-x86_64.tar.gz", 18855381, "0391c357e8100bdc45c31dfa90aca9968a8012fd359171c6fd174b49ce105a76"},
		"linux/arm64":   {colibriRel + "colibri-v2.4.0-linux-aarch64.tar.gz", 7301440, "42c12f1617d7b97e688c2f04a562769508c0fdaf6c65eca34103ecc6df84c3c8"},
		"windows/amd64": {colibriRel + "colibri-v2.4.0-windows-x86_64.zip", 23516233, "7ca472458bb8770c10f3cc6aebda528a9af97e92fc5dcce2c547a831612a5bd0"},
	}},
	{Name: "mistralrs", Label: "mistral.rs 0.9.5", Port: 7382, Assets: map[string]engineAsset{
		"darwin/arm64":  {mistralrsRel + "mistralrs-metal-aarch64-apple-darwin.tar.gz", 50526033, "dcfb2e6c43692e391e3bfa8a0f1e3140447a492d5af0ae00731476eb67641815"},
		"linux/amd64":   {mistralrsRel + "mistralrs-cpu-x86_64-unknown-linux-gnu.tar.gz", 36346799, "9b542da90b6541abd599ff275e3246fa6e144885bdcd67d1f0aefdba1729f7b5"},
		"linux/arm64":   {mistralrsRel + "mistralrs-cpu-aarch64-unknown-linux-gnu.tar.gz", 36234428, "760f10bf201a1b26ce6b1caa6cd9f09b091f7ba3252af40493975ab50312ec1a"},
		"windows/amd64": {mistralrsRel + "mistralrs-cpu-x86_64-pc-windows-msvc.zip", 34199612, "64d567c299a5c97ef265aa0362649aafb968af47706810df640f74fe8ea4702a"},
	}},
	// Music-M.rs plays Magenta RealTime 3 live: the page streams the microphone to it over a
	// WebSocket and gets the accompaniment back. Its model is a folder on the stick, not a GGUF.
	{Name: "music-m", Label: "Music-M.rs 0.1.0", Port: 7383, Assets: map[string]engineAsset{
		"darwin/arm64":  {musicmRel + "music-m-macos-arm64.zip", 2957450, "a526e540998ba61a29f676d3c7065832b39927012955513314f11f260044735e"},
		"linux/amd64":   {musicmRel + "music-m-linux-x86_64.zip", 4028319, "ea177fa6923f4f29ef7440cbdf5b3f8a0df36968a3bd3e23d8c61ccc237d3dc8"},
		"windows/amd64": {musicmRel + "music-m-windows-x86_64.zip", 4114934, "55b03d09ef2c400023c7bc92fb65c7a4eb84d80a1b84960d3553f47b2d919be2"},
	}},
	// Strata installs itself (it is an app with its own signed updates) and runs only its own big
	// models, so Webia never downloads it: it uses a strata found on this computer.
	{Name: "strata", Label: "Strata", Port: 8080},
}

// EngineStatus is what /api/engines says about one engine.
type EngineStatus struct {
	Name       string `json:"name"`
	Label      string `json:"label"`
	Supported  bool   `json:"supported"`
	Installed  bool   `json:"installed"`
	Needs      string `json:"needs,omitempty"` // what this computer lacks, in words
	OwnModels  bool   `json:"ownModels"`       // runs its own catalog, not the stick's GGUFs
	Running    bool   `json:"running"`
	Model      string `json:"model,omitempty"` // the API model id while running
	Installing bool   `json:"installing"`
	Done       int64  `json:"done,omitempty"`
	Total      int64  `json:"total,omitempty"`
	Error      string `json:"error,omitempty"`
}

type runningEngine struct {
	name  string
	port  int
	model string
	cmd   *exec.Cmd // nil for Strata, which runs on its own
	ours  bool      // Webia started it, so Webia may stop it
	exit  chan struct{}
	err   error // how the process ended, once exit is closed
	log   *tailBuffer
}

type engines struct {
	mu      sync.Mutex
	cur     *runningEngine
	install map[string]*EngineStatus // progress of downloads in this run
	// command builds the start command; tests swap it for a fake engine.
	command func(s *Server, spec engineSpec, gguf string) (*exec.Cmd, string, error)
	// skipNeeds lets tests start a fake engine on a computer without Python or Strata.
	skipNeeds bool
}

func newEngines() *engines {
	return &engines{install: map[string]*EngineStatus{}, command: engineCommand}
}

func platform() string { return runtime.GOOS + "/" + runtime.GOARCH }

func specByName(name string) (engineSpec, bool) {
	for _, e := range engineSpecs {
		if e.Name == name {
			return e, true
		}
	}
	return engineSpec{}, false
}

func (s *Server) engineDir(name string) string {
	return filepath.Join(s.root, "engines", runtime.GOOS+"-"+runtime.GOARCH, name)
}

func exeName(name string) string {
	if runtime.GOOS == "windows" {
		return name + ".exe"
	}
	return name
}

// mainFile is the file whose presence means the engine is unpacked.
func (s *Server) mainFile(name string) string {
	switch name {
	case "colibri":
		return filepath.Join(s.engineDir(name), "coli")
	case "mistralrs":
		return filepath.Join(s.engineDir(name), exeName("mistralrs"))
	case "music-m":
		return filepath.Join(s.engineDir(name), "music-m-"+musicmPlatform(), exeName("music-m"))
	}
	return ""
}

// musicmPlatform names this computer the way Music-M.rs's release zips do.
func musicmPlatform() string {
	switch platform() {
	case "darwin/arm64":
		return "macos-arm64"
	case "linux/amd64":
		return "linux-x86_64"
	case "windows/amd64":
		return "windows-x86_64"
	}
	return ""
}

// musicModelPath checks a Music-M.rs weights choice: "<model folder>/<q4|q8|f16>/config.json"
// inside models/. The folder also needs spectrostream/ and musiccoca/.
func (s *Server) musicModelPath(rel string) (string, error) {
	clean, err := safeRel(rel)
	if err != nil || path.Base(clean) != "config.json" || strings.Count(clean, "/") < 2 {
		return "", errors.New("pick a Magenta RealTime model folder from the stick")
	}
	full := filepath.Join(s.models, filepath.FromSlash(clean))
	folder := filepath.Dir(filepath.Dir(full))
	for _, need := range []string{full, filepath.Join(folder, "spectrostream", "codec.safetensors"), filepath.Join(folder, "musiccoca", "text_encoder.tflite")} {
		if !exists(need) {
			return "", errors.New("the model folder is incomplete: no " + strings.TrimPrefix(need, s.models))
		}
	}
	return full, nil
}

func findStrata() string {
	if p, err := exec.LookPath("strata"); err == nil {
		return p
	}
	if home, err := os.UserHomeDir(); err == nil {
		p := filepath.Join(home, ".local", "bin", exeName("strata"))
		if _, err := os.Stat(p); err == nil {
			return p
		}
	}
	return ""
}

func findPython() string {
	for _, n := range []string{"python3", "python"} {
		if p, err := exec.LookPath(n); err == nil {
			return p
		}
	}
	return ""
}

// needs says what this computer lacks to run the engine, or "".
func needs(name string) string {
	switch name {
	case "colibri":
		if findPython() == "" {
			return "Python 3 (colibri's launcher is a Python script)"
		}
		if runtime.GOOS == "darwin" && !exists("/opt/homebrew/opt/libomp/lib/libomp.dylib") && !exists("/usr/local/opt/libomp/lib/libomp.dylib") {
			return "libomp: run `brew install libomp` once"
		}
	case "strata":
		if findStrata() == "" {
			return "Strata, installed from github.com/Niko1221/Strata"
		}
	}
	return ""
}

func exists(p string) bool { _, err := os.Stat(p); return err == nil }

func (s *Server) engineStatus() []EngineStatus {
	e := s.engines
	e.mu.Lock()
	defer e.mu.Unlock()
	out := []EngineStatus{}
	for _, spec := range engineSpecs {
		st := EngineStatus{Name: spec.Name, Label: spec.Label, OwnModels: spec.Name == "strata"}
		if spec.Assets == nil {
			st.Supported = true
			st.Installed = findStrata() != ""
		} else {
			_, st.Supported = spec.Assets[platform()]
			st.Installed = exists(s.mainFile(spec.Name))
		}
		if st.Supported {
			st.Needs = needs(spec.Name)
		}
		if in := e.install[spec.Name]; in != nil {
			st.Installing, st.Done, st.Total, st.Error = in.Installing, in.Done, in.Total, in.Error
		}
		if e.cur != nil && e.cur.name == spec.Name {
			st.Running, st.Model = true, e.cur.model
		}
		out = append(out, st)
	}
	return out
}

// handleEngines answers GET /api/engines and POST /api/engines/<name>/<install|start|stop>.
func (s *Server) handleEngines(w http.ResponseWriter, r *http.Request, rest string) {
	if rest == "" {
		if r.Method != http.MethodGet {
			jsonError(w, http.StatusMethodNotAllowed, "GET only")
			return
		}
		writeJSON(w, http.StatusOK, s.engineStatus())
		return
	}
	if r.Method != http.MethodPost {
		jsonError(w, http.StatusMethodNotAllowed, "POST only")
		return
	}
	name, action, _ := strings.Cut(rest, "/")
	spec, ok := specByName(name)
	if !ok {
		jsonError(w, http.StatusNotFound, "no such engine")
		return
	}
	switch action {
	case "install":
		s.installEngine(w, spec)
	case "start":
		var body struct {
			Model string `json:"model"` // a .gguf path inside models/
		}
		if err := json.NewDecoder(io.LimitReader(r.Body, 1<<16)).Decode(&body); err != nil && !errors.Is(err, io.EOF) {
			jsonError(w, http.StatusBadRequest, "bad request: "+err.Error())
			return
		}
		model, err := s.startEngine(r.Context(), spec, body.Model)
		if err != nil {
			jsonError(w, http.StatusBadGateway, err.Error())
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{"model": model})
	case "stop":
		s.StopEngine()
		writeJSON(w, http.StatusOK, map[string]bool{"stopped": true})
	default:
		http.NotFound(w, r)
	}
}

func (s *Server) installEngine(w http.ResponseWriter, spec engineSpec) {
	asset, ok := spec.Assets[platform()]
	if !ok {
		jsonError(w, http.StatusBadRequest, spec.Label+" has no download for "+platform())
		return
	}
	e := s.engines
	e.mu.Lock()
	if in := e.install[spec.Name]; in != nil && in.Installing {
		e.mu.Unlock()
		jsonError(w, http.StatusConflict, "already downloading")
		return
	}
	st := &EngineStatus{Installing: true, Total: asset.Size}
	e.install[spec.Name] = st
	e.mu.Unlock()

	go func() {
		err := s.downloadEngine(spec, asset, func(n int64) {
			e.mu.Lock()
			st.Done = n
			e.mu.Unlock()
		})
		e.mu.Lock()
		st.Installing = false
		if err != nil {
			st.Error = err.Error()
		}
		e.mu.Unlock()
	}()
	writeJSON(w, http.StatusAccepted, map[string]bool{"started": true})
}

func (s *Server) downloadEngine(spec engineSpec, a engineAsset, progress func(int64)) error {
	dir := s.engineDir(spec.Name)
	tmp := dir + ".download"
	if err := os.MkdirAll(tmp, 0o755); err != nil {
		return err
	}
	archive := filepath.Join(tmp, path.Base(a.URL))
	if _, err := s.fetch(context.Background(), DownloadFile{URL: a.URL, Size: a.Size, SHA256: a.SHA256}, archive, progress); err != nil {
		return err
	}
	// Unpack beside, then swap in, so a half-unpacked engine is never started.
	fresh := dir + ".new"
	os.RemoveAll(fresh)
	if err := unpack(archive, fresh); err != nil {
		os.RemoveAll(fresh)
		return err
	}
	os.RemoveAll(dir)
	if err := os.Rename(fresh, dir); err != nil {
		return err
	}
	return os.RemoveAll(tmp)
}

// unpack extracts a .tar.gz or .zip into dest, refusing paths that leave it.
func unpack(archive, dest string) error {
	safe := func(name string) (string, error) {
		clean := path.Clean("/" + strings.ReplaceAll(name, "\\", "/"))
		if clean == "/" || strings.Contains(name, "..") {
			return "", fmt.Errorf("unsafe path in archive: %q", name)
		}
		return filepath.Join(dest, filepath.FromSlash(clean)), nil
	}
	write := func(target string, mode os.FileMode, r io.Reader) error {
		if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
			return err
		}
		f, err := os.OpenFile(target, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, mode|0o600)
		if err != nil {
			return err
		}
		if _, err := io.Copy(f, r); err != nil {
			f.Close()
			return err
		}
		return f.Close()
	}
	if strings.HasSuffix(archive, ".zip") {
		zr, err := zip.OpenReader(archive)
		if err != nil {
			return err
		}
		defer zr.Close()
		for _, f := range zr.File {
			target, err := safe(f.Name)
			if err != nil {
				return err
			}
			if f.FileInfo().IsDir() {
				continue
			}
			rc, err := f.Open()
			if err != nil {
				return err
			}
			err = write(target, f.Mode().Perm()|0o100, rc)
			rc.Close()
			if err != nil {
				return err
			}
		}
		return nil
	}
	file, err := os.Open(archive)
	if err != nil {
		return err
	}
	defer file.Close()
	gz, err := gzip.NewReader(file)
	if err != nil {
		return err
	}
	tr := tar.NewReader(gz)
	for {
		h, err := tr.Next()
		if err == io.EOF {
			return nil
		}
		if err != nil {
			return err
		}
		if h.Typeflag != tar.TypeReg {
			continue // folders are made as needed; links are not followed
		}
		target, err := safe(h.Name)
		if err != nil {
			return err
		}
		if err := write(target, os.FileMode(h.Mode).Perm(), tr); err != nil {
			return err
		}
	}
}

// ggufPath checks a model path from the page: a .gguf inside models/.
func (s *Server) ggufPath(rel string) (string, error) {
	clean, err := safeRel(rel)
	if err != nil || !strings.HasSuffix(strings.ToLower(clean), ".gguf") {
		return "", errors.New("pick a .gguf model from the stick")
	}
	full := filepath.Join(s.models, filepath.FromSlash(clean))
	if !exists(full) {
		return "", errors.New("no such model file: " + rel)
	}
	return full, nil
}

// engineCommand is how each engine is started. It returns the command and the API model id
// ("" when it is read from /v1/models).
func engineCommand(s *Server, spec engineSpec, gguf string) (*exec.Cmd, string, error) {
	port := strconv.Itoa(spec.Port)
	switch spec.Name {
	case "colibri":
		py, coli := findPython(), s.mainFile("colibri")
		id := strings.TrimSuffix(filepath.Base(gguf), filepath.Ext(gguf))
		// The model folder `coli import` writes holds the GGUF's absolute path, which changes
		// with the computer and the stick's mount point, so it is made fresh each start.
		out := filepath.Join(os.TempDir(), "webia-colibri", id+".colibri")
		os.RemoveAll(out)
		imp := exec.Command(py, coli, "import", gguf, "--out", out)
		if b, err := imp.CombinedOutput(); err != nil {
			return nil, "", fmt.Errorf("colibri can't use this model: %s", lastLines(b, 3))
		}
		return exec.Command(py, coli, "serve", "--model", out, "--host", "127.0.0.1", "--port", port, "--model-id", id), id, nil
	case "music-m":
		// gguf here is <folder>/<quant>/config.json, checked by musicModelPath.
		quant := filepath.Base(filepath.Dir(gguf))
		return exec.Command(s.mainFile("music-m"), "serve", "--model", filepath.Dir(filepath.Dir(gguf)), "--quant", quant,
			"--host", "127.0.0.1", "--port", port), "", nil
	case "mistralrs":
		// --host matters: mistral.rs listens on every network card by default.
		return exec.Command(s.mainFile("mistralrs"), "--token-source", "none", "serve", "--host", "127.0.0.1", "-p", port,
			"-m", filepath.Dir(gguf), "-f", filepath.Base(gguf)), "default", nil
	case "strata":
		// No --yes: Strata then refuses to start a download of tens of GB nobody asked for here.
		return exec.Command(findStrata(), "launch", "--no-tui", "--access", "local", "--port", port), "", nil
	}
	return nil, "", errors.New("unknown engine")
}

func (s *Server) startEngine(ctx context.Context, spec engineSpec, model string) (string, error) {
	var gguf string
	if spec.Name != "strata" {
		if !exists(s.mainFile(spec.Name)) && spec.Assets != nil {
			return "", errors.New(spec.Label + " is not on the stick yet: download it first")
		}
		p, err := s.ggufPath(model)
		if spec.Name == "music-m" {
			p, err = s.musicModelPath(model)
		}
		if err != nil {
			return "", err
		}
		gguf = p
	}
	s.StopEngine()

	// Strata may already be serving (started from its app or `strata launch`): then just use it.
	if spec.Name == "strata" {
		if ids, err := modelIDs(spec.Port); err == nil && len(ids) > 0 {
			s.setRunning(&runningEngine{name: spec.Name, port: spec.Port, model: ids[0]})
			return ids[0], nil
		}
	}
	if n := needs(spec.Name); n != "" && !s.engines.skipNeeds {
		return "", errors.New("this computer needs " + n)
	}

	cmd, id, err := s.engines.command(s, spec, gguf)
	if err != nil {
		return "", err
	}
	run := &runningEngine{name: spec.Name, port: spec.Port, model: id, cmd: cmd, ours: true, exit: make(chan struct{}), log: &tailBuffer{max: 8 << 10}}
	cmd.Stdout, cmd.Stderr = run.log, run.log
	ownGroup(cmd)
	if err := cmd.Start(); err != nil {
		return "", err
	}
	go func() { run.err = cmd.Wait(); close(run.exit) }()
	strata := spec.Name == "strata"
	if strata {
		run.cmd = nil // `strata launch --no-tui` returns once its server runs on its own
	} else {
		s.setRunning(run)
	}

	exited := run.exit
	deadline := time.Now().Add(10 * time.Minute)
	for time.Now().Before(deadline) {
		if ids, err := modelIDs(spec.Port); err == nil && len(ids) > 0 {
			if run.model == "" {
				run.model = ids[0]
			}
			if strata {
				s.setRunning(run)
			}
			return run.model, nil
		}
		select {
		case <-exited:
			if strata && run.err == nil {
				exited = nil // `strata launch` is done and its server runs on its own; keep waiting for it
				continue
			}
			s.clearRunning(run)
			return "", fmt.Errorf("%s stopped: %s", spec.Label, lastLines(run.log.Bytes(), 4))
		case <-ctx.Done():
			s.StopEngine()
			return "", ctx.Err()
		case <-time.After(time.Second):
		}
	}
	s.StopEngine()
	return "", errors.New(spec.Label + " did not answer within 10 minutes")
}

func (s *Server) setRunning(r *runningEngine) {
	s.engines.mu.Lock()
	s.engines.cur = r
	s.engines.mu.Unlock()
}

func (s *Server) clearRunning(r *runningEngine) {
	s.engines.mu.Lock()
	if s.engines.cur == r {
		s.engines.cur = nil
	}
	s.engines.mu.Unlock()
}

// StopEngine stops the running engine, if any. It is also called when webia-serve exits.
func (s *Server) StopEngine() {
	s.engines.mu.Lock()
	r := s.engines.cur
	s.engines.cur = nil
	s.engines.mu.Unlock()
	if r == nil {
		return
	}
	if r.name == "strata" {
		if p := findStrata(); p != "" && r.ours { // a Strata you started yourself keeps running
			_ = exec.Command(p, "launch", "--stop").Run()
		}
		return
	}
	if r.cmd != nil && r.cmd.Process != nil {
		stopGroup(r.cmd)
		select {
		case <-r.exit:
		case <-time.After(10 * time.Second):
			_ = r.cmd.Process.Kill()
		}
	}
}

func modelIDs(port int) ([]string, error) {
	c := http.Client{Timeout: 2 * time.Second}
	resp, err := c.Get("http://127.0.0.1:" + strconv.Itoa(port) + "/v1/models")
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("status %d", resp.StatusCode)
	}
	var list struct {
		Data []struct {
			ID string `json:"id"`
		} `json:"data"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&list); err != nil {
		return nil, err
	}
	ids := []string{}
	for _, d := range list.Data {
		ids = append(ids, d.ID)
	}
	return ids, nil
}

// engineProxy passes /engine/v1/... to the running engine, streaming as it goes.
func (s *Server) engineProxy(w http.ResponseWriter, r *http.Request) {
	s.engines.mu.Lock()
	cur := s.engines.cur
	s.engines.mu.Unlock()
	if cur == nil {
		jsonError(w, http.StatusServiceUnavailable, "no native engine is running")
		return
	}
	target := &url.URL{Scheme: "http", Host: "127.0.0.1:" + strconv.Itoa(cur.port)}
	p := &httputil.ReverseProxy{
		Rewrite: func(pr *httputil.ProxyRequest) {
			pr.SetURL(target) // also sets Host, which engines check against DNS rebinding
			pr.Out.URL.Path = strings.TrimPrefix(r.URL.Path, "/engine")
			pr.Out.URL.RawPath = ""
			for _, h := range []string{"Origin", "Referer", "Cookie"} {
				pr.Out.Header.Del(h)
			}
		},
		FlushInterval: -1,
		ErrorHandler: func(w http.ResponseWriter, _ *http.Request, err error) {
			jsonError(w, http.StatusBadGateway, cur.name+": "+err.Error())
		},
	}
	p.ServeHTTP(w, r)
}

// tailBuffer keeps the last max bytes an engine printed, for error messages.
type tailBuffer struct {
	mu  sync.Mutex
	buf []byte
	max int
}

func (t *tailBuffer) Write(p []byte) (int, error) {
	t.mu.Lock()
	t.buf = append(t.buf, p...)
	if len(t.buf) > t.max {
		t.buf = t.buf[len(t.buf)-t.max:]
	}
	t.mu.Unlock()
	return len(p), nil
}

func (t *tailBuffer) Bytes() []byte {
	t.mu.Lock()
	defer t.mu.Unlock()
	return append([]byte(nil), t.buf...)
}

func (t *tailBuffer) String() string { return string(t.Bytes()) }

func lastLines(b []byte, n int) string {
	lines := strings.Split(strings.TrimSpace(string(bytes.TrimSpace(b))), "\n")
	if len(lines) > n {
		lines = lines[len(lines)-n:]
	}
	return strings.Join(lines, " / ")
}
