# MT5 for begyndere: Dine første skridt i handel

Velkommen! Denne guide er lavet til helt nye brugere, der aldrig har arbejdet med MetaTrader 5 eller handel. Vi guider dig gennem alt, hvad du har brug for at vide for at komme i gang.

---

## Hvad er MetaTrader 5 (MT5)?

**MetaTrader 5** er en kraftfuld handelsplatform, der bruges af millioner af tradere verden over. Den giver dig mulighed for at:

- Handle forex, aktier, råvarer og kryptovalutaer
- Analysere markeder med charts og indikatorer
- Udføre automatiserede handelsstrategier
- Overvåge dine positioner i realtid

Tænk på MT5 som dit "cockpit" til at få adgang til de finansielle markeder. PyMT5 giver dig mulighed for programmatisk at styre dette cockpit med Python.

---

## Demo- vs. live-konto: Start sikkert

### Hvorfor starte med en demokonto?

En **demokonto** er en risikofri øvekonto med virtuelle penge. Vi **anbefaler kraftigt** at starte med demo af flere årsager:

- ✅ **Nul risiko** - øv dig med virtuelle midler (typisk $10.000 - $100.000)
- ✅ **Rigtige markedsforhold** - live-priser og markedsadfærd
- ✅ **Lær platformen at kende** - forstå, hvordan MT5 fungerer, før du risikerer rigtige penge
- ✅ **Test din kode** - perfekt til at udvikle og teste dine PyMT5-applikationer

### Live-konto

En **live-konto** bruger dine rigtige penge. Skift kun til live-handel, når du:

- Forstår, hvordan MT5 fungerer
- Har testet dine strategier grundigt på demo
- Er bevidst om de involverede risici

---

## Hurtig start: Oprettelse af en demokonto

Du kan få en MT5-demokonto på to måder — **øjeblikkeligt for $1** via MetaRPC Explorer, eller **gratis** ved at oprette en i MT5-terminalen (trin-for-trin-ruten herunder).

### ⚡ Hurtigst — ét klik på mrpc.pro ($1)

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (en live API-legeplads) opretter en demokonto øjeblikkeligt — ingen terminalinstallation:

1. Åbn **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (log ind først). Din **API-nøgle** vises allerede øverst (*Active* · **Copy key**).
2. Demo-**serveren er låst til `MetaQuotes-Demo`**. Klik på **Open demo account ($1)**. **$1 trækkes fra din MetaRPC-saldo** (den konto, der indeholder din API-nøgle) — *ikke* fra en broker.
3. Demoen oprettes **øjeblikkeligt** med en klar **login / password / server** — du kan endda køre rigtige API-kald direkte på den side (nøglen tilknyttes automatisk).

Kopiér demoens **login / password / server** og hop direkte til [Getting Started](GETTING_STARTED.md) for at oprette forbindelse fra Python.

### 🖥️ Gratis — opret en demo i MT5-terminalen

Den gratis rute: opret en MetaQuotes-demokonto direkte gennem MT5-terminalapplikationen. Resten af dette afsnit gennemgår det trin for trin.

### Trin 1️⃣: Download og installér MT5-terminalen

1. Besøg det officielle MetaTrader-websted: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Download versionen til dit operativsystem (Windows/Mac/Linux)

3. Installér applikationen

---

### Trin 2️⃣: Start MT5 og find Navigator-panelet

Når du åbner MetaTrader 5-applikationen, vil du typisk se et popup-vindue, der tilbyder at:

- Registrere dig til MQL-fællesskabet

- Åbne en ny konto eller logge ind på en eksisterende

Hvis dette popup ikke vises automatisk, skal du finde **Navigator**-panelet.

![Navigator Panel Location](../Guide_Images/1.%20NAV.png)


**Sådan finder du Navigator-panelet:**

**Navigator**-panelet er som regel placeret i **venstre side** af skærmen, under **Market Watch**-panelet.

**Inde i Navigator-panelet** vil du se flere sektioner:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- Og andre

---

### Trin 3️⃣: Åbning af en ny demokonto

1. Find **Accounts**-sektionen i **Navigator**-panelet
2. **Højreklik** på "Accounts"
3. Vælg **"Open an account"** i kontekstmenuen

