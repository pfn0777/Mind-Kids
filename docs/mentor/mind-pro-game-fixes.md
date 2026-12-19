# MIND Pro: Pashsha, IQ, Ranglar, Aylanuvchi sonlar tuzatishlari
Holat: TUGADI
Ijrochi: mentor
Turi: ISH · Hajm: KATTA
Spec: docs/specs/mind-pro-game-fixes.md
Boshlangan: 2026-12-19 · Oxirgi yangilanish: 2026-12-19 (qadam 5 — brauzer tekshiruvi o'tdi)
Baza commit (vazifa boshi): 23df51f

## Karta
Maqsad: 4 ta MIND Pro o'yinini tuzatish — Pashsha avto-start, IQ eslab qolish taymeri, Ranglar tiniqligi, Aylanuvchi sonlar 60 s jonsiz + rekord.
Qilinadi: spec R1–R4 · Qilinmaydi: o'yin tuzilmasi/dizayni (Ranglarda faqat rang qiymatlari), boshqa o'yinlar, push/deploy · Tegilmaydi: mind-kids.html, bot/, deploy/
Qabul mezonlari: spec "Qabul mezonlari"
Tekshiruv buyruqlari: qadam — `node --test "MIND Pro/tests/<fayl>.test.js"` · to'liq suite — `node --test "MIND Pro/tests/*.test.js"` · brauzer: `python -m http.server 8765` → http://localhost:8765/MIND%20Pro/index.html
REPO: C:\Users\user\Documents\Mind Kids

## Qadamlar
- [x] 1. Pashsha avto-start — `MIND Pro/fly_game.html` (commit 8f626d2, 1-urinishda; tekshiruvchi QABUL, 53/53 test)
- [x] 2. IQ eslab qolish taymeri — `MIND Pro/iq_game.html`, yangi `MIND Pro/tests/iq.test.js` (commit d23507a, 1-urinishda; tekshiruvchi QABUL, 56/56 test)
- [x] 3. Ranglar tiniqligi — `MIND Pro/colors_game.html` (commit 8a43726, 1-urinishda; tekshiruvchi QABUL, 56/56 test)
- [x] 4. Aylanuvchi sonlar 60 s jonsiz — `MIND Pro/Aylanuvchi sonlar.html`, `MIND Pro/tests/rotating.test.js`, `MIND Pro/shared/scoreManager.js`, `MIND Pro/index.html`, `MIND Pro/tests/score.test.js` (commit a921b15, 1-urinishda; tekshiruvchi QABUL, 57/57 test)
- [x] 5. Brauzerda yakuniy qo'lda tekshiruv (mentor; kod o'zgarmadi, 57/57 test)

## Qadam 5 natijalari (http://localhost:8765, built-in browser)
- Pashsha: tugma DOM'da yo'q; 1- va 2-raund o'zi boshlandi ("Следите за стрелками", 1/15 → 2/15).
- IQ: 4 raqamda eslab qolish 4030 ms (kutilgan 2000+500×4=4000); memorize'da noto'g'ri katak va 1 bosilganda jon yo'qolmadi, faza o'zgarmadi; keyin raqamlar yashirinib "Дальше: 1".
- Ranglar: dark — hamma rang tiniq; light — sariq #FFD600 kartada juda xira (kutilgan ~1.4:1, foydalanuvchi tanlovi). Foydalanuvchiga ko'rsatildi.
- Aylanuvchi sonlar: yuraklar yo'q, HUD Счёт|Рекорд; panel ko'rinib turganda bar 59.7 s; xato −3.0 s; 15 son topilgach yangi doska (20), taymer qayta boshlanmadi; vaqt 0 → "Игра окончена 15 Новый рекорд!", mp_scores'da rotating_60=15; 0 son bilan: "Новый рекорд" yo'q, mp_scores o'zgarmadi, streak oshmadi (last vaqtincha kechaga qo'yib sinaldi, keyin tiklandi); menyu kartasi Рекорд 15. Konsolda xato yo'q.
- Eslatma: yashirin brauzer panelida rAF sekinlashib, `clampDt` sabab taymer sekin yuradi (~450 s) — xato emas, panel ochilganda 60 s.

