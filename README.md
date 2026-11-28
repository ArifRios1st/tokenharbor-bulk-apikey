<div align="center">

```
████████╗ ██████╗ ██╗  ██╗███████╗███╗   ██╗██╗  ██╗ █████╗ ██████╗ ██████╗  ██████╗ ██████╗
╚══██╔══╝██╔═══██╗██║ ██╔╝██╔════╝████╗  ██║██║  ██║██╔══██╗██╔══██╗██╔══██╗██╔═══██╗██╔══██╗
   ██║   ██║   ██║█████╔╝ █████╗  ██╔██╗ ██║███████║███████║██████╔╝██████╔╝██║   ██║██████╔╝
   ██║   ██║   ██║██╔═██╗ ██╔══╝  ██║╚██╗██║██╔══██║██╔══██║██╔══██╗██╔══██╗██║   ██║██╔══██╗
   ██║   ╚██████╔╝██║  ██╗███████╗██║ ╚████║██║  ██║██║  ██║██║  ██║██║  ██║╚██████╔╝██║  ██║
   ╚═╝    ╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝
```

# tokenharbor-bulk-apikey

**Bulk-create Token Harbor accounts with auto-generated API keys — OpenAI-compatible inference (DeepSeek V4.1 Flash, DeepSeek V4 Flash, MiMo V2.5, MiMo V2.6 Flash) + 9Router / OmniRoute connectors.**