Dette åbner panelet til søgning efter broker-servere.

---

### Trin 4️⃣: Vælg MetaQuotes-demoserveren

I broker-søgevinduet vil du se en liste over tilgængelige MT5-servere.

**Til din første demokonto bruger vi den enkleste mulighed:**

- Kig efter **"MetaQuotes-Demo"** eller **"MetaQuotes Ltd"** på listen
- Dette er standard-demoserveren leveret af MetaTrader-udviklerne
- Hvis du ikke ser den med det samme, så brug søgefeltet øverst til at finde den

**Vælg MetaQuotes-serveren** og klik på **Next**.

![MetaQuotes Server Selection](../Guide_Images/2.%20META.png)

---

### Trin 5️⃣: Valg af kontotype

På den næste skærm har du følgende muligheder:

- **Open a new demo account** (øverste mulighed)
- Log ind på en eksisterende konto (demo eller live)

**Vælg "Open a new demo account"** og klik på **Next**.

![Open New Demo Account](../Guide_Images/3.%20OPEN.png)


---

### Trin 6️⃣: Udfyld dine personlige oplysninger

Nu vil du se en formular, der beder om dine oplysninger:

- **Name**: Dit fornavn
- **Last Name**: Dit efternavn
- **Email**: Din e-mailadresse
- **Phone**: Valgfrit (kan springes over til demo)
- **Account Type**: Vælg dine foretrukne kontoindstillinger
- **Deposit**: Virtuelt beløb (f.eks. $10.000)
- **Leverage**: 1:100 er et godt udgangspunkt
- **Currency**: USD, EUR osv.

**Sæt flueben** for at acceptere vilkårene og betingelserne, og klik derefter på **Next**.

![Personal Information Form](../Guide_Images/4.%20creator.png)

---

### Trin 7️⃣: Gem dine kontooplysninger

MT5 opretter nu din demokonto og viser dine loginoplysninger:

**Vigtige loginoplysninger, der vises:**

- **Login**: Dit kontonummer (f.eks. 591129415)
- **Password**: Dit master-password til handel
- **Investor Password**: Skrivebeskyttet password (til overvågning)
- **Server**: Servernavn (f.eks. "MetaQuotes-Demo")

**⚠️ KRITISK VIGTIGT**: **Gem disse loginoplysninger med det samme!** Du får brug for dem til:

- At logge tilbage ind på MT5
- At konfigurere PyMT5 i `examples/0_common/settings.json`

Klik på **Finish** for at fuldføre oprettelsen af kontoen.

![Account Credentials](../Guide_Images/5.%20OKK.png)

---

### Trin 8️⃣: Konfigurér PyMT5 med dine loginoplysninger

Nu hvor du har en MT5-demokonto, skal du konfigurere PyMT5 til at oprette forbindelse til den.

1. Åbn dit PyMT5-projekt
2. Naviger til **`examples/0_common/settings.json`**
3. Udfyld de loginoplysninger, du lige har gemt:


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

**Vigtige bemærkninger:**

- **user**: Erstat med dit loginnummer
- **password**: Erstat med dit password
- **mt_cluster**: Brug det nøjagtige servernavn fra MT5 (f.eks. "MetaQuotes-Demo")
- **host, port, grpc_server**: Leveres af MetaRPC-teamet (lad dem stå, som de er)
- **api_key**: Din MetaRPC-nøgle; `"TRIAL"` virker til at prøve det af (eller sæt `MRPC_API_KEY` i stedet)

---

### Trin 9️⃣: Verificér MT5-forbindelsen

Tilbage i MT5-terminalen:

1. MT5 bør automatisk logge dig ind på din nye demokonto
2. Tjek **nederste højre hjørne** af terminalvinduet - du bør se:
   - **Grøn forbindelsesindikator** (betyder forbundet til serveren)
   - **Din kontosaldo** (f.eks. $10.000)

**Du er nu klar til at teste!**

---

### Trin 🔟: Begynd at teste PyMT5

Med din MT5-demokonto oprettet og `settings.json` konfigureret kan du begynde at køre eksempler:

