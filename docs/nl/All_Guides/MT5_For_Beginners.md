# MT5 voor beginners: je eerste stappen in trading

Welkom! Deze gids is bedoeld voor complete beginners die nog nooit met MetaTrader 5 of trading hebben gewerkt. We loodsen je door alles wat je moet weten om te beginnen.

---

## Wat is MetaTrader 5 (MT5)?

**MetaTrader 5** is een krachtig trading-platform dat door miljoenen traders wereldwijd wordt gebruikt. Hiermee kun je:

- Traden in forex, aandelen, grondstoffen en cryptovaluta
- Markten analyseren met grafieken en indicatoren
- Geautomatiseerde trading-strategieën uitvoeren
- Je posities in realtime monitoren

Zie MT5 als je "cockpit" om toegang te krijgen tot de financiële markten. Met PyMT5 kun je deze cockpit programmatisch besturen met Python.

---

## Demo- vs live-account: begin veilig

### Waarom beginnen met een demo-account?

Een **demo-account** is een risicovrij oefenaccount met virtueel geld. We **raden ten zeerste aan** om met demo te beginnen, om verschillende redenen:

- ✅ **Geen risico** - oefen met virtuele fondsen (meestal $10.000 - $100.000)
- ✅ **Echte marktomstandigheden** - live prijzen en marktgedrag
- ✅ **Leer het platform** - begrijp hoe MT5 werkt voordat je echt geld riskeert
- ✅ **Test je code** - perfect voor het ontwikkelen en testen van je PyMT5-applicaties

### Live-account

Een **live-account** gebruikt je echte geld. Stap pas over op live traden wanneer je:

- Begrijpt hoe MT5 werkt
- Je strategieën grondig op demo hebt getest
- Je bewust bent van de betrokken risico's

---

## Snelstart: een demo-account aanmaken

Je kunt op twee manieren een MT5-demo-account krijgen — **direct voor $1** via de MetaRPC Explorer, of **gratis** door er een aan te maken in de MT5-terminal (de stapsgewijze route hieronder).

### ⚡ Snelste — één klik op mrpc.pro ($1)

De **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (een live API-speeltuin) maakt direct een demo-account aan — geen terminal-installatie:

1. Open de **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (log eerst in). Je **API-sleutel** wordt al bovenaan weergegeven (*Active* · **Copy key**).
2. De demo-**server staat vast op `MetaQuotes-Demo`**. Klik op **Open demo account ($1)**. De **$1 wordt afgeschreven van je MetaRPC-saldo** (het account dat je API-sleutel bevat) — *niet* van een broker.
3. De demo wordt **direct** aangemaakt met een kant-en-klare **login / wachtwoord / server** — je kunt zelfs echte API-aanroepen uitvoeren op die pagina (de sleutel wordt automatisch gekoppeld).

Kopieer de **login / wachtwoord / server** van de demo en ga direct naar [Aan de slag](GETTING_STARTED.md) om vanuit Python te verbinden.

### 🖥️ Gratis — maak een demo aan in de MT5-terminal

De kosteloze route: maak een MetaQuotes-demo-account rechtstreeks aan via de MT5-terminal-applicatie. De rest van deze sectie loopt er stap voor stap doorheen.

### Stap 1️⃣: download en installeer de MT5-terminal

1. Bezoek de officiële MetaTrader-website: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Download de versie voor je besturingssysteem (Windows/Mac/Linux)

3. Installeer de applicatie

---

### Stap 2️⃣: start MT5 en zoek het Navigator-paneel

Wanneer je de MetaTrader 5-applicatie opent, zie je meestal een pop-upvenster dat aanbiedt om:

- Je te registreren voor de MQL-community

- Een nieuw account te openen of in te loggen op een bestaand account

Als deze pop-up niet automatisch verschijnt, moet je het **Navigator**-paneel vinden.

![Locatie van het Navigator-paneel](../Guide_Images/1.%20NAV.png)


**Het Navigator-paneel vinden:**

Het **Navigator**-paneel bevindt zich meestal aan de **linkerkant** van het scherm, onder het **Market Watch**-paneel.

**In het Navigator-paneel** zie je verschillende secties:

- Accounts
- Abonnementen
- Indicatoren
- Expert Advisors
- En andere

---

### Stap 3️⃣: een nieuw demo-account openen

1. Zoek in het **Navigator**-paneel de sectie **Accounts**
2. **Klik met de rechtermuisknop** op "Accounts"
3. Selecteer **"Een account openen"** in het contextmenu

