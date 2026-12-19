# Spec: Mind PRO · Orbita — ovoz, effektlar, zonalar logikasi va mobil UI/UX

## Maqsad
`mind-pro-orbita.html` ni (alohida mahsulot, Mind Kids'dan mustaqil fayl) ui-ux-pro-max qoidalari bo'yicha tahlil qilish va topilmalarni tuzatish: (1) ovoz qatlamini qo'shish (hozir umuman yo'q), (2) o'yin effektlarini yaxshilash, (3) zonalar logikasidagi nomuvofiqliklarni tuzatish, (4) mobil UI/UX muammolarini yopish (landscape'da o'yin o'ynab bo'lmaydi, birinchi ishga tushirishda "Boshlash" tugmasi ko'rinmaydi).

## Tahlil usuli va taxminlar
- Fayl to'liq o'qildi (697 qator; 357 KB, shundan ~300 KB base64 logotiplar). Brauzerda o'lchandi: 360×640, 320×568, 640×360. Kontrast WCAG formulasi bilan hisoblandi. Sof funksiyalar (`genSeries`, `makeRule`, `makeSignal`, `isTarget`, `orbValue`) 20 000 tanlov bilan tekshirildi.
- ui-ux-pro-max `--design-system` avtomatik tavsiyasi (Claymorphism, "Webinar Registration", "dark mode'dan qoching") **mos kelmadi** — u "kids/education" kalit so'zlariga tayangan, Orbita esa qorong'i sci-fi HUD o'yini. Restyle QILINMAYDI. Qabul qilingan: `HUD / Sci-Fi FUI` + `Dark Mode (OLED)` yo'nalishi (mavjud `#070a18` fon va `--violet/--pink` palitra bilan mos) hamda UX qoidalari: touch ≥44px, kontrast ≥4.5:1, `prefers-reduced-motion`, haptic faqat tasdiqlash uchun, bir ko'rinishda 1–2 ta asosiy animatsiya, emoji o'rniga SVG.
- **Auditoriya (tasdiqlandi, 2026-10-05):** 13+ va kattalar, bolalar uchun emas. Shrift/rang qarorlari shunga qarab.
- "O'yin zonalari" deb o'yin ekranlari/bosqichlari tushunildi: home → brief → countdown → flight → gate_mem → gate_logic → report (×3 sektor) → mission → home.
- Fayl hozircha git'da yo'q (untracked).

## Mavjud holat (qisqa)
- **Ovoz:** yo'q. `AudioContext`, `Audio`, `vibrate` — hech biri uchramaydi. Faqat Telegram haptic bor (brauzerda yo'q).
- **Effektlar:** yulduzlar parallaksi, kema alangasi, kema himoya miltillashi (7 Hz), asteroid urilishida ekran silkinishi + zarrachalar, shar yig'ilganda zarracha, `toast`/`banner`, `sigPanel` yashil/qizil/to'q sariq chaqnashi, energiya paneli pulse'i, ball gradienti.
- **Tekshirildi va muammo yo'q:** `genSeries` — 10 daraja × 20 000 ta: javob doim musbat butun, ≤1215 (5 xonali kiritishga sig'adi); `makeSignal` mos signal ulushi kutilgandek (.39 / .72); ketma-ket bir xil qoida chiqmaydi; token-guard (`seqTok`), arvoh-click himoyasi (`lastPD`), pauza/`visibilitychange` to'g'ri ishlaydi. Qatordagi takror hadlar (F_, Y, Z da 12–15%) xato emas.

## Topilmalar

### Mobil UI/UX (o'lchangan)
| ID | Daraja | Topilma | Dalil |
|---|---|---|---|
| U1 | P0 | Landscape'da o'yin yaroqsiz: sahna balandligi 74 px (ekranning 20%), kema radiusi 2.2 px. Orientatsiya himoyasi yo'q | 640×360 |
| U2 | P0 | Birinchi missiya brifingida "Parvozni boshlash" ko'rinmaydi: tugma top=660 > ekran 640; overlay 96 px scroll bo'ladi, scroll belgisi yo'q | 360×640 |
| U3 | P1 | Sahna ekranning 55% (360×640) va 50% (320×568) ni oladi. HUD+status+signal paneli 193 px ushlaydi | o'lchov |
| U4 | P1 | Pauza/Chiqish tugmalari 46×40 (balandlik <44), orasi 6 px (<8), ✕ pointerdown'da darrov ishlaydi | o'lchov |
| U5 | P1 | O'yinning eng muhim matni (signal qoidasi) 13 px. Boshqa matnlar: `.lv small` 10/9 px, `.eyebrow` 10, `.stat small` 11, `footer` 11, `.mini` 12 | CSS |
| U6 | P1 | Kontrast: ⚡ SIGNAL oq matn / `#ff9f43` = 2.04, `#ff5da2` = 2.86 (kerak ≥4.5, yoki yirik matn uchun ≥3); `--dim`/footer 4.26–4.29 | hisob |
| U7 | P1 | Rang-ko'rlik: qoidalar rangga tayanadi (L1–2 faqat `color`), yashil/qizil o'rtasidagi kontrast 1.67:1; signalda rangdan boshqa belgi yo'q | hisob |
| U8 | P1 | `user-scalable=no` — bosh sahifada zoom taqiqlangan (a11y) | meta |
| U9 | P2 | Navigatsiya tugmalari (`goFly`, `nextSec`, `yesQuit`, `againBtn`) `pointerdown`'da ishlaydi: scroll boshlanishi tasodifan bosish bo'ladi | `tap()` |
| U10 | P2 | `prefers-reduced-motion` faqat CSS'ni o'chiradi; canvas (silkinish, zarracha, yulduz tezligi) davom etadi | CSS+JS |
| U11 | P2 | "🔐 Kod **3**" chipi raqam sifatida ball/hisoblagichga o'xshaydi; aslida kod uzunligi | HUD |
| U12 | P3 | HUD/boshqaruvda emoji-ikonlar (⏸ ✕ ◀ ▶ ⚡ 🔋 🔐) — platformaga qarab turlicha chiziladi | skill qoidasi |
| U13 | P3 | Bosh sahifa 2721 px (360 kenglikda ~4.2 ekran); "Nega shunday" matni uzun, ochiq turadi | o'lchov |
| U14 | P3 | ~300 KB base64 logotip inline CSS/head'da: kesh yo'q, parse sekin | fayl |

