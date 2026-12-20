# PyMT5 Glossary

> Projektspecifikke termer og begreber. Denne ordliste dækker PyMT5-arkitektur, komponenter og terminologi for handelsautomatisering, som bruges overalt i kodebasen.

---

## 🏗️ Arkitektoniske termer

### Three-Tier Architecture

Det centrale designmønster i PyMT5 med tre abstraktionsniveauer:

- **Tier 1 (MT5Account):** Lav-niveau gRPC-kommunikation med MT5-terminalen
- **Tier 2 (MT5Service):** Wrapper-metoder med dataclasses og Python-typer
- **Tier 3 (MT5Sugar):** Høj-niveau hjælpemetoder med færdige mønstre

---

### MT5Account

**🔹 Tier 1 - Low-Level API**

Basislag, der giver direkte adgang til MT5-terminalen via gRPC-protokollen.

**Centrale kendetegn:**

- Rå gRPC-kald til MT5-terminalen
- Indbygget forbindelsesrobusthed med automatisk genopkobling
- Arbejder med protobuf Request/Response-objekter
- Fuld kontrol, maksimal kompleksitet
- **43 async-metoder**, som dækker alle MT5-operationer
- Returnerer protobuf Data-objekter
- Automatisk genopkobling med eksponentiel backoff
- Sessionshåndtering med UUID-sporing

**Hvornår bruges det:** Avancerede brugere, der har brug for granulær kontrol, brugerdefinerede integrationer, opbygning af brugerdefinerede wrappers.

**Placering:** `package/MetaRpcMT5/mt5_account.py` (~1900 linjer) — klassen, der eksporteres af `MetaRpcMT5`

**Dokumentation:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 - Wrappers API**

Mellemlag, der leverer forenklede metodesignaturer uden proto-kompleksitet.

**Centrale kendetegn:**

- Returnerer rene Python-typer (float, int, str, datetime)
- Udpakker automatisk protobuf-`.data`-wrappers
- Konverterer Timestamp til datetime-objekter
- Typekonvertering (proto til Python-primitiver/dataclasses)
- Forenklede metodenavne
- Ingen auto-normalisering (du styrer præcisionen)
- **37 metoder** til almindelige scenarier
- Primært formål: Arkitektonisk mellemlag (middleware) for MT5Sugar

**Værdifordeling:**

- ✅ **11 metoder med HØJ/MEGET HØJ værdi** - Aggregerer flere RPC-kald, kompleks protobuf-udpakning, datetime-konverteringer

- ⚪ **25 metoder med INGEN/LAV værdi** - Direkte videresendelse eller simpel enkelt-felts-udtrækning

**Hvornår bruges det:** Opbygning af brugerdefinerede strategier, der har brug for mere kontrol end Sugar, men mindre kompleksitet end MT5Account.

**Placering:** `src/pymt5/mt5_service.py` (1200+ linjer)

**Dokumentation:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 - Convenience API**

Høj-niveau API til almindelige handelsoperationer.

**Centrale kendetegn:**

- Egenskaber for øjeblikkelig adgang (`await sugar.balance`)
- Understøttelse af context manager (`async with MT5Sugar(service) as sugar`)
- Enums i stedet for magiske tal (`Period.TODAY`, `OrderType.BUY`)
- Forenede metoder med smarte standardværdier
- Operationer på én linje
- Type hints overalt
- Simplest API, håndterer grænsetilfælde
- **Bedste udgangspunkt** for 95 % af anvendelsestilfældene
- **62 metoder + 7 egenskaber = 69 i alt**

**Centrale funktioner:**

- `buy_market(symbol, volume)` - én linje til at åbne en position
- `calculate_position_size(symbol, risk_percent, sl_pips)` - automatisk volumenberegning efter risiko
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - åbn med SL/TP i pips
- `get_balance()`, `get_equity()` - async-metoder til kontoinformation
- `close_all_positions()` - nødudgang

