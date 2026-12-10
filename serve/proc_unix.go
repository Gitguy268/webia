//go:build !windows

package main

import (
	"os/exec"
	"syscall"
)

// ownGroup starts the engine in its own process group, so stopping it also stops what it started
// (colibri's launcher runs the engine as a child).
func ownGroup(cmd *exec.Cmd) { cmd.SysProcAttr = &syscall.SysProcAttr{Setpgid: true} }

func stopGroup(cmd *exec.Cmd) { _ = syscall.Kill(-cmd.Process.Pid, syscall.SIGTERM) }
