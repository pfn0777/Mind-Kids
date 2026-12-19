# MIND Pro deploy (alohida Vercel + @MindKidsUzbot 2-tugma)
Holat: TUGADI
Ijrochi: mentor
Turi: ISH · Hajm: KATTA (prod)
Spec: docs/specs/mind-pro-deploy.md (reja tasdiqlangan 2026-12-19)
Boshlangan: 2026-12-19 · Oxirgi yangilanish: 2026-12-19
Baza commit (vazifa boshi): 653fc6f

## Karta
Maqsad: MIND Pro (`MIND Pro/`) o'z manzili bilan alohida Vercel saytda chiqsin va @MindKidsUzbot /start va fallback xabarida "🚀 MIND Pro" tugmasi bilan ochilsin.
Qilinadi: `MIND Pro/vercel.json` + `MIND Pro/.vercelignore` + ildiz `.vercelignore` ga `MIND Pro/`; bot ixtiyoriy `PRO_WEBAPP_URL` + 2-tugma + testlar + `.env.example` qatori.
Qilinmaydi: push, Vercel loyiha yaratish, server `.env`, bot deploy (foydalanuvchi); Menu Button; welcome matni; o'yin kodi; CloudStorage.
Tegilmaydi: foydalanuvchining commit qilinmagan fayllari (`CLAUDE.md`, `deploy/deploy.ps1`, `docs/specs/orbita-audit-sound-ux.md`, `mind-kids.html`, o'chirilgan ildiz `mind-pro-orbita.html`, `.codex/`, `AGENTS.md`, `scripts/sfx-board.html`), `bot/.env`, `bot/data/`.
Qabul mezonlari: spec "Qabul mezonlari".
Tekshiruv buyruqlari: 1-qadam — `node -e "JSON.parse(require('fs').readFileSync('MIND Pro/vercel.json','utf8'))"`, `node scripts/check-orbita.js`, `node scripts/check-i18n.js`, `node --test "MIND Pro/tests/*.test.js"` (53/53), `python -m http.server 8766 -d "MIND Pro"` + brauzer · 2-qadam — `bot\.venv\Scripts\python.exe -m pytest bot/ -q` (baza 10/10)
REPO: C:\Users\user\Documents\Mind Kids

## Qadamlar
- [x] 1. Vercel konfiguratsiya (`MIND Pro/vercel.json`, `MIND Pro/.vercelignore`, `.vercelignore`) (commit 094d4c3, 1-urinishda; tekshiruvchi QABUL: 53/53, check-orbita/i18n exit 0, 8766 da 200)
- [x] 2. Bot 2-tugma (`bot/bot.py`, `bot/test_bot.py`, `bot/.env.example`) (commit 4cd130c, 1-urinishda; tekshiruvchi QABUL: 14/14 pytest)

## Joriy holat (handoff)
- Faza: TUGADI — yakuniy hisobot berildi. Qolgani faqat "Foydalanuvchi vazifalari".
- git: commit qilinmagan faqat foydalanuvchiniki (yuqoridagi ro'yxat) · mentor fayllari (spec, shu fayl) `docs:` commit bilan saqlangan · oxirgi kod commiti: 4cd130c feat: add MIND Pro button to bot
- Nima qoldi: foydalanuvchi vazifalari (push, Vercel, server .env, deploy).
- (Arxiv) 2/2 topshirig'i: REJIM BAJARISH; fayllar `bot/bot.py`, `bot/test_bot.py`, `bot/.env.example`. `Settings` ga `pro_webapp_url: str = ""` (frozen, default oxirida — mavjud default maydonlar tartibiga mos); `load_settings` da `os.environ.get("PRO_WEBAPP_URL","").strip()`, bo'sh bo'lsa "" , bo'sh bo'lmasa `https://` shart, aks holda `ConfigError("PRO_WEBAPP_URL must be an https:// URL — Telegram rejects anything else")`; `TEXTS["uz"]["open_pro"] = "🚀 MIND Pro"`; `open_app_keyboard(webapp_url, pro_url="")` — pro_url bo'lsa 2-qator tugma `web_app=WebAppInfo(url=pro_url)`; /start (:199) va fallback (:225) chaqiruvlariga `settings.pro_webapp_url`; Menu Button o'zgarmaydi; `_clear_env` (:87) ro'yxatiga `PRO_WEBAPP_URL`; testlar: yo'q→1 tugma, faqat bo'shliq→1, https→2 qator (matn + url), http→ConfigError; `.env.example` oxiriga izoh + `PRO_WEBAPP_URL=` (bo'sh) — mavjud qatorlarni O'ZGARTIRMA, ichidagi qiymatlarni hisobotga yozma. Tekshiruv: `bot\.venv\Scripts\python.exe -m pytest bot/ -q` hammasi o'tadi (baza 10). Commit: `feat: add MIND Pro button to bot` + `Step: 2/2 (mind-pro-deploy)`.

## Muhim faktlar (yangi sessiya qayta qidirmasin)
- Ildiz `vercel.json`: rewrite `/`→`/mind-kids.html` + headers `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` (`source: "/(.*)"`). MIND Pro'ga rewrite KERAK EMAS (`index.html` `/` da avtomatik).
- Ildiz `.vercelignore`: bot/, deploy/, docs/, scripts/, .playwright-mcp/, CLAUDE.md, .gitattributes, mind-pro-orbita.html. Vercel: loyiha papkasidagi `.vercelignore` ildizdagidan ustun (Context7, vercel.com/docs/deployments/vercel-ignore).
- `scripts/check-orbita.js:19` `.vercelignore` da `mind-pro-orbita.html` YOKI `MIND Pro/mind-pro-orbita.html` mavjudligini tekshiradi — ikkinchisi bor, buzilmaydi.
- Hamma MIND Pro sahifalari `telegram-web-app.js` + `shared/telegram.js` ni yuklaydi (index.html:60-61, o'yinlar ~:110-172; Orbita :10 async).
- `bot/bot.py`: `Settings` :53 (frozen dataclass), `load_settings()` :61 (`require` ichki funksiya, https tekshiruvi :74-76 xabar uslubi), `TEXTS["uz"]` :106, `open_app_keyboard(webapp_url)` :135, /start :199, fallback :225, `MenuButtonWebApp` :246. `test_bot.py` `_clear_env` :87 kalitlar ro'yxati.
- `deploy/install.sh:72` serverda `bot.load_settings()` chaqiradi → noto'g'ri `PRO_WEBAPP_URL` deploy'da ushlanadi. `deploy.ps1` `.env` ni yubormaydi.
- `bot/.env.example` ni o'qish secret-guard hook bilan bloklangan (mentor uchun).

## Qarorlar
- Hosting: alohida Vercel loyiha, Root Directory `MIND Pro` — foydalanuvchi tanlovi (Tavsiya edi).
- Ochilish: mavjud @MindKidsUzbot'ga 2-tugma — foydalanuvchi tanlovi. Mentor tavsiyasi: yangi serversiz bot (BotFather Main Mini App), sabab: Contabo deploy'siz. Did/biznes qarori — qabul.
- `PRO_WEBAPP_URL` ixtiyoriy: kod `.env` dan oldin chiqsa bot buzilmaydi.
- Tugma matni "🚀 MIND Pro", 2-qator (taxmin, rejada ko'rinadi, tasdiqlangan).
- Session'larga bo'lish qilinmadi: /mentor qoidasi — ishchilar bittadan.

## Kichik topilmalar (keyinroq)
- MIND Pro rekordlari faqat localStorage (`shared/scoreManager.js`) — Telegram CloudStorage mirror yo'q; iOS'da yo'qolishi mumkin.
- Welcome matni faqat Mind Kids'ni (4–12 yosh, 37 o'yin) ta'riflaydi.
- Ildiz `.vercelignore` dagi `mind-pro-orbita.html` qatori eskirgan (fayl ko'chirilgan) — zararsiz.
- `bot/bot.py:233` fallback `reply_markup=...` qatori formatlash jihatidan noqulay (funksional emas).
- /start va fallback `pro_webapp_url` uzatishi handler-darajali test bilan qoplanmagan (faqat `open_app_keyboard` testlangan).

## Foydalanuvchi vazifalari
- [ ] `git push`
- [ ] Vercel: yangi loyiha, Root Directory `MIND Pro`, Preset Other → domen aytish
- [ ] Server `.env` ga `PRO_WEBAPP_URL=https://<domen>/`
- [ ] `powershell -File deploy/deploy.ps1` → `/start` da 2 tugma
