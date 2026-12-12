package main

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func TestImport(t *testing.T) {
	s, root := newTestServer(t)
	header := make([]byte, 80)
	copy(header, "GGUF")
	header[4], header[8] = 3, 1
	body := func(names ...string) []byte {
		m := importManifest{ID: "local", Name: "Local", Kind: "chat"}
		for _, p := range names {
			m.Files = append(m.Files, File{Path: p, Size: 80})
		}
		b, _ := json.Marshal(m)
		return append(append(b, '\n'), bytes.Repeat(header, len(names))...)
	}
	post := func(b []byte, want int) {
		t.Helper()
		w := do(s, "POST", "/api/import", bytes.NewReader(b), nil)
		if w.Code != want {
			t.Fatalf("got %d %s, want %d", w.Code, w.Body, want)
		}
	}
	a, b, p := "m-00001-of-00002.gguf", "m-00002-of-00002.gguf", "mmproj.gguf"
	good := body(a, b, p)
	if w := do(s, "POST", "/api/import", bytes.NewReader(good), map[string]string{"Origin": "https://other.example"}); w.Code != 403 {
		t.Fatal(w.Code)
	}
	for _, bad := range [][]byte{body(a), body(b), body(a, a), body(p), body("m.gguf", "x.gguf"), body("../x.gguf"), body("x:ads.gguf"), body("x.bin"), good[:len(good)-1], append(bytes.Clone(good), 0)} {
		post(bad, 400)
	}
	broken := bytes.Clone(good)
	broken[len(broken)-80] = 0
	post(broken, 400)
	req := httptest.NewRequest("POST", "http://localhost:7377/api/import", bytes.NewReader(good[:len(good)-1]))
	req.ContentLength = int64(len(good))
	w := httptest.NewRecorder()
	s.ServeHTTP(w, req)
	if w.Code != 400 {
		t.Fatal(w.Code)
	}
	if entries, err := os.ReadDir(s.models); err != nil || len(entries) != 0 {
		t.Fatal(entries, err)
	}
	post(good, 201)
	post(body("x.gguf"), 409)
	restarted, err := NewServer(root)
	if err != nil {
		t.Fatal(err)
	}
	models, err := scanModels(restarted.models)
	if err != nil || len(models) != 1 || len(models[0].Files) != 3 || !bytes.Contains(models[0].Manifest, []byte(`"vision":true`)) {
		t.Fatal(models, err)
	}
	if data, err := os.ReadFile(filepath.Join(s.models, "local", a)); err != nil || !bytes.Equal(data, header) {
		t.Fatal(err)
	}
}

func TestImportStorageAndCancellation(t *testing.T) {
	s, _ := newTestServer(t)
	data := make([]byte, 80)
	copy(data, "GGUF")
	data[4], data[8] = 3, 1
	for _, tc := range []struct {
		size int64
		want int
	}{{1 << 60, 507}, {80, 408}} {
		line, _ := json.Marshal(importManifest{ID: "test", Name: "Test", Kind: "chat", Files: []File{{Path: "x.gguf", Size: tc.size}}})
		line = append(line, '\n')
		req := httptest.NewRequest("POST", "http://localhost:7377/api/import", bytes.NewReader(append(line, data...)))
		req.ContentLength = int64(len(line)) + tc.size
		ctx, cancel := context.WithCancel(req.Context())
		cancel()
		w := httptest.NewRecorder()
		s.ServeHTTP(w, req.WithContext(ctx))
		if w.Code != tc.want {
			t.Fatal(w.Code, w.Body)
		}
		if entries, err := os.ReadDir(s.models); err != nil || len(entries) != 0 {
			t.Fatal(entries, err)
		}
	}
}
