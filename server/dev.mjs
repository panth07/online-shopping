import { spawn } from 'node:child_process';

const apiProc = spawn('node', ['server/index.mjs'], {
  stdio: 'inherit',
  shell: false,
});

const viteProc = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vite'],
  {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  }
);

function shutdown(signal) {
  apiProc.kill(signal);
  viteProc.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

apiProc.on('exit', (code) => {
  if (code && code !== 0) {
    viteProc.kill();
    process.exit(code);
  }
});

viteProc.on('exit', (code) => {
  apiProc.kill();
  process.exit(code ?? 0);
});
