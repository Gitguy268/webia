package main

import (
	"archive/zip"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"testing"
	"time"
)

// TestFakeEngine is not a test: started as a child with WEBIA_FAKE_ENGINE=<port>, it is an
// OpenAI-style engine that answers /v1/models and streams one chat reply.
func TestFakeEngine(t *testing.T) {
	port := os.Getenv("WEBIA_FAKE_ENGINE")
	if port == "" {
		t.Skip("helper process")
	}
	mux := http.NewServeMux()
	mux.HandleFunc("/v1/models", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprint(w, `{"data":[{"id":"fake"}]}`)
	})
	mux.HandleFunc("/v1/chat/completions", func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Origin") != "" || !strings.HasPrefix(r.Host, "127.0.0.1:") {
			http.Error(w, "origin or host passed through", 400)
			return
		}
		w.Header().Set("Content-Type", "text/event-stream")
		for _, tok := range []string{"Hel", "lo"} {
			fmt.Fprintf(w, "data: {\"choices\":[{\"delta\":{\"content\":%q}}]}\n\n", tok)
			w.(http.Flusher).Flush()
		}
		fmt.Fprint(w, "data: [DONE]\n\n")
	})
	http.ListenAndServe("127.0.0.1:"+port, mux)
}

func TestEnginesList(t *testing.T) {
	s, _ := newTestServer(t)
	w := do(s, "GET", "/api/engines", nil, nil)
	var list []EngineStatus
	if err := json.Unmarshal(w.Body.Bytes(), &list); err != nil || len(list) != 4 {
		t.Fatalf("%d %s", w.Code, w.Body.String())
	}
	if list[0].Name != "colibri" || list[1].Name != "mistralrs" || list[2].Name != "music-m" || !list[3].OwnModels {
		t.Fatalf("unexpected list: %+v", list)
	}
	if list[0].Installed || list[1].Installed {
		t.Fatal("nothing is installed in a fresh kit")
	}
}

func TestEngineChecks(t *testing.T) {
	s, root := newTestServer(t)
	s.engines.skipNeeds = true
	os.MkdirAll(s.engineDir("mistralrs"), 0o755)
	os.WriteFile(s.mainFile("mistralrs"), []byte("x"), 0o755)
	os.WriteFile(filepath.Join(root, "secret.gguf"), []byte("x"), 0o644)

	w := do(s, "POST", "/api/engines/mistralrs/start", strings.NewReader(`{"model":"x.gguf"}`), map[string]string{"Origin": "https://evil.example"})
	if w.Code != http.StatusForbidden {
		t.Fatalf("cross-origin start: %d", w.Code)
	}
	for _, m := range []string{"../secret.gguf", "/etc/passwd", "a/../../secret.gguf", "notes.txt", "missing.gguf"} {
		w := do(s, "POST", "/api/engines/mistralrs/start", strings.NewReader(`{"model":"`+m+`"}`), nil)
		if w.Code == http.StatusOK {
			t.Fatalf("model %q was accepted", m)
		}
	}
	if w := do(s, "POST", "/api/engines/nope/start", nil, nil); w.Code != http.StatusNotFound {
		t.Fatalf("unknown engine: %d", w.Code)
	}
	if w := do(s, "GET", "/engine/v1/models", nil, nil); w.Code != http.StatusServiceUnavailable {
		t.Fatalf("proxy with nothing running: %d", w.Code)
	}
}

