# MIND Pro deploy

## Context
MIND Pro (7 o'yin + menyu, `MIND Pro/` papka, 13/13 qadam tugagan — `docs/mentor/mind-pro-unify.md`) hali internetda yo'q. Maqsad: uni o'z manzili bilan alohida sayt qilib chiqarish va mavjud @MindKidsUzbot orqali ochiladigan qilish.
Foydalanuvchi tanlovi (2026-12-19): (1) alohida Vercel loyiha, shu repo, Root Directory = `MIND Pro`; (2) mavjud @MindKidsUzbot'ga ikkinchi tugma.

## Kontekst
- REPO: `C:\Users\user\Documents\Mind Kids`, `main` origin'dan 24 commit oldinda (push yo'q).
- Ildiz `vercel.json` (`/` → `mind-kids.html`, nosniff + no-referrer header) va `.vercelignore` (hozir `MIND Pro/` yo'q → u mind-kids.vercel.app/MIND%20Pro/ da ham chiqadi).
- Vercel hujjati (Context7): loyiha papkasidagi `.vercelignore` ildizdagidan ustun.
- `MIND Pro/` ichida `tests/` (6 test fayl) va `shared/kit.html` (ichki dizayn kit) — saytga chiqmasligi kerak.
- Bot: `bot/bot.py` — `load_settings()` :61 (`require`, https tekshiruvi :74-76), `Settings` :53, `open_app_keyboard()` :135 (/start :199 va fallback :225 da ishlatiladi), `MenuButtonWebApp` :246 (bitta, Mind Kids'da qoladi). Testlar `bot/test_bot.py` (`_clear_env` :87 — yangi kalit shu ro'yxatga), hozir 10/10.
- `deploy/install.sh:72` serverda `bot.load_settings()` bilan .env'ni tekshiradi; `deploy.ps1` `.env` ni yubormaydi.
- `scripts/check-orbita.js:19` — `.vercelignore` o'zgarishi bilan buzilmaydi (Orbita `MIND Pro/` da mavjud).

## Chegaralar
- Qilinadi: `MIND Pro/vercel.json` (ildizdagi kabi xavfsizlik headerlari), `MIND Pro/.vercelignore` (`tests/`, `shared/kit.html`), ildiz `.vercelignore` ga `MIND Pro/`; bot'da ixtiyoriy `PRO_WEBAPP_URL` va /start + fallback xabarida 2-tugma; testlar; `bot/.env.example` ga bo'sh `PRO_WEBAPP_URL=` qatori.
- Qilinmaydi: push, Vercel loyiha yaratish, serverdagi `.env`, bot deploy (hammasi — foydalanuvchi); menyu tugmasi (Menu Button) o'zgarmaydi; welcome matni o'zgarmaydi; MIND Pro o'yin kodi; CloudStorage (rekordlar hozir faqat localStorage — "Kichik topilmalar").
- Tegilmaydi: foydalanuvchining commit qilinmagan fayllari (`CLAUDE.md`, `deploy/deploy.ps1`, `docs/specs/orbita-audit-sound-ux.md`, `mind-kids.html`, o'chirilgan `mind-pro-orbita.html`, `.codex/`, `AGENTS.md`, `scripts/sfx-board.html`), `bot/.env`, `bot/data/`.

## Qabul mezonlari
- [x] `PRO_WEBAPP_URL` bo'sh/yo'q → klaviaturada 1 tugma (eski xatti-harakat) — `pytest bot/`
- [x] `PRO_WEBAPP_URL=https://…` → 2 qator: "🧠 O'yinlarni ochish" (Mind Kids) va "🚀 MIND Pro" (yangi URL) — `pytest bot/`
- [x] `PRO_WEBAPP_URL=http://…` → `ConfigError` (aniq xabar) — `pytest bot/`
- [x] Hamma bot testlari o'tadi (10 + yangi) — `bot\.venv\Scripts\python.exe -m pytest bot/ -q` (14/14)
- [x] `MIND Pro/.vercelignore` `tests/` va `shared/kit.html` ni chiqaradi; `MIND Pro/vercel.json` to'g'ri JSON; ildiz `.vercelignore` da `MIND Pro/` — `node -e` bilan JSON parse + qo'lda o'qish
- [x] `node scripts/check-orbita.js`, `node scripts/check-i18n.js` exit 0; `node --test "MIND Pro/tests/*.test.js"` 53/53
- [x] Lokal statik server `MIND Pro/` ildizidan (`python -m http.server 8766 -d "MIND Pro"`): `/` → menyu, karta → o'yin → uy, konsol toza (Vercel Root Directory simulyatsiyasi)

## Natija (2026-12-19)
- Vercel loyiha `mind-pro-uz` (Root Directory `MIND Pro`, preset Other): **https://mind-pro-uz.vercel.app**. `mind-pro.vercel.app` boshqa birovniki ("MindFlow Pro") — ishlatilmaydi.
- Prod tekshiruv: menyu + 7 o'yin 200, `/tests/`, `/shared/kit.html`, `/vercel.json` 404; nosniff + no-referrer bor; karta → o'yin → "Menyu" ishlaydi, konsol toza.
- mind-kids.vercel.app: `MIND Pro/`, `AGENTS.md`, `.codex/`, `CLAUDE.md` 404 (ildiz `.vercelignore`).
- Contabo: `/opt/mindkids-bot/bot/.env` ga `PRO_WEBAPP_URL=https://mind-pro-uz.vercel.app/` (zaxira `.env.bak-20261219-071649`), `deploy.ps1` → `mindkids-bot` active, NRestarts 0.
- Foydalanuvchi Telegram'da tasdiqladi: `/start` → 2 tugma, ikkalasi ochiladi.

## Chekka holatlar
- `PRO_WEBAPP_URL` faqat bo'shliq → yo'q deb hisoblanadi.
- Kod serverga `.env` dan oldin chiqsa → bot eski holatda ishlaydi (1 tugma), yiqilmaydi.
- `PRO_WEBAPP_URL` = `WEBAPP_URL` bo'lsa — xato emas (operator xatosi, tekshirilmaydi; YAGNI).

## Qadamlar
1. Vercel konfiguratsiya — fayllar: `MIND Pro/vercel.json`, `MIND Pro/.vercelignore`, `.vercelignore` — tekshiruv: JSON parse, check-orbita, 53/53, lokal server 8766 da menyu+o'yin.
2. Bot 2-tugma — fayllar: `bot/bot.py`, `bot/test_bot.py`, `bot/.env.example` (faqat yangi bo'sh qator qo'shiladi; mentor-guard bu faylni o'qishni bloklaydi — ishchi o'zi qo'shadi) — tekshiruv: `pytest bot/` hammasi o'tadi.
Har qadam alohida commit, push yo'q.

## DB / migratsiya: yo'q

## Foydalanuvchi bajaradigan ishlar (qadamlardan keyin, yakuniy hisobotda to'liq)
1. `git push` (24+2 commit; commit qilinmagan o'zgarishlar ketmaydi).
2. Vercel → Add New → Project → `pfn0777/Mind-Kids` import → Root Directory `MIND Pro` → Framework Preset "Other" → Deploy → domen ni mentorga aytish (bajarildi: `mind-pro-uz.vercel.app`; Vercel'ning yangi UI'da tugma "Create New").
3. Mentor brauzerda prod URL'ni tekshiradi (menyu, o'yinlar, `/tests/` 404).
4. Serverda `/opt/mindkids-bot/bot/.env` ga `PRO_WEBAPP_URL=https://<domen>/` qo'shish.
5. `powershell -File deploy/deploy.ps1` → botga `/start` → 2 tugma, "🚀 MIND Pro" bosilsa menyu ochiladi, o'yindan "Orqaga" ishlaydi.

## Xavflar
- Prod bot qayta ishga tushadi (deploy) — kod ixtiyoriy kalit bilan xavfsiz; deploy foydalanuvchida.
- Mind Kids Vercel loyihasi ham push'dan keyin qayta deploy bo'ladi (git-ga ulangan bo'lsa) — o'zgarish faqat `.vercelignore`, mind-kids.html tegilmaydi.

## Mentor fikri
- Menu Button bitta bo'ladi va Mind Kids'da qoladi (Telegram cheklovi) — MIND Pro faqat /start va har qanday xabarga javobdagi inline tugmada.
- Welcome matni "4–12 yosh, 37 o'yin" deydi; MIND Pro boshqa auditoriyaga bo'lsa, keyin matnni alohida yangilash mumkin — hozir tegilmaydi.

## Taxminlar
- Tugma matni "🚀 MIND Pro", Mind Kids tugmasi ostida 2-qatorda.
- `tests/`, `shared/kit.html` ommaga chiqmaydi.
- Vercel loyiha GitHub'ga ulanadi (push → avto deploy).