**Hvornår bruges det:** Hurtig udvikling, prototyping, simple strategier, hurtige scripts.

**Placering:** `src/pymt5/mt5_sugar.py` (2100+ linjer)

**Dokumentation:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python-specifikke begreber

### Async/Await Pattern
Pythons indbyggede model for asynkron programmering.

**Alle metoder i PyMT5 er async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Opret og tilslut
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Skal bruge 'await' til alle async-operationer
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Kør async-funktion
asyncio.run(main())
```

**Hvorfor async?**

- Ikke-blokerende I/O til gRPC-kald
- Bedre ydeevne ved flere operationer
- Kan håndtere streaming-data effektivt
- Standard Python-mønster for netværksoperationer

**Dokumentation:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Pythons strukturerede datacontainere.

**MT5Service bruger dataclasses til rene datastrukturer:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Kontoens login-nummer
    balance: float                                  # Kontoens saldo
    equity: float                                   # Egenkapital (saldo + flydende P&L)
    user_name: str                                  # Klientnavn
    leverage: int                                   # Kontoens gearing (f.eks. 100)
    trade_mode: Any                                 # Handelstilstand (demo/real/konkurrence)
    company_name: str                               # Brokerens firmanavn
    currency: str                                   # Indskudsvaluta
    server_time: Optional[datetime]                 # Servertid
    utc_timezone_shift_minutes: int                 # UTC-tidszoneforskydning
    credit: float                                   # Kreditfacilitet
    margin: float                                   # Anvendt margin
    free_margin: float                              # Fri margin
    margin_level: float                             # Margin-niveau %
    profit: float                                   # Flydende P&L

# Brug
summary = await service.get_account_summary()
print(f"Saldo: {summary.balance}")  # Ren attributadgang
print(f"Tid: {summary.server_time}")  # Allerede et datetime-objekt
```

**Fordele:**

- Type hints til IDE-autofuldførelse
- Ren attributadgang (ingen dict-nøgler)
- Automatisk __repr__ og __eq__
- Immutabel med frozen=True

---

### Async Generators
Pythons måde at streame data asynkront på.

**Streaming-metoder returnerer async-generatorer:**
```python
# Streaming returnerer en async-generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Tid: {tick.time}")

    # Kan bryde ud når som helst
    if some_condition:
        break

# Auto-oprydning når loopet afsluttes
```

**Kritiske regler:**

- Brug `async for` til at forbruge data
- Generatoren stopper automatisk, når du bryder ud
- Ingen manuel oprydning nødvendig
- Kan bruge `async with` til afgrænset streaming

**Eksempel med timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Tidsudløb under behandling")
```

---

### ➕ Properties
Pythons beregnede attributter, der ligner simple felter.

**MT5Sugar bruger egenskaber til øjeblikkelig adgang:**

```python
# Egenskaber - ingen parenteser nødvendige!
balance = await sugar.balance       # Ikke sugar.get_balance()
equity = await sugar.equity         # Ikke sugar.get_equity()
margin = await sugar.margin         # Ikke sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Alle er async-egenskaber
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Fordele:**

- Renere syntaks
- Ligner attributadgang
- Stadig async under motorhjelmen
- Bedre til hurtige scripts

---

### Context Managers
Pythons mønster til automatisk oprydning af ressourcer.

**MT5Sugar understøtter async with:**
```python
# Opret hele stakken
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Brug sugar med en context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Ryd op når du er færdig
await account.disconnect()
```

**Hvorfor context managers?**

- Renere kodestruktur
- Standard Python-mønster
- Afgrænset ressourceforbrug

**Vigtigt: Manuel oprydning påkrævet**

Kald `await account.disconnect()`, når du er færdig. Det lukker den vedvarende gRPC-forbindelse (`account.channel`) og frigiver ressourcer:

- Luk den vedvarende gRPC-forbindelse
- Frigiv netværksressourcer
- Forebyg forbindelseslækager
- Undgå DEADLINE_EXCEEDED-fejl ved afslutning

