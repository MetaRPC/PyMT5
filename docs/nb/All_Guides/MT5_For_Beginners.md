# MT5 for nybegynnere: de første stegene

Velkommen. Denne guiden er for deg som aldri har brukt MetaTrader 5 eller handlet. Her er det du trenger for å komme i gang.

---

## Hva er MetaTrader 5 (MT5)?

**MetaTrader 5** er en handelsplattform som millioner av tradere bruker verden over. Med den kan du:

- handle valuta, aksjer, råvarer og kryptovaluta
- analysere markedet med grafer og indikatorer
- kjøre automatiske handelsstrategier
- følge posisjonene dine i sanntid

Tenk på MT5 som cockpiten din inn mot finansmarkedene. PyMT5 lar deg styre den cockpiten fra Python.

---

## Demo og live: start trygt

### Hvorfor starte med en demokonto?

En **demokonto** er en øvelseskonto uten risiko, med virtuelle penger. Start med demo:

- ✅ **Null risiko** — øv med virtuelle midler (typisk $10 000–$100 000)
- ✅ **Ekte markedsforhold** — live-priser og ekte markedsatferd
- ✅ **Lær plattformen** — forstå hvordan MT5 virker før du risikerer egne penger
- ✅ **Test koden** — passer til å utvikle og teste PyMT5-programmene dine

### Live-konto

En **live-konto** bruker ekte penger. Gå over til live når du:

- forstår hvordan MT5 virker
- har testet strategiene grundig på demo
- kjenner risikoen

---

## Hurtigstart: opprett en demokonto

Du kan få en MT5-demokonto på to måter — **med én gang for $1** via MetaRPC Explorer, eller **gratis** ved å opprette den i MT5-terminalen (steg for steg under).

### ⚡ Raskest — ett klikk på mrpc.pro ($1)

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (en live API-lekeplass) setter opp en demokonto med én gang — uten å installere terminalen:

1. Åpne **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (logg inn først). **API-nøkkelen** din vises allerede øverst (*Active* · **Copy key**).
2. Demo-**serveren er låst til `MetaQuotes-Demo`**. Klikk **Open demo account ($1)**. **$1 trekkes fra MetaRPC-saldoen din** (kontoen som har API-nøkkelen) — hos MetaRPC, ikke hos en broker.
3. Demoen opprettes **med én gang**, med ferdig **login / passord / server**. Du kan til og med kjøre ekte API-kall på samme side (nøkkelen legges ved automatisk).

Kopier demoens **login / passord / server** og gå rett til [Kom i gang](GETTING_STARTED.md) for å koble til fra Python.

### 🖥️ Gratis — opprett en demo i MT5-terminalen

Den gratis veien: opprett en MetaQuotes-demokonto rett i MT5-terminalen. Resten av denne seksjonen går gjennom det steg for steg.

### Steg 1️⃣: Last ned og installer MT5-terminalen

1. Gå til det offisielle MetaTrader-nettstedet: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Last ned versjonen for operativsystemet ditt (Windows/Mac/Linux)

3. Installer programmet

---

### Steg 2️⃣: Start MT5 og finn Navigator-panelet

Når du åpner MetaTrader 5, får du som regel et vindu som tilbyr å:

- registrere deg i MQL-fellesskapet

- åpne en ny konto eller logge inn på en eksisterende

Hvis vinduet ikke kommer av seg selv, finner du **Navigator**-panelet selv.

![Plassering av Navigator-panelet](../../Guide_Images/1.%20NAV.png)


**Slik finner du Navigator-panelet:**

**Navigator**-panelet ligger som regel på **venstre side** av skjermen, under panelet **Market Watch**.

**Inne i Navigator** ser du flere seksjoner:

- Accounts (kontoer)
- Subscriptions (abonnementer)
- Indicators (indikatorer)
- Expert Advisors
- og flere

---

### Steg 3️⃣: Åpne en ny demokonto

