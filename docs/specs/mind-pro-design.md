# MIND Pro — dizayn tizimi "Calm Lab"

Manba: `docs/specs/mind-pro-unify.md` (3-qadam). Tanlov (foydalanuvchi, 2026-12-18): **A "Calm Lab" — light (default)** + **dark tema B "Graphite Sport" ranglarida**, shakl tili A niki.
Referens comp'lar (faqat qaror uchun, kodga/saytga KIRMAYDI): `docs/mentor/comps/mind-pro-a.png` (light), `docs/mentor/comps/mind-pro-b.png` (dark ranglar). `mind-pro-c.png` — rad etilgan.
Kod: `MIND Pro/shared/mindpro.css` (4-qadam) — barcha o'yinlar faqat shu tokenlarni ishlatadi.

## 1. Tamoyillar
- **Ko'z charchamasin** (foydalanuvchi talabi): sof `#FFF`/`#000` yo'q; katta yuzalar past to'yingan; aksent faqat kichik yuzalarda (jon, pips, strelka, asosiy tugma); neon, glow, glare, keskin gradient yo'q.
- **Flat**: soya deyarli yo'q; chuqurlik rang pog'onasi bilan (bg → surface → surface-2). Teksturasiz, rasmsiz — hammasi CSS/SVG.
- **Bitta ekran — bitta vazifa**: HUD bitta qatorda, sozlamalar o'yin ekranida emas (start/pauza kartasida).
- **Matn kontrasti WCAG AA**: oddiy matn ≥4.5:1, UI chegaralari/ikonka ≥3:1. Maydon/kataklar o'zaro o'rtacha kontrast (ataylab).
- **Rang yolg'iz ma'no tashimaydi**: to'g'ri/xato — rang + ikonka (✓/✕ SVG) + harakat.

## 2. Tokenlar
Qiymatlar comp'lardan o'lchangan (`mind-pro-a.png`, `mind-pro-b.png`), kontrast hisoblangan. `:root` = light, `:root[data-theme="dark"]` = dark (`Theme` 1-qadam: `mp_theme` > Telegram colorScheme > light).

| Token | Light | Dark | Ishlatilishi · kontrast |
|---|---|---|---|
| `--bg` | `#F6F1EC` | `#24262A` | sahifa foni |
| `--surface` | `#ECE4DB` | `#3A3C40` | katak, kiritish maydoni |
| `--surface-2` | `#E7DED5` | `#313439` | prompt kartasi, overlay kartasi |
| `--track` | `#E0D7CD` | `#46494D` | progress treki, HUD bloklari, o'chgan holat foni |
| `--line` | `#8C8076` | `#7A7D82` | maydon ramkasi va katak chiziqlari · L: 3.42 bg / 3.05 surface; D: 3.67 bg / 2.68 surface (ichki chiziq dekorativ, ramka ≥3) |
| `--ink` | `#3B4A63` | `#D9DBDE` | asosiy matn, raqamlar, pashsha, progress to'la qismi (L) · L 7.98 / D 10.92 |
| `--muted` | `#6E655C` | `#A3A7AD` | ikkinchi darajali matn · L 5.09 bg, 4.54 surface; D 6.27 / 4.57 |
| `--progress` | `#3B4A63` | `#B0B4B9` | progress/taymer to'la qismi |
| `--accent` | `#D16A3E` | `#B5D86A` | jon, pips, strelka, tanlangan holat (shakl, matn emas) · L 3.2 bg (UI ≥3 OK) |
| `--accent-strong` | `#B4522C` | `#B5D86A` | asosiy tugma foni |
| `--on-accent` | `#FBF7F2` | `#1E2023` | asosiy tugma matni · L 4.71 / D 10.1 |
| `--accent-text` | `#A84B26` | `#B5D86A` | aksent rangli matn/havola · L 5.06 bg / D 9.38 |
| `--accent-soft` | `#F3DCCF` | `#3E4630` | tanlangan katak foni, chip foni (matn `--ink`, 6.8) |
| `--ok` | `#3F7A4C` | `#86C48F` | to'g'ri: ✓ ikonka, chegara · L 4.56 / D 7.44 |
| `--ok-soft` | `#DCE9D8` | `#34463A` | to'g'ri katak foni |
| `--bad` | `#B0463A` | `#E58B7B` | xato: ✕ ikonka, chegara · L 4.95 / D 6.0 |
| `--bad-soft` | `#F3D9D3` | `#4A3532` | xato katak foni |
| `--scrim` | `rgb(59 74 99 / .32)` | `rgb(20 21 24 / .6)` | overlay orqa fon |
| `--focus` | `#3B4A63` | `#B5D86A` | `:focus-visible` halqa (2px + 2px offset) |