```bash
# Naviger til examples-mappen
cd examples

# Kør dit første eksempel
python main.py 1

# Eller kør interaktivt
python main.py
```

Når der sker handelsoperationer, vil din demokontosaldo stige eller falde tilsvarende. **Eksperimentér frit** - det er virtuelle penge, så der er ingen risiko!

Alle handler udført af PyMT5 vil vises i din MT5-terminal i realtid.

---

## 💡 Grundlæggende handelsbegreber

Før du automatiserer noget som helst, er disse de få idéer, der får resten af dokumentationen til at give mening.

### Pengeordene

| Begreb | På én linje |
| ---- | ----------- |
| **Balance (saldo)** | Dine afregnede penge (ingen åbne handler medregnet). |
| **Equity (egenkapital)** | Saldo **plus** fortjeneste/tab på de handler, du har åbne lige nu. |
| **Margin** | Penge, der "reserveres", mens en handel er åben. |
| **Free margin (fri margin)** | Det, der er tilbage til at åbne nye handler. |

Når du åbner en handel, bevæger egenkapitalen sig tick for tick. Når du lukker den, foldes resultatet ind i saldoen. I PyMT5 er disse `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` og `sugar.get_free_margin()`.

### Køb og salg

* **Buy** (gå long) — du tjener, hvis prisen **stiger**.
* **Sell** (gå short) — du tjener, hvis prisen **falder**.

Du handler i **lots** (volumen). `0.01` er en micro lot — den mindste typiske størrelse, perfekt til at lære.

To måder at gå ind på:

