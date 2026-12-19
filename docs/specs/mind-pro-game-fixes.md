# MIND Pro: Pashsha, IQ, Ranglar, Aylanuvchi sonlar tuzatishlari

Sana: 2026-12-19 · Papka: `MIND Pro/` · Testlar: `node --test "MIND Pro/tests/*.test.js"`

## Maqsad
4 ta o'yindagi kamchiliklarni tuzatish: Pashsha avto-start, IQ'da eslab qolish taymeri, Ranglar o'yinida tiniq ranglar, Aylanuvchi sonlarda jonsiz 60 soniyalik rejim va rekord.

## Qoidalar (EARS)

### R1. Pashsha (`fly_game.html`)
- R1.1. Raund tayyor bo'lganda (pashsha markazda), tizim `FLY_AUTO_MS = 1000` ms kutib, strelkalarni O'ZI boshlashi KERAK.
- R1.2. Bu 1-raundga ("O'ynash" bosilgandan keyin), to'g'ri va xato javobdan keyingi raundlarga ham tegishli.
- R1.3. Pastdagi "Start" tugmasi (`#actionBtn`) BO'LMASLIGI KERAK.
- R1.4. Agar o'yinchi tayyor yoki strelka fazasida pauza qilsa, davom ettirilganda raund qayta tayyor holatga qaytib, R1.1 bo'yicha o'zi boshlanishi KERAK.
- R1.5. Barcha taymerlar `round.later` orqali bo'lishi KERAK (pauza/qayta boshlashda eski taymer ishlamasin).

### R2. IQ (`iq_game.html`)
- R2.1. Raund boshida barcha raqamlar ko'rinadi va `memoMs(n) = (IQ_MEMO_BASE_S + IQ_MEMO_PER_N_S × n) × 1000` ms (`IQ_MEMO_BASE_S=2`, `IQ_MEMO_PER_N_S=0.5`) davomida ko'rinib turishi KERAK; progress-bar shu vaqt davomida 1 dan 0 gacha kamayadi.
- R2.2. Vaqt tugaganda barcha raqamlar BIRDANIGA yashirilishi va javob fazasi boshlanishi KERAK; keyingi kutilgan raqam — 1.
- R2.3. Eslab qolish fazasida katakka bosish e'tiborsiz qolishi KERAK (jon ketmaydi).
- R2.4. Javob fazasida raqamlar 1, 2, 3 ... tartibda bosiladi; javob vaqti hozirgidek `(5 + n)` s; xato/vaqt tugashi hozirgidek ishlaydi.
- R2.5. Eslab qolish fazasida pauza qilinsa, qolgan vaqt saqlanadi va davomda shundan davom etishi KERAK.
- R2.6. Status matni eslab qolishda "Joylarni eslang" (ru/en ekvivalenti), javobda "Keyingisi: {n}".
- R2.7. `memoMs` PURE blokda, test bilan qoplangan bo'lishi KERAK.

### R3. Ranglar (`colors_game.html`)
- R3.1. Faqat `STROOP_INKS` blokidagi rang qiymatlari o'zgaradi; o'yin tuzilmasi, layout, mantiq o'zgarMAYDI.
- R3.2. Ranglar tiniq va bir-biridan aniq ajraladigan bo'lishi KERAK: sariq ≈ `#FFD600` (sap-sariq), to'q sariq ≈ `#FF7A00`, qizil ≈ `#E8141B` (qip-qizil), yashil, ko'k, binafsha — to'yingan.
- R3.3. Bir xil rang qiymatlari ikkala mavzuda (yorug'/qorong'i) ishlatiladi, yoki faqat yorqinlik bo'yicha minimal farq bilan; sariq hech qachon zaytun/jigarrangga o'xshamasligi KERAK.

### R4. Aylanuvchi sonlar (`Aylanuvchi sonlar.html`)
- R4.1. Jonlar (yuraklar) BO'LMASLIGI KERAK.
- R4.2. O'yin bitta `RN_TOTAL_S = 60` soniyalik taymer bilan ishlaydi; doska tozalanib keyingi darajaga o'tilganda taymer qayta boshlanMAYDI.
- R4.3. Doska tozalanganda keyingi daraja (ko'proq son, tezroq) hozirgidek boshlanadi.
- R4.4. Xato bosish vaqtdan `RN_PENALTY_S = 3` s oladi.
- R4.5. Vaqt 0 ga yetganda o'yin tugaydi va natija oynasi ochiladi: topilgan sonlar soni, erishilgan raund, xatolar, aniqlik, rekord.
- R4.6. Natija = 60 s ichida topilgan sonlar soni; rekord yangi `rotating_60` kaliti ostida saqlanadi (`scoreManager.js` reestri, `index.html` menyu kartasi). Eski `rotating_numbers` ma'lumoti o'chirilmaydi.
- R4.7. 0 ta son topilsa rekord yozilmaydi.
- R4.8. Qoidalar matni (uz/ru/en) yangi rejimga mos: "60 soniyada iloji boricha ko'p sonni 1 dan tartib bilan bosing. Xato 3 soniya oladi."

## Qabul mezonlari
- [ ] R1 — brauzerda: 1-raund va keyingi raundlar tugmasiz o'zi boshlanadi; `#actionBtn` yo'q; pauza/davom ishlaydi.
- [ ] R2 — `iq.test.js` (memoMs) + brauzer: raqamlar ko'rinadi → birdaniga yo'qoladi → 1 dan topiladi.
- [ ] R3 — ikkala mavzuda skrinshot: sariq sap-sariq, to'q sariq/qizildan ajraladi.
- [ ] R4 — `rotating.test.js`, `score.test.js` yangilangan + brauzer: yuraklar yo'q, 60 s, natija/rekord.
- [ ] To'liq suite yashil.

## Qilinmaydi
- math_game, mental_math, orbita, `mind-kids.html`, `bot/`, deploy.