Hiermee opent het zoekpaneel voor broker-servers.

---

### Stap 4️⃣: selecteer de MetaQuotes-demo-server

In het broker-zoekvenster zie je een lijst met beschikbare MT5-servers.

**Voor je eerste demo-account gebruiken we de eenvoudigste optie:**

- Zoek **"MetaQuotes-Demo"** of **"MetaQuotes Ltd"** in de lijst
- Dit is de standaard demo-server die door de ontwikkelaars van MetaTrader wordt aangeboden
- Als je het niet meteen ziet, gebruik dan het zoekveld bovenaan om het te vinden

**Selecteer de MetaQuotes-server** en klik op **Volgende**.

![Selectie van de MetaQuotes-server](../Guide_Images/2.%20META.png)

---

### Stap 5️⃣: selectie van het accounttype

In het volgende scherm heb je opties:

- **Een nieuw demo-account openen** (bovenste optie)
- Inloggen op een bestaand account (demo of live)

**Selecteer "Een nieuw demo-account openen"** en klik op **Volgende**.

![Een nieuw demo-account openen](../Guide_Images/3.%20OPEN.png)


---

### Stap 6️⃣: vul je persoonlijke gegevens in

Nu zie je een formulier dat om je gegevens vraagt:

- **Naam**: je voornaam
- **Achternaam**: je achternaam
- **E-mail**: je e-mailadres
- **Telefoon**: optioneel (kun je overslaan voor demo)
- **Accounttype**: kies je gewenste accountinstellingen
- **Storting**: virtueel bedrag (bijv. $10.000)
- **Hefboom**: 1:100 is een goed startpunt
- **Valuta**: USD, EUR, enz.

**Vink het vakje aan** om akkoord te gaan met de algemene voorwaarden, en klik vervolgens op **Volgende**.

![Formulier met persoonlijke gegevens](../Guide_Images/4.%20creator.png)

---

### Stap 7️⃣: sla je accountgegevens op

MT5 maakt nu je demo-account aan en toont je inloggegevens:

**Belangrijke weergegeven inloggegevens:**

- **Login**: je accountnummer (bijv. 591129415)
- **Wachtwoord**: je master-wachtwoord voor trading
- **Investeerderswachtwoord**: alleen-lezen wachtwoord (voor monitoring)
- **Server**: servernaam (bijv. "MetaQuotes-Demo")

**⚠️ UITERST BELANGRIJK**: **Sla deze inloggegevens onmiddellijk op!** Je hebt ze nodig voor:

- Opnieuw inloggen op MT5
- PyMT5 configureren in `examples/0_common/settings.json`

Klik op **Voltooien** om het aanmaken van het account af te ronden.

![Accountgegevens](../Guide_Images/5.%20OKK.png)

---

### Stap 8️⃣: configureer PyMT5 met je inloggegevens

Nu je een MT5-demo-account hebt, moet je PyMT5 configureren om ermee te verbinden.

1. Open je PyMT5-project
2. Ga naar **`examples/0_common/settings.json`**
3. Vul de inloggegevens in die je zojuist hebt opgeslagen:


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

**Belangrijke opmerkingen:**

- **user**: vervang door je login-nummer
- **password**: vervang door je wachtwoord
- **mt_cluster**: gebruik de exacte servernaam uit MT5 (bijv. "MetaQuotes-Demo")
- **host, port, grpc_server**: aangeleverd door het MetaRPC-team (laat ongewijzigd)
- **api_key**: je MetaRPC-sleutel; `"TRIAL"` werkt om het uit te proberen (of stel in plaats daarvan `MRPC_API_KEY` in)

---

### Stap 9️⃣: controleer de MT5-verbinding

Terug in de MT5-terminal:

1. MT5 zou je automatisch moeten inloggen op je nieuwe demo-account
2. Controleer de **rechteronderhoek** van het terminal-venster - je zou moeten zien:
   - **Groene verbindingsindicator** (betekent verbonden met de server)
   - **Je accountsaldo** (bijv. $10.000)

**Je bent nu klaar om te testen!**

---

### Stap 🔟: begin met het testen van PyMT5

Met je MT5-demo-account aangemaakt en `settings.json` geconfigureerd, kun je beginnen met het draaien van voorbeelden:

```bash
# Ga naar de examples-map
cd examples

# Draai je eerste voorbeeld
python main.py 1

# Of draai interactief
python main.py
```