func TestEngineStartAndProxy(t *testing.T) {
	s, _ := newTestServer(t)
	s.engines.skipNeeds = true
	spec, _ := specByName("mistralrs")
	os.MkdirAll(s.engineDir("mistralrs"), 0o755)
	os.WriteFile(s.mainFile("mistralrs"), []byte("x"), 0o755)
	os.WriteFile(filepath.Join(s.models, "m.gguf"), []byte("GGUF"), 0o644)
	s.engines.command = func(_ *Server, sp engineSpec, gguf string) (*exec.Cmd, string, error) {
		if filepath.Base(gguf) != "m.gguf" {
			t.Errorf("gguf = %s", gguf)
		}
		cmd := exec.Command(os.Args[0], "-test.run=^TestFakeEngine$")
		cmd.Env = append(os.Environ(), "WEBIA_FAKE_ENGINE="+strconv.Itoa(sp.Port))
		return cmd, "", nil
	}
	defer s.StopEngine()

	w := do(s, "POST", "/api/engines/mistralrs/start", strings.NewReader(`{"model":"m.gguf"}`), nil)
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"fake"`) {
		t.Fatalf("start: %d %s", w.Code, w.Body.String())
	}
	var list []EngineStatus
	json.Unmarshal(do(s, "GET", "/api/engines", nil, nil).Body.Bytes(), &list)
	if !list[1].Running || list[1].Model != "fake" {
		t.Fatalf("status: %+v", list[1])
	}
	w = do(s, "POST", "/engine/v1/chat/completions", strings.NewReader(`{"stream":true}`), map[string]string{"Origin": "http://localhost:7377"})
	if w.Code != 200 || !strings.Contains(w.Body.String(), "Hel") || !strings.Contains(w.Body.String(), "[DONE]") {
		t.Fatalf("proxy: %d %s", w.Code, w.Body.String())
	}

	s.StopEngine()
	if _, err := modelIDs(spec.Port); err == nil {
		t.Fatal("engine still answers after stop")
	}
}

func TestUnpackRefusesEscapes(t *testing.T) {
	dir := t.TempDir()
	z := filepath.Join(dir, "bad.zip")
	f, _ := os.Create(z)
	zw := zip.NewWriter(f)
	w, _ := zw.Create("../evil")
	w.Write([]byte("x"))
	zw.Close()
	f.Close()
	if err := unpack(z, filepath.Join(dir, "out")); err == nil {
		t.Fatal("zip with ../ was unpacked")
	}
	if exists(filepath.Join(dir, "evil")) {
		t.Fatal("file written outside the folder")
	}
}

func TestEngineInstallChecksHash(t *testing.T) {
	var zbuf strings.Builder
	zw := zip.NewWriter(&writerOnly{&zbuf})
	fw, _ := zw.Create(exeName("mistralrs"))
	fw.Write([]byte("#!/bin/sh\n"))
	zw.Close()
	body := zbuf.String()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { io.WriteString(w, body) }))
	defer srv.Close()
	sum := sha256.Sum256([]byte(body))

	old := engineSpecs[1].Assets
	defer func() { engineSpecs[1].Assets = old }()
	for _, hash := range []string{"00" + hex.EncodeToString(sum[:])[2:], hex.EncodeToString(sum[:])} {
		engineSpecs[1].Assets = map[string]engineAsset{platform(): {srv.URL + "/m.zip", int64(len(body)), hash}}
		s, _ := newTestServer(t)
		if w := do(s, "POST", "/api/engines/mistralrs/install", nil, nil); w.Code != http.StatusAccepted {
			t.Fatalf("install: %d %s", w.Code, w.Body.String())
		}
		var st EngineStatus
		for i := 0; i < 200; i++ {
			var list []EngineStatus
			json.Unmarshal(do(s, "GET", "/api/engines", nil, nil).Body.Bytes(), &list)
			if st = list[1]; !st.Installing {
				break
			}
			time.Sleep(10 * time.Millisecond)
		}
		good := hash == hex.EncodeToString(sum[:])
		if good != st.Installed || good != (st.Error == "") {
			t.Fatalf("hash %s…: %+v", hash[:8], st)
		}
	}
}

type writerOnly struct{ b *strings.Builder }

func (w *writerOnly) Write(p []byte) (int, error) { return w.b.Write(p) }

func TestMusicModelPath(t *testing.T) {
	s, root := newTestServer(t)
	folder := filepath.Join(root, "models", "music-m-q4")
	for _, f := range []string{"q4/config.json", "spectrostream/codec.safetensors", "musiccoca/text_encoder.tflite"} {
		os.MkdirAll(filepath.Dir(filepath.Join(folder, f)), 0o755)
		os.WriteFile(filepath.Join(folder, f), []byte("x"), 0o644)
	}
	if p, err := s.musicModelPath("music-m-q4/q4/config.json"); err != nil || p != filepath.Join(folder, "q4", "config.json") {
		t.Fatalf("%q %v", p, err)
	}
	for _, bad := range []string{"music-m-q4/q8/config.json", "../music-m-q4/q4/config.json", "music-m-q4/config.json", "music-m-q4/q4/model.gguf"} {
		if _, err := s.musicModelPath(bad); err == nil {
			t.Fatalf("%s was accepted", bad)
		}
	}
	os.Remove(filepath.Join(folder, "spectrostream", "codec.safetensors"))
	if _, err := s.musicModelPath("music-m-q4/q4/config.json"); err == nil || !strings.Contains(err.Error(), "incomplete") {
		t.Fatalf("a folder without the codec was accepted: %v", err)
	}
}

// Browsers let any website open a WebSocket to localhost, so the upgrade must pass the Origin check.
func TestWebSocketNeedsWebiaOrigin(t *testing.T) {
	s, _ := newTestServer(t)
	ws := map[string]string{"Upgrade": "websocket", "Connection": "Upgrade", "Origin": "https://evil.example"}
	if w := do(s, "GET", "/engine/v1/music/live", nil, ws); w.Code != http.StatusForbidden {
		t.Fatalf("a foreign page opened the live socket: %d", w.Code)
	}
	ws["Origin"] = "http://localhost:7377"
	if w := do(s, "GET", "/engine/v1/music/live", nil, ws); w.Code == http.StatusForbidden {
		t.Fatalf("the Webia page was refused: %d %s", w.Code, w.Body.String())
	}
}
