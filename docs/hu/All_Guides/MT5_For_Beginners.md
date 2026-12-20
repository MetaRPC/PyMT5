# MT5 kezdőknek: az első lépéseid a kereskedésben

Üdv! Ez az útmutató azoknak szól, akik még soha nem dolgoztak MetaTrader 5-tel vagy kereskedéssel. Végigvezetünk mindenen, amit a kezdéshez tudnod kell.

---

## Mi a MetaTrader 5 (MT5)?

A **MetaTrader 5** erős kereskedési platform, amelyet világszerte milliók használnak. Lehetővé teszi, hogy:

- Forexet, részvényeket, árucikkeket és kriptót kereskedj
- Piaconokot elemezz chartokkal és indikátorokkal
- Automatizált stratégiákat futtass
- Pozícióidat valós időben figyeld

Gondolj az MT5-re mint a pénzügyi piacok „cockpitjére”. A PyMT5-tel Pythonból programozottan irányíthatod ezt a cockpitot.

---

## Demo vs élő számla: kezdj biztonságosan

### Miért demóval kezdj?

A **demo számla** kockázatmentes gyakorlószámla virtuális pénzzel. **Erősen ajánljuk** a démót több okból:

- ✅ **Nulla kockázat** — virtuális tőkével gyakorolsz (tipikusan $10,000 – $100,000)
- ✅ **Valódi piaci körülmények** — élő árak és piaci viselkedés
- ✅ **Tanuld a platformot** — értsd meg az MT5-öt, mielőtt valódi pénzt kockáztatnál
- ✅ **Teszteld a kódodat** — tökéletes PyMT5 alkalmazások fejlesztéséhez és teszteléséhez

### Élő számla

Az **élő számla** a valódi pénzedet használja. Csak akkor menj élőre, ha:

- Érted, hogyan működik az MT5
- Alaposan letesztelted a stratégiáidat démón
- Tisztában vagy a kockázatokkal

---

## Gyorskezdés: demo számla létrehozása

MT5 demo számlát kétféleképpen kaphatsz — **azonnal $1-ért** a MetaRPC Exploreren, vagy **ingyen** az MT5 terminálban (a lépésről lépésre út lent).

### ⚡ Leggyorsabb — egy kattintás a mrpc.pro-n ($1)

Az **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (élő API playground) azonnal felpörget egy démót — termináltelepítés nélkül:

1. Nyisd meg az **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)**-t (előbb jelentkezz be). Az **API-kulcsod** már felül látszik (*Active* · **Copy key**).
2. A demo **szerver rögzítve `MetaQuotes-Demo`**. Kattints az **Open demo account ($1)**-re. A **$1 a MetaRPC egyenlegedről** megy (az a fiók, amelyik az API-kulcsodat tartja) — *nem* a brókertől.
3. A demo **azonnal** létrejön kész **login / jelszó / szerver** párossal — akár valódi API-hívásokat is futtathatsz ugyanazon az oldalon (a kulcs automatikusan csatolva).

Másold a demo **login / jelszó / szerver** adatait, és ugorj az [Első lépések](GETTING_STARTED.md)-hez a Python csatlakozáshoz.

### 🖥️ Ingyenes — demo létrehozása az MT5 terminálban

A költségmentes út: MetaQuotes demo számla közvetlenül az MT5 terminálalkalmazáson keresztül. A szekció többi része lépésről lépésre végigvisz.

### 1️⃣. lépés: Töltsd le és telepítsd az MT5 terminált

1. Látogasd meg a hivatalos MetaTrader oldalt: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Töltsd le a rendszeredhez való verziót (Windows/Mac/Linux)

3. Telepítsd az alkalmazást

---

### 2️⃣. lépés: Indítsd az MT5-öt, és keresd meg a Navigator panelt

Amikor megnyitod a MetaTrader 5-öt, tipikusan egy felugró ablak kínálja:

- Regisztrációt az MQL közösségbe

- Új számla nyitását vagy meglévőbe belépést

Ha a felugró nem jelenik meg automatikusan, keresd meg a **Navigator** panelt.

![Navigator Panel Location](../Guide_Images/1.%20NAV.png)


**A Navigator panel megtalálása:**

A **Navigator** panel általában a képernyő **bal oldalán** van, a **Market Watch** panel alatt.

