// Native SSH Tunnel manager using ssh2 (no unmanaged external ssh/PuTTY processes).
// Binds strictly to 127.0.0.1 on an ephemeral local port with keepalive and guaranteed cleanup.

const net = require('net');
const fs = require('fs');
const os = require('os');
const path = require('path');

function expandHome(p) {
  if (!p) return '';
  if (p.startsWith('~/')) return path.join(os.homedir(), p.slice(2));
  return p;
}

/**
 * Opens an encrypted SSH tunnel forwarding 127.0.0.1:<ephemeral> -> dstHost:dstPort.
 * Returns { localHost, localPort, close }.
 */
async function openSshTunnel({
  sshHost,
  sshPort = 22,
  sshUser,
  sshAuthType = 'key',
  sshPassword = '',
  sshKeyPath = '',
  sshPassphrase = '',
  dstHost,
  dstPort,
  timeoutMs = 10000,
}) {
  if (!sshHost) throw new Error('SSH tunnel host is required.');
  if (!sshUser) throw new Error('SSH tunnel username is required.');
  if (!dstHost || !dstPort) throw new Error('Target database host and port are required for SSH tunnel.');

  const { Client } = require('ssh2');
  const sshClient = new Client();
  const sockets = new Set();

  const connectCfg = {
    host: sshHost,
    port: Number(sshPort) || 22,
    username: sshUser,
    readyTimeout: timeoutMs,
    keepaliveInterval: 15000,
    keepaliveCountMax: 4,
  };

  if (sshAuthType === 'key') {
    const resolvedKey = expandHome(sshKeyPath);
    if (!resolvedKey) throw new Error('SSH private key path is required for Key authentication.');
    if (!fs.existsSync(resolvedKey)) throw new Error(`SSH private key file not found: ${resolvedKey}`);
    connectCfg.privateKey = fs.readFileSync(resolvedKey);
    if (sshPassphrase) connectCfg.passphrase = sshPassphrase;
  } else {
    connectCfg.password = sshPassword || '';
  }

  await new Promise((resolve, reject) => {
    const onErr = (err) => reject(new Error(`SSH tunnel failed: ${err.message}`));
    sshClient.once('error', onErr);
    sshClient.once('ready', () => {
      sshClient.removeListener('error', onErr);
      resolve();
    });
    sshClient.connect(connectCfg);
  });

  // Create local loopback-only TCP proxy (127.0.0.1)
  const server = net.createServer((sock) => {
    sockets.add(sock);
    sock.on('close', () => sockets.delete(sock));
    sshClient.forwardOut(
      '127.0.0.1',
      sock.remotePort || 0,
      dstHost,
      Number(dstPort),
      (err, stream) => {
        if (err) {
          sock.destroy();
          return;
        }
        sock.pipe(stream).pipe(sock);
        stream.on('error', () => sock.destroy());
        sock.on('error', () => stream.destroy());
      }
    );
  });

  await new Promise((resolve, reject) => {
    server.once('error', (err) => {
      try { sshClient.end(); } catch {}
      reject(new Error(`SSH local forwarder failed: ${err.message}`));
    });
    server.listen(0, '127.0.0.1', resolve);
  });

  const addr = server.address();
  let closed = false;

  const close = async () => {
    if (closed) return;
    closed = true;
    for (const s of sockets) {
      try { s.destroy(); } catch {}
    }
    sockets.clear();
    await new Promise((r) => server.close(() => r()));
    try { sshClient.end(); } catch {}
  };

  sshClient.on('error', () => {});

  return {
    localHost: '127.0.0.1',
    localPort: addr.port,
    close,
  };
}

module.exports = { openSshTunnel, expandHome };
