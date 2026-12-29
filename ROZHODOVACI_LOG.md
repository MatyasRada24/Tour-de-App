# Rozhodovací log

## Fáze 1: základ aplikace, REST API a databáze

Cíl fáze je ověřit, že aplikace běží, komunikuje s vlastním API a umí ukládat a načítat data.

### 1. Technologie: Next.js a TypeScript

**Zvažované možnosti**
- Express a statické HTML: nejjednodušší začátek, ale vyhledávání tras a administrace by se bez frontendového frameworku psaly hůř.
- React (Vite) a samostatný backend: čisté oddělení, ale dva projekty, dvojí spouštění a řešení CORS.
- Next.js: stránky i API v jednom projektu.

**Rozhodnutí:** Next.js. Celá aplikace se spouští jedním příkazem a další fáze přidají jen nové stránky a cesty API. TypeScript hlídá, aby si frontend a API rozuměly v tom, jak vypadají data.

**Nevýhoda:** Next.js je pro jednu stránku zbytečně velký. Přijali jsme to kvůli dalším fázím.

### 2. Databáze: SQLite

**Zvažované možnosti**
- PostgreSQL: zvládne víc současných zápisů, ale potřebuje samostatný server a přihlašovací údaje.
- SQLite přes balíček `better-sqlite3`: osvědčený, ale obsahuje nativní kód, který se musí stáhnout nebo zkompilovat pro daný systém.
- SQLite vestavěné v Node.js (`node:sqlite`): bez další závislosti.

**Rozhodnutí:** `node:sqlite`. Databáze je jeden soubor, tabulka se vytvoří sama a projekt jde spustit hned po `npm install`. Předpokládáme, že síť akademie bude malá a data se budou hlavně číst, na což SQLite stačí.

**Nevýhoda:** Je potřeba Node.js 24 a server musí mít trvalé úložiště. SQL je jen v `lib/db.ts` a `lib/stops.ts` (a kontrolní dotaz v `/api/health`), takže případný přechod na jinou databázi nezasáhne stránky.

### 3. Hlavní stránka

- Text „Think different Academy“ je v nadpisu `h1` přímo v HTML ze serveru. Je tak vidět i bez JavaScriptu.
- Pod nadpisem jsou dvě linky a jedna z nich odbočuje jinam. Odkazuje to na dopravní síť i na název akademie.
- Stránka z prohlížeče volá `/api/health` a výsledek zobrazí. Jedním pohledem se tak ověří celá cesta od prohlížeče přes API až do databáze.

### 4. REST API

- Ukládání a načítání dat ověřují **zastávky**, protože je dopravní síť bude potřebovat v každé podobě. Zatím mají jen název, další údaje přibudou podle zadání dalších fází.
- API vrací obvyklé stavové kódy (201, 204, 400, 404) a neplatný vstup odmítne dřív, než se dostane do databáze.
- Zápis zatím není chráněný přihlášením. Doplníme ho s administrátorským rozhraním.

### 5. Ověření

`npm test` spustí sestavenou aplikaci nad dočasnou databází a přes HTTP ověří hlavní stránku, stav API, vytvoření, načtení, úpravu a smazání zastávky, odmítnutí neplatných dat a to, že data přežijí restart.

### 6. Docker a kontrola na GitHubu

- Soutěž přijímá aplikaci jako Docker image. Stránky, API i databáze běží v jednom kontejneru, takže není potřeba spojovat víc služeb.
- Image se sestavuje ve dvou krocích, aby v něm nezůstaly vývojové nástroje. Aplikace v něm neběží s právy správce.
- GitHub při každém nahrání spustí testy a image skutečně spustí. Ověří stránku, API i to, že data přežijí výměnu kontejneru.

**Nevýhoda:** SQLite je soubor uvnitř kontejneru. Bez trvalého úložiště připojeného do `/app/data` se data při novém nasazení ztratí.
