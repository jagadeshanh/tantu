#!/usr/bin/env node
// Zero-dependency Electron dev runner:
// - Watches Tailwind CSS (rebuilds src/renderer/tailwind.css)
// - Launches Electron with TANTU_DEV=1 (enables instant renderer live-reload)
// - Watches src/main/ and automatically restarts Electron on main/driver changes

const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MAIN_DIR = path.join(ROOT, 'src', 'main');
const BIN_EXT = process.platform === 'win32' ? '.cmd' : '';
const ELECTRON_BIN = path.join(ROOT, 'node_modules', '.bin', `electron${BIN_EXT}`);
const TAILWIND_BIN = path.join(ROOT, 'node_modules', '.bin', `tailwindcss${BIN_EXT}`);

const TAILWIND_ARGS = [
  '-c', 'tailwind.config.js',
  '-i', 'src/renderer/input.css',
  '-o', 'src/renderer/tailwind.css',
];

let electronProc = null;
let cssProc = null;
let restarting = false;
let shuttingDown = false;
let restartTimer = null;
const watchers = [];

function log(msg) {
  console.log(`\x1b[36m[dev]\x1b[0m ${msg}`);
}

function walkDirs(dir, out = []) {
  out.push(dir);
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) walkDirs(path.join(dir, entry.name), out);
  }
  return out;
}

function startElectron() {
  restarting = false;
  electronProc = spawn(ELECTRON_BIN, ['.'], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, TANTU_DEV: '1' },
  });

  electronProc.on('exit', (code, signal) => {
    electronProc = null;
    if (shuttingDown) return;
    if (restarting) {
      startElectron();
    } else {
      log(`Electron exited (${signal || `code ${code}`}). Stopping dev server.`);
      shutdown(code ?? 0);
    }
  });
}

function restartElectron(changedFile) {
  if (shuttingDown) return;
  clearTimeout(restartTimer);
  restartTimer = setTimeout(() => {
    log(`Main process changed (${changedFile}) — restarting Electron…`);
    if (electronProc) {
      restarting = true;
      electronProc.kill('SIGTERM');
    } else {
      startElectron();
    }
  }, 150);
}

function watchMainProcess() {
  for (const dir of walkDirs(MAIN_DIR)) {
    const w = fs.watch(dir, (_event, filename) => {
      if (!filename || !filename.endsWith('.js')) return;
      restartElectron(path.relative(ROOT, path.join(dir, filename)));
    });
    watchers.push(w);
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  clearTimeout(restartTimer);
  watchers.forEach((w) => { try { w.close(); } catch {} });
  if (cssProc) { try { cssProc.kill('SIGTERM'); } catch {} cssProc = null; }
  if (electronProc) { try { electronProc.kill('SIGTERM'); } catch {} electronProc = null; }
  process.exit(exitCode);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

// 1. Initial CSS build so first paint has up-to-date styles
log('Building Tailwind CSS…');
const initialBuild = spawnSync(TAILWIND_BIN, TAILWIND_ARGS, { cwd: ROOT, stdio: 'inherit' });
if (initialBuild.status !== 0) {
  process.exit(initialBuild.status || 1);
}

// 2. Start Tailwind watcher in background
cssProc = spawn(TAILWIND_BIN, [...TAILWIND_ARGS, '--watch'], { cwd: ROOT, stdio: 'inherit' });

// 3. Watch src/main for auto-restart, and launch Electron (which watches src/renderer)
watchMainProcess();
log('Starting Tantu in dev mode (renderer live-reload + main auto-restart)…');
startElectron();
