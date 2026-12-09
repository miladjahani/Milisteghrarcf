<p align="center">
  <a href="https://github.com/miladjahani/Milisteghrarcf/stargazers"><img src="https://img.shields.io/badge/%E2%98%85_STAR-84cc16?style=for-the-badge&labelColor=0b140b&logo=github&logoColor=white" alt="Star this repository" /></a>
  <a href="https://github.com/miladjahani/Milisteghrarcf/fork"><img src="https://img.shields.io/badge/FORK-84cc16?style=for-the-badge&labelColor=0b140b&logo=github&logoColor=white" alt="Fork" /></a>
  <a href="https://github.com/miladjahani/Milisteghrarcf/issues"><img src="https://img.shields.io/badge/ISSUES-84cc16?style=for-the-badge&labelColor=0b140b" alt="Issues" /></a>
  <a href="https://github.com/miladjahani/Milisteghrarcf/releases"><img src="https://img.shields.io/badge/RELEASES-84cc16?style=for-the-badge&labelColor=0b140b&logo=rocket&logoColor=white" alt="Releases" /></a>
</p>

> [!NOTE]
> **این مخزن یک آینه (mirror) است.** توسعهٔ فعال در **[miliconfigpro-v1](https://github.com/miladjahani/miliconfigpro-v1)** انجام می‌شود. برای آخرین نسخه، مستندات، انتشارها و گزارش مشکلات به همان مخزن مراجعه کنید.
>
> **This repository is a mirror.** Active development continues in **[miliconfigpro-v1](https://github.com/miladjahani/miliconfigpro-v1)**.

<div align="center">

# ⚡ میلی‌کانفیگ پرو

### پنل حرفه‌ای مدیریت، استقرار و توزیع کانفیگ روی Cloudflare Workers

**بدون Supabase • بک‌اند کامل روی Workers + D1 • همه‌چیز در یک مخزن**

[![GitHub Stars](https://img.shields.io/github/stars/miladjahani/miliconfigpro-v1?style=for-the-badge&logo=github&color=f1c40f&labelColor=1a1a2e)](https://github.com/miladjahani/miliconfigpro-v1/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/miladjahani/miliconfigpro-v1?style=for-the-badge&logo=github&color=3498db&labelColor=1a1a2e)](https://github.com/miladjahani/miliconfigpro-v1/network/members)
[![GitHub Last Commit](https://img.shields.io/github/last-commit/miladjahani/miliconfigpro-v1?style=for-the-badge&logo=git&color=e67e22&labelColor=1a1a2e)](https://github.com/miladjahani/miliconfigpro-v1/commits/main)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=for-the-badge&logo=cloudflare&labelColor=1a1a2e)](https://workers.cloudflare.com)
[![D1 Database](https://img.shields.io/badge/Cloudflare-D1-8b5cf6?style=for-the-badge&logo=cloudflare&labelColor=1a1a2e)](https://developers.cloudflare.com/d1/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=for-the-badge&logo=typescript&labelColor=1a1a2e)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react&labelColor=1a1a2e)](https://react.dev)

[⭐ ستاره بدهید](https://github.com/miladjahani/miliconfigpro-v1/stargazers) · [🍴 فورک کنید](https://github.com/miladjahani/miliconfigpro-v1/fork) · [🐞 گزارش باگ](https://github.com/miladjahani/miliconfigpro-v1/issues/new) · [🚀 استقرار سریع](#-شروع-سریع)

[![Deploy Pages](https://github.com/miladjahani/miliconfigpro-v1/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/miladjahani/miliconfigpro-v1/actions/workflows/deploy-pages.yml)
[![R2 Ready](https://img.shields.io/badge/R2-Ready%20(free%20tier)-f38020?style=flat-square&labelColor=1a1a2e&logo=cloudflare)](https://developers.cloudflare.com/r2/)
[![Smart Placement](https://img.shields.io/badge/Smart%20Placement-ON-8b5cf6?style=flat-square&labelColor=1a1a2e)](https://developers.cloudflare.com/workers/configuration/smart-placement/)

</div>

---

<div align="center">

<a href="https://github.com/miladjahani/miliconfigpro-v1">
  <img src="https://img.shields.io/badge/%F0%9F%8C%9F-%20اگر%20این%20پروژه%20به%20دردتان%20خورد%20ستاره%20بدهید-f1c40f?style=flat-square&labelColor=2d2d44" alt="Star us"/>
</a>
&nbsp;
<a href="https://github.com/miladjahani/miliconfigpro-v1/fork">
  <img src="https://img.shields.io/badge/🍴-فورک%20و%20استقرار%20خودتان-3498db?style=flat-square&labelColor=2d2d44" alt="Fork"/>
</a>
&nbsp;
<a href="https://deploy.workers.cloudflare.com/?url=https://github.com/miladjahani/miliconfigpro-v1">
  <img src="https://img.shields.io/badge/☁️-Deploy%20to%20Cloudflare-f38020?style=flat-square&labelColor=2d2d44" alt="Deploy to Cloudflare"/>
</a>

</div>

---

## 🎯 این چیست؟

میلی‌کانفیگ پرو یک **پنل تحت وب** برای مدیریت کامل زیرساخت کانفیگ شما روی کلودفلر است:

- 🚀 **استقرار ورکر با یک کلیک** — edgetunnel و سورس اختصاصی، با ساخت خودکار KV و UUID
- 👥 **کاربران اختصاصی برای هر ورکر** — هر کاربر ساب، کشور IP، فرگمنت، سقف حجم و تنظیمات منحصربه‌فرد خودش را دارد
- 🧠 **موتور پارسر جهانی** — هر فرمت سابی (base64، sing-box JSON، Clash YAML، حتی HTML) را می‌خواند؛ چند لینک همزمان merge و dedupe می‌شوند
- 🌍 **IP واقعی هر کشور، زنده** — متصل به اکوسیستم EDT (`ipdb.api.030101.xyz`) + بانک‌های Cloudflare رسمی و TheSpeedX
- 📶 **اسکنر و بهینه‌ساز** — پینگ TCP واقعی، تست سرعت، حذف نودهای مرده و ساب بهینه‌شده
- 💉 **تزریق IP و پروکسی** — IP ثابت ورود، زنجیره HTTP/SOCKS5، فرگمنت دقیق برای اپراتورهای ایران، WARP و دور زدن تحریم (جمنی/OpenAI)
- 📱 **افزودن یک‌کلیکی به کلاینت** — v2rayNG، Clash Meta، sing-box، Hiddify، Streisand با QR کد و صفحهٔ وضعیت عمومی
- 🤖 **ربات تلگرام اپ‌مانند** — کیبورد دائمی، صفحات تک‌پیامی، ویزارد استقرار، جست‌وجو، فضای اختصاصی هر کاربر و هشدارهای لحظه‌ای مصرف
- 📊 **سهمیه‌بندی** — سقف گیگ ماهانه، سقف درخواست، حد دستگاه همزمان، انقضا و ریست دوره‌ای برای هر کاربر
- 💡 **راهنمای زنده** — اولین کلیک روی هر دکمه، خودش را توضیح می‌دهد
- 📦 **R2 رایگان خودکار** — با هر استقرار، باکت R2 ساخته و متصل می‌شود (۱۰ گیگ رایگان + egress صفر)
- ⚙️ **gRPC/XHTTP بدون دردسر** — موقع استقرار، gRPC و WebSockets روی همهٔ زون‌ها خودکار روشن می‌شوند
- ⚡ **سرعت** — فایل‌های استاتیک مستقیم از CDN لبه (بدون اجرای ورکر)، Smart Placement کنار D1، کش immutable یک‌ساله

---

## 🗺️ معماری

```mermaid
flowchart LR
    A[React + Vite SPA] -->|/api/*| B[Cloudflare Worker]
    B --> C[(D1 Database)]
    B --> D[KV ورکرهای مستقر]
    B -->|Cloudflare API| E[استقرار ورکر + KV]
    B -->|زنده| F[EDT / IPDB / GitHub IP Banks]
    E --> G[edgetunnel / سورس اختصاصی]
    G --> H[ساب‌لینک کاربران]
```

| لایه | تکنولوژی | محل |
|---|---|---|
| فرانت‌اند | React 18 + Vite + Tailwind + shadcn | `src/` |
| بک‌اند | Cloudflare Worker (TypeScript) | `worker/` |
| دیتابیس | Cloudflare D1 (SQLite) | `d1/schema.sql` |
| موتور پارسر | universal multi-format | `worker/parser.ts` |
| استقرار ورکر | Cloudflare REST API | `worker/deploy.ts` |

---

## 🚀 شروع سریع

### راه اول — استقرار با Cloudflare Builds (پیشنهادی)

1. مخزن را **فورک** کنید
2. در Cloudflare یک Worker جدید بسازید و به فورک خود وصل کنید
3. Build command و Deploy command را روی `sh ./scripts/deploy.sh` قرار دهید

دیگر نیازی به ساختن دستی دیتابیس یا گذاشتن `database_id` در `wrangler.toml` نیست:
اسکریپت استقرار، دیتابیس `miliconfigpro-v1` را **با نام** در همان حسابی که توکن
ساخت آن پروژه به آن تعلق دارد پیدا می‌کند (نبود می‌سازد) و شناسهٔ درست را در
کانفیگ تولیدی `wrangler.deploy.toml` می‌گذارد. توکن باید اجازهٔ **D1 Edit** داشته
باشد؛ اگر نداشته باشد استقرار بدون بایندینگ D1 انجام می‌شود تا بیلد سبز بماند.
نام/شناسه دلخواه با متغیرهای محیطی `D1_DATABASE_NAME` و `D1_DATABASE_ID`.

> ⚠️ هرگز `database_id` را در `wrangler.toml` هارد نکنید — این شناسه حساب-محور است
> و با عوض‌شدن حساب کلادفلر کل استقرار را با خطای
> `D1 binding 'DB' references database '<id>' which was not found [code: 10181]`
> می‌شکند.

از این به بعد هر `push` به `main` = بیلد + اعمال اسکیمای D1 + استقرار خودکار ✅

### راه دوم — اجرای محلی

```bash
bun install
npm run dev:full   # بیلد + D1 محلی + wrangler dev روی 0.0.0.0:5173
```

### راه سوم — فقط استقرار دستی

```bash
npm run deploy     # بیلد فرانت + اسکیمای D1 (idempotent) + wrangler deploy
```

---

## 🔁 عوض‌کردن حساب کلادفلر (بدون از دست دادن دادهٔ کاربران و ادمین)

دادهٔ پنل (کاربران، ادمین، توکن‌ها، تنظیمات ربات و همه‌چیز) فقط در دیتابیس D1 است، و
خارج از کلادفلر هم روزانه یک نسخهٔ کامل دارد
(`.github/workflows/d1-backup.yml` → شاخهٔ `d1-backups`، فایل‌های `backups/d1-YYYY-MM-DD.sql`).
برای بردن پنل روی یک حساب کلادفلر دیگر همین مسیر را بَرَوید — هیچ چیزی از نو ساخته نمی‌شود:

```bash
# 1) تازه‌ترین اسنپ‌شات را بگیرید
git fetch origin d1-backups
git show origin/d1-backups:backups/d1-$(date -u +%F).sql > /tmp/d1.sql   # یا آخرین فایل موجود

# 2) در حساب جدید: دیتابیس ساخته می‌شود و کل دامپ داخلش می‌رود + شمارش ردیف‌ها را نشان می‌دهد
sh ./scripts/d1-restore.sh /tmp/d1.sql miliconfigpro-v1

# 3) مستقر کنید — شناسهٔ تازه‌ساخته‌شده خودش پیدا می‌شود (یا با متغیر محیطی بدهید)
#    D1_DATABASE_ID=<id> sh ./scripts/deploy.sh
```

سپس با **همان ایمیل/رمز ادمین قبلی** وارد شوید؛ جدول `users` هم آمده و همه‌چیز سرِ جای خودش است.

> ⚠️ بعد از جابه‌جایی، `CLOUDFLARE_ACCOUNT_ID` و `CLOUDFLARE_API_TOKEN` را در
> Secrets مخزن به حساب جدید تغییر دهید، وگرنه بک‌آپ روزانه از حساب قدیمی ادامه پیدا می‌کند.
> (دامپ شامل هش رمزها و توکن‌هاست؛ فقط روی مخزن خصوصی/ماشین خودتان نگه دارید.)

---

## ✨ قابلیت‌ها در یک نگاه

<table>
<tr><th>بخش</th><th>چه می‌کند؟</th></tr>
<tr><td><b>🚀 استقرار</b></td><td>ورکر Mili مستقیم از مخزن <code>miladjahani/Milizeroooo</code> با UUID اختصاصی، دیتابیس D1 خودکار و تنظیمات زنده از پنل (ProxyIP، ECH، فرگمنت، SOCKS5، مسیر تصادفی و...)</td></tr>
<tr><td><b>👥 کاربران</b></td><td>برای هر ورکر: ساب خصوصی، انتخاب کشور با IP واقعی زنده، فرگمنت JSON دقیق، پریست اپراتورهای ایران، Cipher Suite، WARP، دور زدن تحریم، سقف حجم/درخواست/دستگاه، انقضا و ریست دوره‌ای</td></tr>
<tr><td><b>💉 تزریق</b></td><td>IP ثابت ورود، چرخش خودکار IP، زنجیره HTTP/SOCKS5/TURN/SSTP، پارامترهای واقعی edgetunnel (proxyip، globalproxy، ech، ed=2560)</td></tr>
<tr><td><b>📡 اسکنر</b></td><td>بانک‌های زندهٔ IP (EDT، IPDB، Cloudflare رسمی، cf-speedtest، TheSpeedX) + اسکن واقعی TCP روی بازه‌های CIDR + لیست پروکسی EDT-Pages</td></tr>
<tr><td><b>⚡ بهینه‌ساز</b></td><td>پارسر جهانی همهٔ فرمت‌ها، چند لینک همزمان، پینگ واقعی، حذف نود مرده، خروجی Base64 / Clash / Sing-box / Plain</td></tr>
<tr><td><b>📱 تحویل</b></td><td>صفحهٔ وضعیت عمومی هر کاربر با QR کد، دکمه‌های افزودن مستقیم به ۶ کلاینت، تشخیص خودکار فرمت از User-Agent، هدر Subscription-Userinfo</td></tr>
<tr><td><b>🤖 ربات</b></td><td>وب‌هوک تلگرام، هشدار مصرف، مدیریت کاربران از تلگرام، ویزارد استقرار ورکر Mili و اعلان خودکار لحظهٔ آماده‌شدن استقرار</td></tr>
<tr><td><b>💡 راهنما</b></td><td>Coach-mark زندهٔ اولین کلیک روی همهٔ دکمه‌های پنل + راهنمای متنی کامل مسیر کاربری</td></tr>
<tr><td><b>📦 R2</b></td><td>باکت R2 رایگان با هر استقرار خودکار ساخته و به ورکر متصل می‌شود — داده‌های سنگین از D1 خارج می‌شوند</td></tr>
<tr><td><b>⚙️ gRPC/XHTTP</b></td><td>روشن‌کردن خودکار gRPC + WebSockets روی زون‌ها موقع استقرار — نودها بدون تداخل با کلودفلر کار می‌کنند</td></tr>
<tr><td><b>⚡ سرعت</b></td><td>استاتیک‌ها از CDN لبه بدون اجرای ورکر + Smart Placement کنار D1 + کش immutable یک‌ساله</td></tr>
<tr><td><b>☁️ یک مقصد</b></td><td>استقرار فقط روی کلودفلر (Workers یا Pages) انجام می‌شود؛ Railway، Render و VPS حذف شده‌اند و کدشان در مخزن نیست</td></tr>
<tr><td><b>🧩 یک منبع، در همه‌جای برنامه</b></td><td>کاتالوگ منبع در <code>shared/worker-sources.ts</code> است و ربات، مینی‌اپ و سایت همه از همان یک ورودی می‌خوانند</td></tr>
<tr><td><b>♻️ همیشه آخرین نسخه</b></td><td>هر استقرار از آخرین کامیت شاخهٔ <code>main</code> ساخته می‌شود و دکمهٔ «به‌روزرسانی» کد را دوباره از مخزن می‌گیرد — بدون تغییر کاربران و تنظیمات D1</td></tr>
<tr><td><b>🤖 ربات تلگرام</b></td><td>معماری سه‌لایه (<code>telegram-core</code> / <code>telegram-ui</code> / <code>telegram</code>) — کیبورد دائمی، صفحه‌های تک‌پیامی که درجا ویرایش می‌شوند، ویزارد استقرار (روش ← توکن ← تأیید)، جست‌وجو، لینک‌های عمیق <code>?start=workers</code> و فضای اختصاصی هر کاربر تلگرام (<code>?start=&lt;token&gt;</code>)</td></tr>
<tr><td><b>🔐 ربات عمومی استقرار</b></td><td>یک ربات برای همه، ولی فضای هر کاربر جداست: هر کاربر تلگرام با <code>/start</code> یک توکن و لینک اختصاصی می‌گیرد و فقط توکن‌ها، ورکرها و استقرارهای خودش را می‌بیند. استقرارها با توکن Cloudflare خودِ کاربر انجام می‌شود و توکن‌ها را می‌توان از داخل خود تلگرام (<code>🔑 توکن‌ها → ➕</code>) اضافه/غیرفعال/حذف کرد (اعتبارسنجی قبل از ذخیره + پاک‌کردن پیام حاوی توکن). تب ربات در پنل وب فقط برای مالک نمایش داده می‌شود (مالک با <code>OWNER_EMAIL</code> در <code>[vars]</code> فایل <code>wrangler.toml</code> مشخص می‌شود و اگر آن حساب ثبت‌نام نکرده باشد، اولین حساب پنل مالک می‌ماند) و بقیهٔ کاربران و مدیران پنل آن را نمی‌بینند؛ ربات هیچ بخش مدیریت پنل ندارد</td></tr>
</table>

---

## 🧩 منبع استقرار — فقط Mili

> این نسخه فقط یک منبع قابل استقرار دارد: مخزن `miladjahani/Milizeroooo`.
> همهٔ پنل‌های دیگر و مقصدهای Railway، Render.com و VPS به درخواست مالک حذف شدند —
> از ربات تلگرام، از مینی‌اپ و از سایت. کد آن‌ها (موتور استقرار پنل، ماژول‌های
> Railway/Render و صفحهٔ «پنل اختصاصی») هم از مخزن پاک شده است.

| مورد | مقدار |
|---|---|
| مخزن | `miladjahani/Milizeroooo` |
| شاخه | `main` |
| فایل مستقرشده | `dist/_worker.js` (و نسخهٔ ریشه به‌عنوان fallback) |
| روش‌ها | Cloudflare Workers · Cloudflare Pages |
| دیتابیس | D1 اختصاصی هر استقرار (خودکار ساخته و schema اجرا می‌شود) |
| آدرس پنل | مسیر تصادفی UUID هر استقرار (`env.UUID`) و درگاه `/login` |

تعریف این منبع در `shared/worker-sources.ts` است و همان یک ورودی، هم در ویزارد سایت،
هم در مینی‌اپ و هم در ربات تلگرام خوانده می‌شود؛ پس هیچ بخشی نمی‌تواند منبع دیگری
پیشنهاد بدهد.

### بررسی پیش از استقرار

- **چک‌سام رسمی همان ریویژن** (هش blob + اندازه) با گیت‌هاب مقایسه می‌شود؛ دانلود ناقص
  یا فایل مخزن دیگر مستقر نمی‌شود.
- **نشانهٔ هویت منبع** بررسی می‌شود (`StudioDocs`، `MILICONFIG` یا کلید `admin_path`).
- بعد از استقرار، بالا آمدن سرویس با یک درخواست زنده تست می‌شود.

### توکن کلودفلر — فقط دسترسی‌های لازم

`shared/cf-token.ts` تنها دسترسی‌هایی را انتخاب می‌کند که Mili لازم دارد:

| دسترسی | نوع |
|---|---|
| Workers Scripts | Read + Edit |
| D1 | Read + Edit |
| Cloudflare Pages | Read + Edit |
| Account Settings | Read |
| Account Analytics | Read |

KV، R2، Workers Routes، Zone، Zone Settings، DNS، SSL، Cache و مدیریت توکن
درخواست **نمی‌شوند**؛ نه این برنامه از آن‌ها استفاده می‌کند و نه Mili به آن‌ها نیاز دارد.

> برای ثبت‌نام در کلودفلر از ایمیل شخصی خودتان استفاده کنید. راهنمای «ایمیل موقت» از
> برنامه حذف شد تا حسابی ساخته نشود که کلودفلر آن را سوءاستفاده تشخیص دهد و برای شما
> ایمیل abuse بفرستد.

## 📁 ساختار پروژه

```
├── src/                    # فرانت‌اند (React + Vite)
│   ├── pages/              # داشبورد، ورکرها، کاربران، بهینه‌ساز، اسکنر...
│   ├── components/         # LiveGuide، Layout و...
│   └── lib/                # تایپ‌ها، متن راهنماها، API client
├── worker/                 # بک‌اند Cloudflare Worker
│   ├── index.ts            # روتر /api/*
│   ├── parser.ts           # موتور پارسر جهانی
│   ├── members.ts          # ساب اختصاصی هر کاربر
│   ├── deploy.ts           # استقرار ورکر با API کلودفلر
│   └── ...
├── d1/schema.sql           # اسکیمای کامل دیتابیس
└── wrangler.toml           # کانفیگ Cloudflare
```

---

## 🛠️ توسعه

```bash
bun install        # نصب وابستگی‌ها
npm run dev:full   # اجرای کامل محلی
npx tsc --noEmit   # تایپ‌چک
npm run deploy     # استقرار دستی
```

---

<div align="center">

## ⭐ به ما ستاره بدهید!

اگر میلی‌کانفیگ پرو کارتان را راه انداخت، یک ستاره بزرگ‌ترین حمایت است ⭐

<a href="https://github.com/miladjahani/miliconfigpro-v1/stargazers">
  <img src="https://reporoster.com/stars/dark/miladjahani/miliconfigpro-v1" alt="Stars over time"/>
</a>

<br/>

<a href="https://github.com/miladjahani/miliconfigpro-v1/stargazers">
  <img src="https://img.shields.io/badge/⭐%20ستاره%20بدهید-در%20یک%20کلیک-f1c40f?style=for-the-badge&labelColor=1a1a2e" alt="Give a Star"/>
</a>
&nbsp;
<a href="https://github.com/miladjahani/miliconfigpro-v1/fork">
  <img src="https://img.shields.io/badge/🍴%20فورک-و%20خودتان%20میزبان%20شوید-3498db?style=for-the-badge&labelColor=1a1a2e" alt="Fork"/>
</a>

<sub>ساخته‌شده با ⚡ برای جامعهٔ فارسی‌زبان — بدون هیچ وابستگی به سرویس خارجی، همه‌چیز روی کلودفلر شما</sub>

</div>
