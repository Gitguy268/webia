// webia-serve is the small program on a Webia USB stick. It serves the Webia
// website and the stick's models/ folder on http://localhost:7377, downloads
// models straight onto the stick, and opens the browser. The AI itself runs in
// the browser tab; this program only moves files.
package main

import (
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"strconv"
	"syscall"
	"time"
)

// version is set at build time with -ldflags "-X main.version=...".
var version = "dev"

func main() {
	port := flag.Int("port", 7377, "port to serve on (localhost only)")
	root := flag.String("root", "", "folder that holds webia/ and models/ (default: the folder above bin/)")
	noOpen := flag.Bool("no-open", false, "don't open the browser")
	showVersion := flag.Bool("version", false, "print the version and exit")
	flag.Parse()

	if *showVersion {
		fmt.Println("webia-serve", version)
		return
	}

	dir := *root
	if dir == "" {
		dir = defaultRoot()
	}
	srv, err := NewServer(dir)
	if err != nil {
		log.Fatal(err)
	}

	ln, url, err := listen(*port, srv.root)
	if errors.Is(err, errAlreadyRunning) {
		fmt.Println("Webia is already running at", url)
		if !*noOpen {
			openBrowser(url)
		}
		return
	}
	if err != nil {
		log.Fatal(err)
	}
	srv.SetAddr(ln.Addr().String())

	fmt.Println("Webia is running at", url)
	fmt.Println("Models are kept in", srv.models)
	fmt.Println("Leave this window open while you use Webia. Close it (or press Ctrl+C) to stop.")
	if !*noOpen {
		go func() {
			time.Sleep(300 * time.Millisecond)
			openBrowser(url)
		}()
	}
	// A native engine started from the page stops with Webia (Ctrl+C or closing the window).
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM, syscall.SIGHUP)
	go func() {
		<-stop
		srv.StopEngine()
		os.Exit(0)
	}()
	hs := &http.Server{Handler: srv, ReadHeaderTimeout: 10 * time.Second}
	log.Fatal(hs.Serve(ln))
}

var errAlreadyRunning = errors.New("already running")

// listen binds 127.0.0.1 on the port, or the next free one. If Webia already
// answers on the port, it says so, so a second double-click just reopens the page.
func listen(port int, root string) (net.Listener, string, error) {
	for p := port; p < port+10; p++ {
		addr := "127.0.0.1:" + strconv.Itoa(p)
		url := "http://localhost:" + strconv.Itoa(p) + "/"
		ln, err := net.Listen("tcp", addr)
		if err == nil {
			return ln, url, nil
		}
		// The same stick already running: reopen its page. Another stick: use the next port.
		if isWebia(url, root) {
			return nil, url, errAlreadyRunning
		}
	}
	return nil, "", fmt.Errorf("ports %d to %d are all in use", port, port+9)
}

func isWebia(url, root string) bool {
	c := http.Client{Timeout: 2 * time.Second}
	resp, err := c.Get(url + "api/info")
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK || resp.Header.Get("X-Webia") == "" {
		return false
	}
	var info struct {
		Root string `json:"root"`
	}
	_ = json.NewDecoder(resp.Body).Decode(&info)
	return info.Root == root
}

// defaultRoot is the folder above the bin/ folder this program lives in, or
// the program's own folder, or the working directory when run with `go run`.
func defaultRoot() string {
	exe, err := os.Executable()
	if err == nil {
		if real, err := filepath.EvalSymlinks(exe); err == nil {
			exe = real
		}
		dir := filepath.Dir(exe)
		if filepath.Base(dir) == "bin" {
			dir = filepath.Dir(dir)
		}
		if _, err := os.Stat(filepath.Join(dir, "webia", "index.html")); err == nil {
			return dir
		}
	}
	wd, _ := os.Getwd()
	return wd
}

func openBrowser(url string) {
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "darwin":
		cmd = exec.Command("open", url)
	case "windows":
		cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	default:
		cmd = exec.Command("xdg-open", url)
	}
	if err := cmd.Start(); err != nil {
		fmt.Println("Open this address in your browser:", url)
	}
}
