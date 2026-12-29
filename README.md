# Dopravní systém akademie (Tour de App)

Podrobný přehled a rozbor zadání projektu pro soutěž **Tour de App**.

---

## 1. Hlavní cíl projektu
Vytvořit komplexní informační a vyhledávací systém pro dopravní síť, který plní dvě klíčové role:
- **Pro běžné uživatele (cestující / studenty):** Umožnit rychlé a efektivní vyhledání trasy (cesty) v rámci dopravní sítě.
- **Pro správu akademie (administrátory):** Poskytnout ucelený přehled o fungování, stavu a provozu celé dopravní sítě.

---

## 2. Architektura a klíčové komponenty systému
Projekt je navržen jako plnohodnotná webová aplikace složená z následujících vzájemně propojených vrstev:
1. **Základ aplikace (Backend / Jádro systému):** Zajišťuje aplikační logiku, běh serveru a vyhledávací algoritmy.
2. **Databáze:** Trvalé úložiště pro ukládání a načítání dat dopravní sítě i provozních záznamů.
3. **REST API:** Komunikační rozhraní zprostředkovávající výměnu dat mezi databází, aplikační logikou a klientskými částmi.
4. **Uživatelské rozhraní (Frontend – veřejná část):** Rozhraní zaměřené na rychlé vyhledávání spojení a orientaci v dopravní síti.
5. **Administrátorské rozhraní (Frontend – správa):** Dashboard a nástroje pro správu akademie poskytující přehled o chodu sítě.
6. **Integrace do funkčního celku:** Propojení všech výše uvedených částí do jednoho stabilního a plně spolupracujícího systému.

---

## 3. Harmonogram a fáze vývoje

### Fáze 1: Základní infrastruktura a ověření funkčnosti (Aktuální priorita)
První etapa se soustředí na vybudování pevného technického základu systému:
- **Rozsah prací:**
  - Vytvoření kostry (základu) aplikace.
  - Návrh a implementace základního **REST API**.
  - Zprovoznění připojení k **databázi**.
- **Cíl a kritéria splnění 1. fáze:**
  - Ověřit, že samotná aplikace spolehlivě běží.
  - Prokázat funkční komunikaci aplikace s vlastním REST API.
  - Ověřit schopnost systému korektně **ukládat a načítat data** z připojené databáze (základní CRUD operace / datový tok).

### Navazující fáze: Rozšíření a kompletní integrace
V dalších krocích zadání bude systém postupně rozvíjen o:
- Kompletní logiku pro vyhledávání cest v dopravní síti.
- Tvorbu uživatelského rozhraní pro vyhledávání tras.
- Tvorbu administrátorského rozhraní s přehledem o fungování sítě pro správu akademie.
- Finální propojení všech modulů (databáze ↔ REST API ↔ frontendová rozhraní) do jednoho funkčního celku.

---

## 4. Specifikace jednotlivých úkolů

### Část 2: Příprava projektu a základní frontend
Tento úkol se zaměřuje na inicializaci projektu a první funkční ověření klientské části (frontendu):
- **Inicializace a spuštění:** Připravit strukturu projektu, nastavit prostředí a vytvořit základní frontendovou aplikaci, kterou lze bez problémů sestavit a spustit.
- **Hlavní stránka (routa `/`):**
  - Na kořenové URL adrese `/` musí být dostupná úvodní (hlavní) stránka aplikace.
  - Stránka musí viditelně zobrazovat přesný text: **`Think different Academy`**.
- **Vizuální podoba a stylování:** Způsob vykreslení, rozvržení i grafické zpracování je plně volitelné (HTML struktura, CSS styly apod. nejsou striktně předepsány).
- **Hlavní účel úkolu:** Prakticky ověřit schopnost spustit aplikaci, definovat vlastní stránku (routu) a vykreslit na ní požadovaný obsah.
- **Platnost obsahu do budoucna:** Text `Think different Academy` slouží výhradně pro toto úvodní ověření funkčnosti – **nemusí** být přítomen na dalších podstránkách ani nemusí zůstat v budoucích fázích a finální podobě aplikace.

---

## 5. Licenční požadavky
- Projekt **musí být licencován pod licencí MIT** vytvořenou pro **Tour de App**.
- Součástí repozitáře by měl být odpovídající soubor `LICENSE` s textem MIT licence náležející k projektu v rámci soutěže Tour de App.

---

## 6. Spuštění projektu
Je potřeba [Node.js](https://nodejs.org/) verze 24 nebo novější.

```
npm install
npm run dev
```

Aplikace poběží na http://localhost:3000. Ostatní příkazy:

| Příkaz | Co dělá |
| --- | --- |
| `npm run build` a `npm start` | Sestaví a spustí produkční verzi. |
| `npm test` | Ověří stránku, API a ukládání dat. Nejdřív je potřeba `npm run build`. |
| `npm run typecheck` | Zkontroluje typy. |

Databáze se vytvoří sama při prvním požadavku v souboru `data/app.db`. Jiné umístění nastaví proměnná `DATABASE_PATH`.

### Spuštění v Dockeru

```
docker build -t dopravni-system .
docker run -p 3000:3000 -v dopravni-data:/app/data dopravni-system
```

Aplikace poslouchá na portu 3000, jiný nastaví proměnná `PORT`. Databáze je ve složce `/app/data`. Bez připojeného úložiště (`-v`) se data smažou spolu s kontejnerem.

GitHub při každém nahrání spustí testy, sestaví image a ověří, že v něm aplikace běží a ukládá data ([kontrola.yml](.github/workflows/kontrola.yml)).

## 7. REST API

| Metoda a adresa | Co dělá | Úspěch |
| --- | --- | --- |
| `GET /api/health` | Ověří, že API dosáhne na databázi. | 200 |
| `GET /api/stops` | Vrátí všechny zastávky. | 200 |
| `POST /api/stops` | Vytvoří zastávku. | 201 |
| `GET /api/stops/{id}` | Vrátí jednu zastávku. | 200 |
| `PUT /api/stops/{id}` | Přejmenuje zastávku. | 200 |
| `DELETE /api/stops/{id}` | Smaže zastávku. | 204 |

`POST` a `PUT` přijímají JSON `{ "name": "Hlavní budova" }`, název má 1 až 100 znaků. Neplatná data vrátí 400, neznámá zastávka 404 a nedostupná databáze v `/api/health` 503.

Postup a důvody rozhodnutí popisuje [ROZHODOVACI_LOG.md](ROZHODOVACI_LOG.md).