## Joriy holat (handoff)
- Faza: TUGADI.
- git: spec + holat fayli `docs:` commit qilindi · push qilinmagan.
- Nima qoldi: foydalanuvchi vazifalari (Telegram'da tekshirish, push).
- Keyingi aniq qadam: `python -m http.server 8765` (repo ildizida, background) → built-in browser http://localhost:8765/MIND%20Pro/index.html. Tekshir: (a) Pashsha — tugmasiz, 1 s dan keyin raund o'zi boshlanadi; (b) IQ — eslab qolish bari 2 s + 0.5 s×n, keyin javob fazasi, memorize'da bosish ishlamaydi; (c) Ranglar — light va dark mavzuda skrinshot (sariq kontrastini foydalanuvchiga ko'rsat); (d) Aylanuvchi sonlar — yuraklar yo'q, HUD 2 ustun to'g'ri, taymer raundlar orasida qayta boshlanmaydi, xato −3 s, vaqt 0 → natija oynasi, 0 son bilan tugatsa localStorage'da `rotating_60` best/streak yozilmaydi (DevTools: ScoreManager.best('rotating_60')), menyu kartasi rotating_60 rekordini ko'rsatadi. Vaqtni tezlashtirish uchun JS orqali `g.timeLeft` ni kamaytirish mumkin (faqat tekshiruv, faylga yozmasdan). Muammo topilsa — 4-bo'lim bo'yicha ishchiga tuzatish qadami.
- Qadam 4 natijasi: `RN_TOTAL_S=60` PURE blokida (~162), taymer faqat `startGame` (~404) da o'rnatiladi; `levelCfg` endi `{n,spd}` (timeS va RN_SEC_PER_NUM olib tashlandi); 'reveal' fazasi va RN_REVEAL_MS olib tashlandi; `timeout()` → `finishGame()`; 0 ballda `buildResult` ga faqat o'qiydigan stub `scoreManager` beriladi (core.js:270-294 `buildResult` faqat `sm.record` chaqiradi) — best ham, streak ham yozilmaydi; HUD override `.rn-screen .mp-hud{grid-template-columns:1fr auto}` (13-qator). Menyu `index.html` dagi qo'lda yozilgan `GAME_LIST` dan chiziladi — eski `rotating_numbers` ikkinchi karta bo'lmaydi, ma'lumoti saqlanadi. Fayllar: `MIND Pro/Aylanuvchi sonlar.html`, `MIND Pro/tests/rotating.test.js`, `MIND Pro/shared/scoreManager.js`, `MIND Pro/index.html`, `MIND Pro/tests/score.test.js`. Mazmun: yuraklar/`LIVES`/loseLife olib tashlanadi; PURE blokiga `RN_TOTAL_S=60` (konstanta, magic number yo'q); bitta 60 s taymer `newBoard` da qayta boshlanmaydi (faqat o'yin boshida); `timeout` → finishGame; xato −`RN_PENALTY_S` s; natija = topilgan sonlar soni, `GAME_ID='rotating_60'`, scoreManager `GAMES` ga `rotating_60` yozuvi (eski `rotating_numbers` qoladi — ma'lumot o'chirilmaydi), index.html:95 menyu kartasi `id` → `rotating_60`; 0 son → rekord yozilmaydi (`isNew = res.isNewBest && g.score>0` saqlanadi); `rnRules` uz/ru/en R4.8 matni. Testlar: rotating.test.js (60 s konstantasi, penalty, levelCfg) + score.test.js:55 ID ro'yxati. Ishchiga nozik joy: pauza qolgan vaqtni saqlashi kerak; eski `rotating_numbers` kalitini o'chirmaslik. Tekshiruv: `node --test "MIND Pro/tests/*.test.js"` + inline `node --check`. Commit: `feat: make rotating numbers a 60s timed run` + `Step: 4/4 (mind-pro-game-fixes)`.
- Ranglar (qadam 3) natijasi: light red #E8141B, orange #FF7A00, yellow #FFD600, green #1FA637, blue #1E6BFF, purple #8E2BD9; dark #FF2A31/#FF8A1A/#FFDD1F/#2EC24A/#3D80FF/#A04BEA. Sariq yorug' mavzuda kartada ~1.4:1 kontrast (foydalanuvchi tanlovi, izohda yozilgan) — 5-qadamda skrinshotda ko'rib, foydalanuvchiga ko'rsatish.
- IQ (qadam 2) natijasi: `armMemoTimer(ms)` (bar + `round.later(ms, startAnswer)`), `startAnswer()` argumentsiz, memorize'da `onCell`/`fail` ishlamaydi, pauza qolgan ms ni saqlaydi. `iqRule` uz/ru/en ham yangi qoidaga moslandi (ishchi qo'shdi, tekshiruvchi tasdiqladi). Brauzer sinovi 5-qadamda.
- Fly bo'yicha eslatma: actionBtn olib tashlangani uchun fly_game.html ga `.mp-screen { grid-template-rows: auto auto auto minmax(0,1fr) }` override qo'shildi (shared CSS 5 qatorli). Boshqa o'yinlarda tugma olib tashlansa — shu pattern.

