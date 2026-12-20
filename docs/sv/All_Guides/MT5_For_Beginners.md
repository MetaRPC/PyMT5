# MT5 för nybörjare: dina första steg i trading

Välkommen! Den här guiden är gjord för helt nya användare som aldrig har arbetat med MetaTrader 5 eller trading. Vi går igenom allt du behöver veta för att komma igång.

---

## Vad är MetaTrader 5 (MT5)?

**MetaTrader 5** är en kraftfull handelsplattform som används av miljontals traders världen över. Den låter dig:

- Handla forex, aktier, råvaror och kryptovalutor
- Analysera marknader med diagram och indikatorer
- Köra automatiserade handelsstrategier
- Övervaka dina positioner i realtid

Tänk på MT5 som din "cockpit" för att komma åt finansmarknaderna. PyMT5 låter dig styra denna cockpit programmatiskt med Python.

---

## Demokonto vs livekonto: börja säkert

### Varför börja med ett demokonto?

Ett **demokonto** är ett riskfritt övningskonto med virtuella pengar. Vi **rekommenderar starkt** att börja med demo av flera skäl:

- ✅ **Noll risk** – öva med virtuella medel (vanligtvis $10,000 – $100,000)
- ✅ **Verkliga marknadsförhållanden** – livepriser och marknadsbeteende
- ✅ **Lär dig plattformen** – förstå hur MT5 fungerar innan du riskerar riktiga pengar
- ✅ **Testa din kod** – perfekt för att utveckla och testa dina PyMT5-applikationer

### Livekonto

Ett **livekonto** använder dina riktiga pengar. Gå över till live-handel först när du:

- Förstår hur MT5 fungerar
- Har testat dina strategier noggrant på demo
- Är medveten om riskerna

---

## Snabbstart: skapa ett demokonto

Du kan skaffa ett MT5-demokonto på två sätt — **omedelbart för $1** via MetaRPC Explorer, eller **gratis** genom att skapa ett i MT5-terminalen (den steg-för-steg-vägen nedan).

### ⚡ Snabbast — ett klick på mrpc.pro ($1)

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (en live-lekplats för API:et) skapar ett demokonto omedelbart — ingen terminalinstallation:

1. Öppna **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (logga in först). Din **API-nyckel** visas redan högst upp (*Active* · **Copy key**).
2. Demons **server är fast inställd på `MetaQuotes-Demo`**. Klicka på **Open demo account ($1)**. **$1 debiteras ditt MetaRPC-saldo** (kontot som innehar din API-nyckel) — *inte* en broker.
3. Demon skapas **omedelbart** med färdiga **login / lösenord / server** — du kan till och med köra riktiga API-anrop direkt på den sidan (nyckeln bifogas automatiskt).

Kopiera demons **login / lösenord / server** och hoppa direkt till [Kom igång](GETTING_STARTED.md) för att ansluta från Python.

### 🖥️ Gratis — skapa en demo i MT5-terminalen

Den kostnadsfria vägen: skapa ett MetaQuotes-demokonto direkt via MT5-terminalprogrammet. Resten av det här avsnittet går igenom det steg för steg.

### Steg 1️⃣: ladda ner och installera MT5-terminalen

1. Besök den officiella MetaTrader-webbplatsen: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Ladda ner versionen för ditt operativsystem (Windows/Mac/Linux)

3. Installera programmet

---

### Steg 2️⃣: starta MT5 och hitta Navigator-panelen

När du öppnar MetaTrader 5-programmet ser du vanligtvis ett popup-fönster som erbjuder att:

- Registrera dig för MQL-communityt

- Öppna ett nytt konto eller logga in på ett befintligt

Om denna popup inte visas automatiskt behöver du hitta **Navigator**-panelen.

![Navigator Panel Location](../Guide_Images/1.%20NAV.png)


**Hitta Navigator-panelen:**

**Navigator**-panelen ligger vanligtvis på **vänster sida** av skärmen, under **Market Watch**-panelen.

**Inuti Navigator-panelen** ser du flera sektioner:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- Och andra

---

### Steg 3️⃣: öppna ett nytt demokonto