1. I **Navigator**-panelet finner du seksjonen **Accounts**
2. **Høyreklikk** på «Accounts»
3. Velg **«Open an account»** i menyen

Da åpnes søkepanelet for broker-servere.

---

### Steg 4️⃣: Velg MetaQuotes-demoserveren

I søkevinduet ser du en liste over tilgjengelige MT5-servere.

**Til den første demokontoen er dette det enkleste valget:**

- Se etter **«MetaQuotes-Demo»** eller **«MetaQuotes Ltd»** i listen
- Det er standard demoserver fra MetaTrader-utviklerne
- Ser du den ikke med én gang, bruk søkefeltet øverst

**Velg MetaQuotes-serveren** og klikk **Next**.

![Valg av MetaQuotes-server](../../Guide_Images/2.%20META.png)

---

### Steg 5️⃣: Velg kontotype

På neste skjerm har du valgene:

- **Open a new demo account** (åpne en ny demokonto, øverst)
- logg inn på en eksisterende konto (demo eller live)

**Velg «Open a new demo account»** og klikk **Next**.

![Åpne ny demokonto](../../Guide_Images/3.%20OPEN.png)


---

### Steg 6️⃣: Fyll inn opplysningene dine

Nå kommer et skjema:

- **Name**: fornavn
- **Last Name**: etternavn
- **Email**: e-postadresse
- **Phone**: valgfritt (kan hoppes over på demo)
- **Account Type**: velg kontoinnstillingene du vil ha
- **Deposit**: virtuelt beløp (for eksempel $10 000)
- **Leverage**: 1:100 er et godt utgangspunkt (giring)
- **Currency**: USD, EUR og så videre

**Kryss av** for vilkårene, og klikk **Next**.

![Skjema for personopplysninger](../../Guide_Images/4.%20creator.png)

---

### Steg 7️⃣: Lagre påloggingsdataene

MT5 oppretter demokontoen og viser påloggingsdataene:

**Viktige data som vises:**

- **Login**: kontonummeret ditt (for eksempel 591129415)
- **Password**: hovedpassordet for handel
- **Investor Password**: passord bare for lesing (overvåking)
- **Server**: servernavn (for eksempel «MetaQuotes-Demo»)

**⚠️ Helt avgjørende**: **Lagre disse med én gang.** Du trenger dem for å:

- logge inn i MT5 igjen
- sette opp PyMT5 i `examples/0_common/settings.json`

Klikk **Finish** for å fullføre.

![Kontopåloggingsdata](../../Guide_Images/5.%20OKK.png)

---

### Steg 8️⃣: Sett opp PyMT5 med påloggingsdataene

Nå som du har en MT5-demokonto, må PyMT5 kobles til den.

1. Åpne PyMT5-prosjektet
2. Gå til **`examples/0_common/settings.json`**
3. Fyll inn dataene du nettopp lagret:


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

**Viktig:**

- **user**: bytt til innloggingsnummeret ditt
- **password**: bytt til passordet ditt
- **mt_cluster**: bruk servernavnet nøyaktig slik det står i MT5 (for eksempel «MetaQuotes-Demo»)
- **host, port, grpc_server**: kommer fra MetaRPC (la dem stå)
- **api_key**: MetaRPC-nøkkelen din; `"TRIAL"` duger til en første titt (eller sett `MRPC_API_KEY` i stedet)

---

### Steg 9️⃣: Sjekk at MT5 er tilkoblet

Tilbake i MT5-terminalen:

1. MT5 skal logge deg inn på den nye demokontoen av seg selv
2. Se i **nederste høyre hjørne** av terminalvinduet. Der skal du se:
   - **grønn tilkoblingsindikator** (koblet til serveren)
   - **saldoen din** (for eksempel $10 000)

**Nå kan du teste.**

---

### Steg 🔟: Begynn å teste PyMT5

Med demokonto og `settings.json` på plass kan du kjøre eksemplene:

```bash
# Gå til examples-mappen
cd examples

# Kjør det første eksempelet
python main.py 1

# Eller kjør interaktivt
python main.py
```