* **Market-ordre** — fyld **nu** til den aktuelle pris (`sugar.buy_market` / `sugar.sell_market`).
* **Afventende ordre** — vent på en pris. En **LIMIT** venter på en bedre pris; en **STOP** venter på et breakout (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Beskyttelse af en handel

* **Stop-Loss (SL)** — luk automatisk, hvis prisen går så og så meget imod dig. Begrænser tabet.
* **Take-Profit (TP)** — luk automatisk, når du har ramt dit mål.

Angiv dem som priser, eller lad SDK'et beregne dem ud fra **pip**-afstande:

```python
# 20-pip stop, 40-pip mål, størrelse beregnet automatisk (risiko 1% af saldoen)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Ordrer, positioner, handler

Dette forvirrer nye brugere, så husk:

* En **ordre** er *instruktionen*.
* En **position** er den resulterende *åbne handel*.
* En **handel** (deal) er hver *udførelse* (fill), der opbygger en position.

På MT5 er disse **separate** ting (i modsætning til MT4). En udfyldt market BUY giver dig en **position**, identificeret ved et **ticket** — tallet, som `buy_market()` returnerer, og som `close_position(ticket)` tager.

---

## 🧩 Forståelse af MT5-passwordtyper

MT5 bruger **to typer passwords** af hensyn til sikkerhed og fleksibilitet:

### Master-password (hovedpassword)

- **Fuld adgang** til din handelskonto
- Kan åbne/lukke handler, indbetale/hæve midler, ændre indstillinger
- **Dette er det password, du oprettede** under kontoregistreringen
- Brug dette password til:
  - Handel (herunder PyMT5-applikationer)
  - Ændring af kontoindstillinger
  - Hævning af midler (live-konti)

### Investor-password (skrivebeskyttet password)

- **Kun læseadgang** til din konto
- Kan se handler, saldo, historik - **men kan ikke handle**
- Nyttigt til:
  - Deling af din handelsperformance med andre (investorer, venner)
  - Overvågning af din konto uden risiko
  - Revisions- og analyseværktøjer

**Sådan får du dit investor-password:**

1. Gå til **Tools → Options** i MT5
2. Vælg fanen **Server**
3. Klik på **Change** ved siden af "Investor Password"
4. Angiv et nyt investor-password

---

## Valg af broker (valgfrit)

Selvom du kan bruge MetaQuotes-demoserveren til øvelse, vil du måske vælge en bestemt broker af hensyn til:

- Live-handel senere
- Bedre demoforhold (spreads, instrumenter)
- Specifik regional support

### Populære MT5-brokere:

**Bemærk**: Dette er ikke finansiel rådgivning. Lav altid din egen research, før du vælger en broker.

- **IC Markets** - Populær for forex og lave spreads
- **Pepperstone** - Velreguleret, begyndervenlig
- **OANDA** - Stærkt omdømme, accepterer amerikanske kunder
- **XM** - Nem kontooprettelse, mange kontotyper
- **RoboForex** - God til automatiseret handel
- **FxPro** - Fremragende demohandelsforhold (bruges i PyMT5-eksemplerne)

### Hvad du skal kigge efter:

- ✅ **Regulering** - Tjek, om de er reguleret af FCA, ASIC, CySEC osv.

- ✅ **MT5-support** - Sørg for, at de tilbyder MT5 (ikke kun MT4).

- ✅ **Demokonto** - Gratis demo uden udløb (selvom demokonti typisk varer 30 dage og derefter bliver inaktive).

- ✅ **Gode spreads** - Lavere spreads = lavere handelsomkostninger.

- ✅ **Kundesupport** - Responsiv support på dit sprog.

---

## Hvad er det næste?

Nu hvor du har en demokonto og forstår det grundlæggende, er du klar til:

### 1. Opsætning af PyMT5

Følg vores primære getting started-guide for at forbinde PyMT5 til din MT5-konto:

👉 **[Getting Started med PyMT5](GETTING_STARTED.md)**

### 2. Forståelse af API-arkitekturen

PyMT5 er bygget i **tre niveauer**, fra lavt niveau til højt niveau. Du kan vælge, hvor du vil starte, afhængigt af dine behov:

#### Niveau 1: MT5Account (lav-niveau gRPC-fundament)
👉 **[MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)**

- **Direkte gRPC-kald** til MT5-terminalen
- **Fundamentet for det hele** - alle andre niveauer bruger dette internt
- Maksimal kontrol og fleksibilitet
- Bedst til: Avancerede brugere, der har brug for finkornet kontrol

#### Niveau 2: MT5Service (praktiske wrappers)
👉 **[MT5Service Overview](../MT5Service/MT5Service.Overview.md)**

- **Wrapper-metoder** over MT5Account's gRPC-kald
- Forenklet fejlhåndtering og parsing af svar
- Nemmere at arbejde med end rå gRPC
- Bedst til: De mest almindelige handelsscenarier

#### Niveau 3: MT5Sugar (høj-niveau hjælpemetoder)
👉 **[MT5Sugar API Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntaktisk sukker** og praktiske metoder
- Kædebare operationer, smarte standardværdier
- Mest intuitiv og begyndervenlig
- Bedst til: Hurtig prototyping og enkle strategier

---

## Vigtige påmindelser

### 🛡️ Sikkerhed

- **Del aldrig dit master-password** med nogen
- Brug investor-password til overvågnings-/analyseværktøjer
- Opbevar dine loginoplysninger sikkert (brug password-managere)

### 📊 Risikostyring

- Demokonti er **risikofrie**, men dan gode vaner:
  - Brug altid Stop Loss
  - Risikér ikke mere end 1-2% pr. handel
  - Forstå beregninger af positionsstørrelse

### 🧪 Test

- Test al din PyMT5-kode **på demo først**
- Verificér strategier over uger/måneder, ikke dage
- Papirhandel (demo) garanterer ikke live-resultater

### 📚 Uddannelse

- Handel har en stejl indlæringskurve
- Fokusér på at lære, ikke på at tjene
- Overvej kurser, bøger og fællesskaber

---

## Nyttige Python-kommandoer

### Installation

```bash
# Installér PyMT5-pakken med alle afhængigheder
pip install MetaRpcMT5
```

### Kørsel af eksempler

```bash
# Naviger først til examples-mappen
cd examples

# Mulighed 1: Kør et bestemt eksempel efter nummer
python main.py 1

# Mulighed 2: Interaktiv menu
python main.py

# Mulighed 3: Kør eksempelfilen direkte
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Tjek af miljøet

```bash
# Verificér Python-versionen (kræver 3.8+)
python --version
```

---

**Klar til at begynde at kode?** Gå over til [Getting Started](GETTING_STARTED.md) for at forbinde PyMT5 til din MT5-konto!

**Held og lykke med din handelsrejse! 🚀**
