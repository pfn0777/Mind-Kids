# MIND Pro: 7 ta o'yin — ishlatish, yagona stil, telefonda vertikal

## Maqsad
MIND Pro — alohida Telegram mini app (13+ va kattalar). Hozir 7 o'yindan 5 tasi birinchi to'g'ri javobda qotadi (`shared/` papka yo'q). Natija: 7 o'yin ishlaydi, bitta professional stilda (impeccable orqali tanlangan yangi yo'nalish), telefonda vertikal holatda scrollsiz o'ynaladi, 3 jon + bosqichma-bosqich qiyinlik, uz/ru/en.

## Kontekst
- Papka: `MIND Pro/` — `Aylanuvchi sonlar.html`, `colors_game.html`, `fly_game.html`, `iq_game.html`, `math_game.html`, `mental_math.html`, `mind-pro-orbita.html`. Butunlay untracked.
- Qotish sababi: 5 shablon o'yin `shared/telegram.js|theme.js|audio.js|scoreManager.js` ni yuklaydi (`colors_game.html:8-11`), fayllar yo'q → `TG.haptic`/`SoundFX`/`ScoreManager.record` da ReferenceError (`colors:498`, `iq:545`, `math:552`, `mental:686`, `fly:735`; `endGame` ham).
- Asl API manbai (faqat o'qiladi): `C:\Users\user\Documents\brain games\shared\` — `window.SoundFX{enabled,toggle,success,fail,tap,note}` (`audio.js:47`), `ScoreManager{GAMES,record,best,bestFmt,getStreak,migrate}` (`scoreManager.js:14`), `TG.userId()`.
- Tanqid va ballar: `docs/mentor/mind-pro-unify.md` ("Gaymer tanqidi").
- DB yo'q, server yo'q. Faqat localStorage.

## Chegaralar
- Qilinadi: `MIND Pro/` ichidagi o'yinlar, yangi `MIND Pro/shared/`, `MIND Pro/tests/`, `MIND Pro/index.html` (o'yinlar menyusi), dizayn spec `docs/specs/mind-pro-design.md`.
- Qilinmaydi: deploy, bot ulash, BotFather sozlamalari; yangi o'yin qo'shish; reyting/serverga natija yuborish.
- Tegilmaydi: `mind-kids.html`, `bot/`, `deploy/`, `scripts/`, `CLAUDE.md`, `AGENTS.md`, `docs/specs/orbita-audit-sound-ux.md`, `brain games/` va `Documents\app/` papkalari; foydalanuvchining commit qilinmagan o'zgarishlari (ildizdagi `mind-pro-orbita.html` o'chirilishi ham).

## Qabul mezonlari (har o'yin uchun)
- [ ] 360×640 va 390×844 da scrollsiz o'ynaladi — qo'lda: Claude_Browser `resize_window`, `document.scrollingElement.scrollHeight<=innerHeight`
- [ ] start → o'yin → 3 jon tugaydi → natija → qayta → menyu zanjiri konsol xatosiz — Claude_Browser `read_console_messages onlyErrors`
- [ ] tegiladigan elementlar ≥44px, matn ≥14px — `page.evaluate` bilan o'lchash
- [ ] uz/ru/en almashtirish hamma matnni o'zgartiradi, kalitlar paritet — `node --test "MIND Pro/tests/"`
- [ ] faqat `shared/mindpro.css` tokenlari, inline hard-coded rang yo'q — Grep `#[0-9a-f]{3,6}` o'yin fayllarida (rasm/canvas palitrasi bundan mustasno)
- [ ] o'yin-maxsus mantiq xatolari tuzatilgan (pastdagi qadamlarda)
- [ ] JS sintaksis: inline `<script>` ni ajratib `node --check`

