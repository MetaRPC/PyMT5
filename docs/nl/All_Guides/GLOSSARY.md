# PyMT5-woordenlijst

> Projectspecifieke termen en concepten. Deze woordenlijst behandelt de PyMT5-architectuur, -componenten en terminologie voor trading-automatisering die in de hele codebase wordt gebruikt.

---

## 🏗️ Architecturale termen

### Drielaagse architectuur

Kern-ontwerppatroon van PyMT5 met drie abstractieniveaus:

- **Laag 1 (MT5Account):** low-level gRPC-communicatie met de MT5-terminal
- **Laag 2 (MT5Service):** wrapper-methoden met dataclasses en Python-types
- **Laag 3 (MT5Sugar):** high-level convenience-methoden met kant-en-klare patronen

---

### MT5Account

**🔹 Laag 1 - low-level API**

Basislaag die directe toegang biedt tot de MT5-terminal via het gRPC-protocol.

**Belangrijkste kenmerken:**

- Ruwe gRPC-aanroepen naar de MT5-terminal
- Ingebouwde verbindingsveerkracht met automatische herverbinding
- Werkt met protobuf Request/Response-objecten
- Volledige controle, maximale complexiteit
- **43 async-methoden**, die alle MT5-operaties dekken
- Geeft protobuf Data-objecten terug
- Automatische herverbinding met exponentiële backoff
- Sessiebeheer met UUID-tracking

**Wanneer gebruiken:** gevorderde gebruikers die fijnmazige controle, aangepaste integraties of het bouwen van eigen wrappers nodig hebben.

**Locatie:** `package/MetaRpcMT5/mt5_account.py` (~1900 regels) — de klasse die door `MetaRpcMT5` wordt geëxporteerd

**Documentatie:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Laag 2 - wrappers-API**

Middenlaag die vereenvoudigde method-signatures biedt zonder proto-complexiteit.

**Belangrijkste kenmerken:**

- Geeft schone Python-types terug (float, int, str, datetime)
- Pakt automatisch protobuf `.data`-wrappers uit
- Converteert Timestamp naar datetime-objecten
- Typeconversie (proto naar Python-primitieven/dataclasses)
- Vereenvoudigde methodenamen
- Geen auto-normalisatie (jij bepaalt de precisie)
- **37 methoden** voor veelvoorkomende scenario's
- Primair doel: architecturale middleware-laag voor MT5Sugar

**Waardeverdeling:**

- ✅ **11 methoden met HOGE/ZEER HOGE waarde** - aggregeren meerdere RPC-aanroepen, complexe protobuf-unpacking, datetime-conversies

- ⚪ **25 methoden met GEEN/LAGE waarde** - directe pass-through of eenvoudige extractie van één veld

**Wanneer gebruiken:** aangepaste strategieën bouwen die meer controle nodig hebben dan Sugar maar minder complexiteit dan MT5Account.

**Locatie:** `src/pymt5/mt5_service.py` (1200+ regels)

**Documentatie:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Laag 3 - convenience-API**

High-level API voor veelvoorkomende trading-operaties.

**Belangrijkste kenmerken:**

- Properties voor directe toegang (`await sugar.balance`)
- Ondersteuning voor context managers (`async with MT5Sugar(service) as sugar`)
- Enums in plaats van magic numbers (`Period.TODAY`, `OrderType.BUY`)
- Uniforme methoden met slimme defaults
- Operaties van één regel
- Overal type hints
- Eenvoudigste API, handelt randgevallen af
- **Beste startpunt** voor 95% van de use cases
- **62 methoden + 7 properties = 69 totaal**

**Belangrijkste functies:**

- `buy_market(symbol, volume)` - één regel om een positie te openen
- `calculate_position_size(symbol, risk_percent, sl_pips)` - automatische volumeberekening op basis van risico
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - openen met SL/TP in pips
- `get_balance()`, `get_equity()` - async-methoden voor accountinformatie
- `close_all_positions()` - noodexit

**Wanneer gebruiken:** snelle ontwikkeling, prototyping, eenvoudige strategieën, snelle scripts.