Qoida: o'yin fayllarida hex rang yo'q (canvas/SVG palitrasi ham `getComputedStyle` orqali tokenlardan). Colors (Stroop) o'yinining so'z ranglari — alohida `--stroop-*` tokenlar, har ikki temada fonga ≥4.5:1 (9-qadamda belgilanadi).

**Kontrast eslatmasi:** light `--accent` (`#D16A3E`) ustida och matn 3.37 — yetmaydi, shuning uchun tugma `--accent-strong` (`#B4522C`). Comp'dagi tugma rangidan biroz to'q — ataylab.

## 3. Tipografiya
- Shrift: **tizim shrifti, CDN yo'q** (Telegram'da tez, kirill qo'llab-quvvatlanadi): `--font: ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif`.
- Raqamlar: `font-variant-numeric: tabular-nums` (ball, taymer, javob variantlari — sakramasin).
- Shkala (`rem`, 1rem = 16px):

| Token | O'lcham / qalinlik / line-height | Qayerda |
|---|---|---|
| `--t-display` | 40px / 700 / 1.1 | natija kartasidagi ball, katta raqam/stimul |
| `--t-title` | 22px / 700 / 1.2 | overlay sarlavhasi |
| `--t-body` | 16px / 500 / 1.4 | asosiy matn, prompt |
| `--t-label` | 15px / 600 / 1.2 | tugma, HUD qiymati |
| `--t-small` | 14px / 500 / 1.3 | izoh, `--muted` matn (minimum) |

- 14px dan kichik matn YO'Q. Uzun ru so'zlar (masalan "Фиолетовый") — `overflow-wrap:anywhere` emas, tugma kengligi/`font-size: clamp()` bilan sig'diriladi.