Wanneer er trading-operaties plaatsvinden, stijgt of daalt het saldo van je demo-account overeenkomstig. **Experimenteer vrijuit** - het is virtueel geld, dus er is geen risico!

Alle trades die PyMT5 uitvoert, verschijnen in realtime in je MT5-terminal.

---

## 💡 Kernconcepten van trading

Voordat je iets automatiseert, zijn dit de paar ideeën die de rest van de documentatie laten kloppen.

### De geldwoorden

| Term | In één regel |
| ---- | ----------- |
| **Saldo** | Je afgewikkelde geld (open trades niet meegerekend). |
| **Equity** | Saldo **plus** de winst/verlies van trades die je nu open hebt. |
| **Marge** | Geld dat "gereserveerd" is terwijl een trade open is. |
| **Vrije marge** | Wat er over is om nieuwe trades te openen. |

Wanneer je een trade opent, beweegt de equity tick voor tick. Wanneer je die sluit, vouwt het resultaat zich in het saldo. In PyMT5 zijn dit `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` en `sugar.get_free_margin()`.

### Kopen en verkopen

* **Buy** (long gaan) — je maakt winst als de prijs **stijgt**.
* **Sell** (short gaan) — je maakt winst als de prijs **daalt**.

Je trade in **lots** (volume). `0.01` is een micro lot — de kleinste gebruikelijke grootte, perfect om te leren.

Twee manieren om in te stappen:

