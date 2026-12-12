package main

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

// DownloadFile is one file to fetch into a model folder.
type DownloadFile struct {
	URL    string `json:"url"`
	Path   string `json:"path"`             // inside the model folder
	Size   int64  `json:"size,omitempty"`   // expected size, if known
	SHA256 string `json:"sha256,omitempty"` // expected hash, if known
}

// DownloadRequest asks for a model to be fetched onto the stick.
type DownloadRequest struct {
	ID       string          `json:"id"`
	Manifest json.RawMessage `json:"manifest"`
	Files    []DownloadFile  `json:"files"`
}

// Job is one download in progress (or finished).
type Job struct {
	ID      string `json:"id"`
	Model   string `json:"model"`
	State   string `json:"state"` // running, done, failed, cancelled
	Error   string `json:"error,omitempty"`
	File    string `json:"file"`
	Done    int64  `json:"done"`
	Total   int64  `json:"total"`
	Started int64  `json:"started"`

	done   atomic.Int64
	cancel context.CancelFunc
}

// Jobs keeps the downloads of this run.
type Jobs struct {
	s    *Server
	mu   sync.Mutex
	list map[string]*Job
}

func newJobs(s *Server) *Jobs { return &Jobs{s: s, list: map[string]*Job{}} }

func (j *Jobs) busy(model string) bool {
	j.mu.Lock()
	defer j.mu.Unlock()
	return j.busyLocked(model)
}

func (j *Jobs) busyLocked(model string) bool {
	for _, job := range j.list {
		if strings.EqualFold(job.Model, model) && job.State == "running" {
			return true
		}
	}
	return false
}

func (j *Jobs) snapshot() []Job {
	j.mu.Lock()
	defer j.mu.Unlock()
	out := make([]Job, 0, len(j.list))
	for _, job := range j.list {
		out = append(out, Job{
			ID: job.ID, Model: job.Model, State: job.State, Error: job.Error,
			File: job.File, Done: job.done.Load(), Total: job.Total, Started: job.Started,
		})
	}
	sort.Slice(out, func(a, b int) bool { return out[a].Started < out[b].Started })
	return out
}

func (s *Server) listJobs(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, s.jobs.snapshot())
}

func (s *Server) cancelJob(w http.ResponseWriter, r *http.Request, id string) {
	if r.Method != http.MethodDelete {
		jsonError(w, http.StatusMethodNotAllowed, "DELETE only")
		return
	}
	s.jobs.mu.Lock()
	job := s.jobs.list[id]
	s.jobs.mu.Unlock()
	if job == nil {
		jsonError(w, http.StatusNotFound, "no such download")
		return
	}
	job.cancel()
	writeJSON(w, http.StatusOK, map[string]bool{"cancelled": true})
}

func (s *Server) startDownload(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		jsonError(w, http.StatusMethodNotAllowed, "POST only")
		return
	}
	var req DownloadRequest
	if err := json.NewDecoder(io.LimitReader(r.Body, 1<<20)).Decode(&req); err != nil {
		jsonError(w, http.StatusBadRequest, "bad request: "+err.Error())
		return
	}
	if !idPattern.MatchString(req.ID) {
		jsonError(w, http.StatusBadRequest, "bad model id")
		return
	}
	if len(req.Files) == 0 || len(req.Files) > 200 {
		jsonError(w, http.StatusBadRequest, "a model needs 1 to 200 files")
		return
	}
	if len(req.Manifest) > 0 && !json.Valid(req.Manifest) {
		jsonError(w, http.StatusBadRequest, "bad manifest")
		return
	}
	var total int64
	for i, f := range req.Files {
		rel, err := safeRel(f.Path)
		if err != nil {
			jsonError(w, http.StatusBadRequest, fmt.Sprintf("%s: %v", f.Path, err))
			return
		}
		req.Files[i].Path = rel
		u, err := url.Parse(f.URL)
		if err != nil || u.Host == "" || !(u.Scheme == "https" || (s.allowHTTP && u.Scheme == "http")) {
			jsonError(w, http.StatusBadRequest, "downloads need an https link: "+f.URL)
			return
		}
		total += f.Size
	}
	s.jobs.mu.Lock()
	defer s.jobs.mu.Unlock()
	if s.jobs.busyLocked(req.ID) {
		jsonError(w, http.StatusConflict, "this model is already downloading")
		return
	}
	if free, err := freeBytes(s.models); err == nil && total > 0 && free > 0 && total > free {
		jsonError(w, http.StatusInsufficientStorage, fmt.Sprintf("not enough room: needs %s, %s free", human(total), human(free)))
		return
	}

	ctx, cancel := context.WithCancel(context.Background())
	job := &Job{ID: newID(), Model: req.ID, State: "running", Total: total, Started: time.Now().UnixMilli(), cancel: cancel}
	s.jobs.list[job.ID] = job

	go s.run(ctx, job, req)
	writeJSON(w, http.StatusAccepted, map[string]string{"job": job.ID})
}

func (s *Server) setJob(job *Job, f func(*Job)) {
	s.jobs.mu.Lock()
	f(job)
	s.jobs.mu.Unlock()
}

