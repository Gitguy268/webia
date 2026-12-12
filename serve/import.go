package main

import (
	"bufio"
	"encoding/binary"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
)

type importManifest struct {
	Webia  int    `json:"webia"`
	ID     string `json:"id"`
	Name   string `json:"name"`
	Kind   string `json:"kind"`
	Engine string `json:"engine"`
	Vision bool   `json:"vision,omitempty"`
	Files  []File `json:"files"`
}

var shard = regexp.MustCompile(`(?i)^(.+)-(\d{5})-of-(\d{5})\.gguf$`)

func (m *importManifest) valid(size int64) bool {
	if !idPattern.MatchString(m.ID) || strings.HasSuffix(m.ID, ".") || !filepath.IsLocal(m.ID) || m.Name == "" || len(m.Files) == 0 || len(m.Files) > 200 {
		return false
	}
	if m.Kind != "chat" && m.Kind != "hear" && m.Kind != "speak" {
		return false
	}
	m.Webia, m.Engine, m.Vision = 1, "gguf", false
	main := m.Files
	if strings.Contains(strings.ToLower(main[len(main)-1].Path), "mmproj") {
		main = main[:len(main)-1]
		m.Vision = m.Kind == "chat"
	}
	if len(main) == 0 {
		return false
	}
	prefix := ""
	for i, f := range m.Files {
		p, err := safeRel(f.Path)
		if err != nil || !filepath.IsLocal(p) || strings.ContainsAny(p, "/:*?\"<>|\x00") || !strings.EqualFold(filepath.Ext(p), ".gguf") || f.Size < 24 || f.Size > size {
			return false
		}
		size -= f.Size
		parts := shard.FindStringSubmatch(p)
		if i == len(main) {
			if parts != nil {
				return false
			}
			continue
		}
		if strings.Contains(strings.ToLower(p), "mmproj") {
			return false
		}
		if parts == nil {
			if len(main) != 1 {
				return false
			}
			continue
		}
		n, _ := strconv.Atoi(parts[2])
		count, _ := strconv.Atoi(parts[3])
		if i == 0 {
			prefix = parts[1]
		}
		if prefix != parts[1] || n != i+1 || count != len(main) {
			return false
		}
	}
	return size == 0
}

func copyGGUF(dir string, f File, r *bufio.Reader) error {
	h, err := r.Peek(24)
	if err != nil {
		return err
	}
	version := binary.LittleEndian.Uint32(h[4:])
	tensors := binary.LittleEndian.Uint64(h[8:])
	metadata := binary.LittleEndian.Uint64(h[16:])
	room := uint64(f.Size - 24)
	if string(h[:4]) != "GGUF" || version < 2 || version > 3 || tensors == 0 || tensors > room/24 || metadata > (room-tensors*24)/12 {
		return fmt.Errorf("invalid GGUF header in %s", f.Path)
	}
	out, err := os.OpenFile(filepath.Join(dir, f.Path), os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0644)
	if err != nil {
		return err
	}
	_, err = io.CopyN(out, r, f.Size)
	if closeErr := out.Close(); err == nil {
		err = closeErr
	}
	return err
}

// One bounded JSON line followed by the files in manifest order. The browser
// can stream a composite Blob directly from disk and report upload progress.
func (s *Server) importModel(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		jsonError(w, 405, "POST only")
		return
	}
	reader := bufio.NewReaderSize(r.Body, 128<<10)
	line, err := reader.ReadSlice('\n')
	var m importManifest
	if err != nil || json.Unmarshal(line, &m) != nil || !m.valid(r.ContentLength-int64(len(line))) {
		jsonError(w, 400, "Invalid or incomplete GGUF selection.")
		return
	}
	dest := filepath.Join(s.models, m.ID)
	conflict := func() bool {
		_, err := os.Lstat(dest)
		if !errors.Is(err, os.ErrNotExist) || s.jobs.busyLocked(m.ID) {
			jsonError(w, 409, "This model destination already exists or is unavailable.")
			return true
		}
		return false
	}
	s.jobs.mu.Lock()
	exists := conflict()
	s.jobs.mu.Unlock()
	if exists {
		return
	}
	free, err := freeBytes(s.models)
	if err != nil || free < r.ContentLength {
		jsonError(w, 507, "Cannot confirm enough free space on the drive.")
		return
	}
	tmp, err := os.MkdirTemp(s.models, ".import-")
	if err != nil {
		jsonError(w, 500, err.Error())
		return
	}
	defer os.RemoveAll(tmp)
	for _, f := range m.Files {
		if err := copyGGUF(tmp, f, reader); err != nil {
			jsonError(w, 400, err.Error())
			return
		}
	}
	data, err := json.Marshal(m)
	if err == nil {
		err = os.WriteFile(filepath.Join(tmp, "webia.json"), data, 0644)
	}
	if err != nil {
		jsonError(w, 500, err.Error())
		return
	}
	s.jobs.mu.Lock()
	defer s.jobs.mu.Unlock()
	if r.Context().Err() != nil {
		jsonError(w, http.StatusRequestTimeout, "Import cancelled.")
		return
	}
	if conflict() {
		return
	}
	if err = os.Rename(tmp, dest); err != nil {
		jsonError(w, 500, err.Error())
		return
	}
	writeJSON(w, 201, m)
}