## 4. O'lcham, bo'shliq, radius, soya
- Bo'shliq shkalasi: `--s1 4px · --s2 8px · --s3 12px · --s4 16px · --s5 24px · --s6 32px`. Ekran chetidan `--s4`.
- Radius (A ning yumshoq tili, dark'da ham shu): `--r-sm 8px` (katak, chip), `--r-md 14px` (maydon ramkasi), `--r-lg 24px` (prompt kartasi, overlay kartasi), `--r-pill 999px` (asosiy tugma, progress).
- Soya: faqat overlay kartasida `--shadow: 0 8px 24px rgb(59 74 99 / .10)` (light), dark'da soya yo'q (`none`), chegara `1px solid var(--track)`.
- Touch: har bosiladigan element ≥44×44px (ikonka tugmalari 44px, asosiy tugma 56px balandlik).

## 5. Layout (telefon, vertikal)
- Balandlik: `height: var(--tg-viewport-stable-height, 100dvh)`; fallback `100vh`. `body{overflow:hidden}` faqat o'yin ekranida; overlay ichi `overflow:auto`.
- Safe-area: `padding: max(var(--s4), env(safe-area-inset-top)) max(var(--s4), env(safe-area-inset-right)) max(var(--s4), env(safe-area-inset-bottom)) max(var(--s4), env(safe-area-inset-left))`.
- `meta viewport`: `width=device-width, initial-scale=1, viewport-fit=cover` (`user-scalable=no` OLIB TASHLANADI; ikki marta bosib zoom'ni `touch-action: manipulation` to'xtatadi).
- Vertikal tartib (comp A bilan bir xil), `display:grid; grid-template-rows: auto auto auto 1fr auto; gap: var(--s4)`:
  1. **Top bar** (44px): chapda uy/orqaga ikonka tugmasi (Telegram ichida yashirin — `TG.backButton` ishlaydi), o'rtada o'yin nomi (`--t-label`, `--muted`), o'ngda pauza ikonka tugmasi.
  2. **HUD** (bitta qator, 40px): chapda ball, o'rtada 3 jon, o'ngda level pips.
  3. **Progress/taymer** (6px, pill).
  4. **O'yin zonasi** (1fr): prompt kartasi + maydon. Maydon `aspect-ratio:1; width:min(100%, <qolgan balandlik>)`, markazda.
  5. **Asosiy tugma** (56px, to'liq kenglik) — kerak bo'lmagan o'yinda joy bo'sh qolmaydi (qator `auto`).
- Qabul: 360×640 va 390×844 da scroll yo'q (`scrollHeight <= innerHeight`).
- Landshaft: telefon (`(orientation:landscape) and (max-height:500px)`) → "telefonni buring" qatlami (`--bg` fonida, `--ink` ikonka + matn).

## 6. Komponentlar
Klass nomlari `mp-` prefiks bilan (o'yinlarning eski klasslari bilan to'qnashmasin).

- **`.mp-topbar` / `.mp-icon-btn`** — 44×44, fon shaffof, ikonka 24px `--ink`; bosilganda fon `--track`.
- **`.mp-hud`** — 3 ustun grid. 
  - `.mp-score`: raqam `--t-label` tabular, `--ink`; tagida 14px `--muted` yorliq yo'q (joy tejash) — `aria-label` bor. Comp'dagi 4 ta blok = raqam joyi.
  - `.mp-lives`: 3 ta yurak SVG 22px, to'la — `--accent`; yo'qotilgan — `--track` to'ldirish (chegara yo'q). Jon ketganda: yurak 1 marta qisqarib (scale .8) bo'shaydi, 240ms.
  - `.mp-level`: 10 ta pip 10px, oralig'i 6px; o'tilgan — `--accent` to'la; qolgan — 1.5px `--line` halqa. `aria-label="Level 4/10"` (`T('levelN')`).
- **`.mp-progress`** — trek `--track`, to'la qism `--progress`, `--r-pill`. Taymer bo'lsa `transform: scaleX()` bilan (layout siljimaydi). Oxirgi 20% da rang o'zgarmaydi (tinchlik), faqat 1 marta `--accent` ga yumshoq o'tadi.
- **`.mp-card`** (prompt kartasi) — `--surface-2`, `--r-lg`, padding `--s5`, markazda stimul (strelka SVG `--accent`, son, so'z). Min balandlik 96px.
- **`.mp-board` / `.mp-cell`** — ramka `1.5px solid var(--line)`, `--r-md`, ichki chiziqlar 1.5px `--line` (gap orqali, `background: var(--line); gap:1.5px`). Katak `--surface`.
  - Holatlar: `default` · `active` (pashsha/belgi `--ink`) · `selected` (`--accent-soft` fon) · `correct` (`--ok-soft` fon + ✓ `--ok`) · `wrong` (`--bad-soft` fon + ✕ `--bad` + shake) · `disabled` (opacity .5, bosilmaydi) · `hint` (2px `--accent` ichki halqa).
- **`.mp-btn` (asosiy)** — 56px, `--r-pill`, fon `--accent-strong`, matn `--on-accent` `--t-label`; bosilganda `transform: scale(.97)` + fon 8% to'qroq (`color-mix`). Ikkinchi darajali `.mp-btn--ghost`: fon `--surface-2`, matn `--ink`. Disabled: fon `--track`, matn `--muted`.
- **`.mp-choice`** (javob variantlari, math/mental/colors) — 2 ustun grid, har biri ≥56px balandlik, `--surface-2`, `--r-lg`, `--t-label`/raqam 22px tabular; holatlari kataklar kabi (correct/wrong).
- **`.mp-overlay` + `.mp-sheet`** — scrim `--scrim`, karta pastdan chiqadi (bottom sheet), fon `--bg`, ichki bloklar `--surface-2`, `--r-lg` yuqori burchaklar, `max-height: 90%`, ichi scroll. Uch turi:
  - **Start**: o'yin nomi (`--t-title`), 1–2 qator qoida (`--t-body`), sozlamalar (til uz/ru/en segment, ovoz, tema, o'yin-maxsus sozlamalar), rekord (`ScoreManager.bestFmt`), asosiy tugma "Boshlash".
  - **Pauza**: davom etish (asosiy), qayta boshlash, menyu (ghost), til/ovoz/tema.
  - **Natija** (`buildResult` kontrakti): ball `--t-display`, "Yangi rekord" chip (`--accent-soft` fon, `--accent-text` matn) faqat `isNewBest`, level, aniqlik `correct/total`, streak; tugmalar: "Qayta" (asosiy), "Menyu" (ghost).
- **`.mp-seg`** (segment: til, tema) — trek `--track`, tanlangan qism `--bg`/`--surface-2` + `--ink` matn, 44px balandlik.
- **`.mp-toast`** — qisqa xabar (masalan "Level 5"), `--ink` fon, `--bg` matn, `--r-pill`, 1.2 s.

Ikonkalar: inline SVG, `stroke-width:2`, `stroke-linecap:round`, rang `currentColor`. Emoji UI ikonka sifatida ishlatilmaydi (🏠🔄▶ almashtiriladi). Pashsha — oddiy SVG (comp A dagi shakl), `--ink`.

## 7. Harakat
- Davomiylik: `--d-fast 120ms` (bosish), `--d-base 200ms` (holat), `--d-slow 320ms` (overlay). Easing: `--ease: cubic-bezier(.2,.7,.2,1)`.
- Faqat `transform` va `opacity` animatsiya qilinadi.
- To'g'ri: katak fon `--ok-soft` ga 200ms + ✓ scale .6→1. Xato: shake 3×4px 240ms + `--bad-soft`. Level oshdi: pip to'lishi + toast. Raund almashishi: zona `opacity` 1→0→1, 200ms.
- Haptic/ovoz: to'g'ri — `TG.haptic('success')` + `SoundFX.success`; xato — `'error'` + `fail`; bosish — `'light'`.
- `@media (prefers-reduced-motion: reduce)`: shake va scale yo'q, faqat rang/opacity (≤120ms).
- `:hover` uslublari faqat `@media (hover:hover) and (pointer:fine)` ichida (touch'da yopishib qolmasin). Hover hech qachon javobni ochib qo'ymaydi (iq_game xatosi).

## 8. Holatlar va xatti-harakat
- Yuklanish: o'yin ekrani darhol chiziladi, start overlay ochiq.
- Pauza: `visibilitychange` (`MPCore.onVisibilityPause`) va pauza tugmasi → taymer to'xtaydi, pauza overlay.
- Tez ikki marta bosish: javob qabul qilingach maydon `disabled` (keyingi raundgacha).
- Telegram'siz brauzer: top bar'da uy tugmasi ko'rinadi; tema — `prefers-color-scheme` emas, 1-qadamdagi `Theme` tartibi.
- i18n: matnlar uz/ru/en'da 30% uzun bo'lishi mumkin — tugma va sarlavhalar o'raladi, lekin HUD/top bar bitta qatorda qoladi (o'yin nomi `text-overflow: ellipsis`).

## 9. Qilinmaydi
- Webfont/CDN, rasm fonlar, tekstura, glow, `box-shadow` bilan "neon", gradient fonlar.
- Orbita tokenlari (`--blue #58a6ff` va h.k.) — MIND Pro yangi tizimi ulardan mustaqil (12-qadamda Orbita shu tizimga moslanadi).
- Comp PNG'larni sahifaga qo'yish.

## 10. 4-qadam qabul mezonlari (`mindpro.css` + `kit.html`)
- [ ] 2-bo'limdagi hamma tokenlar light va dark'da, qiymatlari aynan shu jadvaldagidek.
- [ ] `kit.html` 6-bo'limdagi har komponentni va katak/tugma holatlarini (default, selected, correct, wrong, disabled, hint) ikkala temada ko'rsatadi; tema va til almashtirgich bor.
- [ ] 360×640 va 390×844 da `kit.html`ning "o'yin ekrani" namunasi (top bar + HUD + progress + karta + 5×5 maydon + tugma) scrollsiz sig'adi, comp A ga o'xshaydi.
- [ ] Bosiladigan elementlar ≥44px, matn ≥14px (`page.evaluate` bilan o'lchanadi).
- [ ] `mindpro.css` da `:hover` faqat `@media (hover:hover)` ichida; `prefers-reduced-motion` bloki bor.
- [ ] Konsolda xato yo'q; `node --test "MIND Pro/tests/*.test.js"` avvalgidek o'tadi.