Hver handel flytter saldoen på demokontoen opp eller ned. **Prøv deg fritt.** Det er virtuelle penger, så risikoen er null.

Alle handler PyMT5 utfører, vises i MT5-terminalen i sanntid.

---

## 💡 Kjernen i handelen

Før du automatiserer noe, er dette de få ideene som får resten av dokumentasjonen til å falle på plass.

### Pengene

| Ord | I én linje |
| ---- | ----------- |
| **Saldo** | Pengene som er gjort opp (åpne handler teller ikke med). |
| **Egenkapital** | Saldo **pluss** gevinst eller tap på handler du har åpne nå. |
| **Margin** | Penger som er «reservert» mens en handel er åpen. |
| **Fri margin** | Det som er igjen til å åpne nye handler. |

Når du åpner en handel, flytter egenkapitalen seg tick for tick. Når du lukker den, legges resultatet inn i saldoen. I PyMT5 er dette `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` og `sugar.get_free_margin()`.

### Kjøp og salg

* **Kjøp** (long) — du tjener hvis prisen **stiger**.
* **Salg** (short) — du tjener hvis prisen **faller**.

Du handler i **lot** (volum). `0.01` er en mikro-lot — den minste vanlige størrelsen, fin å lære med.

To måter å gå inn på:

* **Markedsordre** — fylles **nå** til gjeldende pris (`sugar.buy_market` / `sugar.sell_market`).
* **Ventende ordre** — venter på en pris. En **LIMIT** venter på en bedre pris; en **STOP** venter på et brudd (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Beskytt en handel

* **Stop-Loss (SL)** — lukker automatisk hvis prisen går mot deg med så mye. Tak på tapet.
* **Take-Profit (TP)** — lukker automatisk når du har nådd målet.

Sett dem som priser, eller la SDK-et regne dem ut fra avstand i **pip**:

```python
# Stopp på 20 pip, mål på 40 pip, størrelse automatisk (risiko 1 % av saldoen)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Ordrer, posisjoner, deals

Dette er lett å blande, så husk:

* En **ordre** er *instruksjonen*.
* En **posisjon** er den *åpne handelen* som følger.
* En **deal** er hver *utførelse* som bygger posisjonen.

På MT5 er dette **separate** ting (til forskjell fra MT4). Et fylt markeds-KJØP gir deg en **posisjon**, kjent på en **ticket** — tallet `buy_market()` returnerer, og som `close_position(ticket)` tar imot.

---

## 🧩 Passordtypene i MT5

MT5 bruker **to passordtyper**, for sikkerhet og fleksibilitet:

### Hovedpassord (Master Password)

- **Full tilgang** til handelskontoen
- Kan åpne og lukke handler, sette inn og ta ut penger, endre innstillinger
- **Dette er passordet du laget** da kontoen ble opprettet
- Bruk dette passordet til:
  - handel (også PyMT5-programmer)
  - å endre kontoinnstillinger
  - å ta ut penger (live-kontoer)

### Investorpassord (bare lesing)

- **Bare visning** av kontoen
- Kan se handler, saldo og historikk — **men kan ikke handle**
- Nyttig til:
  - å dele handelsresultatet med andre (investorer, venner)
  - å følge kontoen uten risiko
  - revisjon og analyseverktøy

**Slik får du investorpassordet:**

1. I MT5 går du til **Tools → Options**
2. Velg fanen **Server**
3. Klikk **Change** ved siden av «Investor Password»
4. Sett et nytt investorpassord

---

## Velge broker (valgfritt)

Du kan bruke MetaQuotes-demoserveren til øving, men du kan også velge en bestemt broker for:

- live-handel senere
- bedre demobetingelser (spread, instrumenter)
- støtte i din region

### Vanlige MT5-brokere

**Merk**: Dette er ikke finansiell rådgivning. Sjekk selv før du velger broker.

- **IC Markets** — populær for valuta og lav spread
- **Pepperstone** — godt regulert, vennlig for nybegynnere
- **OANDA** — sterkt rykte, tar imot kunder i USA
- **XM** — enkel kontoåpning, mange kontotyper
- **RoboForex** — passer til automatisert handel
- **FxPro** — gode demobetingelser (brukes i PyMT5-eksemplene)

### Det du bør se etter

- ✅ **Regulering** — sjekk om de er regulert av FCA, ASIC, CySEC og lignende.

- ✅ **MT5-støtte** — sørg for at de tilbyr MT5. MT4 er en annen terminal.

- ✅ **Demokonto** — gratis demo. Demokontoer varer ofte i 30 dager, og blir deretter inaktive.

- ✅ **God spread** — lavere spread betyr lavere handelskostnad.

- ✅ **Kundestøtte** — svar som kommer, på språket ditt.

---

## Hva nå?

Når du har en demokonto og forstår det grunnleggende, er du klar for:

### 1. Sett opp PyMT5

Følg hovedguiden for å koble PyMT5 til MT5-kontoen:

👉 **[Kom i gang med PyMT5](GETTING_STARTED.md)**

### 2. Forstå API-arkitekturen

PyMT5 er bygget i **tre nivåer**, fra lavt til høyt. Du velger hvor du starter, etter hva du trenger:

#### Nivå 1: MT5Account (lavnivå gRPC-fundament)
👉 **[MT5Account-oversikt](../MT5Account/MT5Account.Master.Overview.md)**

- **Direkte gRPC-kall** til MT5-terminalen
- **Fundamentet for alt** — de andre nivåene bruker dette internt
- Maksimal kontroll og fleksibilitet
- Passer for: viderekomne som trenger finmasket kontroll

#### Nivå 2: MT5Service (praktiske wrappere)
👉 **[MT5Service-oversikt](../MT5Service/MT5Service.Overview.md)**

- **Wrapper-metoder** over gRPC-kallene i MT5Account
- Enklere feilhåndtering og tolking av svar
- Lettere å jobbe med enn rå gRPC
- Passer for: de fleste vanlige handelssituasjoner

#### Nivå 3: MT5Sugar (høynivå-hjelpere)
👉 **[MT5Sugar-oversikt](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Hjelpere** og snarveier
- Kjedede operasjoner, smarte standardverdier
- Det mest intuitive, og vennlig for nybegynnere
- Passer for: rask prototyping og enkle strategier

---

## Viktige påminnelser

### 🛡️ Sikkerhet

- **Del aldri hovedpassordet** med noen
- Bruk investorpassordet til overvåking og analyseverktøy
- Hold påloggingsdataene trygge (bruk en passordbehandler)

### 📊 Risikostyring

- Demokontoer er **uten risiko**, men bygg gode vaner:
  - Bruk alltid Stop Loss
  - Ikke risiker mer enn 1–2 % per handel
  - Forstå hvordan posisjonsstørrelse regnes ut

### 🧪 Testing

- Test all PyMT5-kode **på demo først**
- Verifiser strategier over uker og måneder, ikke over dager
- Papirhandel (demo) er øving. Live kan gå annerledes.

### 📚 Læring

- Handel har en bratt læringskurve
- Bruk tiden på å lære. Å tjene kan vente.
- Se på kurs, bøker og miljøer

---

## Nyttige Python-kommandoer

### Installasjon

```bash
# Installer PyMT5-pakken med alle avhengigheter
pip install MetaRpcMT5
```

### Kjøre eksempler

```bash
# Gå til examples-mappen først
cd examples

# Alternativ 1: Kjør et bestemt eksempel etter nummer
python main.py 1

# Alternativ 2: Interaktiv meny
python main.py

# Alternativ 3: Kjør eksempelfilen direkte
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Sjekk miljøet

```bash
# Sjekk Python-versjon (krever 3.8+)
python --version
```

---

**Klar til å kode?** Gå til [Kom i gang](GETTING_STARTED.md) for å koble PyMT5 til MT5-kontoen.

**Lykke til med handelen. 🚀**