**Locatie:** `src/pymt5/mt5_sugar.py` (2100+ regels)

**Documentatie:** [MT5Sugar-overzicht](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python-specifieke concepten

### Async/await-patroon
Het ingebouwde asynchrone programmeermodel van Python.

**Alle methoden in PyMT5 zijn async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Maken en verbinden
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Moet 'await' gebruiken voor alle async-operaties
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Draai de async-functie
asyncio.run(main())
```

**Waarom async?**

- Niet-blokkerende I/O voor gRPC-aanroepen
- Betere prestaties voor meerdere operaties
- Kan streaming-data efficiënt verwerken
- Standaard Python-patroon voor netwerkoperaties

**Documentatie:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
De gestructureerde datacontainers van Python.

**MT5Service gebruikt dataclasses voor schone datastructuren:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Account-loginnummer
    balance: float                                  # Accountsaldo
    equity: float                                   # Equity (saldo + zwevende P&L)
    user_name: str                                  # Naam van de client
    leverage: int                                   # Account-hefboom (bijv. 100)
    trade_mode: Any                                 # Trade-modus (demo/real/contest)
    company_name: str                               # Bedrijfsnaam van de broker
    currency: str                                   # Stortingsvaluta
    server_time: Optional[datetime]                 # Servertijd
    utc_timezone_shift_minutes: int                 # UTC-tijdzoneverschuiving
    credit: float                                   # Kredietfaciliteit
    margin: float                                   # Gebruikte marge
    free_margin: float                              # Vrije marge
    margin_level: float                             # Margeniveau %
    profit: float                                   # Zwevende P&L

# Gebruik
summary = await service.get_account_summary()
print(f"Saldo: {summary.balance}")  # Schone attribuuttoegang
print(f"Tijd: {summary.server_time}")  # Al een datetime-object
```

**Voordelen:**

- Type hints voor IDE-autocomplete
- Schone attribuuttoegang (geen dict-keys)
- Automatische __repr__ en __eq__
- Immutable met frozen=True

---

### Async Generators
De manier van Python om data asynchroon te streamen.

**Streaming-methoden geven async generators terug:**
```python
# Streaming geeft een async generator terug
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Tijd: {tick.time}")

    # Kan altijd afbreken
    if some_condition:
        break

# Automatische opruiming wanneer de lus eindigt
```

**Cruciale regels:**

- Gebruik `async for` om data te consumeren
- De generator stopt automatisch wanneer je break gebruikt
- Geen handmatige opruiming nodig
- Kan `async with` gebruiken voor scoped streaming

**Voorbeeld met timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Verwerkingstimeout")
```

---

### ➕ Properties
De berekende attributen van Python die eruitzien als eenvoudige velden.

**MT5Sugar gebruikt properties voor directe toegang:**

```python
# Properties - geen haakjes nodig!
balance = await sugar.balance       # Niet sugar.get_balance()
equity = await sugar.equity         # Niet sugar.get_equity()
margin = await sugar.margin         # Niet sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Allemaal async properties
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Voordelen:**

- Schonere syntax
- Lijkt op attribuuttoegang
- Nog steeds async onder de motorkap
- Beter voor snelle scripts

---

### Context managers
Het patroon van Python voor automatische resource-opruiming.

**MT5Sugar ondersteunt async with:**
```python
# Maak de volledige stack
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

# Gebruik sugar met een context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Ruim op wanneer klaar
await account.disconnect()
```

**Waarom context managers?**

- Schonere codestructuur
- Standaard Python-patroon
- Scoped resource-gebruik

**Belangrijk: handmatige opruiming vereist**

Roep `await account.disconnect()` aan wanneer je klaar bent. Het sluit de persistente gRPC-verbinding (`account.channel`) en geeft resources vrij:

- Sluit de persistente gRPC-verbinding
- Geeft netwerk-resources vrij
- Voorkomt verbindingslekken
- Vermijdt DEADLINE_EXCEEDED-errors bij het afsluiten

Zonder `disconnect()` blijft de verbinding open en kan dit resource-lekken of errors veroorzaken bij het afsluiten van het programma.

**Aanbevolen patroon met correcte opruiming:**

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

    # Werk hier
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Ruim altijd op
```

---

## 📦 Technische concepten

### Auto-normalisatie
Automatische aanpassing van trading-parameters aan de vereisten van de broker.

**Wat er genormaliseerd wordt:**

- **Volumes:** afgerond op de volumestap van de broker (bijv. 0.01 lot)
- **Prijzen:** afgerond op de tick size/digits van het symbool (bijv. 5 decimalen voor EURUSD)
- **Stop Loss / Take Profit:** aangepast aan de precisie van het symbool

**Waar:** de MT5-terminal handelt de normalisatie zelf af (zowel MT5Service als MT5Sugar profiteren ervan)

**Voorbeeld:**
```python
# Jij geeft door: volume=0.0234
# De terminal normaliseert naar: volume=0.02 (als de stap van de broker 0.01 is)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Handmatige normalisatie indien nodig:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Haal de volumestap op
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Afronden op de stap
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Resultaat: 0.02

# Haal de symbool-digits op voor prijsnormalisatie
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Rond de prijs af op digits
price = 1.09876543
normalized_price = round(price, digits)
# Resultaat: 1.09877 (voor 5-cijferige broker)
```

---

### Risicogebaseerde volumeberekening

Bereken de positiegrootte op basis van het dollarrisico in plaats van een vaste lotgrootte.

**Formule:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parameters:**

- `risk_amount` - dollarbedrag dat je bereid bent te riskeren (bijv. $50)
- `stop_loss_pips` - afstand tot SL in pips (bijv. 20 pips)
- Resultaat: lotgrootte die precies $50 riskeert als de SL wordt geraakt

**Methoden (MT5Sugar):**

```python
# Bereken het volume voor een gegeven risico
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% risico met SL van 50 pip

# Koop met risicogebaseerde berekening
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Use case:** consistent risicomanagement over alle trades.

---

### Points vs pips
**Point:** kleinste prijsbeweging voor een symbool (1 tick).

**Pip:** traditionele forex-eenheid (0.0001 voor de meeste paren).

**Verhouding:**

- **5-cijferige brokers:** 1 pip = 10 points (EURUSD: 1.10000 tot 1.10010 = 1 pip)
- **3-cijferige brokers:** 1 pip = 1 point (USDJPY: 110.00 tot 110.01 = 1 pip)

**In PyMT5:** alle API's gebruiken **points** voor consistentie.

**Conversie:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Haal de point-grootte op
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 voor 5-cijferige broker

# Converteer pips naar points
pips = 20
points = pips * 10  # Voor 5-cijferige paren
```

**Waarom points?** Universeel voor alle instrumenten (forex, metalen, indices, crypto).

---

### Pip-gebaseerde methoden
Convenience-methoden die met pips in plaats van points werken, voor forex-traders.

**Methoden (MT5Sugar):**

```python
# Market orders met SL/TP in pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Of gebruik de alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Of gebruik de alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pending orders met SL/TP in pips (vereist absolute prijs)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Voordelen:**

- SL/TP opgegeven in pips (vertrouwd voor forex-traders)
- Automatische conversie naar prijzen
- Minder fouten dan handmatige berekeningen

---

### Trailing Stop

Dynamische Stop Loss die de prijs volgt in de richting van de winst.

**Hoe het werkt:**

1. Positie opent met een initiële SL
2. Wanneer de winst een drempel bereikt (bijv. +40 pips)
3. SL verschuift naar breakeven of beter
4. SL blijft de prijs op vaste afstand volgen
5. Legt winst vast naarmate de prijs gunstig beweegt

**Implementatievoorbeeld:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Haal de positie op om de winst te controleren
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Voor 5-cijferig

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Verschuif SL alleen omhoog (voor BUY-positie)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Use case:** winst vastleggen in trending markten.

---

### Hedging
Een tegengestelde positie openen om het huidige winst-/verliesniveau vast te leggen.

**Hoe het werkt:**

1. Hoofdpositie open (bijv. BUY EURUSD 0.1 lot)
2. De prijs beweegt tegen je in (-50 pips)
3. Hedge getriggerd: SELL EURUSD 0.1 lot
4. Nettopositie = 0 (verlies vastgezet op -50 pips)

**Doel:**

- Verliezen vastzetten in plaats van sluiten op stop-loss
- De positie beschermen tijdens volatiliteit/nieuws
- Wachten op een betere kans om te exiten

**Implementatie:**
```python
# Hoofdpositie
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... de prijs beweegt tegen je in ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Nettopositie = 0, verlies vastgezet
```

**WAARSCHUWING:** niet alle brokers/regelgevingen staan hedging toe. Amerikaanse brokers ondersteunen hedging doorgaans niet.

---

### Pending Order
Order die automatisch wordt uitgevoerd wanneer de prijs een opgegeven niveau bereikt.

**Types:**

- **BUY LIMIT:** kopen tegen een prijs ONDER de huidige (verwacht een pullback, dan omhoog)
- **SELL LIMIT:** verkopen tegen een prijs BOVEN de huidige (verwacht een rally, dan omlaag)
- **BUY STOP:** kopen tegen een prijs BOVEN de huidige (breakout omhoog)
- **SELL STOP:** verkopen tegen een prijs ONDER de huidige (breakout omlaag)

**Methoden (MT5Sugar):**

```python
# Buy limit zonder SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit met SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop zonder SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop met SL/TP (geen aparte methode, gebruik sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC- en protocoltermen

### gRPC

High-performance RPC-framework (Remote Procedure Call) dat HTTP/2 gebruikt.

**In PyMT5:**

- De MT5Account-laag stuurt gRPC-verzoeken naar de MT5-terminal
- De terminal draait een gRPC-server (geconfigureerd via de gateway)
- Request/Response-patroon voor alle operaties
- Async/await voor niet-blokkerende aanroepen

**Verbinding opzetten:**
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

**Documentatie:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - Googles taalneutrale dataserialisatieformaat.

**In PyMT5:**

- Alle MT5Account-methoden gebruiken protobuf Request/Response
- Gegenereerd uit .proto-bestanden
- Efficiënte binaire serialisatie
- Type-veilige berichtstructuren

**Voorbeeld:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account-niveau - pakt de protobuf-response al intern uit
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Geeft terug: float (bijv. 10000.0)
# OPMERKING: de methode haalt intern res.data.requested_value op voordat die teruggeeft

# MT5Service-niveau - hetzelfde resultaat, alleen een andere methodenaam
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Geeft terug: float (bijv. 10000.0)
```

**Zowel MT5Account als MT5Service geven schone Python-types terug (float, int, str), geen protobuf-objecten.**

---

### ℹ️ Return codes

Protobuf-return-codes die het succes/falen van een operatie aangeven.

**Veelvoorkomende codes:**

- **10009** = Succes (TRADE_RETCODE_DONE)
- **10008** = Pending order geplaatst (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Verzoek afgewezen
- **10013** = Ongeldig verzoek
- **10014** = Ongeldig volume
- **10015** = Ongeldige prijs
- **10016** = Ongeldige stops
- **10018** = Markt gesloten
- **10019** = Niet genoeg geld
- **10031** = Geen verbinding met de trade-server

**Controleer returned_code altijd bij trading-operaties.**

**Voorbeeld:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Trade geslaagd! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Niet genoeg geld")
else:
    print(f"Trade mislukt: code {result.returned_code}")
```

**Documentatie:** [Return codes-referentie](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming-patroon
Realtime datastromen met async generators.

**Streaming-methoden:**
```python
# Stream tick-data
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Automatische opruiming

# Stream trade-events
async for trade_data in account.on_trade():
    print(f"Type: {trade_data.type}")
    if trade_data.event_data:
        print(f"Nieuwe orders: {len(trade_data.event_data.new_orders)}")

# Stream positie-winst (poll elke 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Cruciale regels:**

- Gebruik `async for` om de stream te consumeren
- Gebruik break om de stream te stoppen (automatische opruiming)
- Geen handmatige opruiming nodig
- Kan asyncio.timeout gebruiken voor tijdslimieten (Python 3.11+)

**Met timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # maximaal 60 seconden
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 en eerder - gebruik in plaats daarvan asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Documentatie:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Trading-termen

### Basis trading-termen

Kern trading-concepten die elke trader moet begrijpen voordat hij met MT5 werkt.

| Term | Beschrijving | Voorbeeld / details |
|------|-------------|-------------------|
| **Bid** | Prijs waartegen de broker **van jou koopt** (jij **verkoopt** tegen Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Prijs waartegen de broker **aan jou verkoopt** (jij **koopt** tegen Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Verschil tussen Ask en Bid (commissie van de broker) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Long / Buy** | Een BUY-positie openen (winst wanneer de prijs stijgt) | Buy EURUSD op 1.10000, sluiten op 1.10050 = +50 pips winst |
| **Short / Sell** | Een SELL-positie openen (winst wanneer de prijs daalt) | Sell EURUSD op 1.10000, sluiten op 1.09950 = +50 pips winst |
| **Position** | Open trade (BUY of SELL) die kan resulteren in winst of verlies | BUY 0.1 lot EURUSD op 1.10000 (momenteel in winst +$50) |
| **Order** | Commando om een positie te openen | Market Order (direct), Pending Order (op een specifieke prijs) |
| **Market Order** | Order die direct wordt uitgevoerd tegen de huidige prijs | BUY EURUSD tegen de huidige Ask-prijs |
| **Pending Order** | Order die automatisch getriggerd wordt wanneer de prijs een niveau bereikt | BUY LIMIT op 1.09950 (wanneer de prijs tot dat niveau daalt) |
| **Lot / Volume** | Positiegrootte (1 lot = 100.000 eenheden van de basisvaluta) | 0.01 lot = 1.000 eenheden (micro lot) |
| **Stop Loss (SL)** | Prijsniveau voor automatische verlies-beperkende exit | SL op 1.09950 beperkt het verlies tot 50 pips |
| **Take Profit (TP)** | Prijsniveau voor automatische winstnemende exit | TP op 1.10050 legt 50 pips winst vast |
| **Pip** | Standaardeenheid van prijsbeweging (0.0001 voor de meeste forex) | EURUSD: 1.10000 tot 1.10001 = 1 pip |
| **Point** | Kleinste prijsbeweging (1 tick) | Voor 5-cijferige broker: 1 pip = 10 points |
| **Leverage** | Geleend kapitaal van de broker (bijv. 1:100) | Met 1:100 beheer je $100.000 met $1.000 marge |
| **Margin** | Geld vastgezet als onderpand voor open posities | Open 1 lot EURUSD met 1:100 hefboom = $1.000 marge |
| **Free Margin** | Beschikbaar geld om nieuwe posities te openen | Saldo $10.000 - Marge $1.000 = Vrije marge $9.000 |
| **Balance** | Accountgeld zonder rekening te houden met open posities | Initiële storting + winst/verlies van gesloten trades |
| **Equity** | Huidige accountwaarde (Saldo +/- zwevende winst/verlies) | Saldo $10.000 + Zwevende winst $500 = Equity $10.500 |
| **Floating P/L** | Niet-gerealiseerde winst/verlies van open posities | Positie momenteel in +$50 winst (nog niet gesloten) |
| **Margin Level** | Verhouding van Equity tot Marge (%) | Equity $10.500 / Marge $1.000 = 1050% |
| **Margin Call** | Waarschuwing wanneer het Margeniveau onder een drempel zakt | Broker waarschuwt bij 100% Margeniveau |
| **Stop Out** | Gedwongen sluiting van posities wanneer het Margeniveau kritisch laag is | Broker sluit posities bij 50% Margeniveau |
| **Drawdown** | Daling vanaf piek-saldo/-equity | Piek $11.000 naar huidig $10.000 = $1.000 drawdown (9,09%) |
| **Slippage** | Verschil tussen de verwachte en uitgevoerde prijs | Gevraagd 1.10000, uitgevoerd op 1.10003 = 3 pips slippage |

**Cruciaal voor API-gebruik:**

```python
# Haal prijzen op
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Haal de accountstatus op
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Open posities
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Sluit posities
await sugar.close_position(buy_ticket)

# Wijzig SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk Amount
Dollarbedrag dat je bereid bent te riskeren als de Stop Loss wordt geraakt.

**Voorbeeld:** $50 risico per trade betekent dat je precies $50 verliest als de SL wordt geraakt.

**Gebruikt in:**

```python
# Bereken het volume voor 2% risico met SL van 50 pip
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Open met risicogebaseerde berekening
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Riskeer precies 2% van het saldo
```

---

### Breakeven
De Stop Loss naar de instapprijs verplaatsen om het risico te elimineren.

**Voorbeeld:**

- Instap: BUY op 1.10000
- Prijs stijgt naar 1.10050 (+50 pips winst)
- Verplaats SL van 1.09950 naar 1.10000 (breakeven)
- Nu risicovrij: worst case = breakeven

**Implementatie:**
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
Strategie die meerdere pending orders plaatst op gelijke intervallen boven en onder de huidige prijs.

**Hoe het werkt:**

1. Plaats Buy Limit orders onder de huidige prijs (bijv. elke 20 pips)
2. Plaats Sell Limit orders boven de huidige prijs (bijv. elke 20 pips)
3. Naarmate de prijs oscilleert, triggeren orders en sluiten op TP
4. Werkt het best in ranging markten

**Voorbeeld:**
```
Prijs: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Implementatie:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Converteer pips naar points

    # Buy Limit onder Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit boven Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**WAARSCHUWING:** hoge volatiliteit kan veel orders triggeren, wat de blootstelling vergroot.

---

### Scalping
Snelle trading-strategie met kleine winsten (5-25 pips) en krappe stops (10-20 pips).

**Kenmerken:**

- Zeer korte houdtijden (seconden-minuten)
- Hoge win rate, kleine winst per trade
- Risk:Reward doorgaans 1:1 tot 1:2
- Vereist lage spreads

**Implementatie:**
```python
# Scalp met SL van 10 pip, TP van 15 pip
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
Orders plaatsen aan beide zijden van de prijs vóór belangrijke nieuwsgebeurtenissen.

**Hoe het werkt:**

1. Vóór het nieuws: plaats Buy Stop boven + Sell Stop onder
2. Nieuws komt uit: de prijs breekt in één richting
3. Eén order triggert, annuleer de andere
4. Vang de volatiliteitspiek

**Voorbeeld:**
```
Huidige prijs: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Nieuws -> Prijs piekt naar 1.10050 -> Buy Stop triggert -> Annuleer Sell Stop
```

**Implementatie:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... wacht op nieuws ...

# OPMERKING: MT5Sugar heeft geen delete_order-methode
# Gebruik methoden op MT5Service- of MT5Account-niveau om pending orders te annuleren
```

**WAARSCHUWING:** slippage tijdens nieuws kan beide orders triggeren.

---

### Volumelimieten
Broker-beperkingen op de positiegrootte.

**Ophalen via:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Gebruikt voor:** volumevalidatie.

**Validatie:**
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

    # Afronden op de stap
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Configuratietermen

### settings.json

De voorbeelden lezen hun configuratie uit **`examples/0_common/settings.json`** — platte JSON die door `load_settings()` in `examples/0_common/demo_helpers.py` wordt geladen. Er is geen `.env`-/omgevingsvariabele-laag in dit project.

**Velden:**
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

- **Vereist** (gevalideerd door `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Optioneel:** `api_key` — valt terug op de omgevingsvariabele `MRPC_API_KEY`, en daarna op `"TRIAL"`.
- `host`, `port` en `test_volume` worden ter referentie bewaard, maar worden **niet** gelezen door `load_settings()` / `create_and_connect_mt5()`.

`grpc_server` is het adres van de MetaRPC-gateway; `mt_cluster` is de MT5-servernaam die aan `connect_by_server_name()` wordt doorgegeven.

**Gebruik:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # leest settings.json
account = await create_and_connect_mt5(config)  # bouwt MT5Account, daarna connect_by_server_name(server_name=config["mt_cluster"])
```

**WAARSCHUWING:** `settings.json` bevat echte inloggegevens — houd het buiten git (voeg het toe aan `.gitignore`).

---

## Component-overstijgende termen

### Batch-operaties
Een actie tegelijk uitvoeren over meerdere posities/orders.

**Methoden (MT5Sugar):**
```python
# Sluit alle posities
count = await sugar.close_all_positions()          # Alle posities
count = await sugar.close_all_positions("EURUSD")  # Alleen op symbool
```

**Opmerking:** gebruik methoden op MT5Service- of MT5Account-niveau om pending orders te verwijderen.

**Use case:** noodexits, opruiming aan het einde van een sessie, strategie-resets.

---

### 📝 Geschiedenis-queries
Het ophalen van eerdere orders en posities voor analyse.

**Methoden (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Haal de ordergeschiedenis op
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Haal de positiegeschiedenis op
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Use case:** prestatieanalyse, trade-logs, strategievalidatie.

---

### Educatief project

De PyMT5-voorbeelden en -helpers zijn educatief materiaal en API-demonstraties, GEEN productie-trading-systemen.

**Implicaties:**

- Code en patronen bestuderen (JA)
- Aanpassen aan je behoeften (JA)
- Testen op demo-accounts (JA)
- Gebruiken als sjablonen voor het bouwen van je strategieën (JA)
- Niet ongewijzigd gebruiken met echt geld (NEE)
- Verwacht geen risicomanagement op productieniveau (NEE)
- Verwacht geen correcte error-afhandeling voor alle randgevallen (NEE)

**Onthoud:** dit zijn educatieve voorbeelden, geen in de praktijk beproefde productiesystemen.

---

## Python-specifieke patronen

### Exception-afhandeling
Het error-afhandelingsmechanisme van Python voor API-errors.

**Aangepaste exceptions:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Verbinding mislukt: {e}")
except ApiExceptionMT5 as e:
    print(f"API-fout: {e}")
```

**Errors bij trading-operaties:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Positie geopend: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar werpt RuntimeError als returned_code != 10009
    print(f"Trade mislukt: {e}")
except Exception as e:
    print(f"Onverwachte fout: {e}")
```

---

### Type hints
De optionele statische typering van Python voor betere IDE-ondersteuning.

**Alle PyMT5-code gebruikt type hints:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Haal het accountsaldo op."""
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
    """Open een BUY-positie tegen de marktprijs.

    Returns:
        int: ticketnummer
    """
    pass
```

**Voordelen:**

- IDE-autocomplete
- Statische typecontrole (mypy)
- Betere documentatie
- Vang fouten vóór runtime

---

### 🧱 Enums
De enumeratietypes van Python voor benoemde constanten.

**PyMT5 gebruikt enums in plaats van magic numbers:**
```python
# MT5Sugar-enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf-enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# In plaats van magic numbers
order_type = OrderType.BUY  # Niet 0
period = Period.TODAY       # Niet 0

# Symbool-properties
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Niet 1
)

# Account-properties
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Niet 0
)
```

**Documentatie:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## Zie ook

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - Volledige low-level API-referentie
- **[MT5Service API-overzicht](../MT5Service/MT5Service.Overview.md)** - mid-level wrappers-API
- **[MT5Sugar API-referentie](../MT5Sugar/MT5Sugar.Master.Overview.md)** - high-level Sugar API
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - Gids voor streaming-abonnementen
- **[Return codes-referentie](RETURN_CODES_REFERENCE.md)** - Volledige referentie van return codes
- **[User Code Sandbox-gids](USERCODE_SANDBOX_GUIDE.md)** - Hoe je aangepaste code schrijft
- **[Je eerste project](Your_First_Project.md)** - Setup- en snelstartgids
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - Alle beschikbare enums
- **[Protobuf Inspector-gids](PROTOBUF_INSPECTOR_GUIDE.md)** - Verken protobuf-types

---

"Trade veilig, codeer netjes, en mogen je async-functies altijd netjes awaiten."