## Chekka holatlar
Tez ikki marta bosish (javob ikki marta hisoblanmasin), raund vaqtida orqaga/pauza (Telegram BackButton, `visibilitychange` → taymer to'xtaydi), Telegram'siz oddiy brauzer (`TG` null-safe), AudioContext bloklangan, localStorage yo'q/to'lgan, landshaft holat (ogohlantirish qatlami), safe-area (iPhone notch).

## Qadamlar
0. **Asl holat commit** — `MIND Pro/` ni o'zgarishsiz bitta commit (`chore: add MIND Pro games as-is`). Faqat shu papka; ildizdagi o'chirish va boshqa o'zgarishlar qo'shilmaydi. Sabab: keyingi har qadam diff'i ko'rinsin. (Mentor, git'gina.)
1. **Qotishni tuzatish: `shared/` yadro** — fayllar: `MIND Pro/shared/telegram.js`, `audio.js`, `scoreManager.js`, `theme.js` (brain games API bilan mos, null-safe, kalitlar `mp_` prefiks, `GAMES` faqat MIND Pro o'yinlari) + `MIND Pro/tests/score.test.js`. O'yin fayllariga tegilmaydi. Tekshiruv: `node --test "MIND Pro/tests/"`; brauzerda 5 o'yinda to'liq sikl konsol xatosiz.
2. **Umumiy o'yin yadrosi** — `MIND Pro/shared/core.js` (i18n uz/ru/en lug'ati + `T()`, 3 jon, qiyinlik bosqichi helper, token-guard'li taymer, natija ekrani kontrakti, `visibilitychange` pauza) + `MIND Pro/tests/core.test.js`. Tekshiruv: `node --test "MIND Pro/tests/"`.
3. **Dizayn yo'nalishi (impeccable)** — REJIM: RASM, 3 ta decision comp (bitta o'yin ekrani, 390×844 portret, matnsiz/namuna kontent) Codex orqali → foydalanuvchi tanlaydi → mentor `docs/specs/mind-pro-design.md` yozadi (tokenlar, shrift, komponentlar, harakat, holatlar).
4. **Dizayn tizimi kodi** — `MIND Pro/shared/mindpro.css` (tokenlar, header/HUD/jonlar, tugmalar, overlay, natija kartasi, `100dvh` + `--tg-viewport-stable-height`, safe-area, `:hover` faqat `@media (hover:hover)`) + `MIND Pro/shared/kit.html` (komponentlar namunasi, vizual tekshiruv). Tekshiruv: brauzerda kit 360/390 kenglikda skrinshot.
5. **Pilot: `fly_game.html`** — yangi stil + vertikal + core.js; mantiq: raund tugmasi kesilmaydi, start kartasi sig'adi, rekord qiyinlik bo'yicha, 3 jon, yo'q sahifa havolasi (`piano_tiles`) olib tashlanadi. Foydalanuvchi skrinshotni ko'rib tasdiqlaydi → qolganlari shu namunada.
6. **`iq_game.html`** — hover javobni ochmaydi, n≥37 cheklovi (yutib bo'ladigan maksimum), bo'sh katakka jarima, `pattern_game` havolasi olib tashlanadi.
7. **`mental_math.html`** — header 1 qator, bo'lish generatori (trivial `a÷a` yo'q, butun natija), aniqlik foizi to'g'ri hisob.
8. **`math_game.html`** — n≥9 da raqamlar ustma-ust tushmaydi, ko'rsatish vaqti n bilan o'sadi, javob variantlari yaqinroq (taxmin qiyinlashadi).
9. **`colors_game.html`** — Stroop tuzog'i qaytariladi (so'z ma'nosi noto'g'ri variantlar orasida), uzun nomlar tugmaga sig'adi, sariq/oq kontrast ≥4.5:1.
10. **`Aylanuvchi sonlar.html`** — shablonga o'tkaziladi (Telegram, ovoz, ru/en), "Qayta" taxtani yangilaydi, o'yin vaqtida tezlik o'zgarsa sonlar sakramaydi, N=50 da tugma ≥44px, rAF tugaganda/yashirinda to'xtaydi.
11. **Menyu `MIND Pro/index.html`** — 7 o'yin kartasi, rekordlar (`ScoreManager.bestFmt`), til tanlash; har o'yindan 🏠 shu yerga qaytadi. Telegram mini app'ning kirish nuqtasi.
12. **Orbita'ni yangi stilga moslash** — ALOHIDA TASDIQ bilan (o'z spec'i `orbita-audit-sound-ux.md` bor). Shu rejada faqat joy band qilingan; boshlashdan oldin qisqa karta beriladi.
    - **Karta TASDIQLANDI (2026-12-18).** Orbita DOIM dark (Graphite tonlari, `mind-pro-design.md` dark tokenlari), tema tugmasi ta'sir qilmaydi; Orbita spec Faza 4 (U3–U6, `orbita-audit-sound-ux.md:176-180`) shu qadamda; Faza 3, Faza 5, logika, ovoz, base64 logo, boshqa 6 o'yin — tegilmaydi.
    - **12a.** `scripts/check-orbita.js` va `scripts/check-orbita-audio.js` da faqat Orbita fayl yo'li → `MIND Pro/mind-pro-orbita.html`; ikkala skript restyle'dan oldin yashil (bazaviy holat). `check-orbita-audio.js` da foydalanuvchining commit qilinmagan o'zgarishi bor → commitga qo'shilmaydi.
    - **12b.** DOM/CSS: o'z `:root` tokenlari Graphite qiymatlariga (`shared/mindpro.css` ulanmaydi — klass to'qnashuvi xavfi); Faza 4: sahna ≥58% (360×640) va ≥52% (320×568), tugma ≥44px, matn ≥14px (HUD yorliq ≥12px), kontrast ≥4.5:1, ✕ HUD'dan olib tashlanadi; pauza menyusida "Menyu" → `index.html`; Telegram BackButton pauzani ochadi.
    - **12c.** Canvas ranglari bitta palitra obyektiga; neon/glow yumshatiladi (ko'z charchamasligi qoidasi).
    - Qabul: `node scripts/check-orbita.js`, `node scripts/check-orbita-audio.js`, `node --test "MIND Pro/tests/*.test.js"` yashil; brauzer 320×568 / 360×640 / 390×844, sikl start → missiya → pauza → menyu, konsol xatosiz.
13. **Polish** — start/pauza/natija overlay'ida "Menyu" tugmasi (6 o'yin), `index.html` sarlavhasi 360px da bir qatorda, Orbita topilmalari.

Har o'yin qadami (5–10) bitta fayl + kerak bo'lsa `core.js` lug'atiga kalitlar. Har qadam: ishchi → tekshiruvchi → alohida commit. Push yo'q.

## DB / migratsiya
Yo'q. localStorage kalitlari yangi (`mp_*`); eski `bg_*` kalitlar o'qilmaydi (MIND Pro'da hali foydalanuvchi yo'q).

## Foydalanuvchi bajaradigan ishlar
- 3-qadamda: 3 ta dizayn variantidan birini tanlash.
- 5-qadamda: pilot o'yin skrinshotlarini ko'rib "ha" deyish.
- Telefonda Telegram ichida sinash — deploy qilingandan keyin (deploy bu rejaga kirmaydi).

## Xavflar
- Codex limiti 3-qadamda tugashi mumkin → to'xtab, kutish yoki foydalanuvchi referensi.
- 800 qatordan katta fayllar (`fly_game` 847, `mental_math` 806) — CSS `shared/` ga chiqqani uchun kichrayadi; kichraymasa bo'lish taklif qilinadi.
- Google Fonts CDN Telegram'da sekin yuklanishi — shrift 3-qadamda hal qilinadi (tizim shrifti yoki lokal `woff2`).

## Mentor fikri
- Avval qotishni tuzatamiz (1-qadam o'yin fayllariga tegmasdan, faqat yo'q `shared/` fayllarni yaratib) — 5 o'yin darhol ishlaydi, keyingi restyle ishlaydigan o'yin ustida bo'ladi.
- Menyu (`index.html`) rejaga qo'shildi: Telegram mini app'ga bitta kirish nuqtasi kerak, hozirgi `index.html` havolalari yo'q sahifaga olib boradi.
- Pilotdan keyin to'xtab tasdiq olish — 5 o'yinni noto'g'ri stilda qayta yozishdan saqlaydi.

## Taxminlar
- Umumiy kod `MIND Pro/shared/` da (savol berilmagan, mentor qarori).
- Testlar `MIND Pro/tests/` da, `node --test` bilan (loyihada JS test runner yo'q, qo'shimcha paket o'rnatilmaydi).
- Rekordlar faqat lokal (localStorage), Telegram CloudStorage keyinroq.
