#!/usr/bin/env node
'use strict';

/**
 * Interactive launcher for the compiled build.
 *
 * The CLI's options stay configurable without reading its source: this launcher
 * asks for them, remembers the answers in `launcher.config.json`, and then runs
 * the CLI with the right flags — including the proxy list, which is the setting
 * people most often need and cannot guess.
 *
 * Usage: node src/launcher.js            (menu)
 *        node src/launcher.js --help
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CONFIG = path.join(ROOT, 'launcher.config.json');
const CLI = path.join(__dirname, 'cli.js');

const defaults = {
  count: 50,
  strictProxy: false,
  proxyFile: process.env['TOKENHARBOR_PROXIES'] || 'proxies.txt',
  model: "deepseek-v4.1-flash:free",
  routerBase: 'http://localhost:20128',
  routerPassword: '123456',
  delay: 0,
};

function loadConfig() {
  try {
    return { ...defaults, ...JSON.parse(fs.readFileSync(CONFIG, 'utf8')) };
  } catch (e) {
    return { ...defaults };
  }
}

function saveConfig(cfg) {
  try {
    fs.writeFileSync(CONFIG, JSON.stringify(cfg, null, 2) + '\n');
  } catch (e) {
    console.error(`  ! could not write ${path.basename(CONFIG)}: ${e.message}`);
  }
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
// A piped answer can arrive before the next question is asked and readline drops
// lines nobody listens for, so both a TTY and `printf |` need a queue.
const inputQueue = [];
const inputWaiters = [];
rl.on('line', (line) => (inputWaiters.length ? inputWaiters.shift()(line) : inputQueue.push(line)));
const ask = (question, fallback) =>
  new Promise((resolve) => {
    const hint = fallback ? ` [${String(fallback).slice(0, 30)}${String(fallback).length > 30 ? '…' : ''}]` : '';
    process.stdout.write(`  ${question}${hint}: `);
    const done = (answer) => resolve(String(answer == null ? '' : answer).trim() || fallback || '');
    if (inputQueue.length) return done(inputQueue.shift());
    inputWaiters.push(done);
  });

// The saved delay (seconds) as CLI flags; empty when it is 0 so runs
// without a delay behave exactly as before.
const delayArgs = (cfg) => (cfg.delay > 0 ? ['--delay', String(cfg.delay)] : []);

function run(args, env = {}) {
  console.log('');
  const res = spawnSync(process.execPath, [CLI, ...args], {
    windowsHide: true,
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
  if (res.status !== 0) console.log(`  ! exited with code ${res.status}`);
}

const BANNER_LOGO = String.raw`
 ████████╗██╗  ██╗
 ╚══██╔══╝██║  ██║
    ██║   ███████║
    ██║   ██╔══██║
    ██║   ██║  ██║
    ╚═╝   ╚═╝  ╚═╝
`;

function banner() {
  const cyan = '\x1b[36m';
  const dim = '\x1b[2m';
  const bold = '\x1b[1m';
  const reset = '\x1b[0m';
  const title = 'tokenharbor-bulk-apikey';
  const tagline = "one account per key — every key proven with a live chat call";
  const lines = BANNER_LOGO.replace(/^\n/, '').replace(/\n$/, '').split('\n');
  const width = Math.max(...lines.map((l) => [...l].length), [...title].length, [...tagline].length);
  const pad = (s) => s + ' '.repeat(width - [...s].length);
  const inner = width + 4;
  console.log('');
  console.log(`${cyan}╔${'═'.repeat(inner)}╗${reset}`);
  console.log(`${cyan}║${' '.repeat(inner)}║${reset}`);
  for (const line of lines) console.log(`${cyan}║${reset}  ${bold}${pad(line)}${reset}  ${cyan}║${reset}`);
  console.log(`${cyan}║${' '.repeat(inner)}║${reset}`);
  console.log(`${cyan}║${reset}  ${pad(title)}  ${cyan}║${reset}`);
  console.log(`${cyan}║${reset}  ${dim}${pad(tagline)}${reset}  ${cyan}║${reset}`);
  console.log(`${cyan}║${' '.repeat(inner)}║${reset}`);
  console.log(`${cyan}╚${'═'.repeat(inner)}╝${reset}`);
  console.log(`  ${dim}tokenharbor-bulk-apikey contributors${reset}`);
  console.log('');
}

async function mintFlow(cfg) {
  // One question only: the README (all ten languages) promises that minting asks a
  // count and nothing else, so proxy/model stay at their settings values.
  cfg.count = parseInt(await ask('How many accounts/keys do you want (any number)', cfg.count), 10) || cfg.count;
  saveConfig(cfg);
  // The panel refuses public disposable mail domains, so the only thing the CLI
  // cannot create by itself is a mailbox it can read. Say it plainly and let the
  // user keep it in mailtrap.txt (or MAILTRAP_TOKEN) — never ask for the value.
  const tokenFile = path.join(ROOT, 'mailtrap.txt');
  const haveToken = process.env.MAILTRAP_TOKEN || (fs.existsSync(tokenFile) && fs.readFileSync(tokenFile, 'utf8').trim().length > 20);
  if (!haveToken) {
    console.log('  ! no mailbox provider configured — tokenharbor.ai answers "human check" to public');
    console.log('    disposable mail domains, so a readable mailbox is required.');
    console.log(`    Free one-time setup: mailtrap.io → Settings → API Tokens, then put the value`);
    console.log(`    in ${path.basename(tokenFile)} (one line) and run this menu again.`);
    const go = await ask('Continue without it anyway? (y/N)', 'n');
    if (!/^y/i.test(String(go))) {
      console.log('  stopped — add the file and pick "Mint keys" again');
      return;
    }
  }
  const proxyPath = path.resolve(ROOT, cfg.proxyFile);
  const havePool = fs.existsSync(proxyPath);
  if (!havePool) {
    console.log(`  ! ${cfg.proxyFile} not found — running WITHOUT a proxy (direct)`);
    console.log('    (put one exit per line there to route through proxies: http://host:port, socks5://host:port or host:port)');
  }
  run(['--auto', '--count', String(cfg.count), ...(cfg.strictProxy ? ['--strict-proxy'] : []), ...delayArgs(cfg), ...(havePool ? ['--pool', cfg.proxyFile] : [])]);
}

async function verifyFlow(cfg) {
  cfg.proxyFile = await ask('Proxy list file', cfg.proxyFile);
  saveConfig(cfg);
  run(['--verify', ...delayArgs(cfg)], { ['TOKENHARBOR_PROXIES']: cfg.proxyFile });
}

async function quotaFlow(cfg) {
  cfg.proxyFile = await ask('Proxy list file', cfg.proxyFile);
  saveConfig(cfg);
  run(['--quota', ...delayArgs(cfg)], { ['TOKENHARBOR_PROXIES']: cfg.proxyFile });
}

async function screenFlow(cfg) {
  cfg.proxyFile = await ask('Proxy list file to screen', cfg.proxyFile);
  saveConfig(cfg);
  run(['--screen', ...delayArgs(cfg)], { ['TOKENHARBOR_PROXIES']: cfg.proxyFile });
}

async function settingsFlow(cfg) {
  console.log('\n' + JSON.stringify(cfg, null, 2));
  const d = parseFloat(await ask('Delay between accounts/keys in seconds (0 = none)', cfg.delay ?? 0));
  cfg.delay = Number.isFinite(d) && d > 0 ? d : 0;
  saveConfig(cfg);
  console.log(`  delay saved: ${cfg.delay}s — it applies to minting, verify, quota, screen, and router connects`);
}

async function connectFlow(cfg) {
  const { connectKeysFile, connect9Router } = require('./connect-9router.js');
  cfg.routerBase = await ask('9Router base URL', cfg.routerBase);
  cfg.routerPassword = await ask('9Router password', cfg.routerPassword);
  saveConfig(cfg);
  console.log('');
  try {
    await connectKeysFile({ base: cfg.routerBase, password: cfg.routerPassword, delayMs: (cfg.delay || 0) * 1000 });
  } catch (e) {
    if (!/no API keys/.test(e.message)) throw e;
    console.log(`  ! ${e.message}`);
    const apiKey = await ask('Single API key to register');
    if (apiKey) await connect9Router({ base: cfg.routerBase, password: cfg.routerPassword, apiKey });
  }
}

async function connectFlowOmni(cfg) {
  const { connectKeysFile, connectOmniRoute } = require('./connect-omniroute.js');
  cfg.routerBase = await ask('OmniRoute base URL', cfg.routerBase);
  cfg.routerPassword = await ask('OmniRoute password', cfg.routerPassword);
  saveConfig(cfg);
  console.log('');
  try {
    await connectKeysFile({ base: cfg.routerBase, password: cfg.routerPassword, delayMs: (cfg.delay || 0) * 1000 });
  } catch (e) {
    if (!/no API keys/.test(e.message)) throw e;
    console.log(`  ! ${e.message}`);
    const apiKey = await ask('Single API key to register');
    if (apiKey) await connectOmniRoute({ base: cfg.routerBase, password: cfg.routerPassword, apiKey });
  }
}

async function main() {
  const cfg = loadConfig();
  if (process.argv.includes('--connect-9router')) {
    await connectFlow(cfg);
    rl.close();
    return;
  }

  if (process.argv.includes('--connect-omniroute')) {
    await connectFlowOmni(cfg);
    rl.close();
    return;
  }
  banner();
  console.log('  1) Mint keys      — create one account per key and verify each with a live chat call');
  console.log('  2) Verify keys    — re-check every key in keys.txt with a live chat call');
  console.log('  3) Screen proxies — test your proxy list for exits that reach Token Harbor');
  console.log('  4) Settings       — show settings and set the delay between accounts/keys');
  console.log('  5) Help           — CLI options and notes');
  console.log('  6) Connect to 9Router — register the keys in keys.txt with a local 9Router');
  console.log('  7) Connect to OmniRoute — register the keys in keys.txt with a local OmniRoute');
  console.log('  8) Check quota   — show the free-tier usage of every key in keys.txt');
  console.log('  q) Quit\n');
  const choice = (await ask('Choose', '1')).toLowerCase();

  if (choice === '1') await mintFlow(cfg);
  else if (choice === '2') await verifyFlow(cfg);
  else if (choice === '3') await screenFlow(cfg);
  else if (choice === '4') await settingsFlow(cfg);
  else if (choice === '5') run(['--help']);
  else if (choice === '6') await connectFlow(cfg);
  else if (choice === '7') await connectFlowOmni(cfg);
  else if (choice === '8') await quotaFlow(cfg);
  rl.close();
}

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Interactive launcher: run `node src/launcher.js` and pick a menu item.');
  process.exit(0);
}

main().catch((e) => {
  console.error('[fatal]', e.message);
  process.exit(1);
});