## Muhim faktlar (yangi sessiya qayta qidirmasin)
- fly_game.html: `renderReady` 373, `prepareRound` 382, `runArrows` 389 (`g.phase==='ready'` sharti), `endRound` 430 → `round.later(CORRECT_MS/WRONG_MS, prepareRound)`, `resumeGame` 490, `PAUSABLE` 205, actionBtn 119/271/379/394/522/537.
- iq_game.html: konstantalar 123–135 (`ANSWER_BASE_S=5`, `PAUSABLE`), `newRound` 251 (progress 1 da qotib turadi), `startAnswer(i)` 270 (hozir 1 bosilganda chaqiriladi, `g.next = FIRST_NUM+1`), `onCell` 370 (memorize'da 1 → startAnswer, aks holda fail), `fail` 311 memorize'ni ham qabul qiladi, `pauseGame/resumeGame` 349/361, i18n `iqMemo` 141/147/153. PURE bloki YO'Q — test uchun qo'shiladi (colors/rotating'dagi `/* PURE_START ... */ /* PURE_END */` patterni).
- colors_game.html: `STROOP_INKS` bloki 9–18 (`--ink-*` light: 11–12, dark: 15–16). Yorug' fon `--bg #F6F1EC`, `--surface #ECE4DB`; qorong'i `--bg #24262A`.
- Aylanuvchi sonlar.html: `LIVES` 137, hearts markup 65, PURE bloki 162– (`RN_PENALTY_S=3`, `levelCfg` → `timeS`), `newBoard` 337 (`g.timeTotal = g.timeLeft = cfg.timeS`), `timeout` 359 (loseLife), `boardCleared` 375, `finishGame` 410 (`C.buildResult({gameId: GAME_ID ...})`, `isNew = res.isNewBest && g.score>0`), `GAME_ID='rotating_numbers'` 136, i18n `rnRules` 147/152/157.
- scoreManager.js: `GAMES` reestri ~18–25 (`rotating_numbers: { file: 'Aylanuvchi sonlar.html', dir:'max', legacy:[], fmt }`). index.html:95 menyu kartasi `id: 'rotating_numbers'`. score.test.js:55 o'yin ID ro'yxati.
- Taymerlar: `round.later(ms, fn)` + `round.next()` (token guard), `uiRound` toast uchun.

## Qarorlar
- IQ eslab qolish vaqti = 2 s + 0.5 s × n — foydalanuvchi tanlovi.
- Pashsha: 1 s kutib avtomat, 1-raund ham, tugma olib tashlanadi — foydalanuvchi tanlovi.
- Ranglar: tuzilma o'zgarmaydi, faqat ranglar tiniq (sap-sariq, to'q sariq, qip-qizil) — foydalanuvchi tanlovi. Mentor tavsiyasi (1px soya sariq/to'q sariqqa) — rejada default emas, qo'shilmaydi.
- Aylanuvchi sonlar: xato −3 s qoladi — foydalanuvchi tanlovi. Yangi rekord kaliti `rotating_60` — reja tasdiqlangan.
- Aylanuvchi sonlar: raundlar orasidagi 1 s "Raund N" oynasi (`RN_CLEAR_MS`) paytida taymer to'xtab turadi — mentor qarori: o'yinchi bu paytda bosa olmaydi, vaqtni ayirish adolatsiz bo'lardi.
- Sessiyalarga parallel bo'lish taklif qilinmadi: /mentor qoidasi — ishchilar bittadan.

## Kichik topilmalar (keyinroq)
- `MIND Pro/iq_game.html:376-385` — `resumeGame` da faza guard yo'q (colors_game.html:423 dagi kabi `if (g.phase !== 'paused') { closeSheet($('ovPause')); return; }`). Amalda ovPause visibility:hidden bo'lgani uchun yetib bormaydi; eski kodda ham shunday. Doiradan tashqari — alohida tuzatish sifatida taklif qilinadi.

- `MIND Pro/Aylanuvchi sonlar.html:~173` — `const g = {...}` 4 bo'shliq indent (2 bo'lishi kerak); `:9` izoh "rotating_numbers only" eskirgan. Kosmetik.
- `MIND Pro/Aylanuvchi sonlar.html` — `.rn-num[data-state="hint"]` CSS qoidasi endi ishlatilmaydi (o'lik CSS).
- Rotating: timeout/finishGame/0-ball stub oqimi unit test bilan qoplanmagan (DOM'ga bog'liq inline kod) — 5-qadamda brauzerda tekshirildi, ishlaydi.
- IQ (va boshqa o'yinlar): 0 ball bilan tugaganda ham `mp_scores` ga `score:0` yozuvi tushadi (iq_game, colors_game...). Rotating'dagi kabi 0-ball himoyasi yo'q. Doiradan tashqari.

## Foydalanuvchi vazifalari
- [ ] Telefonda Telegram orqali tekshirish
- [ ] Ma'qul bo'lsa `git push` (Vercel avtomatik deploy)
