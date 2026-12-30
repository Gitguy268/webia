package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func newTestServer(t *testing.T) (*Server, string) {
	t.Helper()
	root := t.TempDir()
	os.MkdirAll(filepath.Join(root, "webia"), 0o755)
	os.WriteFile(filepath.Join(root, "webia", "index.html"), []byte("<!doctype html>webia"), 0o644)
	s, err := NewServer(root)
	if err != nil {
		t.Fatal(err)
	}
	s.SetAddr("127.0.0.1:7377")
	s.allowHTTP = true
	return s, root
}

func do(s *Server, method, target string, body io.Reader, hdr map[string]string) *httptest.ResponseRecorder {
	r := httptest.NewRequest(method, target, body)
	r.Host = "localhost:7377"
	for k, v := range hdr {
		r.Header.Set(k, v)
	}
	w := httptest.NewRecorder()
	s.ServeHTTP(w, r)
	return w
}

func TestHeadersAndSite(t *testing.T) {
	s, _ := newTestServer(t)
	w := do(s, "GET", "/", nil, nil)
	if w.Code != 200 || !strings.Contains(w.Body.String(), "webia") {
		t.Fatalf("index: %d %q", w.Code, w.Body.String())
	}
	for k, v := range map[string]string{
		"Cross-Origin-Opener-Policy":   "same-origin",
		"Cross-Origin-Embedder-Policy": "require-corp",
	} {
		if got := w.Header().Get(k); got != v {
			t.Errorf("%s = %q, want %q", k, got, v)
		}
	}
}

func TestHostAndOriginChecks(t *testing.T) {
	s, _ := newTestServer(t)
	r := httptest.NewRequest("GET", "/", nil)
	r.Host = "evil.example:7377"
	w := httptest.NewRecorder()
	s.ServeHTTP(w, r)
	if w.Code != http.StatusForbidden {
		t.Errorf("rebinding host: got %d", w.Code)
	}
	w = do(s, "POST", "/api/download", strings.NewReader(`{}`), map[string]string{"Origin": "https://evil.example"})
	if w.Code != http.StatusForbidden {
		t.Errorf("foreign origin: got %d", w.Code)
	}
	w = do(s, "DELETE", "/api/models/x", nil, map[string]string{"Sec-Fetch-Site": "cross-site"})
	if w.Code != http.StatusForbidden {
		t.Errorf("cross-site without origin: got %d", w.Code)
	}
}

func TestRangeAndTraversal(t *testing.T) {
	s, root := newTestServer(t)
	os.WriteFile(filepath.Join(root, "models", "a.gguf"), []byte("0123456789"), 0o644)
	os.WriteFile(filepath.Join(root, "secret.txt"), []byte("no"), 0o644)
	w := do(s, "GET", "/models/a.gguf", nil, map[string]string{"Range": "bytes=2-4"})
	if w.Code != http.StatusPartialContent || w.Body.String() != "234" {
		t.Fatalf("range: %d %q", w.Code, w.Body.String())
	}
	if cc := w.Header().Get("Cache-Control"); cc != "no-store" {
		t.Errorf("models must not be cached by the browser, got %q", cc)
	}
	for _, p := range []string{"/models/../secret.txt", "/../secret.txt", "/models/%2e%2e/secret.txt"} {
		w = do(s, "GET", p, nil, nil)
		if strings.Contains(w.Body.String(), "no") && w.Code == 200 {
			t.Errorf("%s leaked a file outside", p)
		}
	}
	os.WriteFile(filepath.Join(root, "models", "._a.gguf"), []byte("junk"), 0o644)
	if w = do(s, "GET", "/models/._a.gguf", nil, nil); w.Code != 404 {
		t.Errorf("AppleDouble file served: %d", w.Code)
	}
}

