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

**Otomatik oluşturulan API anahtarlarıyla toplu Token Harbor hesabı oluşturun — OpenAI uyumlu çıkarım (DeepSeek V4.1 Flash, DeepSeek V4 Flash, MiMo V2.5, MiMo V2.6 Flash) + 9Router / OmniRoute bağlayıcıları.**

[![Node](https://img.shields.io/badge/Node-%E2%89%A518-3DA639?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencies-1%20(browser%20only)-blue?style=for-the-badge)](#)
[![License](https://img.shields.io/badge/license-MIT-6ea8fe?style=for-the-badge)](LICENSE)
[![Models](https://img.shields.io/badge/free%20models-4-412991?style=for-the-badge)](https://tokenharbor.ai/pricing)
[![9Router](https://img.shields.io/badge/9Router-connector-8B5CF6?style=for-the-badge)](#-connect-to-9router)
[![OmniRoute](https://img.shields.io/badge/OmniRoute-connector-8B5CF6?style=for-the-badge)](#-connect-to-omniroute)

[🛠 Hızlı başlangıç](#-quick-start) · [🎁 Ücretsiz katman](#-free-tier--how-much-you-get) · [🤖 Modeller](#-models--all-4-of-them) · [🧪 API'yi kullanma](#-how-to-use-the-api) · [✅ Doğrulandı](#-verified-working--every-key-is-tested) · [🧭 Nasıl çalışır](#-how-it-works) · [🔌 9Router](#-connect-to-9router) · [🔌 OmniRoute](#-connect-to-omniroute) · [⚙️ Seçenekler](#️-cli-options) · [🛰️ Proxy'ler](#️-behind-a-proxy) · [🐞 Sorunlar](#-issues)

</div>

<div align="center">

[English](README.md) · **Türkçe** · [中文](README.cn.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

</div>

---

## ✨ Bu neden var

Token Harbor, ücretsiz katmanı **yüzde tabanlı** olan bir Next.js panelidir (Supabase kimlik doğrulaması): kişisel bir **7 günlük pencere** ilk ücretsiz isteğinizle başlar ve sabit bir istek sayısı yerine liste fiyatının bir payını tüketir. Kayıt, e-posta + parola ve bir **Cloudflare Turnstile bileşeni** ile ağ başına bir sınırla yapılır — bir ağ bir hesap demektir — yani toplu bir çalıştırma aslında "hesap başına bir taze çıkış" demektir.

Kayıttan sonra iki kapı vardır ve ikisi de kolayca gözden kaçar: kayıt e-postasındaki bağlantı açılana kadar API `403 email_verification_required` yanıtı verir ve ücretsiz modeller onayı etkinleştirilene kadar her `:free` rotası `403 free_models_disabled` yanıtı verir — ve bu onay uç noktası **istemcinin gösterdiği metni doğrular** (`shown_text`), bu yüzden çıplak bir `{"free_models_enabled":true}` yanıtı `400 reload_and_retry` verir. Bu CLI hepsini yapar, Next.js action kimliklerini ve onay metnini her çalıştırmada canlı sayfadan okur ve yalnızca canlı bir chat-200'ü geçen anahtarları yazar.

## 🎁 Ücretsiz katman — ne kadar alırsınız

| Ne | Değer |
| --- | --- |
| Ücretsiz modeller | **4** — DeepSeek V4.1 Flash, DeepSeek V4 Flash, MiMo V2.5, MiMo V2.6 Flash (`:free` soneki) |
| Kota | **liste fiyatının yüzdesi**, sabit istek sayısı yok (ölçüldü: ~25 çağrıdan sonra hâlâ `0%`) |
| Pencere | **kişisel 7 gün**, ilk ücretsiz isteğinizle başlar (`x-th-free-resets` başlığı) |
| Hesap hız sınırı | **60 istek/dk**, **1.800 istek/sa** |
| IP hız sınırı | **100 istek/dk**, **3.000 istek/sa** (aşırı hızda `429` veya gövdesinde `error` olan HTTP `200` yanıtı verir ve bekleme süresini belirtir) |
| Eşzamanlılık | sınırlanmamış |
| Ücretli modeller | 70+ (Claude, Grok, GLM, MiMo Pro …) — kredi gerektirir; sıfır bakiyeli bir hesap `402` yanıtı verir |
| Kart gerekli | **Hayır** |
| Telefon gerekli | **Hayır** |
| Captcha | Kayıtta **Cloudflare Turnstile** — `src/solver.js` aynı çıkış üzerinden ekran dışı bir Chrome'da gerçek bir token üretir |
| E-posta doğrulaması | **gerekli** — CLI bağlantıyı açar ve `?verify=success` adresine `307` yönlendirmesini izler |
| Ölçeklenen birim | **bir hesap = bir anahtar** → `--count N` aslında "N ağdan N hesap" demektir |

Kaydetmeye değer başlıklar: `x-th-plan`, `x-th-free-used-pct`, `x-th-free-resets`,
`x-th-upstream-model`, `x-th-route-decision`.

## 🤖 Modeller — dördü de

| Model kimliği | Notlar |
| --- | --- |
| `deepseek-v4.1-flash:free` | varsayılan; PONG'u ~9-11 sn'de yanıtlar |
| `deepseek-v4-flash:free` | CLI'nin canlı kapıda da denediği yedek model |
| `mimo-v2.5:free` | MiMo ailesi |
| `mimo-v2.6-flash:free` | dördü içinde en hızlısı |

Uç nokta toplamda **78 model kimliği** sunar (geçerli herhangi bir anahtarla `GET /v1/models`); yukarıdaki dördü kredi olmadan çalışanlardır. Araçlar/fonksiyon çağırma ücretsiz rotalarda çalışır: bir `get_time` şeması gerçek bir `tool_calls` dizisi olarak döner.

## 🧪 API nasıl kullanılır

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

## 🚀 Tek komut

```bash
npm start            # menü → "Mint keys" → kaç tane → bitti
```

`npm start` başlatıcıyı açar, **1) Mint keys** bir sayı sorar ve başka bir şey sormaz, ardından CLI anahtar başına bir hesap oluşturur, her birini canlı bir sohbet çağrısıyla doğrular ve hayatta kalanları `keys.txt` dosyasına yazar.

## 🛠 Hızlı başlangıç

```bash
git clone https://github.com/F0Rextasy/tokenharbor-bulk-apikey.git
cd tokenharbor-bulk-apikey
npm install
echo "YOUR_MAILTRAP_TOKEN" > mailtrap.txt   # GEREKLİ — aşağıdaki uyarıya bakın
npm start            # menü → 1) Mint keys → kaç tane → bitti
```

> **`mailtrap.txt` olmadan oluşturma hiç çalışamaz.** Token Harbor her genel posta kutusu alan adını reddeder, bu yüzden hiçbir şey doğrulama bağlantısını okuyamaz ve her hesap `403 email_verification_required` hatasında takılır. Yedek yok: önce ücretsiz bir token alın.

**Mailtrap token'ı tek kurulum adımıdır.** Token Harbor gerçek bir gelen posta sunucusuna benzeyen bir posta alan adını kabul eder ve genel tek kullanımlık alan adlarına "insan doğrulamasını tamamlayın" yanıtı verir (onlar için bileşeni hatta oluşturmaz), bu yüzden CLI'nin okuyabildiği bir posta kutusuna ihtiyacı vardır. Ücretsiz katman yeterlidir: [mailtrap.io](https://mailtrap.io) adresinde bir hesap oluşturun → **Settings → API Tokens**, ardından bu değeri `package.json` yanındaki `mailtrap.txt` dosyasına yazın (tek satır) veya `MAILTRAP_TOKEN` ortam değişkenini dışa aktarın. Başlatıcı bunu kontrol eder ve eksikse size söyler — değeri asla kendisi istemez.

Token olmadan CLI yine de önce genel posta raylarını dener ve her hesap panelin insan doğrulama duvarında durur — bu yüzden dosya isteğe bağlı değil, gereklidir.

## ✅ Doğrulandı — her anahtar test edilir

Bir anahtar `keys.txt` dosyasına ancak oluşturma sırasında şunlardan sonra yazılır:

- bir `:free` modelde canlı `chat-200`, ve
- **iki farklı istem** 200 yanıtı verip boş olmayan ve **farklı** içerik döndürdüğünde.

Uçtan uca ölçüm (`node src/cli.js --auto --count 1 --pool proxies.txt`):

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

İstediğiniz zaman `npm start` → **2) Verify keys** (`node src/cli.js --verify`) ile yeniden kontrol edin; ölü anahtarlar `keys-dead.txt` dosyasına taşınır, canlı kapısı tamamlanamayan bir anahtar (ör. ağ bir hız sınırına takıldı) `keys-unverified.txt` dosyasına düşer, böylece hesap asla kaybolmaz.

## 🧭 Nasıl çalışır

1. **Posta kutusu** — Mailtrap hesabınızda hesap başına taze bir gelen kutusu (`mailtrap.txt`); genel mail.tm / mail.gw yedek raylardır.
2. **Kayıt** — Next.js server-action kimlikleri (`next-action`, `$ACTION_KEY`,
   `x-deployment-id`) her çalıştırmada canlı sayfadan okunur, böylece bir panel yeniden dağıtımı CLI'yi bozmaz; cihaz parmak izi, saat dilimi ve yaş onayı istekle birlikte gider ve saat dilimi makinenizden değil çıkıştan ölçülür. Cloudflare giriş sayfasına kenar doğrulama sorusuyla (`Just a moment...`, VPN/veri merkezi çıkışlarında yaygındır) yanıt verirse, oluşturmanın geri kalanı aynı çıkışta gerçek bir Chrome içinde çalışır: her istek (discover, signup, consent, verify, keys, canlı kapı) tarayıcının kendi fetch'inden geçer, çünkü izin çerezi tek başına yeterli değildir — `cf_clearance` çözen tarayıcının TLS parmak izine bağlıdır ve Node istekleri çerez kavanozunda geçerli bir çerez olsa bile soruyla karşılaşmaya devam eder. Kullanıcı adlı SOCKS çıkışları için Chrome, SOCKS'u kendisi konuşmak yerine bir localhost yönlendirme proxy'si (`src/local-proxy.js`) üzerinden gider, çünkü Chrome'un SOCKS5-auth işleyişi takılır.
3. **İnsan doğrulaması** — panel bileşeni oluşturduğunda, kayıt gerçek bir tarayıcıda yeniden oynatılır
   (`src/solver.js`, `puppeteer-core` + zaten kurulu Chrome veya Brave ya da `BRAVE_PATH` / `CHROME_PATH` içindeki yol; `--enable-automation` kasıtlı olarak bastırılır), onay kutusuna fareyle tıklanır ve o tarayıcının oturum çerezleri CLI'ye geri verilir.
   "Verification failed" bildiren bir bileşen sıfırlanır (mümkünse Turnstile API'si ile, değilse üzerine tıklanarak) ve yeniden denenir; otomatik denemeler yine başarısız olursa, çalıştırma hesabı başarısız saymak yerine 2 dakikaya kadar bir insanın tarayıcı penceresinde doğrulamayı çözmesini bekler (`--headless` çalıştırmalar bu beklemeyi atlar).
4. **Ücretsiz modeller onayı** — onay metni panodan canlı okunarak `POST /api/me/privacy`: pano JS parçasındaki onay cümleleri artı `GET /api/me/free-tier` adresinden model listesi, tam olarak tarayıcı modalının `innerText` değeri gibi birleştirilir (`src/consent-text.txt` yalnızca canlı okuma başarısız olursa yedektir). `screen: "consent_modal"`, `path: "/dashboard"`. Bu, tarayıcının yaptığı gibi e-posta doğrulamasından önce çalışır. Kaydın hemen ardından CLI ayrıca panonun sayfa görüntüleme işaretini gönderir (`POST /api/auth/activity?page=%2Fdashboard`).
5. **E-posta doğrulaması** — posta kutusundaki bağlantı açılır; token sunucu tarafında tüketilir ve `307 → /dashboard?verify=success` yanıtı verir. Pano işareti doğrulama inişinden sonra tekrar ateşlenir, tıpkı tarayıcının yaptığı gibi.
6. **Anahtar + canlı kapı** — `POST /api/keys` öncesinde ve sonrasında etkinlik işaretleri (`POST /api/auth/activity?page=%2Fdashboard%2Fapi-keys`). Hesap girişi (`email:password`) anahtar var olur olmaz `accounts.txt` dosyasına kaydedilir, böylece canlı kapı başarısız olsa bile hesap tarayıcıda elle açılabilir. Ardından ücretsiz katman bir kez okunur (`GET /api/me/free-tier`) ve tek satırda kaydedilir, böylece oluşturulan hesabın hız sınırı durumu kapı çalışmadan önce görünür. Ardından anahtar yazılmadan önce iki farklı istemin ikisi de farklı içerikle 200 yanıtı vermelidir.

## ⚙️ CLI seçenekleri

```bash
node src/cli.js --auto --count 5             # beş hesap → beş anahtar
node src/cli.js --auto --count 5 --pool proxies.txt
node src/cli.js --verify                     # keys.txt dosyasını canlı kontrol et, ölüler → keys-dead.txt
node src/cli.js --screen --pool proxies.txt  # hangi çıkışlar panele hiç ulaşabiliyor
node src/cli.js --models                     # ücretsiz model listesi (bir anahtar gerektirir)
node src/cli.js --help
```

| bayrak | anlamı |
| --- | --- |
| `--count <n>` | oluşturulacak hesap (ve anahtar) sayısı, varsayılan 1 |
| `--pool <file>` | proxy listesi, satır başına bir çıkış (`http://host:port`, `socks5://user:pass@host:port`, `host:port`); satır içi `#` yorumları sorun değil |
| `--headless` | yedek tarayıcıyı başsız çalıştır (varsayılan: captcha'nın beklediği ekran dışı pencere) |
| `--verbose` | yerel proxy'nin bağlantı başına günlüğünü göster (`+conn` / `upstream ok` / `-conn`); olmadan yalnızca sonuç satırları görünür |
| `--screen` | havuzu panele karşı test et ve her çıkış için canlı / doğrulama sorulu (cloudflare) / ölü yazdır; doğrulama sorulu çıkışlar yine de oluşturabilir, oluşturma onlarda Chrome içinde çalışır |
| `--verify` | `keys.txt` dosyasını canlı doğrula; ölü anahtarlar `keys-dead.txt` dosyasına yazılır |
| `--quota` | `keys.txt` içindeki her anahtarın ücretsiz katman kullanımını (`x-th-free-used-pct`) ve sıfırlanma zamanını göster |
| `--delay <s>` | hesaplar arasında (mint) ve anahtarlar/çıkışlar arasında (verify, quota, screen) bekle |
| `--models` | ücretsiz model kimliklerini yazdır |
| `--strict-proxy` | asla doğrudan istek gönderme: canlı kapı da havuzdan geçmelidir (`TOKENHARBOR_STRICT=1` ortam değişkeni aynısını yapar) |

Ölen bir çıkış bir hesaba asla mal olmaz: kayıt ve canlı kapı ikisi de diğer havuz satırlarında yeniden dener ve bir hız sınırı (`429` veya gövdesinde `rate_limit_exceeded` taşıyan bir `200`) panelin belirttiği süre kadar bekler. Kapı, panelin hız sınırı mesajını bekleme süresiyle birlikte kaydeder, böylece belirttiği kapsam (IP başına, anahtar başına, hesap başına) çıplak bir "hız sınırlı" yerine günlükte görünür.

Tarayıcı ön çözümü yavaşsa, herhangi bir ayar yapmadan önce bunun çıkıştan mı koddan mı kaynaklandığını öğrenin:

```bash
node scripts/diag-browser-proxy.js --pool proxies.txt [--exit 0]
```

Gerçek bir havuz satırını okur (tam CLI'nin yaptığı gibi ayrıştırılır), o proxy üzerinden ham fetch'i aşama aşama zamanlar, ardından aynı çıkış üzerinden tarayıcıyı (ana makine adı, çözülen IPv4 ve `--disable-http2`), sonra doğrudan tarayıcıyı zamanlar ve yavaş kısmı adlandıran bir karar yazdırır. Havuz satırındaki kimlik bilgileri kullanılır ve asla yazdırılmaz.

Oluşturma canlı kapıya ulaşıp sohbet çağrısı zaman aşımına uğrarsa, kaydedilmiş bir anahtarı doğrudan test edin — anahtarın kendisinin canlı olup olmadığını da söyler:

```bash
node scripts/diag-chat-gate.js --pool proxies.txt [--exit 0] [--timeout 300]
```

Oluşturmanın kullandığı aynı tarayıcı istemcisini açar, kapının tam istemiyle `/v1/chat/completions` adresini çağırır ve yanıt gövdesini akıtarak başlıkların ne zaman geldiğini, her parçanın ne zaman geldiğini ve akışın hiç bitip bitmediğini kaydeder — böylece yavaş bir model, damlayan bir akış ve takılı bir uç nokta farklı görünür. Anahtar `keys-unverified.txt` dosyasından okunur (yedek `keys.txt`) ve asla yazdırılmaz.

## 🛰️ Proxy arkasında

CLI varsayılan olarak **doğrudan** çalışır. `proxies.txt` dosyasına satır başına bir çıkış koyun (başlatıcı bunu otomatik olarak alır) veya `--pool` geçin:

```text
http://127.0.0.1:8080
socks5://user:pass@10.0.0.5:1080
10.0.0.5:8080
```

İsteğe bağlı — ölçekte önerilir: panel kayıtları **ağ başına** sınırlar, bu yüzden hesap başına bir taze çıkış daha büyük bir çalıştırmayı sağlıklı tutar. Posta doğrudan Mailtrap hesabınızdan okunur (posta sağlayıcısı panel değildir), bu yüzden yavaş bir çıkış posta kutusu adımını bozamaz.

## 📄 Dosyalar

| Yol | Ne |
| --- | --- |
| `keys.txt` | doğrulanmış anahtarlar, satır başına bir tane (yalnızca canlı kapıdan sonra yazılır) |
| `keys-dead.txt` | yanıt vermeyi bırakan anahtarlar (`--verify` sonucu) |
| `keys-unverified.txt` | canlı kapısı tamamlanamayan anahtarlar — hesap var, anahtar gerçek |
| `accounts.jsonl` | hesap başına bir satır: e-posta + adım sonuçları |
| `accounts.txt` | hesap girişleri (`email:password`), hesap başına bir tane — elle tarayıcı girişi için |
| `mailtrap.txt` | Mailtrap API token'ınız (tek satır) |
| `proxies.txt` | isteğe bağlı proxy listesi |
| `src/cli.js` | oluşturma / doğrulama / tarama CLI'si |
| `src/launcher.js` | menü (`npm start`) |
| `src/solver.js` | Turnstile bileşeni için tarayıcı tarafı |
| `src/consent-text.txt` | yedek onay metni (önce panodan canlı okuma denenir) |
| `src/connect-9router.js`, `src/connect-omniroute.js` | yönlendirici bağlayıcıları |

## 🔌 9Router'a bağlan

```bash
node src/connect-9router.js --base http://localhost:20128 --password 123456
```

Bir `openai-compatible` sağlayıcı düğümü (`tokenharbor`, temel URL
`https://tokenharbor.ai/v1`) ve `keys.txt` içindeki her anahtar için bir bağlantı kaydeder, böylece 9Router anahtarlarınız arasında yük dengeler. Idempotenttir: mevcut bir düğüm veya bağlantı yeniden kullanılır ve numaralandırma orada zaten bulunan en yüksek `tokenharbor-0NN` değerinden devam eder.

## 🔌 OmniRoute'a bağlan

```bash
node src/connect-omniroute.js --base http://localhost:20128 --password 123456
```

OmniRoute için aynı yapı (sağlayıcı düğümü + anahtar başına bir bağlantı). Başlatıcı ikisini de **6** ve **7** menü öğeleri olarak sunar ve `npm run 9router` / `npm run omniroute` aynısını yapar.

## 🔑 Bir anahtar size ne kazandırır

- yukarıdaki dört `:free` model, hesap başına 60 istek/dk ve 1.800 istek/sa (IP başına 100 istek/dk);
- kişisel 7 günlük bir pencere içinde yüzde tabanlı bir kota (`x-th-free-resets` ne zaman yenileneceğini söyler);
- araç çağırmalı OpenAI uyumlu `/v1/chat/completions`, böylece herhangi bir OpenAI SDK'sı, CLI'si veya yönlendiricisi `base_url` değerini `https://tokenharbor.ai/v1` olarak değiştirerek çalışır;
- ücretli modeller hesabın kredisi olana kadar kilitli kalır (aksi halde `402`).

## 🐞 Sorunlar

Komut, başarısız olan adım (CLI `precheck / signup /
verify / consent / key / chat` yazdırır) ve panelin kendi mesajıyla bir sorun açın. Tam bir API anahtarını asla yapıştırmayın — son dört karakter yeterlidir.

## 📄 Lisans

MIT — bkz. [LICENSE](LICENSE). Araç Token Harbor ile bağlantılı değildir; sahip olduğunuz hesaplar için kullanın ve panelin koşullarına saygı gösterin.