Uden `disconnect()` forbliver forbindelsen åben og kan forårsage ressourcelækager eller fejl ved programafslutning.

**Anbefalet mønster med korrekt oprydning:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Arbejd her
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Ryd altid op
```

---

## 📦 Tekniske begreber

### Auto-Normalization
Automatisk justering af handelsparametre til brokerens krav.

**Hvad bliver normaliseret:**

- **Volumener:** Rundet til brokerens volumen-step (f.eks. 0.01 lot)
- **Priser:** Rundet til symbolets tick-størrelse/digits (f.eks. 5 decimaler for EURUSD)
- **Stop Loss / Take Profit:** Justeret til symbolets præcision

**Hvor:** MT5-terminalen selv håndterer normaliseringen (både MT5Service og MT5Sugar nyder godt af det)

**Eksempel:**
```python
# Du angiver: volume=0.0234
# Terminalen normaliserer til: volume=0.02 (hvis brokerens step er 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Manuel normalisering hvis nødvendigt:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Hent volumen-step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Rund til step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Resultat: 0.02

# Hent symbolets digits til prisnormalisering
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Rund prisen til digits
price = 1.09876543
normalized_price = round(price, digits)
# Resultat: 1.09877 (for en 5-cifret broker)
```

---

### Risk-Based Volume Calculation

Beregn positionsstørrelse ud fra dollar-risiko i stedet for fast lot-størrelse.

**Formel:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parametre:**

- `risk_amount` - Dollar-beløb, du er villig til at risikere (f.eks. $50)
- `stop_loss_pips` - Afstand til SL i pips (f.eks. 20 pips)
- Resultat: Lot-størrelse, der risikerer præcis $50, hvis SL rammes

**Metoder (MT5Sugar):**

```python
# Beregn volumen for en given risiko
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2 % risiko med 50 pip SL

# Køb med risikobaseret beregning
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Anvendelsestilfælde:** Konsistent risikostyring på tværs af alle handler.

---

### Points vs Pips
**Point:** Mindste prisbevægelse for et symbol (1 tick).

**Pip:** Traditionel forex-enhed (0.0001 for de fleste par).

**Sammenhæng:**

- **5-cifrede brokere:** 1 pip = 10 points (EURUSD: 1.10000 til 1.10010 = 1 pip)
- **3-cifrede brokere:** 1 pip = 1 point (USDJPY: 110.00 til 110.01 = 1 pip)

**I PyMT5:** Alle API'er bruger **points** for konsistens.

**Konvertering:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Hent point-størrelse
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 for en 5-cifret broker

# Konverter pips til points
pips = 20
points = pips * 10  # For 5-cifrede par
```

**Hvorfor points?** Universelle på tværs af alle instrumenter (forex, metaller, indeks, krypto).

---

### Pip-Based Methods
Hjælpemetoder, der arbejder med pips i stedet for points for forex-handlere.

**Metoder (MT5Sugar):**

```python
# Market-ordrer med SL/TP i pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Eller brug alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Eller brug alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Afventende ordrer med SL/TP i pips (kræver absolut pris)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Fordele:**

- SL/TP angivet i pips (velkendt for forex-handlere)
- Automatisk konvertering til priser
- Færre fejl end ved manuelle beregninger

---

### Trailing Stop

Dynamisk Stop Loss, der følger prisen i profitretningen.

**Sådan virker det:**

1. Positionen åbnes med en indledende SL
2. Når profitten når en tærskel (f.eks. +40 pips)
3. SL flyttes til breakeven eller bedre
4. SL fortsætter med at følge prisen på fast afstand
5. Låser profit, efterhånden som prisen bevæger sig gunstigt

**Implementeringseksempel:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Hent positionen for at tjekke profit
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # For 5-cifret

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Flyt kun SL op (for en BUY-position)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Anvendelsestilfælde:** At låse profit på trendende markeder.