### Zonalar logikasi
| ID | Daraja | Topilma |
|---|---|---|
| Z1 | P0 | **Energiya shkalasi "yashirilmaydi".** `Lm>=5` da brifing "Shkala yashirilgan — o'zingiz hisoblang" deydi, lekin faqat `#ebarWrap` yashiriladi; `0 / 22` matni ko'rinib turadi (brauzerda tasdiqlandi: `energyBoxText: "Energiya 0 / 22"`). Rejalashtirish (`plan`) vazifasi o'z mohiyatini yo'qotadi |
| Z2 | P1 | Telegram'da yopish/pastga surish missiyani indamay yo'qotadi: `enableClosingConfirmation()` yo'q |
| Z3 | P2 | `logic` pog'onasi har sektorda ±1 (ushlab turish yo'q) → o'rtacha ~50% xato, ✕ tez-tez chiqadi (motivatsiya). `memory/signal/math` da "ushlab turish" bor |
| Z4 | P2 | Ko'nikma ballari kichik tanlovdan: `logic` ∈ {0,33,67,100} (n=3), `flex` ≈4 signal/sektor. "O'sish nuqtasi" tavsiyasi shu shovqinli ballardan tanlanadi; `deltas` esa moslashuvchan qiyinlikka nisbatan o'lchanadi (deyarli ma'nosiz) |
| Z5 | P2 | `CODE_SYMS` (▲●■★◆✚) va signal shakllari (●■▲★) bir xil glyph'lar. Ataylab interferensiya bo'lsa — hujjatlashtirilmagan; bo'lmasa — chalg'itish manbai |
| Z6 | P3 | To'g'ri rad etish (No-Go) va o'tkazib yuborilgan mos signal haqida matnli/ovozli fikr-mulohaza yo'q (faqat panel rangi) |

## Qamrov ICHIDA

### Faza 1 — P0 (alohida, kichik). HOZIRGI BOSQICH: faqat shu faza
Tartib (foydalanuvchi qarori, 2026-10-05): faqat Faza 1 bajariladi; qabuldan keyin TO'XTAYDI va natija ko'rsatiladi; foydalanuvchi telefonda o'zi tekshiradi; Faza 2 (ovoz) uchun alohida ruxsat beriladi. Beshta fazani birdaniga rejalashtirmaslik.