[![Node](https://img.shields.io/badge/Node-%E2%89%A518-3DA639?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencies-1%20(browser%20only)-blue?style=for-the-badge)](#)
[![License](https://img.shields.io/badge/license-MIT-6ea8fe?style=for-the-badge)](LICENSE)
[![Models](https://img.shields.io/badge/free%20models-4-412991?style=for-the-badge)](https://tokenharbor.ai/pricing)
[![9Router](https://img.shields.io/badge/9Router-connector-8B5CF6?style=for-the-badge)](#-connect-to-9router)
[![OmniRoute](https://img.shields.io/badge/OmniRoute-connector-8B5CF6?style=for-the-badge)](#-connect-to-omniroute)

[🛠 Quick start](#-quick-start) · [🎁 Free tier](#-free-tier--how-much-you-get) · [🤖 Models](#-models--all-4-of-them) · [🧪 Use the API](#-how-to-use-the-api) · [✅ Verified](#-verified-working--every-key-is-tested) · [🧭 How it works](#-how-it-works) · [🔌 9Router](#-connect-to-9router) · [🔌 OmniRoute](#-connect-to-omniroute) · [⚙️ Options](#️-cli-options) · [🛰️ Proxies](#️-behind-a-proxy) · [🐞 Issues](#-issues)

</div>

<div align="center">

**English** · [Türkçe](README.tr.md) · [中文](README.cn.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

</div>

---

## ✨ Why this exists

Token Harbor is a Next.js panel (Supabase auth) whose free tier is **percentage based**: a
personal **7-day window** starts with your first free request and consumes a share of the
list price, not a fixed request count. Sign-up is e-mail + password with a **Cloudflare
Turnstile widget** and a per-network limit — one network means one account — so a bulk run is
really "one fresh exit per account".

Two gates sit after sign-up and both are easy to miss: the API answers
`403 email_verification_required` until the link from the sign-up mail is opened, and every
`:free` route answers `403 free_models_disabled` until the free-models consent is enabled —
and that consent endpoint **validates the text the client showed** (`shown_text`), so a bare
`{"free_models_enabled":true}` answers `400 reload_and_retry`. This CLI does all of it,
reads the Next.js action ids and the consent text from the live page on every run, and only
writes keys that pass a live chat-200.

## 🎁 Free tier — how much you get

| What | Value |
| --- | --- |
| Free models | **4** — DeepSeek V4.1 Flash, DeepSeek V4 Flash, MiMo V2.5, MiMo V2.6 Flash (`:free` suffix) |
| Allowance | **percentage of list price**, no fixed request count (measured: still `0%` after ~25 calls) |
| Window | **personal 7 days**, starts with your first free request (`x-th-free-resets` header) |
| Account rate limit | **60 req/min**, **1,800 req/h** |
| IP rate limit | **100 req/min**, **3,000 req/h** (over-rate answers `429`, or HTTP `200` with an `error` body, and names the wait time) |
| Concurrency | not capped |
| Paid models | 70+ (Claude, Grok, GLM, MiMo Pro …) — they need credits; a zero-balance account answers `402` |
| Card required | **No** |
| Phone required | **No** |
| Captcha | **Cloudflare Turnstile** on sign-up — `src/solver.js` mints a real token in an offscreen Chrome through the same exit |
| E-mail verification | **required** — the CLI opens the link and follows the `307` to `?verify=success` |
| The unit that scales | **one account = one key** → `--count N` is really "N accounts from N networks" |

Headers worth logging: `x-th-plan`, `x-th-free-used-pct`, `x-th-free-resets`,
`x-th-upstream-model`, `x-th-route-decision`.

## 🤖 Models — all 4 of them

| Model id | Notes |
| --- | --- |
| `deepseek-v4.1-flash:free` | the default; answers PONG in ~9-11 s |
| `deepseek-v4-flash:free` | fallback model the CLI also tries in the live gate |
| `mimo-v2.5:free` | MiMo family |
| `mimo-v2.6-flash:free` | fastest of the four |

The endpoint serves **78 model ids** in total (`GET /v1/models` with any valid key); the four
above are the ones that work without credits. Tools/function calling work on the free routes:
a `get_time` schema comes back as a real `tool_calls` array.

## 🧪 How to use the API

```bash
curl https://tokenharbor.ai/v1/chat/completions \
  -H "Authorization: Bearer $TOKENHARBOR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"deepseek-v4.1-flash:free","messages":[{"role":"user","content":"hi"}]}'
```

```python
from openai import OpenAI

client = OpenAI(base_url="https://tokenharbor.ai/v1", api_key="YOUR_KEY")
print(client.chat.completions.create(
    model="deepseek-v4.1-flash:free",
    messages=[{"role": "user", "content": "hi"}],
).choices[0].message.content)
```

## 🚀 One command

```bash
npm start            # menu → "Mint keys" → how many → done
```

`npm start` opens the launcher, **1) Mint keys** asks a count and nothing else, then the CLI
creates one account per key, verifies each one with a live chat call and writes the survivors
to `keys.txt`.

## 🛠 Quick start

```bash
git clone https://github.com/F0Rextasy/tokenharbor-bulk-apikey.git
cd tokenharbor-bulk-apikey
npm install
echo "YOUR_MAILTRAP_TOKEN" > mailtrap.txt   # REQUIRED — see the warning below
npm start            # menu → 1) Mint keys → how many → done
```

> **Without `mailtrap.txt` the mint cannot work at all.** Token Harbor refuses every public
> mailbox domain, so nothing can read the verification link and every account would stall at
> `403 email_verification_required`. There is no fallback: get a free token first.

**The Mailtrap token is the only setup step.** Token Harbor
accepts a mail domain that looks like a real inbound-mail host and answers "complete the human
check" to public disposable domains (for those it does not even render the widget), so the CLI
needs a mailbox it can read. Free tier is enough: create an account at
[mailtrap.io](https://mailtrap.io) → **Settings → API Tokens**, then write that value into
`mailtrap.txt` next to `package.json` (one line), or export `MAILTRAP_TOKEN`. The launcher
checks it and tells you if it is missing — it never asks for the value itself.

Without the token the CLI still tries the public mail rails first, and every account stops at
the panel's human-check wall — that is why the file is required, not optional.

## ✅ Verified working — every key is tested

A key is written to `keys.txt` only after, at mint time:

- a live `chat-200` on a `:free` model, and
- **two different prompts** answering 200 with non-empty and **different** content.

Measured end to end (`node src/cli.js --auto --count 1 --pool proxies.txt`):

```
[1/1] mailbox th-…@inbound-mailtrap.io (mailtrap)
   precheck 200 · human check no
   signup 200 · session ok
   activity /dashboard 200
   consent text live (1464 chars)
   consent 200
   verify 307 https://tokenharbor.ai/dashboard?verify=success
   activity /dashboard 200
   activity /dashboard/api-keys 200
   key 201
   activity /dashboard/api-keys 200
   free-tier unlocked=false activated=false exhausted=false rpm_limit=1000000 req_used=0 used_pct=0
   account saved to accounts.txt
  ✔ thk_live_… saved to keys.txt (1/1)
done
```

Re-check any time with `npm start` → **2) Verify keys** (`node src/cli.js --verify`); dead
keys move to `keys-dead.txt`, a key whose live gate could not complete (e.g. the network hit a
rate limit) lands in `keys-unverified.txt` so the account is never lost.

## 🧭 How it works

1. **Mailbox** — a fresh inbox per account on your Mailtrap account (`mailtrap.txt`); public
   mail.tm / mail.gw are the fallback rails.
2. **Sign-up** — the Next.js server-action ids (`next-action`, `$ACTION_KEY`,
   `x-deployment-id`) are read from the live page every run, so a panel redeploy does not break
   the CLI; the device fingerprint, the timezone and the age confirmation travel with the
   request, and the timezone is measured from the exit, not from your machine. If Cloudflare
   answers the login page with its edge challenge (`Just a moment...`, common on VPN/datacenter
   exits), the rest of the mint runs inside a real Chrome on the same exit: every request
   (discover, signup, consent, verify, keys, live gate) goes through the browser's own fetch,
   because the clearance
   cookie alone is not enough — `cf_clearance` is bound to the solving browser's TLS
   fingerprint, and Node requests stay challenged even with a valid cookie in the jar.
   For SOCKS exits with a username, Chrome goes through a localhost forwarding
   proxy (`src/local-proxy.js`) instead of talking SOCKS itself, because Chrome's
   SOCKS5-auth handling hangs.
3. **Human check** — when the panel renders the widget, the sign-up is replayed in a real browser
   (`src/solver.js`, `puppeteer-core` + the Chrome or Brave already installed, or the path in
   `BRAVE_PATH` / `CHROME_PATH`; `--enable-automation` is suppressed on purpose), the checkbox
   is clicked with the mouse, and that browser's session cookies are handed back to the CLI.
   A widget that reports "Verification failed" is reset (via the Turnstile API when available,
   otherwise by clicking it) and retried; if the automated tries still fail, the run waits up
   to 2 minutes for a human to solve the challenge in the browser window instead of failing
   the account (`--headless` runs skip that wait).
4. **Free-models consent** — `POST /api/me/privacy` with the consent text read live from the
   dashboard: the consent sentences in the dashboard JS chunk plus the model list from
   `GET /api/me/free-tier`, assembled exactly like the browser modal's `innerText`
   (`src/consent-text.txt` is only the fallback when the live read fails).
   `screen: "consent_modal"`, `path: "/dashboard"`. This runs before the e-mail
   verification, the way the browser does it. Right after sign-up, the CLI also sends the
   dashboard's page-view beacon (`POST /api/auth/activity?page=%2Fdashboard`).
5. **E-mail verification** — the link from the mailbox is opened; the token is consumed
   server-side and answers `307 → /dashboard?verify=success`. The dashboard beacon fires
   again after the verification landing, the way the browser does it.
6. **Key + live gate** — activity beacons (`POST /api/auth/activity?page=%2Fdashboard%2Fapi-keys`)
   before and after `POST /api/keys`. The account login (`email:password`) is saved to
   `accounts.txt` as soon as the key exists, so the account can be opened manually in a
   browser even if the live gate fails. The free tier is then read once
   (`GET /api/me/free-tier`) and logged in one line, so a minted account's rate-limit state
   is visible before the gate runs. Then two different prompts must both answer 200 with
   different content before the key is written.

## ⚙️ CLI options

```bash
node src/cli.js --auto --count 5             # five accounts → five keys
node src/cli.js --auto --count 5 --pool proxies.txt
node src/cli.js --verify                     # live-check keys.txt, dead ones → keys-dead.txt
node src/cli.js --screen --pool proxies.txt  # which exits reach the panel at all
node src/cli.js --models                     # the free model list (needs a key)
node src/cli.js --help
```

| flag | meaning |
| --- | --- |
| `--count <n>` | accounts (and keys) to create, default 1 |
| `--pool <file>` | proxy list, one exit per line (`http://host:port`, `socks5://user:pass@host:port`, `host:port`); inline `#` comments are fine |
| `--headless` | run the fallback browser headless (default: off-screen window, which is what the captcha expects) |
| `--verbose` | show the local proxy's per-connection log (`+conn` / `upstream ok` / `-conn`); without it only the outcome lines show |
| `--screen` | test the pool against the panel and print live / challenged (cloudflare) / dead per exit; challenged exits can still mint, the mint runs in Chrome on them |
| `--verify` | live-verify `keys.txt`; dead keys are written to `keys-dead.txt` |
| `--quota` | show the free-tier usage (`x-th-free-used-pct`) and reset time of every key in `keys.txt` |
| `--delay <s>` | pause between accounts (mint) and between keys/exits (verify, quota, screen) |
| `--models` | print the free model ids |
| `--strict-proxy` | never send a direct request: the live gate must also go through the pool (env `TOKENHARBOR_STRICT=1` does the same) |

A dying exit never costs an account: sign-up and the live gate both retry on other pool lines,
and a rate limit (a `429`, or a `200` whose body carries `rate_limit_exceeded`) waits the time the panel names.
The gate logs the panel's rate-limit message with the wait, so the scope it names (per-IP, per-key,
per-account) shows in the log instead of a bare "rate limited".

If the browser pre-solve is slow, find out whether it is the exit or the code before tuning
anything:

```bash
node scripts/diag-browser-proxy.js --pool proxies.txt [--exit 0]
```

It reads a real pool line (parsed exactly like the CLI does), times the raw fetch over
that proxy stage by stage, then the browser through the same exit (hostname, resolved
IPv4, and `--disable-http2`), then the browser direct, and prints a verdict naming the
slow part. Credentials in the pool line are used and never printed.

If the mint reaches the live gate but the chat call times out, test a saved key
directly — it also tells you whether the key itself is live:

```bash
node scripts/diag-chat-gate.js --pool proxies.txt [--exit 0] [--timeout 300]
```

It opens the same browser client the mint uses, calls `/v1/chat/completions`
with the gate's exact prompt, and streams the response body, logging when the
headers arrive, when each chunk arrives, and whether the stream ever ends —
so a slow model, a trickling stream, and a stuck endpoint look different.
The key is read from `keys-unverified.txt` (fallback `keys.txt`) and never printed.

## 🛰️ Behind a proxy

The CLI runs **direct** by default. Put one exit per line in `proxies.txt` (the launcher picks
it up automatically) or pass `--pool`:

```text
http://127.0.0.1:8080
socks5://user:pass@10.0.0.5:1080
10.0.0.5:8080
```

Optional — recommended at scale: the panel limits sign-ups **per network**, so one fresh exit
per account keeps a larger run healthy. Mail is read from your Mailtrap account directly (a
mail provider is not the panel), so a slow exit cannot break the mailbox step.

## 📄 Files

| Path | What |
| --- | --- |
| `keys.txt` | verified keys, one per line (written only after the live gate) |
| `keys-dead.txt` | keys that stopped answering (from `--verify`) |
| `keys-unverified.txt` | keys whose live gate could not finish — the account exists, the key is real |
| `accounts.jsonl` | one line per account: e-mail + step results |
| `accounts.txt` | account logins (`email:password`), one per account — for manual browser login |
| `mailtrap.txt` | your Mailtrap API token (one line) |
| `proxies.txt` | optional proxy list |
| `src/cli.js` | the mint / verify / screen CLI |
| `src/launcher.js` | the menu (`npm start`) |
| `src/solver.js` | the browser half for the Turnstile widget |
| `src/consent-text.txt` | fallback consent text (the live read from the dashboard is tried first) |
| `src/connect-9router.js`, `src/connect-omniroute.js` | router connectors |

## 🔌 Connect to 9Router

```bash
node src/connect-9router.js --base http://localhost:20128 --password 123456
```

Registers one `openai-compatible` provider node (`tokenharbor`, base URL
`https://tokenharbor.ai/v1`) and one connection per key in `keys.txt`, so 9Router load-balances
across your keys. Idempotent: an existing node or connection is reused, and numbering continues
from the highest `tokenharbor-0NN` already there.

## 🔌 Connect to OmniRoute

```bash
node src/connect-omniroute.js --base http://localhost:20128 --password 123456
```

Same shape for OmniRoute (provider node + one connection per key). The launcher exposes both as
menu items **6** and **7**, and `npm run 9router` / `npm run omniroute` do the same.

## 🔑 What one key gets you

- the four `:free` models above, at 60 req/min and 1,800 req/h per account (100 req/min per IP);
- a percentage-based allowance inside a personal 7-day window (`x-th-free-resets` tells you when
  it rolls over);
- OpenAI-compatible `/v1/chat/completions` with tool calling, so any OpenAI SDK, CLI or router
  works by changing `base_url` to `https://tokenharbor.ai/v1`;
- paid models stay locked until the account has credits (`402` otherwise).

## 🐞 Issues

Open an issue with the command, the step that failed (the CLI prints `precheck / signup /
verify / consent / key / chat`) and the panel's own message. Never paste a full API key — the
last four characters are enough.

## 📄 License

MIT — see [LICENSE](LICENSE). The tool is not affiliated with Token Harbor; use it for accounts
you own and respect the panel's terms.