---

### Hedging
At åbne en modsatrettet position for at låse det nuværende profit-/tabsniveau.

**Sådan virker det:**

1. Hovedposition åben (f.eks. BUY EURUSD 0.1 lot)
2. Prisen bevæger sig imod dig (-50 pips)
3. Hedge udløses: SELL EURUSD 0.1 lot
4. Nettoposition = 0 (tab låst ved -50 pips)

**Formål:**

- Lås tab i stedet for at lukke ved stop-loss
- Beskyt positionen under volatilitet/nyheder
- Vent på en bedre mulighed for at gå ud

**Implementering:**
```python
# Hovedposition
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... prisen bevæger sig imod dig ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Nettoposition = 0, tab låst
```

**ADVARSEL:** Ikke alle brokere/reguleringer tillader hedging. Amerikanske brokere understøtter typisk ikke hedging.

---

### Pending Order
Ordre, der udføres automatisk, når prisen når et angivet niveau.

**Typer:**

- **BUY LIMIT:** Køb til en pris UNDER den aktuelle (forvent tilbagetrækning, derefter op)
- **SELL LIMIT:** Sælg til en pris OVER den aktuelle (forvent rally, derefter ned)
- **BUY STOP:** Køb til en pris OVER den aktuelle (breakout op)
- **SELL STOP:** Sælg til en pris UNDER den aktuelle (breakout ned)

**Metoder (MT5Sugar):**

```python
# Buy limit uden SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit med SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop uden SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop med SL/TP (ingen dedikeret metode, brug sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC- og protokoltermer

### gRPC

Højtydende RPC-framework (Remote Procedure Call), der bruger HTTP/2.

**I PyMT5:**

- MT5Account-tier sender gRPC-anmodninger til MT5-terminalen
- Terminalen kører en gRPC-server (konfigureret via gateway)
- Request/Response-mønster for alle operationer
- Async/await til ikke-blokerende kald

**Opsætning af forbindelse:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Dokumentation:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - Googles sprogneutrale format til dataserialisering.

**I PyMT5:**

- Alle MT5Account-metoder bruger protobuf Request/Response
- Genereret fra .proto-filer
- Effektiv binær serialisering
- Type-sikre beskedstrukturer

**Eksempel:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account-niveau - udpakker allerede protobuf-svaret internt
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returnerer: float (f.eks. 10000.0)
# BEMÆRK: Metoden udtrækker internt res.data.requested_value før den returnerer

# MT5Service-niveau - samme resultat, bare et andet metodenavn
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returnerer: float (f.eks. 10000.0)
```

**Både MT5Account og MT5Service returnerer rene Python-typer (float, int, str), ikke protobuf-objekter.**

---

### ℹ️ Return Codes

Protobuf-returkoder, der angiver succes/fejl for en operation.

**Almindelige koder:**

