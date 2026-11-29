package main

import (
	"archive/zip"
	"io"
	"io/fs"
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

// kitEntries are the top-level names a USB kit is made of. Models are left out:
// the new stick downloads its own.
var kitEntries = []string{
	"webia", "bin", "start.command", "start.bat", "start.sh",
	"README.md", "LICENSE", "NOTICE.md", "models/README.txt", "docs",
}

// kit streams a zip of this stick's Webia (without models), so one stick can
// make the next.
func (s *Server) kit(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		jsonError(w, http.StatusMethodNotAllowed, "GET only")
		return
	}
	w.Header().Set("Content-Type", "application/zip")
	w.Header().Set("Content-Disposition", `attachment; filename="webia-usb.zip"`)
	zw := zip.NewWriter(w)
	defer zw.Close()
	for _, name := range kitEntries {
		full := filepath.Join(s.root, filepath.FromSlash(name))
		_ = filepath.WalkDir(full, func(p string, d fs.DirEntry, err error) error {
			if err != nil {
				return nil
			}
			base := d.Name()
			if strings.HasPrefix(base, ".") && p != full {
				if d.IsDir() {
					return filepath.SkipDir
				}
				return nil
			}
			if d.IsDir() {
				return nil
			}
			rel, _ := filepath.Rel(s.root, p)
			return addToZip(zw, p, "WEBIA/"+filepath.ToSlash(rel))
		})
	}
}

func addToZip(zw *zip.Writer, src, name string) error {
	fi, err := os.Stat(src)
	if err != nil {
		return nil
	}
	hdr, err := zip.FileInfoHeader(fi)
	if err != nil {
		return err
	}
	hdr.Name = name
	hdr.Method = zip.Deflate
	// exFAT keeps no mode bits, so set them: programs and start scripts run.
	mode := fs.FileMode(0o644)
	if strings.HasPrefix(name, "WEBIA/bin/") || strings.HasSuffix(name, ".command") || strings.HasSuffix(name, ".sh") {
		mode = 0o755
	}
	hdr.SetMode(mode)
	f, err := os.Open(src)
	if err != nil {
		return nil
	}
	defer f.Close()
	out, err := zw.CreateHeader(hdr)
	if err != nil {
		return err
	}
	_, err = io.Copy(out, f)
	return err
}