**Z1 — yashirin shkala.** `CFG.hideSumLvl` (=5) yangi konstanta; hozirgi uchta `Lm>=5` (`startFlight`, `briefing` matni) shunga almashtiriladi. Shu darajada va undan yuqorida `#eNow` joriy yig'indi o'rniga `?` ko'rsatadi (`energyHud()` ichida), panel `? / <target>` bo'ladi; darvoza to'lganda/oshib ketganda `toast` mavjud holda. `eBar` yashirinligi mavjud. Brifing matni o'zgarmaydi (endi to'g'ri). Pastroq darajalarda hammasi avvalgidek.
**U1 — landscape himoyasi.** `#game` ichida `rotateLayer` ("Telefonni tik holatga qaytaring", ikonka — inline SVG, emoji emas). Ko'rinish faqat CSS orqali: `@media (orientation:landscape) and (max-height:520px) and (pointer:coarse)` (foydalanuvchi qarori 2026-10-05: `pointer:coarse` qo'shildi, desktop'dagi past oynada qatlam chiqmasin). Qatlam `.pauseLayer` (z-index 40) dan yuqori. JS: `matchMedia` bilan bir xil shart (`LAND`); `change` hodisasida va `startMission()` oxirida `canPause()&&!paused` bo'lsa `pause(false)` (flight bilan cheklanmaydi: kod darvozasi va navigatsiya taymeri landscape'da yo'qolib ketmasligi uchun). `resume()` `LAND.matches` bo'lsa hech narsa qilmaydi. Telegram: `typeof w.lockOrientation==='function'` va hozir portrait bo'lsa (`lockOrientation` HOZIRGI rejimni qotiradi!) `startMission`'da chaqiriladi, `quitMission`'da `unlockOrientation`. Xatolar `console.warn`. Bosh sahifa landscape'da ishlayveradi.
**U2 — brifing CTA.** `#goFly` o'ralgan konteyner `.ov` ichida `position:sticky` (pastda, fon gradienti bilan), scrollsiz ko'rinadi (sticky ofsetini `.ov` padding'i bilan o'lchab sozlash). Birinchi missiya (`data.missions===0&&M.sector===1`) uchun ixcham `.hint` brifingda qoladi: sticky tugmadan oldin, oddiy oqimda (`#briefNext>.hint`, 1–2 qator): "◀ ▶ — suring · ⚡ SIGNAL — mos signalda bosing". Sticky konteyner ichiga QO'YILMAYDI (320×568 da "Energiya maqsadi" kartasini yopib qo'yadi). Countdown ekranidagi qator ham qoladi (`countdown()`): "◀ ▶ — kemani suring · ⚡ SIGNAL — qoidaga mos signalda bosing". Qabul: 360×640 va 320×568 da `#goFly` scrollsiz ko'rinadi; 360×640 da hint ham ko'rinadi, 320×568 da hint scroll oxirida tugma ustida ko'rinadi.
**Yopiq qolsin.** `.vercelignore` ga `mind-pro-orbita.html` qo'shiladi (Vercel'da ochiq URL bo'lmasligi uchun).
**`scripts/check-orbita.js` (≤60 qator)** — shu fazada yoziladi (keyingi fazalar regressiyasini ushlaydi, ular uni kengaytiradi): Mind Kids tekshiruv skriptlari uslubida HTML'ni matn sifatida o'qiydi, `<script>` sintaksisini tekshiradi (`vm.Script`), sof funksiyalarni DOM stub bilan baholaydi: har L (1..10) uchun `genSeries` javobi musbat butun va ≤99999, 5 ta butun had; `makeRule(L, prev)` ketma-ket takrorlamaydi; `makeSignal` mos signal ulushi 0.3–0.8; `adapt` natijasi `memory` 3–8, qolganlari 1–10 (haddan tashqari natijalar bilan ko'p marta chaqirib); `CFG.hideSumLvl` mavjud; `.vercelignore` da `mind-pro-orbita.html` bor; CSS `@media` va JS `LAND` so'rovi bir xil (sinxron).

### Faza 2 — Ovoz
Dvigatel: Web Audio sintezi, tashqi fayl yo'q (bitta-fayl ruhi saqlanadi). `mind-kids.html` dagi `Snd` (qator ~208) naqshini qayta ishlatish: `ac()` + `tone(f,d,type,vol,delay)`; ustiga qo'shiladi: master `GainNode`, `DynamicsCompressorNode`, shovqin buferi (asteroid uchun), polifoniya cheklovi, bir xil tovushni qayta ishga tushirish oralig'i.

**S1 — qoidalar (muhim, o'lchovni buzmaslik uchun):**
- Signal paydo bo'lganda tovush **yo'q** (aks holda diqqat/vigilance o'lchovi buziladi va maqsad/maqsad-emas farqi sizib chiqishi mumkin).
- Kod belgilarini ko'rsatishda belgi-ga xos balandlik **yo'q**: barcha belgilar uchun bir xil `codeTick`. Aks holda eshitish orqali kodlash ishchi xotira o'lchovini o'zgartiradi. Kod tugmalarida ham hamma tugma bir xil `key` tovushi.
- Shar tovushi qiymatga bog'liq emas (faqat musbat/manfiy). Aks holda hisob vazifasiga eshitish ko'magi beriladi.
- Ovoz o'chiq bo'lsa o'yin to'liq o'ynaladi: har bir ovoz signali vizual ekvivalentga ega (hozir bor).
- Fon musiqasi yo'q (kognitiv yuk, 50 s parvoz). Muhit ovozi — keyingi bosqich.

**S2 — hodisa xaritasi** (hammasi `SFX` jadvalida, magic number yo'q):
| Hodisa | Tovush |
|---|---|
| UI tugma | `click`: sine 560 Hz, 60 ms, vol .10 |
| Pauza / davom | 520→390 Hz / 390→520 Hz, 2 nota, 90 ms |
| Kod belgisi ko'rsatildi | `codeTick`: sine 440 Hz, 50 ms, vol .06 (hamma belgi uchun bir xil) |
| Kod yashirildi | `lock`: triangle 330 Hz 80 ms + 220 Hz 120 ms |
| Countdown 3-2-1 / 🚀 | sine 440 Hz 80 ms ×3; 880 Hz 220 ms |
| Signal paydo bo'ldi | **jim** |
| Mos signal bosildi (hit) | 660→880 Hz, 2 nota 70 ms, vol .16; ketma-ket hit'da +1 yarim ton, ko'pi bilan 5 pog'ona (`hitStreak`, xato/o'tkazishda 0) |
| Noto'g'ri bosish / ortiqcha bosish | triangle 180 Hz, 160 ms, vol .20 |
| Mos signal o'tkazildi / to'g'ri rad | **jim** (faqat vizual) |
| Qoida o'zgardi | sine 880 Hz → 660 Hz, 110 ms har biri, vol .14 (banner bilan birga) |
| Musbat / manfiy shar | sine 740 Hz 70 ms / triangle 330 Hz 90 ms |
| Energiya darvozasi to'ldi | 523 / 659 / 784 Hz, 80 ms har biri |
| Oshib ketdi (overshoot) | sawtooth 240→120 Hz glissando, 220 ms, vol .12 |
| Asteroid urildi | past chastotali filtrlangan shovqin (LP 600 Hz) 150 ms, vol .25 + sine 90 Hz 120 ms |
| Parvoz tugadi | 392 / 494 / 587 Hz, 3 nota |
| Kod to'g'ri / noto'g'ri; Navigatsiya to'g'ri / noto'g'ri / vaqt tugadi | Mind Kids `ok` / `bad` naqshi |
| Sektor natijasi | 2 nota; Missiya yakuni — Mind Kids `win` (4 nota); yangi rekord — +1046→1318 Hz yaltirash |

**S3 — ishga tushirish va hayot sikli.**
- `AudioContext` birinchi `pointerdown` ichida yaratiladi/`resume()` qilinadi (global `lastPD` tinglovchisi yonida). Gesturedan oldin ovoz chalinmaydi.
- `visibilitychange` hidden → `ctx.suspend()`, visible → `resume()`.
- Pauza qatlami ochiq bo'lsa yangi ovoz chalinmaydi (`paused` tekshiruvi).
- Polifoniya ≤ `CFG.audio.maxVoices` (6); bir xil ID `CFG.audio.throttleMs` (60 ms) ichida qayta chalinmaydi.

**S4 — o'chirish tugmasi.** Bosh sahifa `.top` qatorida va pauza menyusida 44×44 tugma (`aria-pressed`, `aria-label`). Holat `localStorage['mpro_orbita_snd']` ('1'/'0'), `try/catch` bilan, standart: yoqilgan. SVG ikonka (emoji emas).

**S5 — haptic.** `haptic()` ga `navigator.vibrate` zaxirasi (faqat Telegram haptic yo'q bo'lganda, `vibrate` mavjud bo'lsa): success 15 ms, error [30,40,30], warning 25 ms, light 8 ms. Haptic faqat: darvoza to'ldi, oshib ketdi, asteroid, qoida o'zgardi, noto'g'ri bosish, kod/navigatsiya natijasi, **va** ⚡ SIGNAL bosilganda `light` (tasdiq). Har shar yig'ishda vibratsiya YO'Q.

### Faza 2 bo'linishi (foydalanuvchi qarori, 2026-10-05)
- **2a (hozirgi):** `Snd` dvigateli + to'liq `SFX` jadvali + `CFG.audio`, S1, S3, S4. O'yinga faqat 8 ta ID ulanadi: `click`, `pause`, `resume`, `codeTick`, `lock`, `key`, `orbPos`, `orbNeg`.
- **2b (keyin, alohida ruxsat):** S2 ning qolgan hodisalari (countdown, hit/wrong, qoida, darvoza, overshoot, asteroid, parvoz tugadi, ok/bad, sektor, win, record) + S5 haptic. 2b da hal qilinadi: darvoza/overshoot paytida `orb` tovushi almashtiriladimi yoki ustiga qo'shiladimi.

**2a — tasdiqlangan farqlar (S1–S4 ga tuzatish):**
1. `key` (S2 jadvalida yo'q edi): sine 620 Hz, 40 ms, vol .08 — kod va navigatsiya padidagi barcha tugmalar, ⌫ va OK ham.
2. `SFX` yozuvida `ui:1` bayrog'i: `click`, `pause`, `resume` pauza ochiq bo'lsa ham chalinadi; qolgan (o'yin) tovushlari pauzada bloklanadi.
3. Unlock hodisalari: `pointerdown`, `pointerup`, `touchend`, `keydown`, `click` (document, capture). Touch'da faollashtiruvchi hodisa `pointerup/touchend`, shuning uchun birinchi tapning o'zi jim bo'lishi mumkin. Unlock har gesture'da `ctx.state!=='running'` bo'lsa `resume()` qiladi (iOS "interrupted" holatidan tiklanish).
4. S4: bosh sahifa `.top` da 44×44 SVG ikonka tugma (`#sndHome`); pauza menyusida "Ovoz" yorlig'i + SVG bilan keng tugma (`#sndPause`, balandlik ≥48). `aria-label="Ovoz"` doimiy, holat `aria-pressed` bilan.
5. Ovoz o'chiq bo'lsa `AudioContext` yaratilmaydi; yoqilganda (shu click gesture ichida) yaratiladi va `click` tasdiq tovushi chalinadi.

**2a — dvigatel:**
- Yangi banner `/* ================= ovoz ================= */` "saqlash" bo'limidan keyin, "signal qoidalari" dan oldin (check skriptlari `'use strict'`…`/* ================= holat` oralig'ini baholaydi).
- `CFG.audio={master:.6,maxVoices:6,throttleMs:60,logMax:200}`; `SND_KEY='mpro_orbita_snd'`.
- `SFX`: `id → {ui?, n:[{f,to?,d,type,vol,at}], noise?:{lp,d,vol}}` — S2 dagi barcha hodisalar + `key`. Mind Kids `ok/bad/win` qiymatlari `mind-kids.html` ~211–214 dan.
- Zanjir: ovoz `GainNode` → master `GainNode(CFG.audio.master)` → `DynamicsCompressorNode` → destination. Shovqin buferi unlock'da bir marta yaratiladi.
- `Snd.play(id)` faqat ID oladi (qiymat/belgi argumenti yo'q). Darvozalar tartibi: ctx yo'q yoki gesture yo'q → `gesture`; `!on` → `off`; `ctx.state!=='running'` → `ctx`; `isPaused()&&!ui` → `paused`; bir xil ID `throttleMs` ichida → `throttle`; faol ovoz guruhlari ≥`maxVoices` → `voices` (yangisi tashlanadi).
- `Snd.vis(hidden)`: hidden → `suspend()`, visible → `on` bo'lsa `resume()`. `Snd.isPaused` standart `()=>false`, `holat` dan keyin `()=>paused` ga almashtiriladi.
- Ulanish joylari: `briefing` step (belgi → `codeTick`, yashirildi → `lock`); `collect` boshida `o.v>0?'orbPos':'orbNeg'`; kod darvozasi `add/del/ok` va navigatsiya `key` closure'lari ichida `key`; `pause()` o'tishda `pause`, `resume()` muvaffaqiyatda `resume`; `visibilitychange` → `Snd.vis`; `tap(el,fn,snd)` ixtiyoriy 3-argument → `click`: startBtn, goFly, nextSec, homeBtn, againBtn, quitBtn, yesQuit, noQuit. `pauseBtn/resumeBtn/exitBtn` da `click` yo'q; ⚡ SIGNAL 2a da jim.
- Xatolar `console.warn` bilan (jim `catch` yo'q).

**2a — `Snd.log` test hook:** standart `null`; test `Snd.log=[]` ni `page.evaluate` bilan o'rnatadi (URL parametri yoki `window` bayrog'i yo'q). Har `play()` urinishi: `{id,ok,why,f}` (`f` — jadvaldagi chastotalar). `logMax` bilan cheklangan, shaxsiy ma'lumot yo'q, prodda narxi bitta `if`.

**2a — tekshiruv:** `scripts/check-orbita-audio.js` (yangi; `check-orbita.js` 60 qatorda qoladi). Uslub o'sha: bog'liqliksiz node, HTML matn sifatida. Statik: har `Snd.play(` argumenti literal yoki `shart?'a':'b'`; har ID `SFX` da bor; `showSig` tanasida va `F.sig=Object.assign` qatorida `Snd.` yo'q; `codeTick` faqat bitta chaqiruv joyida, `SFX` da belgiga xos ID yo'q; orb sharti faqat `o.v>0`. Dvigatel (soxta `AudioContext` + soxta soat): gesturedan oldin ctx/tugun yo'q; mute → 0 tugun, `localStorage` yoziladi, unlock ctx yaratmaydi; `ui:false` pauzada bloklanadi, `ui:true` o'tadi; throttle 59/61 ms; polifoniya ≤6; `SFX` dagi HAR ID xatosiz chalinadi va ≥1 tugun yaratadi; `vis(true)`→`suspend`, `vis(false)`→`resume`. Playwright e2e repo'ga qo'shilmaydi — qabulda Playwright MCP bilan qo'lda.

**2a — qabul mezonlari:** 11 (a)–(e) quyidagicha aniqlashtiriladi: (a) gesturedan oldin `Snd.ctx===null`, `play` → `why:'gesture'`, real tugun 0; birinchi tapdan keyin `running`. (b) kod uzunligi 3 va 6 da `codeTick` soni = uzunlik, hammasi bir xil; ≥5 signal paydo bo'lishida log'da yozuv yo'q; `collect` `+1,+9,−1,−6` → `orbPos,orbPos,orbNeg,orbNeg`; padlardagi barcha tugmalar `key`. (c) mute → `mpro_orbita_snd==='0'`, `aria-pressed="false"`, qisqartirilgan (`CFG.flight=5`) missiya oxirigacha o'ynaladi, real tugun soni o'zgarmaydi, qayta yuklashda saqlanadi; localStorage bloklangan bo'lsa standart yoqilgan + `console.warn`. (d) hidden → `suspended`, visible → `running`. (e) konsolda xato yo'q. Qo'shimcha: pauzada `codeTick/orb*` → `paused`, `click/pause/resume` o'tadi; ikkala tugma ≥44×44 (320 va 360 kenglikda), gorizontal scroll yo'q; Faza 1 mezonlari 1–3 regressiyasiz; 16-band.

### Faza 2b bo'linishi (foydalanuvchi qarori, 2026-10-05)
2a mexanikasi telefonda ishladi, lekin tovushlar "oddiy pip", action hissi yo'q. 2a alohida commit qilindi (rollback nuqtasi). 2b ikkiga bo'linadi:
- **2b-1 (hozirgi):** dvigatel kengaytmasi + "action" retseptlar + `scripts/sfx-board.html`. **O'yinga hech narsa ulanmaydi** (`Snd.play` chaqiruv joylari o'zgarmaydi).
- **2b-2 (keyin, retseptlar quloq bilan tasdiqlangach):** S2 qolgan hodisalarini ulash + S5 haptic.

**2b-1 — dvigatel kengaytmasi** (hammasi `CFG.audio`/`SFX` orqali, magic number yo'q):
- `CFG.audio.echo={time:.18,fb:.3,mix:.25}`, `CFG.audio.detMax=50` (cents).
- Nota: `det` (cents) → ikki oscillator, `detune` ±det/2, har biri vol/2; `lp`/`lpTo`/`q` → osc va gain orasida lowpass `BiquadFilter`, `lpTo` bo'lsa exponential sweep.
- Shovqin: `type` ∈ lowpass|bandpass|highpass (standart lowpass), `lp` — filtr chastotasi (bandpass'da markaz), `lpTo` sweep, `q`.
- Bitta global echo bus (unlock'da bir marta): `send` Gain → `DelayNode(time)` ⇄ feedback Gain(`fb`) → wet Gain(`mix`) → master. `SFX` yozuvida `fx:1` bo'lsa tovush `send` ga ham yuboriladi.
- Polifoniya guruh bo'yicha (echo dumi hisoblanmaydi), throttle o'zgarmaydi, `play(id)` faqat ID oladi.

**2b-1 — retseptlar** (boshlang'ich qiymatlar, sfx-board'da sozlanadi):
| ID | Retsept |
|---|---|
| `ast` | noise lowpass 2000→200 Hz, q 1, 350 ms, .30 + sine 120→40 Hz 300 ms .35 ("boom"). **Balandligi boshqalardan ancha yuqori — sfx-board'da birinchi sozlanadi** |
| `go` | noise bandpass 400→3000 Hz, q 2, 450 ms, .22 ("vuush") + saw 110→440, lp 1200, 400 ms, .08 |
| `gate` | saw 523/659/784/1046, qadam 60 ms, har biri 120 ms, det 12, lp 3000, .07, `fx:1` (power-up) |
| `over` | saw 400→60, lp 3000→200, 400 ms, .12 (power-down) |
| `hit` | square 1200→600, lp 4000, 90 ms, .07 ("lazer") |
| `wrong` | saw 110, det 15, lp 500, q 4, 200 ms, .14 (past buzz) |
| `rule` | square 880 (120 ms) → 660 (160 ms), lp 2000, .06 (ikki tonli filtrlangan signal) |
| `ok` / `bad` / `sector` | action uslubida qayta ishlanadi (javobdan keyin chalinadi — o'lchovga ta'siri yo'q): `ok` — yorqin ikki nota yuqoriga, det, qisqa `fx`; `bad` — past filtrlangan pasayuvchi buzz; `sector` — qisqa arpedjio + `fx` |
| `win` | 523/659/784/1046/1318 arpedjio, det 8, .12, `fx:1` |
| `record` | triangle 1046→1568 va 1318→1976 yaltirash, `fx:1` |
| `flightEnd` | saw 392/494/587/784, lp 2500, det 8, `fx:1` |
| `orbPos` / `orbNeg` | triangle 880→1320, 60 ms, .07 / triangle 440→300, 70 ms, .07 — yorqinroq, qisqa, yumshoq; faqat ishoraga bog'liq |
| O'ZGARMAYDI | `codeTick`, `key`, `click` (S1, neytral); `cd` (sodda qisqa "tik", action faqat `go` da); `pause`, `resume`, `lock` |

**2b-1 — `scripts/check-orbita-audio.js`:** soxta kontekstga `createDelay`, `detune`, `Q`. Validatsiya: `det` 0..`detMax`; `lp/lpTo/q` > 0; noise `type` ruxsat etilgan uchtadan; `fx` faqat 1; `echo.fb<.9`; `mix` 0..1; `time` `DelayNode` maksimumidan kichik. Dvigatel: `det` → 2 oscillator; `lp` → filtr; `fx:1` → `send` ga ulanadi, `fx`siz — ulanmaydi; echo bus bir marta; polifoniya/throttle `det`/`fx` bilan o'zgarmaydi. S1 qo'riqchisi: `codeTick`, `key`, `click`, `cd` retseptlari aniq qiymatlariga solishtiriladi. sfx-board markerlari (`const CFG=`, `ovoz` va `signal qoidalari` bannerlari) HTML'da bor. `Snd.play` chaqiruv joylari soni 2a dagidek.

**2b-1 — `scripts/sfx-board.html`** (prod faylga kod qo'shilmaydi; `scripts/` `.vercelignore` da): `fetch('../mind-pro-orbita.html')` → `const CFG=…;` qatori va `ovoz`…`signal qoidalari` oralig'i `new Function` bilan baholanadi. `Snd.on=true` (setOn emas — `mpro_orbita_snd` o'zgarmaydi). Har ID uchun ≥56 px tugma, guruhlar: Neytral (S1), Parvoz, Darvoza, Natija, UI; tugma ostida retsept qisqa matnda; master volume slider (`Snd.mg.gain`, 0–1); oxirgi natija (`ok`/`why`). 320–360 kenglikda gorizontal scroll yo'q, emoji yo'q. Telefonda: `http://<IP>:8765/scripts/sfx-board.html`.

**2b-1 — qabul:** 4 ta check skripti OK; mutatsiyalar ushlanadi (`fb=.95`, `codeTick` ga `fx:1`, `send` ulanishini olib tashlash); sfx-board 360 va 320 da ochiladi, 22 ta tugma `ok`, konsolda xato yo'q; o'yin regressiyasiz (2a brauzer tekshiruvlari); `det` bor tovushda oscillator soni ikki baravar.

**2b-2 — eslatma (qaror tasdiqlangan):** `play(id,step)` QILINMAYDI, "play faqat ID" qoidasi saqlanadi. Hit ketma-ketligi: `SFX` da `hit0..hit5` bitta asos retseptdan (har pog'ona +1 yarim ton) generatsiya qilinadi, `const HIT_IDS=[...]`, chaqiruv `Snd.play(HIT_IDS[k])` (`k=Math.min(hitStreak,5)`). `check-orbita-audio` literal bo'lmagan argument sifatida faqat shu naqshga ruxsat beradi.

### Faza 3 — Effektlar
Byudjet: bir vaqtda ko'rinadigan asosiy effekt ≤2; zarrachalar ≤120; `shadowBlur` faqat kemada; dt chegarasi 50 ms saqlanadi.
- **E1 Urilish:** silkinishga qo'shimcha sahnada qizil chekka vinyetka (alpha ≤.35, ≤200 ms), kemada halqa.
- **E2 Shar yig'ish:** shar o'rnida "+3/−2" suzib chiqadigan matn (canvas, 600 ms, ease-out). `toast` faqat muhim hodisalarga qoladi (darvoza, oshib ketish, urilish, qoida) va navbat bilan ishlaydi (hozir bitta element qayta yoziladi, tez hodisalarda yo'qoladi); har biri ≥600 ms.
- **E3 Kema:** harakat yo'nalishiga qarab ±8° egilish (lerp) va alanga uzunligi; iz zarrachalari ≤20.
- **E4 Darvoza to'ldi:** kemada kengayuvchi halqa + energiya paneli to'ldirish chaqnashi (mavjud oltin zarrachalarga qo'shimcha).
- **E5 O'tishlar:** `.ov` kirish animatsiyasi 200 ms ease-out (hozir birdan almashadi); parvoz tugashida 600 ms davomida yulduzlar tezlashadi.
- **E6 Countdown / kod:** raqam "pop" (scale .8→1, 220 ms); kod belgisi "pop" (120 ms). Faqat CSS.
- **E7 Natija:** ball 0→qiymat sanash (600 ms); ko'nikma chiziqlari 0 dan o'sadi (hozir `.bar span` kenglik bilan yaratiladi, shuning uchun `transition` ishlamaydi — rAF'dan keyin o'rnatiladi).
- **E8 Xavfsizlik:** kema himoya miltillashi 7 Hz → ≤4 Hz; to'liq ekran chaqnashi sekundiga ≤3.
- **Reduced motion (U10):** `matchMedia('(prefers-reduced-motion: reduce)')` bayrog'i: silkinish yo'q, zarrachalar ≤20, yulduz tezligi `.3`, `banner` scale yo'q. Vizual fikr-mulohaza (rang chaqnashi) qoladi.

### Faza 4 — Mobil UI/UX
- **U3 vertikal byudjet:** `sigPanel` min-height 68→56 (sigBox 48), `gstatus` balandligi 61→~52. Maqsad: sahna ≥58% (360×640) va ≥52% (320×568). Obyekt masshtabi pastki chegarasi `U≥0.75` (kema/asteroid kichraymasin).
- **U4 tugmalar:** Pauza 44×44; ✕ HUD'dan olib tashlanadi (qaror tasdiqlangan: chiqish faqat pauza menyusida, Telegram BackButton ham pauza ochadi); qolgan HUD elementlar orasi ≥8 px.
- **U5 tipografiya:** parvozdagi signal qoidasi ≥16 px (2 qatorgacha); o'qiladigan matn ≥14 px; HUD yorliqlari ≥12 px (`.lv small`, `.eyebrow`, `.stat small`, footer 12 ga ko'tariladi).
- **U6 kontrast:** ⚡ SIGNAL va `primary` matni ikkala gradient nuqtasida ≥4.5:1 — taklif: matn `#1a0b10` (9.4 va 6.7:1) yoki gradient `#c2410c→#be185d` oq matn bilan (5.2 / 6.0). `primary` `#3e91ff` (3.13) → `#2563eb` (5.17). `--dim` → `#7b87a8` (5.0/5.5).
- **U7 rang-ko'rlik rejimi:** pauza menyusi va bosh sahifada "Rangsiz belgilar" sozlamasi (`mpro_orbita_cb`, standart o'chiq): signal glyph ostida rang harfi (Y/Q/K/S) va qoida matnida o'sha harf. Yoqilganda palitra Okabe–Ito'ga o'tadi (`#56b4e9`, `#e69f00`, `#d55e00`, `#009e73` — hammasi `#060918` ustida ≥5.1:1).
- **U8:** meta viewport'dan `user-scalable=no` olinadi; o'yin elementlarida `touch-action` (mavjud) qoladi.
- **U9:** `tap()` ga ikkinchi rejim: navigatsiya/UI tugmalari **pointerup**'da, ≤10 px siljish bilan ishlaydi; gameplay (⚡ SIGNAL, kod/navigatsiya klaviaturalari, ◀ ▶ hold) pointerdown'da qoladi (latency).
- **U11:** "🔐 Kod 3" → "3 belgi" (yoki 3 ta nuqta).
- **Z2:** missiya davomida `Telegram.WebApp.enableClosingConfirmation()`, `quitMission`/`missionReport`'da `disableClosingConfirmation()` (mavjud bo'lsa, `try/catch`).

### Faza 5 — Logika sifati
- **Z3:** `logic` uchun 2-yuqoriga/1-pastga: ketma-ket 2 to'g'ri → +1, 1 xato → −1; hisoblagich `data.hold.logic` (yangi ixtiyoriy maydon; `load()` `Object.assign(f,d)` bilan eski yozuvlar bilan mos). `data.v` o'zgarmaydi.
- **Z4:** "O'sish nuqtasi" va `deltas` faqat yetarli tanlovda: `CFG.minN` = {att/inh: ≥10 urinish yig'indisi, flex ≥6, logic ≥2 missiya, wm ≥2 missiya}; `history.length<2` bo'lsa "Ma'lumot yig'ilmoqda". Yetarli bo'lmagan ko'nikmalar tavsiya tanlovidan chiqariladi.
- **Z5 (qaror tasdiqlangan: interferensiya ataylab emas):** kod glyph'larini signal shakllaridan (●■▲★) ajratish: `CODE_SYMS` ni ◆ ✚ + 4 ta boshqa, signal shakllariga o'xshamaydigan belgiga almashtirish. Yangi glyph'lar Android'da (Noto Sans Symbols va tizim shriftlari) to'g'ri chiqishi tekshiriladi; chiqmaydiganlari o'rniga CSS/SVG shakl ishlatiladi.
- **`scripts/check-orbita.js`:** Faza 1 da yozilgan (yuqoriga qarang); bu fazada Z3/Z4 uchun tekshiruvlar qo'shiladi.

## Qamrov TASHQARISIDA (bularni qilma!)
- Vizual restyle (Claymorphism va h.k.), palitra/shrift almashtirish (faqat U6/U7 da aytilgan qiymatlar).
- Fon musiqasi, muhit ovozi, ovozli diktor (TTS).
- iOS jim rejimi uchun aylanma yechim (yashirin `<audio>` va h.k.) — qaror: qilinmaydi, haptic + vizual fikr-mulohaza yetarli.
- O'yin balansi: `fall`, `aEvery`, `sigDur`, ball formulalari, sektorlar soni (`CFG.sectors=3`), parvoz davomiyligi (`CFG.flight=50`).
- Yangi o'yin rejimlari, interaktiv o'quv (tutorial) bosqichi, ru/en tillar (alohida spec).
- Saqlashni Telegram CloudStorage'ga ko'chirish (hozir faqat localStorage — sahifada ochiq aytilgan).
- Base64 logotiplarni tashqi faylga chiqarish (U14) — faqat alohida qaror bilan.
- `mind-kids.html` va uning `check-*.js` skriptlari — ularga tegilmaydi (Orbita ularni o'qimaydi).
- Commit/push/deploy.

## Qabul mezonlari
Hammasi brauzerda (`python -m http.server 8765`, Playwright) tekshiriladi.
1. **Z1:** `data.levels.math=5` bilan parvozda `#energyBox` matni joriy yig'indini o'z ichiga olmaydi (`? / N`); `math=4` da avvalgidek `0 / N`.
2. **U1:** 640×360 da missiya ichida "tik holatga qaytaring" qatlami ko'rinadi, `paused===true`; 360×640 ga qaytsa davom ettirish mumkin.
3. **U2:** birinchi missiya brifingida (toza localStorage) 360×640 va 320×568 da `#goFly.getBoundingClientRect().bottom <= innerHeight`, scrollsiz.
4. **U3:** parvozda `stage.height/innerHeight` ≥ 0.58 (360×640), ≥ 0.52 (320×568).
5. **U4/U5:** HUD tugmalari ≥44×44, orasi ≥8 px; `#ruleText` computed `font-size` ≥ 16 px; `.lv small`, `.eyebrow`, `.stat small`, `footer` ≥ 12 px.
6. **U6:** SIGNAL va `primary` tugma matni/foni kontrasti ikkala gradient nuqtasida ≥4.5 (hisob skripti natijasi ilova qilinadi); `--dim` ≥4.5 `#10162b` ustida.
7. **U7:** rang-ko'rlik rejimi yoqilganda har signalda harf ko'rinadi, `localStorage['mpro_orbita_cb']==='1'`, qayta yuklashda saqlanadi.
8. **U8:** meta viewport'da `user-scalable` yo'q.
9. **U9:** `#goFly` ustida pointerdown + 30 px siljish + pointerup — parvoz boshlanmaydi; oddiy tap — boshlanadi. ⚡ SIGNAL pointerdown'da darrov ishlaydi.
10. **U10:** `emulateMedia({reducedMotion:'reduce'})` da `F.shake` effekti qo'llanmaydi, zarrachalar soni ≤20.
11. **Ovoz:** (a) gesturedan oldin `AudioContext.state!=='running'` va hech narsa chalinmaydi; (b) sinov hook orqali `Snd.log` da: signal paydo bo'lishida yozuv YO'Q, kod belgilarining hammasida bir xil `codeTick`, shar tovushi qiymatga bog'liq emas; (c) o'chirish yoqilganda `tone()` chaqirilmaydi, o'yin oxirigacha o'ynaladi; (d) `visibilitychange` hidden da `ctx.state==='suspended'`; (e) konsolda xato yo'q.
12. **Haptic:** `navigator.vibrate` mavjud, Telegram yo'q muhitda asteroid urilishida chaqiriladi; shar yig'ishda chaqirilmaydi.
13. **Z2:** Telegram mock bilan missiya boshlanganda `enableClosingConfirmation` chaqiriladi, `quitMission`/`missionReport` da o'chiriladi.
14. **Z3:** 2 ketma-ket to'g'ri navigatsiya → daraja +1; 1 xato → −1; eski `mpro_orbita_v1` yozuvi (`hold` maydonisiz) xatosiz yuklanadi.
15. **Z4:** toza saqlashda birinchi missiya natijasida "O'sish nuqtasi" o'rniga "Ma'lumot yig'ilmoqda".
16. `node scripts/check-orbita.js` — 0 xato. HTML ichidagi `<script>` `node --check` dan o'tadi. Konsolda xato/ogohlantirish yo'q.
17. Samaradorlik: Chrome DevTools CPU 4× sekinlatish bilan 50 s parvozda kadr vaqti p95 ≤ 25 ms (effektlar byudjeti).

## Texnik
- **Buyruqlar:**
  - `node scripts/check-orbita.js` — sintaksis, sof logika, `adapt`, `CFG.hideSumLvl`, `.vercelignore`, landscape so'rovi sinxronligi.
  - `node scripts/check-orbita-audio.js` — ovoz: S1 statik qoidalari + soxta `AudioContext` bilan dvigatel testlari (Faza 2a dan).
  - `python -m http.server 8765` → `http://localhost:8765/mind-pro-orbita.html`.
- Fayl: `mind-pro-orbita.html` (yagona fayl; zich uslub saqlanadi, qayta formatlanmaydi; Mind Kids'dagi kabi banner bo'limlari).
- Yangi konstantalar `CFG` ga: `audio:{master:.6,maxVoices:6,throttleMs:60}`, `minN:{...}`, `fx:{maxParticles:120,rmParticles:20}`. Ovoz jadvali — alohida `SFX` obyekti. Raqamlar kod ichida tarqoq bo'lmaydi.
- Bo'limlar: `Snd` va `haptic()` → "Telegram Mini App" bo'limi yonida; `SFX`/`Snd` → yangi "ovoz" bo'limi; effektlar → "kanvas"; U1/U2/U3 → CSS "GAME"; Z1 → `startFlight()` (qator ~458) va `energyHud()`; Z3 → `adapt()`; Z4 → `missionReport()`.
- Mavjud naqshlar qayta ishlatiladi: `later()` / `seqTok` himoyasi, `tap()`, `toast()`/`banner()`, `try/catch` bilan localStorage. Jim `catch` yo'q: ovoz/haptic xatolari `console.warn` bilan.
- Saqlash kalitlari: `mpro_orbita_v1` (mavjud), yangi `mpro_orbita_snd`, `mpro_orbita_cb`.
- Bajarish tartibi: Faza 1 → 2 → 3 → 4 → 5; har fazadan keyin qabul va alohida commit (so'ralganda). Faza 1 dan keyin TO'XTALADI: foydalanuvchi telefonda tekshiradi va Faza 2 ga alohida ruxsat beradi.
- Faza 1 qabul mezonlari: yuqoridagi 1, 2, 3, 16-bandlar + `.vercelignore` tekshiruvi. Qolgan bandlar tegishli fazada.

## Ochiq savollar

### Javoblar (2026-10-05)
1. **Auditoriya:** 13+ va kattalar. Bolalar uchun emas. Shrift/rang qarorlari shunga qarab qoladi.
2. **Z1:** (a) — joriy yig'indi ham yashiriladi (`? / N`). Brifing matni o'zgarmaydi.
3. **Z5:** kod glyph'lari signal shakllari bilan bir xil bo'lishi ataylab emas. Ajratiladi; yangi glyph'lar Android'da to'g'ri chiqishi tekshiriladi (Faza 5).
4. **U4:** ✕ HUD'dan olib tashlanadi. Chiqish faqat pauza menyusida qoladi (Faza 4).
5. **Hosting:** hozircha yopiq. `mind-pro-orbita.html` `.vercelignore` ga qo'shiladi (Faza 1).
6. **iOS jim rejim:** qabul qilinadi. Haptic + vizual fikr-mulohaza yetarli. Aylanma yechim (yashirin `<audio>`) qilinmaydi.

Tartib bo'yicha qarorlar: hozir FAQAT Faza 1 (Z1, U1, U2 + `.vercelignore` + `scripts/check-orbita.js`). Qabuldan keyin to'xtash va natijani ko'rsatish; foydalanuvchi telefonda o'zi tekshiradi, keyin Faza 2 ga ruxsat beradi.
