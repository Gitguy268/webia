//go:build windows

package main

import (
	"os/exec"
	"strconv"
)

func ownGroup(cmd *exec.Cmd) {}

// stopGroup ends the engine and the processes it started (/T).
func stopGroup(cmd *exec.Cmd) {
	_ = exec.Command("taskkill", "/T", "/F", "/PID", strconv.Itoa(cmd.Process.Pid)).Run()
}