1. Hitta sektionen **Accounts** i **Navigator**-panelen
2. **Högerklicka** på "Accounts"
3. Välj **"Open an account"** i snabbmenyn

Detta öppnar panelen för sökning av brokerservrar.

---

### Steg 4️⃣: välj MetaQuotes demoserver

I brokersökfönstret ser du en lista över tillgängliga MT5-servrar.

**För ditt första demokonto använder vi det enklaste alternativet:**

- Leta efter **"MetaQuotes-Demo"** eller **"MetaQuotes Ltd"** i listan
- Detta är standarddemoservern som tillhandahålls av MetaTraders utvecklare
- Om du inte ser den direkt, använd sökfältet högst upp för att hitta den

**Välj MetaQuotes-servern** och klicka på **Next**.

![MetaQuotes Server Selection](../Guide_Images/2.%20META.png)

---

### Steg 5️⃣: val av kontotyp

På nästa skärm får du alternativ:

- **Open a new demo account** (översta alternativet)
- Logga in på ett befintligt konto (demo eller live)

**Välj "Open a new demo account"** och klicka på **Next**.

![Open New Demo Account](../Guide_Images/3.%20OPEN.png)


---

### Steg 6️⃣: fyll i dina personuppgifter

Nu ser du ett formulär som begär dina uppgifter:

- **Name**: Ditt förnamn
- **Last Name**: Ditt efternamn
- **Email**: Din e-postadress
- **Phone**: Valfritt (kan hoppas över för demo)
- **Account Type**: Välj dina föredragna kontoinställningar
- **Deposit**: Virtuellt belopp (t.ex. $10,000)
- **Leverage**: 1:100 är en bra utgångspunkt
- **Currency**: USD, EUR osv.

**Kryssa i rutan** för att godkänna villkoren och klicka sedan på **Next**.

![Personal Information Form](../Guide_Images/4.%20creator.png)

---

### Steg 7️⃣: spara dina kontouppgifter

MT5 skapar nu ditt demokonto och visar dina uppgifter:

**Viktiga uppgifter som visas:**

- **Login**: Ditt kontonummer (t.ex. 591129415)
- **Password**: Ditt master-lösenord för handel
- **Investor Password**: Skrivskyddat lösenord (för övervakning)
- **Server**: Servernamn (t.ex. "MetaQuotes-Demo")

**⚠️ KRITISKT VIKTIGT**: **Spara dessa uppgifter omedelbart!** Du behöver dem för att:

- Logga in i MT5 igen
- Konfigurera PyMT5 i `examples/0_common/settings.json`

Klicka på **Finish** för att slutföra kontoskapandet.

![Account Credentials](../Guide_Images/5.%20OKK.png)

---

### Steg 8️⃣: konfigurera PyMT5 med dina uppgifter

Nu när du har ett MT5-demokonto behöver du konfigurera PyMT5 för att ansluta till det.

1. Öppna ditt PyMT5-projekt
2. Navigera till **`examples/0_common/settings.json`**
3. Fyll i uppgifterna du just sparade:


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

**Viktiga noteringar:**

- **user**: Ersätt med ditt login-nummer
- **password**: Ersätt med ditt lösenord
- **mt_cluster**: Använd det exakta servernamnet från MT5 (t.ex. "MetaQuotes-Demo")
- **host, port, grpc_server**: Tillhandahålls av MetaRPC-teamet (lämna som de är)
- **api_key**: Din MetaRPC-nyckel; `"TRIAL"` fungerar för att prova (eller sätt `MRPC_API_KEY` i stället)

---

### Steg 9️⃣: verifiera MT5-anslutningen

Tillbaka i MT5-terminalen:

1. MT5 bör automatiskt logga in dig på ditt nya demokonto
2. Kontrollera **nedre högra hörnet** av terminalfönstret – du bör se:
   - **Grön anslutningsindikator** (betyder ansluten till servern)
   - **Ditt kontosaldo** (t.ex. $10,000)

**Nu är du redo att testa!**

---

### Steg 🔟: börja testa PyMT5

Med ditt MT5-demokonto skapat och `settings.json` konfigurerat kan du börja köra exempel:

```bash
# Navigera till examples-mappen
cd examples

# Kör ditt första exempel
python main.py 1

# Eller kör interaktivt
python main.py
```

När handelsoperationer sker ökar eller minskar ditt demokontosaldo i enlighet med det. **Experimentera fritt** – det är virtuella pengar, så det finns ingen risk!

Alla affärer som PyMT5 exekverar visas i din MT5-terminal i realtid.

---

## 💡 Grundläggande handelsbegrepp

Innan du automatiserar något är det här de få idéer som får resten av dokumentationen att falla på plats.

### Pengabegreppen

| Begrepp | På en rad |
| ---- | ----------- |
| **Balance (saldo)** | Dina avräknade pengar (inga öppna affärer räknas). |
| **Equity** | Saldot **plus** vinsten/förlusten för affärer du har öppna just nu. |
| **Margin (marginal)** | Pengar som "reserveras" medan en affär är öppen. |
| **Free margin (fri marginal)** | Det som är kvar för att öppna nya affärer. |

När du öppnar en affär rör sig equity tick för tick. När du stänger den fälls resultatet in i saldot. I PyMT5 är dessa `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` och `sugar.get_free_margin()`.

### Köpa och sälja

* **Buy** (gå lång) — du tjänar om priset **stiger**.
* **Sell** (gå kort) — du tjänar om priset **faller**.

Du handlar i **lots** (volym). `0.01` är en micro lot — den minsta typiska storleken, perfekt för att lära sig.

Två sätt att gå in:

* **Marknadsorder** — fylls **nu** till det aktuella priset (`sugar.buy_market` / `sugar.sell_market`).
* **Pending order** — väntar på ett pris. En **LIMIT** väntar på ett bättre pris; en **STOP** väntar på en breakout (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Att skydda en affär

* **Stop-Loss (SL)** — stänger automatiskt om priset går emot dig så här mycket. Begränsar förlusten.
* **Take-Profit (TP)** — stänger automatiskt när du har nått ditt mål.

Ange dem som priser, eller låt SDK:t beräkna dem utifrån **pip**-avstånd:

```python
# 20-pip stop, 40-pip mål, storleksberäknat automatiskt (risk 1 % av saldot)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Order, positioner, affärer

Det här snubblar nykomlingar, så kom ihåg:

* En **order** är *instruktionen*.
* En **position** är den resulterande *öppna affären*.
* En **deal** (affär) är varje *exekvering* (fill) som bygger upp en position.

På MT5 är dessa **separata** saker (till skillnad från MT4). En fylld market-BUY ger dig en **position**, identifierad av en **ticket** — numret som `buy_market()` returnerar och som `close_position(ticket)` tar.

---

## 🧩 Förstå MT5:s lösenordstyper

MT5 använder **två typer av lösenord** för säkerhet och flexibilitet:

### Master-lösenord (huvudlösenord)

- **Full åtkomst** till ditt handelskonto
- Kan öppna/stänga affärer, sätta in/ta ut medel, ändra inställningar
- **Detta är lösenordet du skapade** under kontoregistreringen
- Använd detta lösenord för:
  - Handel (inklusive PyMT5-applikationer)
  - Ändra kontoinställningar
  - Ta ut medel (livekonton)

### Investor-lösenord (skrivskyddat lösenord)

- **Visningsåtkomst** till ditt konto
- Kan se affärer, saldo, historik – **men kan inte handla**
- Användbart för:
  - Dela din handelsprestation med andra (investerare, vänner)
  - Övervaka ditt konto utan risk
  - Gransknings- och analysverktyg

**Så får du ditt investor-lösenord:**

1. I MT5, gå till **Tools → Options**
2. Välj fliken **Server**
3. Klicka på **Change** bredvid "Investor Password"
4. Ange ett nytt investor-lösenord

---

## Välja en broker (valfritt)

Även om du kan använda MetaQuotes demoserver för övning kanske du vill välja en specifik broker för:

- Live-handel senare
- Bättre demoförhållanden (spreads, instrument)
- Specifikt regionalt stöd

### Populära MT5-brokrar:

**Observera**: Detta är inte finansiell rådgivning. Gör alltid din egen research innan du väljer en broker.

- **IC Markets** – Populär för forex och låga spreads
- **Pepperstone** – Välreglerad, nybörjarvänlig
- **OANDA** – Starkt rykte, accepterar amerikanska kunder
- **XM** – Enkel kontoöppning, många kontotyper
- **RoboForex** – Bra för automatiserad handel
- **FxPro** – Utmärkta demohandelsförhållanden (används i PyMT5-exempel)

### Vad du bör titta efter:

- ✅ **Reglering** – Kontrollera om den är reglerad av FCA, ASIC, CySEC osv.

- ✅ **MT5-stöd** – Se till att de erbjuder MT5 (inte bara MT4).

- ✅ **Demokonto** – Gratis demo utan utgångsdatum (även om demokonton vanligtvis varar 30 dagar och sedan blir inaktiva).

- ✅ **Bra spreads** – Lägre spreads = lägre handelskostnader.

- ✅ **Kundsupport** – Responsiv support på ditt språk.

---

## Vad händer härnäst?

Nu när du har ett demokonto och förstår grunderna är du redo för:

### 1. Konfigurera PyMT5

Följ vår huvudguide för att komma igång med att ansluta PyMT5 till ditt MT5-konto:

👉 **[Kom igång med PyMT5](GETTING_STARTED.md)**

### 2. Förstå API-arkitekturen

PyMT5 är byggt i **tre nivåer**, från låg nivå till hög nivå. Du kan välja var du börjar beroende på dina behov:

#### Nivå 1: MT5Account (lågnivå-gRPC-grund)
👉 **[MT5Account-översikt](../MT5Account/MT5Account.Master.Overview.md)**

- **Direkta gRPC-anrop** till MT5-terminalen
- **Grunden för allt** – alla andra nivåer använder detta internt
- Maximal kontroll och flexibilitet
- Bäst för: Avancerade användare som behöver finkornig kontroll

#### Nivå 2: MT5Service (bekväma wrappers)
👉 **[MT5Service-översikt](../MT5Service/MT5Service.Overview.md)**

- **Wrapper-metoder** över MT5Accounts gRPC-anrop
- Förenklad felhantering och tolkning av svar
- Enklare att arbeta med än rå gRPC
- Bäst för: De vanligaste handelsscenarierna

#### Nivå 3: MT5Sugar (hjälpare på hög nivå)
👉 **[MT5Sugar API-översikt](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntaktiskt socker** och bekvämlighetsmetoder
- Kedjebara operationer, smarta standardvärden
- Mest intuitiv och nybörjarvänlig
- Bäst för: Snabb prototypning och enkla strategier

---

## Viktiga påminnelser

### 🛡️ Säkerhet

- **Dela aldrig ditt master-lösenord** med någon
- Använd investor-lösenord för övervaknings-/analysverktyg
- Håll dina uppgifter säkra (använd lösenordshanterare)

### 📊 Riskhantering

- Demokonton är **riskfria**, men forma goda vanor:
  - Använd alltid Stop Loss
  - Riskera inte mer än 1–2 % per affär
  - Förstå beräkningar av positionsstorlek

### 🧪 Testning

- Testa all din PyMT5-kod **på demo först**
- Verifiera strategier över veckor/månader, inte dagar
- Pappershandel (demo) garanterar inte liveresultat

### 📚 Utbildning

- Trading har en brant inlärningskurva
- Fokusera på att lära dig, inte på att tjäna
- Överväg kurser, böcker och communities

---

## Användbara Python-kommandon

### Installation

```bash
# Installera PyMT5-paketet med alla beroenden
pip install MetaRpcMT5
```

### Köra exempel

```bash
# Navigera först till examples-mappen
cd examples

# Alternativ 1: Kör ett specifikt exempel efter nummer
python main.py 1

# Alternativ 2: Interaktiv meny
python main.py

# Alternativ 3: Kör exempelfilen direkt
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Kontrollera miljön

```bash
# Verifiera Python-versionen (kräver 3.8+)
python --version
```

---

**Redo att börja koda?** Gå till [Kom igång](GETTING_STARTED.md) för att ansluta PyMT5 till ditt MT5-konto!

**Lycka till med din trading-resa! 🚀**