* **Market order** — wordt **nu** uitgevoerd tegen de huidige prijs (`sugar.buy_market` / `sugar.sell_market`).
* **Pending order** — wacht op een prijs. Een **LIMIT** wacht op een betere prijs; een **STOP** wacht op een breakout (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Een trade beschermen

* **Stop-Loss (SL)** — sluit automatisch als de prijs zover tegen je in gaat. Begrenst het verlies.
* **Take-Profit (TP)** — sluit automatisch zodra je je doel hebt bereikt.

Stel ze in als prijzen, of laat de SDK ze berekenen op basis van **pip**-afstanden:

```python
# stop van 20 pips, doel van 40 pips, automatisch van grootte voorzien (riskeer 1% van het saldo)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Orders, posities, deals

Dit brengt nieuwkomers in de war, dus onthoud:

* Een **order** is de *instructie*.
* Een **positie** is de resulterende *open trade*.
* Een **deal** is elke *uitvoering* (fill) die een positie opbouwt.

Op MT5 zijn dit **aparte** dingen (anders dan MT4). Een uitgevoerde market BUY geeft je een **positie**, geïdentificeerd door een **ticket** — het nummer dat `buy_market()` teruggeeft en dat `close_position(ticket)` aanneemt.

---

## 🧩 MT5-wachtwoordtypes begrijpen

MT5 gebruikt **twee typen wachtwoorden** voor beveiliging en flexibiliteit:

### Master-wachtwoord (hoofdwachtwoord)

- **Volledige toegang** tot je trading-account
- Kan trades openen/sluiten, geld storten/opnemen, instellingen wijzigen
- **Dit is het wachtwoord dat je hebt aangemaakt** tijdens de accountregistratie
- Gebruik dit wachtwoord voor:
  - Trading (inclusief PyMT5-applicaties)
  - Accountinstellingen wijzigen
  - Geld opnemen (live-accounts)

### Investeerderswachtwoord (alleen-lezen wachtwoord)

- **Alleen-weergave-toegang** tot je account
- Kan trades, saldo en geschiedenis zien - **maar kan niet traden**
- Nuttig voor:
  - Je trading-prestaties delen met anderen (investeerders, vrienden)
  - Je account monitoren zonder risico
  - Audit- en analysetools

**Hoe je je investeerderswachtwoord krijgt:**

1. Ga in MT5 naar **Extra → Opties**
2. Selecteer het tabblad **Server**
3. Klik op **Wijzigen** naast "Investeerderswachtwoord"
4. Stel een nieuw investeerderswachtwoord in

---

## Een broker kiezen (optioneel)

Hoewel je de MetaQuotes-demo-server kunt gebruiken om te oefenen, wil je misschien een specifieke broker kiezen voor:

- Later live traden
- Betere demo-omstandigheden (spreads, instrumenten)
- Specifieke regionale ondersteuning

### Populaire MT5-brokers:

**Let op**: dit is geen financieel advies. Doe altijd je eigen onderzoek voordat je een broker kiest.

- **IC Markets** - populair voor forex en lage spreads
- **Pepperstone** - goed gereguleerd, geschikt voor beginners
- **OANDA** - sterke reputatie, accepteert Amerikaanse klanten
- **XM** - eenvoudig een account openen, veel accounttypes
- **RoboForex** - goed voor geautomatiseerd traden
- **FxPro** - uitstekende demo-trading-omstandigheden (gebruikt in de PyMT5-voorbeelden)

### Waar je op moet letten:

- ✅ **Regulering** - controleer of het gereguleerd is door FCA, ASIC, CySEC, enz.

- ✅ **MT5-ondersteuning** - zorg dat ze MT5 aanbieden (niet alleen MT4).

- ✅ **Demo-account** - gratis demo zonder vervaldatum (hoewel demo-accounts meestal 30 dagen meegaan en daarna inactief worden).

- ✅ **Goede spreads** - lagere spreads = lagere tradingkosten.

- ✅ **Klantenondersteuning** - responsieve ondersteuning in jouw taal.

---

## Wat is de volgende stap?

Nu je een demo-account hebt en de basis begrijpt, ben je klaar voor:

### 1. PyMT5 opzetten

Volg onze belangrijkste gids om aan de slag te gaan om PyMT5 met je MT5-account te verbinden:

👉 **[Aan de slag met PyMT5](GETTING_STARTED.md)**

### 2. De API-architectuur begrijpen

PyMT5 is opgebouwd in **drie niveaus**, van laag niveau tot hoog niveau. Je kunt kiezen waar je begint, afhankelijk van je behoeften:

#### Niveau 1: MT5Account (low-level gRPC-fundament)
👉 **[MT5Account-overzicht](../MT5Account/MT5Account.Master.Overview.md)**

- **Directe gRPC-aanroepen** naar de MT5-terminal
- **Fundament van alles** - alle andere niveaus gebruiken dit intern
- Maximale controle en flexibiliteit
- Het best voor: gevorderde gebruikers die fijnmazige controle nodig hebben

#### Niveau 2: MT5Service (handige wrappers)
👉 **[MT5Service-overzicht](../MT5Service/MT5Service.Overview.md)**

- **Wrapper-methoden** over de gRPC-aanroepen van MT5Account
- Vereenvoudigde error-afhandeling en response-parsing
- Makkelijker om mee te werken dan ruwe gRPC
- Het best voor: de meest voorkomende trading-scenario's

#### Niveau 3: MT5Sugar (high-level helpers)
👉 **[MT5Sugar API-overzicht](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntactic sugar** en convenience-methoden
- Koppelbare operaties, slimme defaults
- Het meest intuïtief en geschikt voor beginners
- Het best voor: snel prototypen en eenvoudige strategieën

---

## Belangrijke herinneringen

### 🛡️ Beveiliging

- **Deel je master-wachtwoord nooit** met iemand
- Gebruik het investeerderswachtwoord voor monitoring-/analysetools
- Houd je inloggegevens veilig (gebruik wachtwoordmanagers)

### 📊 Risicomanagement

- Demo-accounts zijn **risicovrij**, maar vorm goede gewoonten:
  - Gebruik altijd Stop Loss
  - Riskeer niet meer dan 1-2% per trade
  - Begrijp de berekeningen van positiegrootte

### 🧪 Testen

- Test al je PyMT5-code **eerst op demo**
- Verifieer strategieën over weken/maanden, niet dagen
- Paper trading (demo) garandeert geen live-resultaten

### 📚 Educatie

- Trading heeft een steile leercurve
- Focus op leren, niet op verdienen
- Overweeg cursussen, boeken en communities

---

## Nuttige Python-commando's

### Installatie

```bash
# Installeer het PyMT5-pakket met alle dependencies
pip install MetaRpcMT5
```

### Voorbeelden draaien

```bash
# Ga eerst naar de examples-map
cd examples

# Optie 1: draai een specifiek voorbeeld op nummer
python main.py 1

# Optie 2: interactief menu
python main.py

# Optie 3: draai een voorbeeldbestand rechtstreeks
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### De omgeving controleren

```bash
# Controleer de Python-versie (vereist 3.8+)
python --version
```

---

**Klaar om te beginnen met coderen?** Ga naar [Aan de slag](GETTING_STARTED.md) om PyMT5 met je MT5-account te verbinden!

**Veel succes met je trading-reis! 🚀**
