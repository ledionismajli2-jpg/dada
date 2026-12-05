# DADA Art Gallery — përditësimi i ndërfaqes dhe përmbajtjes

Ky version bazohet në projektin ekzistues dhe ruan katalogun e veprave, kategoritë, porositë, mesazhet, statistikat dhe hyrjen e sigurt në panelin administrativ.

## Nisja lokale

1. Instaloni Node.js 18 ose më të ri.
2. Kopjoni `.env.example` në `.env`.
3. Plotësoni `ADMIN_EMAIL`, `ADMIN_PASSWORD` dhe `SESSION_SECRET` me vlerat tuaja.
4. Hapni terminalin në folderin `dada-build` dhe ekzekutoni:

```bash
npm install
npm start
```

Faqja hapet në `http://localhost:3000`, ndërsa paneli administrativ në `http://localhost:3000/admin`.

## Ndryshimet kryesore

- Ndërfaqja është kaluar në një paletë të çelët: e bardhë, ivory, bezhë dhe nuanca të buta ari.
- Room View përdor fotografinë e re të sallonit me mur bosh. Veprat nuk janë të ngulitura në sfond.
- Klikimi i butonit “Shiko në ambient” e hap menjëherë Room View.
- Vepra vendoset automatikisht në qendër të murit. Përmasat e saj merren nga fushat `Gjerësia (cm)` dhe `Lartësia (cm)` ose lexohen nga fusha `Dimensionet` në formatin `50 × 70 cm`.
- Proporcioni i veprës ruhet dhe përshtatet automatikisht me hapësirën e murit. Emri dhe dimensionet e veprës shfaqen në Room View.
- Përmasat orientuese të dhomës janë 8 m × 5 m × 3 m. Këto janë përmasa orientuese të modelit vizual dhe mund të ndryshohen në Admin → Të dhënat e galerisë.
- Seksioni “Aktivitetet” është hequr nga navigimi, faqja publike dhe paneli administrativ.
- Ekspozitat e mëparshme janë zëvendësuar me shtatë hyrjet që dërguat. Fotografia dhe butoni “Shiko ekspozitën” hapin të njëjtin link të jashtëm.
- Në Admin → Ekspozitat mund të ndryshoni titullin, përshkrimin, fotografinë dhe linkun për secilën ekspozitë.
- Në Admin → Të dhënat e galerisë mund të ngarkoni logon e DADA Gallery dhe fotografinë e Room View. Logoja shfaqet në navigimin publik pasi të ruhet. Përmasat orientuese të dhomës mund të ndryshohen edhe nga i njëjti panel.
- Përmbajtja vazhdon të menaxhohet nga paneli administrativ; nuk ka nevojë të ndryshoni kodin për përditësime të zakonshme.

## Shënime për ekspozitat

Tri hyrjet e para përdorin miniaturat standarde të YouTube për videot që dërguat. Hyrjet e artikujve përdorin fotografi të disponueshme nga faqet burimore ose një fotografi ilustrative kur fotografia e artikullit nuk mund të merret drejtpërdrejt. Mund t'i zëvendësoni të gjitha fotografitë nga Admin → Ekspozitat.

## Kontrolli teknik

U kontrollua sintaksa e `server.js`, `app.js`, `admin.js`, `section.js` dhe `language.js` me `node --check`. Folderi `node_modules` nuk përfshihet në ZIP; ekzekutoni `npm install` para nisjes. Për siguri, skedari privat `.env` nuk është përfshirë; përdorni `.env.example` si model.