func TestDownloadListDelete(t *testing.T) {
	payload := bytes.Repeat([]byte("gguf"), 50_000)
	sum := sha256.Sum256(payload)
	up := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.ServeContent(w, r, "m.gguf", time.Now(), bytes.NewReader(payload))
	}))
	defer up.Close()

	s, root := newTestServer(t)
	// A half-finished earlier try is resumed.
	os.MkdirAll(filepath.Join(root, "models", "tiny"), 0o755)
	os.WriteFile(filepath.Join(root, "models", "tiny", "m.gguf.part"), payload[:1000], 0o644)

	body, _ := json.Marshal(DownloadRequest{
		ID:       "tiny",
		Manifest: json.RawMessage(`{"name":"Tiny","kind":"chat"}`),
		Files:    []DownloadFile{{URL: up.URL + "/m.gguf", Path: "m.gguf", Size: int64(len(payload)), SHA256: hex.EncodeToString(sum[:])}},
	})
	w := do(s, "POST", "/api/download", bytes.NewReader(body), map[string]string{"Origin": "http://localhost:7377"})
	if w.Code != http.StatusAccepted {
		t.Fatalf("download: %d %s", w.Code, w.Body.String())
	}
	deadline := time.Now().Add(10 * time.Second)
	for {
		jobs := s.jobs.snapshot()
		if len(jobs) == 1 && jobs[0].State != "running" {
			if jobs[0].State != "done" {
				t.Fatalf("job ended %s: %s", jobs[0].State, jobs[0].Error)
			}
			break
		}
		if time.Now().After(deadline) {
			t.Fatal("download never finished")
		}
		time.Sleep(20 * time.Millisecond)
	}
	got, _ := os.ReadFile(filepath.Join(root, "models", "tiny", "m.gguf"))
	if !bytes.Equal(got, payload) {
		t.Fatal("downloaded file differs")
	}

	w = do(s, "GET", "/api/models", nil, nil)
	var models []Model
	json.Unmarshal(w.Body.Bytes(), &models)
	if len(models) != 1 || models[0].ID != "tiny" || len(models[0].Files) != 1 || string(models[0].Manifest) == "" {
		t.Fatalf("list: %s", w.Body.String())
	}

	w = do(s, "DELETE", "/api/models/tiny", nil, map[string]string{"Origin": "http://localhost:7377"})
	if w.Code != 200 {
		t.Fatalf("delete: %d %s", w.Code, w.Body.String())
	}
	if _, err := os.Stat(filepath.Join(root, "models", "tiny")); !os.IsNotExist(err) {
		t.Fatal("model folder still there")
	}
}

func TestBadDownloads(t *testing.T) {
	s, _ := newTestServer(t)
	s.allowHTTP = false
	for _, body := range []string{
		`{"id":"../x","files":[{"url":"https://a.b/c","path":"c"}]}`,
		`{"id":"ok","files":[{"url":"https://a.b/c","path":"../c"}]}`,
		`{"id":"ok","files":[{"url":"https://a.b/c","path":"webia.json"}]}`,
		`{"id":"ok","files":[{"url":"http://a.b/c","path":"c"}]}`,
		`{"id":"ok","files":[{"url":"file:///etc/passwd","path":"c"}]}`,
		`{"id":"ok","files":[]}`,
	} {
		w := do(s, "POST", "/api/download", strings.NewReader(body), nil)
		if w.Code != http.StatusBadRequest {
			t.Errorf("%s: got %d", body, w.Code)
		}
	}
}

func TestProxyOnlyKnownHosts(t *testing.T) {
	s, _ := newTestServer(t)
	w := do(s, "GET", "/api/proxy?url=https://example.com/x", nil, nil)
	if w.Code != http.StatusBadRequest {
		t.Errorf("unknown host: %d", w.Code)
	}
}

func TestKitZip(t *testing.T) {
	s, root := newTestServer(t)
	os.WriteFile(filepath.Join(root, "start.command"), []byte("#!/bin/sh"), 0o644)
	os.WriteFile(filepath.Join(root, "models", "big.gguf"), []byte("model"), 0o644)
	w := do(s, "GET", "/api/kit.zip", nil, nil)
	zr, err := zip.NewReader(bytes.NewReader(w.Body.Bytes()), int64(w.Body.Len()))
	if err != nil {
		t.Fatal(err)
	}
	names := map[string]bool{}
	for _, f := range zr.File {
		names[f.Name] = true
		if f.Name == "WEBIA/start.command" && f.Mode()&0o100 == 0 {
			t.Error("start.command not executable")
		}
	}
	if !names["WEBIA/webia/index.html"] || !names["WEBIA/start.command"] || names["WEBIA/models/big.gguf"] {
		t.Fatalf("kit contents: %v", names)
	}
}

func TestRetrofindRequiresLocalPost(t *testing.T) {
	s, _ := newTestServer(t)
	for _, c := range []struct {
		method, body, origin string
		want                 int
	}{
		{"GET", "", "", 405},
		{"POST", "q", "https://example.com", 403},
		{"POST", " ", "", 400},
		{"POST", strings.Repeat("a", 401), "", 400},
	} {
		w := do(s, c.method, "/api/retrofind", strings.NewReader(c.body), map[string]string{"Origin": c.origin})
		if w.Code != c.want {
			t.Errorf("%s %s: got %d want %d", c.method, c.origin, w.Code, c.want)
		}
	}
}