**A Navigator panelben** több szekciót látsz:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- És mások

---

### 3️⃣. lépés: Új demo számla nyitása

1. A **Navigator** panelben keresd meg az **Accounts** szekciót
2. **Jobb kattintás** az „Accounts”-ra
3. Válaszd az **„Open an account”**-ot a helyi menüből

Ez megnyitja a brókerszerver-kereső panelt.

---

### 4️⃣. lépés: MetaQuotes Demo szerver kiválasztása

A brókerkereső ablakban elérhető MT5 szerverek listáját látod.

**Az első demo számládhoz a legegyszerűbb opciót használjuk:**

- Keresd a **„MetaQuotes-Demo”** vagy **„MetaQuotes Ltd”** elemet a listában
- Ez a MetaTrader fejlesztők standard demo szervere
- Ha nem látod azonnal, használd a felső keresőmezőt

**Jelöld ki a MetaQuotes szervert**, majd kattints a **Next**-re.

![MetaQuotes Server Selection](../Guide_Images/2.%20META.png)

---

### 5️⃣. lépés: Számlatípus választása

A következő képernyőn opciók vannak:

- **Open a new demo account** (felső opció)
- Belépés meglévő számlába (demo vagy élő)

**Válaszd az „Open a new demo account”-ot**, majd kattints a **Next**-re.

![Open New Demo Account](../Guide_Images/3.%20OPEN.png)


---

### 6️⃣. lépés: Töltsd ki a személyes adatokat

Most egy űrlapot látsz:

- **Name**: keresztneved
- **Last Name**: vezetéknév
- **Email**: e-mail címed
- **Phone**: opcionális (démónál kihagyható)
- **Account Type**: preferált számla beállítások
- **Deposit**: virtuális összeg (pl. $10,000)
- **Leverage**: 1:100 jó kiindulópont
- **Currency**: USD, EUR stb.

**Pipáld be** a feltételek elfogadását, majd kattints a **Next**-re.

![Personal Information Form](../Guide_Images/4.%20creator.png)

---

### 7️⃣. lépés: Mentsd el a számla hitelesítő adatait

Az MT5 most létrehozza a démódat, és megjeleníti a hitelesítő adatokat:

**Fontos megjelenített adatok:**

- **Login**: számlaszámod (pl. 591129415)
- **Password**: mesterjelszó a kereskedéshez
- **Investor Password**: csak olvasható jelszó (monitorozáshoz)
- **Server**: szervernév (pl. „MetaQuotes-Demo”)

**⚠️ KRITIKUSAN FONTOS**: **Mentsd el azonnal ezeket az adatokat!** Szükséged lesz rájuk:

- Újra belépéshez az MT5-be
- A PyMT5 konfigurálásához az `examples/0_common/settings.json`-ben

Kattints a **Finish**-re a számla létrehozásának befejezéséhez.

![Account Credentials](../Guide_Images/5.%20OKK.png)

---

### 8️⃣. lépés: Konfiguráld a PyMT5-öt a hitelesítő adatokkal

Most, hogy van MT5 démód, állítsd be a PyMT5-öt a csatlakozáshoz.

1. Nyisd meg a PyMT5 projektedet
2. Menj az **`examples/0_common/settings.json`**-höz
3. Töltsd ki az imént elmentett adatokat:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Fontos megjegyzések:**

- **user**: cseréld a login számodra
- **password**: cseréld a jelszavadra
- **mt_cluster**: használd az MT5 pontos szervernevet (pl. „MetaQuotes-Demo”)
- **host, port, grpc_server**: a MetaRPC csapat adja (hagyd így)
- **api_key**: a MetaRPC kulcsod; a `"TRIAL"` kipróbáláshoz jó (vagy állítsd a `MRPC_API_KEY`-t)

---

### 9️⃣. lépés: Ellenőrizd az MT5 kapcsolatot

Vissza az MT5 terminálban:

1. Az MT5-nek automatikusan be kell lépnie az új démódba
2. Nézd a terminálablak **jobb alsó sarkát** — látnod kell:
   - **Zöld kapcsolatjelzőt** (szerverhez csatlakozva)
   - **A számla egyenlegedet** (pl. $10,000)

**Készen állsz a tesztre!**

---

### 🔟. lépés: Kezdd el tesztelni a PyMT5-öt