func (s *Server) run(ctx context.Context, job *Job, req DownloadRequest) {
	defer job.cancel()
	dir := filepath.Join(s.models, req.ID)
	err := func() error {
		if err := os.MkdirAll(dir, 0o755); err != nil {
			return err
		}
		var before int64
		for _, f := range req.Files {
			s.setJob(job, func(j *Job) { j.File = f.Path })
			dest := filepath.Join(dir, filepath.FromSlash(f.Path))
			if err := os.MkdirAll(filepath.Dir(dest), 0o755); err != nil {
				return err
			}
			got, err := s.fetch(ctx, f, dest, func(n int64) { job.done.Store(before + n) })
			if err != nil {
				return fmt.Errorf("%s: %w", f.Path, err)
			}
			before += got
			job.done.Store(before)
			if f.Size == 0 {
				s.setJob(job, func(j *Job) { j.Total += got })
			}
		}
		if len(req.Manifest) > 0 {
			return os.WriteFile(filepath.Join(dir, "webia.json"), req.Manifest, 0o644)
		}
		return nil
	}()
	s.setJob(job, func(j *Job) {
		switch {
		case err == nil:
			j.State = "done"
			j.File = ""
		case errors.Is(err, context.Canceled):
			j.State = "cancelled"
		default:
			j.State = "failed"
			j.Error = err.Error()
		}
	})
}

// fetch downloads one file to dest, resuming a .part file left by an earlier
// try, and checks the size and SHA-256 when they are known. It returns the
// file's size.
func (s *Server) fetch(ctx context.Context, f DownloadFile, dest string, progress func(int64)) (int64, error) {
	if fi, err := os.Stat(dest); err == nil && f.Size > 0 && fi.Size() == f.Size && f.SHA256 == "" {
		progress(fi.Size())
		return fi.Size(), nil // already there
	}
	part := dest + ".part"
	h := sha256.New()
	var have int64
	if fi, err := os.Stat(part); err == nil {
		// Hash what is already there so the final check covers the whole file.
		pf, err := os.Open(part)
		if err == nil {
			have, _ = io.Copy(h, pf)
			pf.Close()
		}
		if have != fi.Size() {
			have = 0
			h.Reset()
		}
	}

	req, _ := http.NewRequestWithContext(ctx, http.MethodGet, f.URL, nil)
	req.Header.Set("User-Agent", "webia-serve/"+version)
	if have > 0 {
		req.Header.Set("Range", "bytes="+strconv.FormatInt(have, 10)+"-")
	}
	resp, err := s.client.Do(req)
	if err != nil {
		return 0, err
	}
	defer resp.Body.Close()

	flags := os.O_CREATE | os.O_WRONLY
	switch {
	case resp.StatusCode == http.StatusPartialContent && have > 0:
		flags |= os.O_APPEND
	case resp.StatusCode == http.StatusOK:
		have = 0
		h.Reset()
		flags |= os.O_TRUNC
	case resp.StatusCode == http.StatusRequestedRangeNotSatisfiable && have > 0 && have == f.Size:
		// The part file is already complete.
		resp.Body.Close()
		return finish(part, dest, have, h, f)
	default:
		return 0, fmt.Errorf("the server answered %s", resp.Status)
	}

	out, err := os.OpenFile(part, flags, 0o644)
	if err != nil {
		return 0, err
	}
	n := have
	buf := make([]byte, 1<<20)
	for {
		k, rerr := resp.Body.Read(buf)
		if k > 0 {
			if _, werr := out.Write(buf[:k]); werr != nil {
				out.Close()
				return 0, werr
			}
			h.Write(buf[:k])
			n += int64(k)
			progress(n)
		}
		if rerr == io.EOF {
			break
		}
		if rerr != nil {
			out.Close()
			return 0, rerr
		}
	}
	if err := out.Close(); err != nil {
		return 0, err
	}
	return finish(part, dest, n, h, f)
}

func finish(part, dest string, n int64, h interface{ Sum([]byte) []byte }, f DownloadFile) (int64, error) {
	if f.Size > 0 && n != f.Size {
		os.Remove(part)
		return 0, fmt.Errorf("size is %d bytes, expected %d", n, f.Size)
	}
	if f.SHA256 != "" {
		if got := hex.EncodeToString(h.Sum(nil)); !strings.EqualFold(got, f.SHA256) {
			os.Remove(part)
			return 0, fmt.Errorf("checksum mismatch (got %s)", got)
		}
	}
	os.Remove(dest)
	if err := os.Rename(part, dest); err != nil {
		return 0, err
	}
	return n, nil
}

func newID() string {
	b := make([]byte, 6)
	_, _ = rand.Read(b)
	return hex.EncodeToString(b)
}

func human(n int64) string {
	const unit = 1000
	if n < unit {
		return fmt.Sprintf("%d B", n)
	}
	div, exp := int64(unit), 0
	for m := n / unit; m >= unit; m /= unit {
		div *= unit
		exp++
	}
	return fmt.Sprintf("%.1f %cB", float64(n)/float64(div), "kMGTPE"[exp])
}