- **10009** = Succes (TRADE_RETCODE_DONE)
- **10008** = Afventende ordre placeret (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Anmodning afvist
- **10013** = Ugyldig anmodning
- **10014** = Ugyldig volumen
- **10015** = Ugyldig pris
- **10016** = Ugyldige stops
- **10018** = Marked lukket
- **10019** = Ikke nok penge
- **10031** = Ingen forbindelse til handelsserver

**Tjek altid returned_code i handelsoperationer.**

**Eksempel:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Handel gennemført! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Ikke nok penge")
else:
    print(f"Handel mislykkedes: kode {result.returned_code}")
```

**Dokumentation:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming Pattern
Realtids-datastreams, der bruger async-generatorer.

**Streaming-metoder:**
```python
# Stream tick-data
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Auto-oprydning

# Stream handelsbegivenheder
async for trade_data in account.on_trade():
    print(f"Type: {trade_data.type}")
    if trade_data.event_data:
        print(f"Nye ordrer: {len(trade_data.event_data.new_orders)}")

# Stream positions-profit (poll hver 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Kritiske regler:**

- Brug `async for` til at forbruge streamen
- Bryd ud for at stoppe streamen (auto-oprydning)
- Ingen manuel oprydning nødvendig
- Kan bruge asyncio.timeout til tidsgrænser (Python 3.11+)

**Med timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # maks. 60 sekunder
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 og tidligere - brug asyncio.wait_for i stedet
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentation:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Handelstermer

### Basic Trading Terms

Centrale handelsbegreber, som enhver handler skal forstå, før man arbejder med MT5.

| Term | Beskrivelse | Eksempel / detaljer |
|------|-------------|-------------------|
| **Bid** | Pris, hvortil brokeren **køber** af dig (du **sælger** til Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Pris, hvortil brokeren **sælger** til dig (du **køber** til Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Forskel mellem Ask og Bid (brokerens kommission) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Long / Buy** | At åbne en BUY-position (profit når prisen stiger) | Køb EURUSD ved 1.10000, luk ved 1.10050 = +50 pips profit |
| **Short / Sell** | At åbne en SELL-position (profit når prisen falder) | Sælg EURUSD ved 1.10000, luk ved 1.09950 = +50 pips profit |
| **Position** | Åben handel (BUY eller SELL), der kan resultere i profit eller tab | BUY 0.1 lot EURUSD ved 1.10000 (i øjeblikket i profit +$50) |
| **Order** | Kommando til at åbne en position | Market Order (øjeblikkelig), Pending Order (ved en bestemt pris) |
| **Market Order** | Ordre, der udføres øjeblikkeligt til den aktuelle pris | BUY EURUSD til den aktuelle Ask-pris |
| **Pending Order** | Ordre, der udløses automatisk, når prisen når et niveau | BUY LIMIT ved 1.09950 (når prisen falder til det niveau) |
| **Lot / Volume** | Positionsstørrelse (1 lot = 100.000 enheder af basisvalutaen) | 0.01 lot = 1.000 enheder (mikro-lot) |
| **Stop Loss (SL)** | Prisniveau for automatisk tabsbegrænsende exit | SL ved 1.09950 begrænser tabet til 50 pips |
| **Take Profit (TP)** | Prisniveau for automatisk profittagende exit | TP ved 1.10050 låser 50 pips profit |
| **Pip** | Standardenhed for prisbevægelse (0.0001 for de fleste forex) | EURUSD: 1.10000 til 1.10001 = 1 pip |
| **Point** | Mindste prisbevægelse (1 tick) | For en 5-cifret broker: 1 pip = 10 points |
| **Leverage** | Lånt kapital fra brokeren (f.eks. 1:100) | Med 1:100 styrer du $100.000 med $1.000 margin |
| **Margin** | Midler låst som sikkerhed for åbne positioner | Åbn 1 lot EURUSD med 1:100 gearing = $1.000 margin |
| **Free Margin** | Tilgængelige midler til at åbne nye positioner | Saldo $10.000 - Margin $1.000 = Fri margin $9.000 |
| **Balance** | Kontomidler uden hensyn til åbne positioner | Indledende indskud + profit/tab fra lukkede handler |
| **Equity** | Aktuel kontoværdi (Saldo +/- flydende profit/tab) | Saldo $10.000 + Flydende profit $500 = Egenkapital $10.500 |
| **Floating P/L** | Urealiseret profit/tab på åbne positioner | Positionen er i øjeblikket i +$50 profit (endnu ikke lukket) |
| **Margin Level** | Forholdet mellem egenkapital og margin (%) | Egenkapital $10.500 / Margin $1.000 = 1050 % |
| **Margin Call** | Advarsel, når margin-niveauet falder under en tærskel | Brokeren advarer ved 100 % margin-niveau |
| **Stop Out** | Tvungen lukning af positioner, når margin-niveauet er kritisk lavt | Brokeren lukker positioner ved 50 % margin-niveau |
| **Drawdown** | Fald fra topsaldo/-egenkapital | Top $11.000 til aktuelle $10.000 = $1.000 drawdown (9,09 %) |
| **Slippage** | Forskel mellem forventet og udført pris | Anmodet 1.10000, udført ved 1.10003 = 3 pips slippage |

**Kritisk for API-brug:**

```python
# Hent priser
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Hent kontostatus
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Åbn positioner
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Luk positioner
await sugar.close_position(buy_ticket)

# Rediger SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk Amount
Dollar-beløb, du er villig til at risikere, hvis Stop Loss rammes.

**Eksempel:** $50 risiko per handel betyder, at hvis SL rammes, taber du præcis $50.

**Bruges i:**

```python
# Beregn volumen for 2 % risiko med 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Åbn med risikobaseret beregning
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Risikér præcis 2 % af saldoen
```

---

### Breakeven
At flytte Stop Loss til indgangsprisen for at eliminere risiko.

**Eksempel:**

- Indgang: BUY ved 1.10000
- Prisen stiger til 1.10050 (+50 pips profit)
- Flyt SL fra 1.09950 til 1.10000 (breakeven)
- Nu risikofri: værst tænkelige tilfælde = breakeven

**Implementering:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Strategi, der placerer flere afventende ordrer med lige store intervaller over og under den aktuelle pris.

**Sådan virker det:**

1. Placer Buy Limit-ordrer under den aktuelle pris (f.eks. for hver 20 pips)
2. Placer Sell Limit-ordrer over den aktuelle pris (f.eks. for hver 20 pips)
3. Efterhånden som prisen svinger, udløses ordrerne og lukker ved TP
4. Virker bedst på sidelæns markeder

**Eksempel:**
```
Pris: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Implementering:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Konverter pips til points

    # Buy Limit under Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit over Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**ADVARSEL:** Høj volatilitet kan udløse mange ordrer og øge eksponeringen.

---

### Scalping
Hurtig handelsstrategi med små profitter (5-25 pips) og tætte stops (10-20 pips).

**Kendetegn:**

- Meget korte holdetider (sekunder-minutter)
- Høj win-rate, lille profit per handel
- Risk:Reward typisk 1:1 til 1:2
- Kræver lave spreads

**Implementering:**
```python
# Scalp med 10 pip SL, 15 pip TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
At placere ordrer på begge sider af prisen før større nyhedsbegivenheder.

**Sådan virker det:**

1. Før nyheden: Placer Buy Stop over + Sell Stop under
2. Nyheden offentliggøres: Prisen bryder i én retning
3. Én ordre udløses, annuller den anden
4. Indfang volatilitetsspidsen

**Eksempel:**
```
Aktuel pris: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Nyhed -> Prisen spiker til 1.10050 -> Buy Stop udløses -> Annuller Sell Stop
```

**Implementering:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... vent på nyheden ...

# BEMÆRK: MT5Sugar har ikke en delete_order-metode
# For at annullere afventende ordrer skal du bruge metoder på MT5Service- eller MT5Account-niveau
```

**ADVARSEL:** Slippage under nyheder kan udløse begge ordrer.

---

### Volume Limits
Brokerens restriktioner på positionsstørrelse.

**Hent via:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Bruges til:** Validering af volumen.

**Validering:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Rund til step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Konfigurationstermer

### settings.json

Eksemplerne læser deres konfiguration fra **`examples/0_common/settings.json`** — almindelig JSON, der indlæses af `load_settings()` i `examples/0_common/demo_helpers.py`. Der er intet `.env`- / miljøvariabel-lag i dette projekt.

**Felter:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Påkrævet** (valideret af `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Valgfrit:** `api_key` — falder tilbage til miljøvariablen `MRPC_API_KEY`, derefter til `"TRIAL"`.
- `host`, `port` og `test_volume` beholdes som reference, men læses **ikke** af `load_settings()` / `create_and_connect_mt5()`.

`grpc_server` er adressen på MetaRPC-gatewayen; `mt_cluster` er navnet på MT5-serveren, som sendes til `connect_by_server_name()`.

**Brug:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # læser settings.json
account = await create_and_connect_mt5(config)  # bygger MT5Account, derefter connect_by_server_name(server_name=config["mt_cluster"])
```

**ADVARSEL:** `settings.json` indeholder rigtige loginoplysninger — hold den uden for git (tilføj den til `.gitignore`).

---

## Komponentovergribende termer

### Batch Operations
At udføre en handling på tværs af flere positioner/ordrer på én gang.

**Metoder (MT5Sugar):**
```python
# Luk alle positioner
count = await sugar.close_all_positions()          # Alle positioner
count = await sugar.close_all_positions("EURUSD")  # Kun efter symbol
```

**Bemærk:** For at slette afventende ordrer skal du bruge metoder på MT5Service- eller MT5Account-niveau.

**Anvendelsestilfælde:** Nødudgange, oprydning ved sessionsafslutning, strateginulstillinger.

---

### 📝 History Queries
At hente tidligere ordrer og positioner til analyse.

**Metoder (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent ordrehistorik
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Hent positionshistorik
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Anvendelsestilfælde:** Ydelsesanalyse, handelslogfiler, strategivalidering.

---

### Educational Project

PyMT5-eksempler og -hjælpere er undervisningsmateriale og API-demonstrationer, IKKE produktionshandelssystemer.

**Konsekvenser:**

- Studér kode og mønstre (JA)
- Tilpas til dine behov (JA)
- Test på demokonti (JA)
- Brug som skabeloner til at bygge dine strategier (JA)
- Brug det ikke som det er med rigtige penge (NEJ)
- Forvent ikke risikostyring på produktionsniveau (NEJ)
- Forvent ikke korrekt fejlhåndtering for alle grænsetilfælde (NEJ)

**Husk:** Dette er undervisningseksempler, ikke kampafprøvede produktionssystemer.

---

## Python-specifikke mønstre

### Exception Handling
Pythons mekanisme til fejlhåndtering af API-fejl.

**Brugerdefinerede exceptions:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Forbindelse mislykkedes: {e}")
except ApiExceptionMT5 as e:
    print(f"API-fejl: {e}")
```

**Fejl ved handelsoperationer:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Position åbnet: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar kaster RuntimeError hvis returned_code != 10009
    print(f"Handel mislykkedes: {e}")
except Exception as e:
    print(f"Uventet fejl: {e}")
```

---

### Type Hints
Pythons valgfrie statiske typning for bedre IDE-understøttelse.

**Al PyMT5-kode bruger type hints:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Get account balance."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Open BUY position at market price.

    Returns:
        int: Ticket number
    """
    pass
```

**Fordele:**

- IDE-autofuldførelse
- Statisk typekontrol (mypy)
- Bedre dokumentation
- Fang fejl før runtime

---

### 🧱 Enums
Pythons enumerationstyper for navngivne konstanter.

**PyMT5 bruger enums i stedet for magiske tal:**
```python
# MT5Sugar-enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf-enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# I stedet for magiske tal
order_type = OrderType.BUY  # Ikke 0
period = Period.TODAY       # Ikke 0

# Symbolegenskaber
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Ikke 1
)

# Kontoegenskaber
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Ikke 0
)
```

**Dokumentation:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## Se også

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - Komplet reference for lav-niveau-API'et
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - Mellem-niveau wrappers-API
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - Høj-niveau Sugar-API
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - Guide til streaming-abonnementer
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - Komplet reference over returkoder
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - Sådan skriver du brugerdefineret kode
- **[Your First Project](Your_First_Project.md)** - Guide til opsætning og hurtig start
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - Alle tilgængelige enums
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** - Udforsk protobuf-typer

---

"Handl sikkert, kod rent, og må dine async-funktioner altid await'e med ynde."