A demo számla és a `settings.json` beállítása után futtathatod a példákat:

```bash
# Navigate to the examples folder
cd examples

# Run your first example
python main.py 1

# Or run interactively
python main.py
```

Amikor kereskedési műveletek történnek, a demo egyenleged nő vagy csökken. **Kísérletezz szabadon** — virtuális pénz, nincs kockázat!

A PyMT5 által végrehajtott összes trade valós időben megjelenik az MT5 terminálodban.

---

## 💡 Alapvető kereskedési fogalmak

Mielőtt bármit automatizálnál, ezek a fogalmak teszik érthetővé a többi dokumentumot.

### A pénzes szavak

| Fogalom | Egy mondatban |
| ------- | ------------- |
| **Balance** | A lezárt pénzed (nyitott trade-ek nélkül). |
| **Equity** | Az egyenleg **plusz** a most nyitott trade-ek profitja/vesztesége. |
| **Margin** | „Lefoglalt” pénz, amíg a trade nyitva van. |
| **Free margin** | Ami új trade-ek nyitására marad. |

Amikor trade-et nyitsz, az equity tickről tickre mozog. Amikor zárod, az eredmény beleolvad a balance-be. PyMT5-ben ezek: `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` és `sugar.get_free_margin()`.

### Vétel és eladás

* **Buy** (long) — akkor nyersz, ha az ár **emelkedik**.
* **Sell** (short) — akkor nyersz, ha az ár **esik**.

**Lotokban** (volumen) kereskedsz. A `0.01` mikro lot — tipikusan a legkisebb méret, tanuláshoz tökéletes.

Két belépési mód:

* **Market order** — kitöltés **most**, aktuális áron (`sugar.buy_market` / `sugar.sell_market`).
* **Pending order** — vár egy árra. A **LIMIT** jobb árat vár; a **STOP** kitörést (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Trade védelme

* **Stop-Loss (SL)** — automatikus zárás, ha az ár ennyit ellenetek megy. Korlátozza a veszteséget.
* **Take-Profit (TP)** — automatikus zárás, ha eléred a célt.

Árként állítsd be őket, vagy hagyd, hogy az SDK **pip** távolságból számolja:

```python
# 20-pip stop, 40-pip target, sized automatically (risk 1% of balance)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Megbízások, pozíciók, deal-ek

Ez megzavarja az újakat, ezért jegyezd meg:

* Az **order** az *utasítás*.
* A **position** a keletkező *nyitott trade*.
* A **deal** minden *végrehajtás* (fill), amely pozíciót épít.

MT5-ön ezek **külön** dolgok (ellentétben az MT4-gyel). Egy kitöltött piaci BUY **pozíciót** ad, **ticket** azonosítóval — ezt adja vissza a `buy_market()`, és ezt veszi a `close_position(ticket)`.

---

## 🧩 Az MT5 jelszótípusok

Az MT5 **két jelszótípust** használ a biztonságért és a rugalmasságért:

### Master Password (fő jelszó)

- **Teljes hozzáférés** a kereskedési számládhoz
- Trade-eket nyithat/zárhat, befizetés/kivét, beállítások
- **Ez a regisztrációkor létrehozott jelszó**
- Használd:
  - kereskedéshez (beleértve a PyMT5 alkalmazásokat)
  - számla beállításainak változtatásához
  - pénzkivételhez (élő számlákon)

### Investor Password (csak olvasható)

- **Csak megtekintés** a számládhoz
- Látja a trade-eket, egyenleget, historikot — **de nem kereskedhet**
- Hasznos:
  - teljesítmény megosztásához (befektetők, barátok)
  - számlamonitorozáshoz kockázat nélkül
  - audit- és analitikai eszközökhöz

**Hogyan kapod az investor jelszót:**

1. MT5-ben menj a **Tools → Options**-re
2. Válaszd a **Server** fület
3. Kattints a **Change**-re az „Investor Password” mellett
4. Állíts be új investor jelszót

---

## Bróker választása (opcionális)

Bár a MetaQuotes demo szerverrel gyakorolhatsz, később konkrét brókert választhatsz:

- Élő kereskedéshez
- Jobb demo feltételekhez (spreadek, instrumentumok)
- Regionális támogatáshoz

### Népszerű MT5 brókerek:

**Megjegyzés**: ez nem pénzügyi tanács. Mindig magad kutass, mielőtt brókert választasz.

- **IC Markets** — népszerű forexhez és alacsony spreadekhez
- **Pepperstone** — jól szabályozott, kezdőbarát
- **OANDA** — erős hírnév, US ügyfeleket is fogad
- **XM** — könnyű számlanyitás, sok számlatípus
- **RoboForex** — jó automatizált kereskedéshez
- **FxPro** — kiváló demo feltételek (a PyMT5 példákban is)

### Mire figyelj:

- ✅ **Szabályozás** — FCA, ASIC, CySEC stb.

- ✅ **MT5 támogatás** — legyen MT5 (ne csak MT4).

- ✅ **Demo számla** — ingyenes demo lejárat nélkül (bár a démók tipikusan 30 napig aktívak, aztán inaktívak).

- ✅ **Jó spreadek** — alacsonyabb spread = alacsonyabb költség.

- ✅ **Ügyfélszolgálat** — gyors támogatás a nyelveden.

---

## Mi jön ezután?

Most, hogy van démód és érted az alapokat, készen állsz:

### 1. PyMT5 beállítása

Kövesd a fő első lépések útmutatót a PyMT5 csatlakoztatásához:

👉 **[Első lépések a PyMT5-tel](GETTING_STARTED.md)**

### 2. Az API architektúra megértése

A PyMT5 **három szinten** épül, alacsony szinttől magasig. Azt választod, ahonnan a szükséged szerint indulsz:

#### 1. szint: MT5Account (alacsony szintű gRPC alap)
👉 **[MT5Account áttekintés](../MT5Account/MT5Account.Master.Overview.md)**

- **Közvetlen gRPC hívások** az MT5 terminálhoz
- **Minden alapja** — a többi szint belül ezt használja
- Maximális kontroll és rugalmasság
- Legjobb: haladóknak, akik finom kontrollt akarnak

#### 2. szint: MT5Service (kényelmes wrapperek)
👉 **[MT5Service áttekintés](../MT5Service/MT5Service.Overview.md)**

- **Wrapper metódusok** az MT5Account gRPC hívások felett
- Egyszerűsített hibakezelés és válasz-parsing
- Könnyebb, mint a nyers gRPC
- Legjobb: a legtöbb gyakori kereskedési forgatókönyvhöz

#### 3. szint: MT5Sugar (magas szintű segédek)
👉 **[MT5Sugar API áttekintés](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntactic sugar** és kényelmi metódusok
- Láncolható műveletek, okos alapértelmezések
- Legintuitívabb és kezdőbarát
- Legjobb: gyors prototípusokhoz és egyszerű stratégiákhoz

---

## Fontos emlékeztetők

### 🛡️ Biztonság

- **Soha ne oszd meg a mesterjelszavad** senkivel
- Investor jelszót használj monitorozáshoz/analitikához
- Tartsd biztonságban a hitelesítő adatokat (jelszókezelők)

### 📊 Kockázatkezelés

- A démók **kockázatmentesek**, de alakíts ki jó szokásokat:
  - Mindig használj Stop Loss-t
  - Ne kockáztass trade-enként 1–2%-nál többet
  - Értsd a pozícióméret-számítást

### 🧪 Tesztelés

- Minden PyMT5 kódot **először démón** tesztelj
- Stratégiákat hetek/hónapok alatt igazold, ne napok alatt
- A paper trading (demo) nem garantál élő eredményt

### 📚 Tanulás

- A kereskedésnek meredek a tanulási görbéje
- A tanulásra fókuszálj, ne a keresetre
- Fontolj meg kurzusokat, könyveket és közösségeket

---

## Hasznos Python parancsok

### Telepítés

```bash
# Install PyMT5 package with all dependencies
pip install MetaRpcMT5
```

### Példák futtatása

```bash
# Navigate to examples folder first
cd examples

# Option 1: Run specific example by number
python main.py 1

# Option 2: Interactive menu
python main.py

# Option 3: Run example file directly
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Környezet ellenőrzése

```bash
# Verify Python version (requires 3.8+)
python --version
```

---

**Készen állsz kódolni?** Menj az [Első lépések](GETTING_STARTED.md)-hez, és csatlakoztasd a PyMT5-öt az MT5 számládhoz!

**Sok sikert a kereskedési utadon! 🚀**
