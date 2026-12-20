# PyMT5-ordlista

> Projektspecifika termer och koncept. Den här ordlistan täcker PyMT5:s arkitektur, komponenter och terminologi för handelsautomatisering som används i hela kodbasen.

---

## 🏗️ Arkitekturtermer

### Arkitektur i tre nivåer

PyMT5:s centrala designmönster med tre abstraktionsnivåer:

- **Nivå 1 (MT5Account):** gRPC-kommunikation på låg nivå med MT5-terminalen
- **Nivå 2 (MT5Service):** wrapper-metoder med dataclasses och Python-typer
- **Nivå 3 (MT5Sugar):** bekvämlighetsmetoder på hög nivå med färdiga mönster

---

### MT5Account

**🔹 Nivå 1 – API på låg nivå**

Baslager som ger direkt åtkomst till MT5-terminalen via gRPC-protokollet.

**Viktiga egenskaper:**

- Råa gRPC-anrop till MT5-terminalen
- Inbyggd anslutningsmotståndskraft med automatisk återanslutning
- Arbetar med protobuf Request/Response-objekt
- Full kontroll, maximal komplexitet
- **43 async-metoder** som täcker alla MT5-operationer
- Returnerar protobuf Data-objekt
- Automatisk återanslutning med exponentiell backoff
- Sessionshantering med UUID-spårning

**När du ska använda den:** avancerade användare som behöver detaljerad kontroll, anpassade integrationer eller som bygger egna wrappers.

**Plats:** `package/MetaRpcMT5/mt5_account.py` (~1900 rader) – klassen som exporteras av `MetaRpcMT5`

**Dokumentation:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Nivå 2 – wrapper-API**

Mellanlager som tillhandahåller förenklade metodsignaturer utan proto-komplexitet.

**Viktiga egenskaper:**

- Returnerar rena Python-typer (float, int, str, datetime)
- Packar automatiskt upp protobuf .data-wrappers
- Konverterar Timestamp till datetime-objekt
- Typkonvertering (proto till Python-primitiver/dataclasses)
- Förenklade metodnamn
- Ingen automatisk normalisering (du styr precisionen)
- **37 metoder** för vanliga scenarier
- Huvudsyfte: arkitekturellt mellanlager för MT5Sugar

**Värdefördelning:**

- ✅ **11 metoder med HÖGT/MYCKET HÖGT värde** – aggregerar flera RPC-anrop, komplex protobuf-uppackning, datetime-konverteringar

- ⚪ **25 metoder med INGET/LÅGT värde** – direkt genomsläpp eller enkel extrahering av ett enda fält

**När du ska använda den:** för att bygga egna strategier som behöver mer kontroll än Sugar men mindre komplexitet än MT5Account.

**Plats:** `src/pymt5/mt5_service.py` (1200+ rader)

**Dokumentation:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Nivå 3 – bekvämlighets-API**

API på hög nivå för vanliga handelsoperationer.

**Viktiga egenskaper:**

- Egenskaper för omedelbar åtkomst (`await sugar.balance`)
- Stöd för kontexthanterare (`async with MT5Sugar(service) as sugar`)
- Enums i stället för magiska tal (`Period.TODAY`, `OrderType.BUY`)
- Enhetliga metoder med smarta standardvärden
- Operationer på en rad
- Typhintar överallt
- Enklaste API:et, hanterar specialfall
- **Bästa startpunkten** för 95 % av användningsfallen
- **62 metoder + 7 egenskaper = 69 totalt**

**Viktiga funktioner:**

- `buy_market(symbol, volume)` – en rad för att öppna en position
- `calculate_position_size(symbol, risk_percent, sl_pips)` – automatisk volymberäkning utifrån risk
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` – öppna med SL/TP i pips
- `get_balance()`, `get_equity()` – async-metoder för kontoinformation
- `close_all_positions()` – nödutgång

**När du ska använda den:** snabb utveckling, prototyper, enkla strategier, snabba skript.

**Plats:** `src/pymt5/mt5_sugar.py` (2100+ rader)

**Dokumentation:** [MT5Sugar-översikt](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python-specifika koncept

### Async/await-mönster
Pythons inbyggda modell för asynkron programmering.

**Alla metoder i PyMT5 är async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Skapa och anslut
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Måste använda 'await' för alla async-operationer
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Kör async-funktion
asyncio.run(main())
```

**Varför async?**

- Icke-blockerande I/O för gRPC-anrop
- Bättre prestanda vid flera operationer
- Kan hantera strömmande data effektivt
- Standardmönster i Python för nätverksoperationer

**Dokumentation:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Pythons strukturerade databehållare.

**MT5Service använder dataclasses för rena datastrukturer:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Kontots inloggningsnummer
    balance: float                                  # Kontots saldo
    equity: float                                   # Equity (saldo + flytande P&L)
    user_name: str                                  # Klientnamn
    leverage: int                                   # Kontots hävstång (t.ex. 100)
    trade_mode: Any                                 # Handelsläge (demo/real/contest)
    company_name: str                               # Brokerns företagsnamn
    currency: str                                   # Insättningsvaluta
    server_time: Optional[datetime]                 # Servertid
    utc_timezone_shift_minutes: int                 # UTC-tidszonsförskjutning
    credit: float                                   # Kreditfacilitet
    margin: float                                   # Använd marginal
    free_margin: float                              # Fri marginal
    margin_level: float                             # Marginalnivå %
    profit: float                                   # Flytande P&L

# Användning
summary = await service.get_account_summary()
print(f"Saldo: {summary.balance}")  # Ren attributåtkomst
print(f"Tid: {summary.server_time}")  # Redan ett datetime-objekt
```

**Fördelar:**

- Typhintar för IDE-autokomplettering
- Ren attributåtkomst (inga dict-nycklar)
- Automatisk __repr__ och __eq__
- Oföränderlig med frozen=True

---

### Asynkrona generatorer
Pythons sätt att strömma data asynkront.

**Strömmande metoder returnerar asynkrona generatorer:**
```python
# Strömning returnerar en asynkron generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Tid: {tick.time}")

    # Kan avbrytas när som helst
    if some_condition:
        break

# Automatisk uppstädning när loopen avslutas
```

**Viktiga regler:**

- Använd `async for` för att konsumera data
- Generatorn stoppar automatiskt när du gör break
- Ingen manuell uppstädning behövs
- Kan använda `async with` för avgränsad strömning

**Exempel med timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Timeout vid bearbetning")
```

---

### ➕ Egenskaper
Pythons beräknade attribut som ser ut som enkla fält.

**MT5Sugar använder egenskaper för omedelbar åtkomst:**

```python
# Egenskaper – inga parenteser behövs!
balance = await sugar.balance       # Inte sugar.get_balance()
equity = await sugar.equity         # Inte sugar.get_equity()
margin = await sugar.margin         # Inte sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Alla är asynkrona egenskaper
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Fördelar:**

- Renare syntax
- Ser ut som attributåtkomst
- Fortfarande async under huven
- Bättre för snabba skript

---

### Kontexthanterare
Pythons mönster för automatisk resursuppstädning.

**MT5Sugar stöder async with:**
```python
# Skapa hela stacken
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

# Använd sugar med kontexthanterare
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Städa upp när du är klar
await account.disconnect()
```

**Varför kontexthanterare?**

- Renare kodstruktur
- Standardmönster i Python
- Avgränsad resursanvändning

**Viktigt: manuell uppstädning krävs**

Anropa `await account.disconnect()` när du är klar. Den stänger den persistenta gRPC-anslutningen (`account.channel`) och frigör resurser:

- Stäng den persistenta gRPC-anslutningen
- Frigör nätverksresurser
- Förhindra anslutningsläckor
- Undvik DEADLINE_EXCEEDED-fel vid avslut

Utan `disconnect()` förblir anslutningen öppen och kan orsaka resursläckor eller fel när programmet avslutas.

**Rekommenderat mönster med korrekt uppstädning:**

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

    # Arbeta här
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Städa alltid upp
```

---

## 📦 Tekniska koncept

### Automatisk normalisering
Automatisk justering av handelsparametrar till brokerns krav.

**Vad som normaliseras:**

- **Volymer:** avrundas till brokerns volume step (t.ex. 0.01 lot)
- **Priser:** avrundas till symbolens tick size/siffror (t.ex. 5 decimaler för EURUSD)
- **Stop Loss / Take Profit:** justeras till symbolens precision

**Var:** MT5-terminalen själv sköter normaliseringen (både MT5Service och MT5Sugar drar nytta av det)

**Exempel:**
```python
# Du skickar: volume=0.0234
# Terminalen normaliserar till: volume=0.02 (om brokerns step är 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Manuell normalisering vid behov:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Avrunda till step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Resultat: 0.02

# Hämta symbolens siffror för prisnormalisering
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Avrunda priset till antalet siffror
price = 1.09876543
normalized_price = round(price, digits)
# Resultat: 1.09877 (för en broker med 5 siffror)
```

---

### Riskbaserad volymberäkning

Beräkna positionsstorlek utifrån dollarrisk i stället för fast lot-storlek.

**Formel:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parametrar:**

- `risk_amount` – dollarbelopp du är villig att riskera (t.ex. $50)
- `stop_loss_pips` – avstånd till SL i pips (t.ex. 20 pips)
- Resultat: lot-storlek som riskerar exakt $50 om SL träffas

**Metoder (MT5Sugar):**

```python
# Beräkna volym för given risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2 % risk med 50 pip SL

# Köp med riskbaserad beräkning
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Användningsfall:** konsekvent riskhantering över alla affärer.

---

### Points vs pips
**Point:** minsta prisrörelse för en symbol (1 tick).

**Pip:** traditionell forex-enhet (0.0001 för de flesta par).

**Förhållande:**

- **Brokers med 5 siffror:** 1 pip = 10 points (EURUSD: 1.10000 till 1.10010 = 1 pip)
- **Brokers med 3 siffror:** 1 pip = 1 point (USDJPY: 110.00 till 110.01 = 1 pip)

**I PyMT5:** alla API:er använder **points** för enhetlighet.

**Konvertering:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta point-storleken
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 för en broker med 5 siffror

# Konvertera pips till points
pips = 20
points = pips * 10  # För par med 5 siffror
```

**Varför points?** Universellt för alla instrument (forex, metaller, index, krypto).

---

### Pip-baserade metoder
Bekvämlighetsmetoder som arbetar med pips i stället för points för forex-tradare.

**Metoder (MT5Sugar):**

```python
# Marknadsordrar med SL/TP i pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Eller använd alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Eller använd alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Väntande ordrar med SL/TP i pips (kräver absolut pris)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Fördelar:**

- SL/TP anges i pips (bekant för forex-tradare)
- Automatisk konvertering till priser
- Färre fel än manuella beräkningar

---

### Trailing Stop

Dynamisk Stop Loss som följer priset i vinstriktningen.

**Så fungerar det:**

1. Positionen öppnas med en initial SL
2. När vinsten når ett tröskelvärde (t.ex. +40 pips)
3. SL flyttas till breakeven eller bättre
4. SL fortsätter att följa priset på fast avstånd
5. Låser in vinst när priset rör sig gynnsamt

**Implementeringsexempel:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Hämta positionen för att kontrollera vinsten
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollar
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # För 5 siffror

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Flytta bara SL uppåt (för en BUY-position)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Användningsfall:** låsa in vinst på trendande marknader.

---

### Hedging
Öppna en motsatt position för att låsa in nuvarande vinst-/förlustnivå.

**Så fungerar det:**

1. Huvudposition öppen (t.ex. BUY EURUSD 0.1 lot)
2. Priset rör sig emot dig (-50 pips)
3. Hedge utlöses: SELL EURUSD 0.1 lot
4. Nettoposition = 0 (förlust låst vid -50 pips)

**Syfte:**

- Låsa förluster i stället för att stänga vid stop-loss
- Skydda positionen under volatilitet/nyheter
- Vänta på ett bättre tillfälle att gå ur

**Implementering:**
```python
# Huvudposition
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... priset rör sig emot dig ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Nettoposition = 0, förlust låst
```

**VARNING:** alla brokers/regelverk tillåter inte hedging. Amerikanska brokers stöder vanligtvis inte hedging.

---

### Väntande order
Order som utförs automatiskt när priset når en angiven nivå.

**Typer:**

- **BUY LIMIT:** köp till ett pris UNDER det aktuella (förvänta dig en rekyl, sedan uppgång)
- **SELL LIMIT:** sälj till ett pris ÖVER det aktuella (förvänta dig en rally, sedan nedgång)
- **BUY STOP:** köp till ett pris ÖVER det aktuella (utbrott uppåt)
- **SELL STOP:** sälj till ett pris UNDER det aktuella (utbrott nedåt)

**Metoder (MT5Sugar):**

```python
# Buy limit utan SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit med SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop utan SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop med SL/TP (ingen särskild metod, använd sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC- och protokolltermer

### gRPC

Högpresterande RPC-ramverk (Remote Procedure Call) som använder HTTP/2.

**I PyMT5:**

- MT5Account-nivån skickar gRPC-begäran till MT5-terminalen
- Terminalen kör en gRPC-server (konfigurerad via gateway)
- Request/Response-mönster för alla operationer
- Async/await för icke-blockerande anrop

**Anslutningsinställning:**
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

Protocol Buffers – Googles språkneutrala format för dataserialisering.

**I PyMT5:**

- Alla MT5Account-metoder använder protobuf Request/Response
- Genereras från .proto-filer
- Effektiv binär serialisering
- Typsäkra meddelandestrukturer

**Exempel:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account-nivå – packar redan upp protobuf-svaret internt
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returnerar: float (t.ex. 10000.0)
# OBS: metoden extraherar internt res.data.requested_value innan den returnerar

# MT5Service-nivå – samma resultat, bara ett annat metodnamn
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returnerar: float (t.ex. 10000.0)
```

**Både MT5Account och MT5Service returnerar rena Python-typer (float, int, str), inte protobuf-objekt.**

---

### ℹ️ Returkoder

Protobuf-returkoder som anger om en operation lyckades eller misslyckades.

**Vanliga koder:**

- **10009** = Lyckades (TRADE_RETCODE_DONE)
- **10008** = Väntande order placerad (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Begäran avvisad
- **10013** = Ogiltig begäran
- **10014** = Ogiltig volym
- **10015** = Ogiltigt pris
- **10016** = Ogiltiga stops
- **10018** = Marknaden stängd
- **10019** = Otillräckliga medel
- **10031** = Ingen anslutning till handelsservern

**Kontrollera alltid returned_code i handelsoperationer.**

**Exempel:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Affären lyckades! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Otillräckliga medel")
else:
    print(f"Affären misslyckades: kod {result.returned_code}")
```

**Dokumentation:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming-mönster
Dataströmmar i realtid med asynkrona generatorer.

**Strömmande metoder:**
```python
# Strömma tick-data
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Automatisk uppstädning

# Strömma handelshändelser
async for trade_data in account.on_trade():
    print(f"Typ: {trade_data.type}")
    if trade_data.event_data:
        print(f"Nya ordrar: {len(trade_data.event_data.new_orders)}")

# Strömma positionsvinst (polla var 500:e ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Viktiga regler:**

- Använd `async for` för att konsumera strömmen
- Gör break för att stoppa strömmen (automatisk uppstädning)
- Ingen manuell uppstädning behövs
- Kan använda asyncio.timeout för tidsgränser (Python 3.11+)

**Med timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # Max 60 sekunder
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 och tidigare – använd asyncio.wait_for i stället
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentation:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Handelstermer

### Grundläggande handelstermer

Grundläggande handelskoncept som varje tradare måste förstå innan de arbetar med MT5.

| Term | Beskrivning | Exempel/detaljer |
|------|-------------|-------------------|
| **Bid** | Pris som brokern **köper** av dig till (du **säljer** till Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Pris som brokern **säljer** till dig till (du **köper** till Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Skillnad mellan Ask och Bid (brokerns kommission) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Long / Buy** | Öppna en BUY-position (vinst när priset stiger) | Köp EURUSD vid 1.10000, stäng vid 1.10050 = +50 pips vinst |
| **Short / Sell** | Öppna en SELL-position (vinst när priset faller) | Sälj EURUSD vid 1.10000, stäng vid 1.09950 = +50 pips vinst |
| **Position** | Öppen affär (BUY eller SELL) som kan ge vinst eller förlust | BUY 0.1 lot EURUSD vid 1.10000 (just nu i vinst +$50) |
| **Order** | Kommando för att öppna en position | Market Order (omedelbar), Pending Order (vid specifikt pris) |
| **Market Order** | Order som utförs omedelbart till aktuellt pris | BUY EURUSD till aktuellt Ask-pris |
| **Pending Order** | Order som utlöses automatiskt när priset når en nivå | BUY LIMIT vid 1.09950 (när priset faller till den nivån) |
| **Lot / Volume** | Positionsstorlek (1 lot = 100 000 enheter av basvalutan) | 0.01 lot = 1 000 enheter (micro lot) |
| **Stop Loss (SL)** | Prisnivå för automatiskt förlustbegränsande utgång | SL vid 1.09950 begränsar förlusten till 50 pips |
| **Take Profit (TP)** | Prisnivå för automatiskt vinsthemtagande utgång | TP vid 1.10050 låser in 50 pips vinst |
| **Pip** | Standardenhet för prisrörelse (0.0001 för de flesta forex) | EURUSD: 1.10000 till 1.10001 = 1 pip |
| **Point** | Minsta prisrörelse (1 tick) | För en broker med 5 siffror: 1 pip = 10 points |
| **Leverage** | Lånat kapital från brokern (t.ex. 1:100) | Med 1:100 styr du $100 000 med $1 000 i marginal |
| **Margin** | Medel som låses som säkerhet för öppna positioner | Öppna 1 lot EURUSD med 1:100 hävstång = $1 000 i marginal |
| **Free Margin** | Tillgängliga medel för att öppna nya positioner | Saldo $10 000 - Marginal $1 000 = Fri marginal $9 000 |
| **Balance** | Kontots medel utan hänsyn till öppna positioner | Initial insättning + vinst/förlust från stängda affärer |
| **Equity** | Kontots aktuella värde (saldo +/- flytande vinst/förlust) | Saldo $10 000 + flytande vinst $500 = Equity $10 500 |
| **Floating P/L** | Orealiserad vinst/förlust för öppna positioner | Position just nu i +$50 vinst (ännu inte stängd) |
| **Margin Level** | Förhållandet mellan Equity och Marginal (%) | Equity $10 500 / Marginal $1 000 = 1050 % |
| **Margin Call** | Varning när Marginalnivån faller under ett tröskelvärde | Brokern varnar vid 100 % Marginalnivå |
| **Stop Out** | Tvingad stängning av positioner när Marginalnivån är kritiskt låg | Brokern stänger positioner vid 50 % Marginalnivå |
| **Drawdown** | Nedgång från högsta saldo/equity | Topp $11 000 till nuvarande $10 000 = $1 000 drawdown (9,09 %) |
| **Slippage** | Skillnad mellan förväntat och utfört pris | Begärt 1.10000, utfört vid 1.10003 = 3 pips slippage |

**Avgörande för API-användning:**

```python
# Hämta priser
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Hämta kontostatus
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Öppna positioner
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Stäng positioner
await sugar.close_position(buy_ticket)

# Ändra SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Riskbelopp
Dollarbelopp du är villig att riskera om Stop Loss träffas.

**Exempel:** $50 risk per affär betyder att du förlorar exakt $50 om SL träffas.

**Används i:**

```python
# Beräkna volym för 2 % risk med 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Öppna med riskbaserad beräkning
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Riskera exakt 2 % av saldot
```

---

### Breakeven
Flytta Stop Loss till ingångspriset för att eliminera risken.

**Exempel:**

- Ingång: BUY vid 1.10000
- Priset stiger till 1.10050 (+50 pips vinst)
- Flytta SL från 1.09950 till 1.10000 (breakeven)
- Nu riskfritt: värsta fall = breakeven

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
Strategi som placerar flera väntande ordrar på lika intervall över och under det aktuella priset.

**Så fungerar det:**

1. Placera Buy Limit-ordrar under det aktuella priset (t.ex. var 20:e pip)
2. Placera Sell Limit-ordrar över det aktuella priset (t.ex. var 20:e pip)
3. När priset svänger utlöses ordrarna och stängs vid TP
4. Fungerar bäst på marknader som rör sig i sidled

**Exempel:**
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
    offset = i * grid_step_pips * 10 * point  # Konvertera pips till points

    # Buy Limit under Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit över Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**VARNING:** hög volatilitet kan utlösa många ordrar och öka exponeringen.

---

### Scalping
Snabb handelsstrategi med små vinster (5-25 pips) och snäva stops (10-20 pips).

**Kännetecken:**

- Mycket korta innehavstider (sekunder-minuter)
- Hög träffsäkerhet, liten vinst per affär
- Risk:Reward vanligtvis 1:1 till 1:2
- Kräver låga spreads

**Implementering:**
```python
# Scalpa med 10 pip SL, 15 pip TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
Placera ordrar på båda sidor av priset före stora nyhetshändelser.

**Så fungerar det:**

1. Före nyheten: placera Buy Stop ovanför + Sell Stop nedanför
2. Nyheten släpps: priset bryter i en riktning
3. En order utlöses, avbryt den andra
4. Fånga volatilitetsspiken

**Exempel:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Nyhet -> Priset spikar till 1.10050 -> Buy Stop utlöses -> Avbryt Sell Stop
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

# ... vänta på nyheten ...

# OBS: MT5Sugar har ingen delete_order-metod
# För att avbryta väntande ordrar, använd metoder på MT5Service- eller MT5Account-nivå
```

**VARNING:** slippage under nyheter kan utlösa båda ordrarna.

---

### Volymgränser
Brokerns restriktioner på positionsstorlek.

**Hämta via:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Används för:** volymvalidering.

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

    # Avrunda till step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Konfigurationstermer

### settings.json

Exemplen läser sin konfiguration från **`examples/0_common/settings.json`** – vanlig JSON som läses in av `load_settings()` i `examples/0_common/demo_helpers.py`. Det finns inget `.env`-/miljövariabellager i det här projektet.

**Fält:**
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

- **Obligatoriska** (valideras av `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Valfria:** `api_key` – faller tillbaka på miljövariabeln `MRPC_API_KEY`, sedan på `"TRIAL"`.
- `host`, `port` och `test_volume` behålls som referens men läses **inte** av `load_settings()` / `create_and_connect_mt5()`.

`grpc_server` är MetaRPC-gatewayens adress; `mt_cluster` är MT5-serverns namn som skickas till `connect_by_server_name()`.

**Användning:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # läser settings.json
account = await create_and_connect_mt5(config)  # bygger MT5Account, sedan connect_by_server_name(server_name=config["mt_cluster"])
```

**VARNING:** `settings.json` innehåller riktiga autentiseringsuppgifter – håll den utanför git (lägg till den i `.gitignore`).

---

## Komponentövergripande termer

### Batchoperationer
Utföra en åtgärd över flera positioner/ordrar samtidigt.

**Metoder (MT5Sugar):**
```python
# Stäng alla positioner
count = await sugar.close_all_positions()          # Alla positioner
count = await sugar.close_all_positions("EURUSD")  # Endast per symbol
```

**Obs:** för att ta bort väntande ordrar, använd metoder på MT5Service- eller MT5Account-nivå.

**Användningsfall:** nödutgångar, uppstädning vid sessionsslut, återställning av strategier.

---

### 📝 Historikförfrågningar
Hämta tidigare ordrar och positioner för analys.

**Metoder (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hämta orderhistorik
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Hämta positionshistorik
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Användningsfall:** prestandaanalys, affärsloggar, strategivalidering.

---

### Utbildningsprojekt

PyMT5-exempel och hjälpfunktioner är utbildningsmaterial och API-demonstrationer, INTE produktionssystem för handel.

**Innebörd:**

- Studera kod och mönster (JA)
- Anpassa efter dina behov (JA)
- Testa på demokonton (JA)
- Använd som mallar för att bygga dina strategier (JA)
- Använd inte som de är med riktiga pengar (NEJ)
- Förvänta dig inte riskhantering på produktionsnivå (NEJ)
- Förvänta dig inte korrekt felhantering för alla specialfall (NEJ)

**Kom ihåg:** det här är utbildningsexempel, inte stridstestade produktionssystem.

---

## Python-specifika mönster

### Undantagshantering
Pythons mekanism för felhantering av API-fel.

**Anpassade exceptions:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Anslutningen misslyckades: {e}")
except ApiExceptionMT5 as e:
    print(f"API-fel: {e}")
```

**Fel vid handelsoperationer:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Position öppnad: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar kastar RuntimeError om returned_code != 10009
    print(f"Affären misslyckades: {e}")
except Exception as e:
    print(f"Oväntat fel: {e}")
```

---

### Typannoteringar
Pythons valfria statiska typning för bättre IDE-stöd.

**All PyMT5-kod använder typhintar:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Hämta kontots saldo."""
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
    """Öppna en BUY-position till marknadspris.

    Returns:
        int: Ticket-nummer
    """
    pass
```

**Fördelar:**

- IDE-autokomplettering
- Statisk typkontroll (mypy)
- Bättre dokumentation
- Fånga fel före körning

---

### 🧱 Enums
Pythons uppräkningstyper för namngivna konstanter.

**PyMT5 använder enums i stället för magiska tal:**
```python
# MT5Sugar-enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf-enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# I stället för magiska tal
order_type = OrderType.BUY  # Inte 0
period = Period.TODAY       # Inte 0

# Symbolegenskaper
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Inte 1
)

# Kontoegenskaper
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Inte 0
)
```

**Dokumentation:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## Se även

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** – fullständig API-referens på låg nivå
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** – wrapper-API på mellannivå
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** – Sugar-API på hög nivå
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** – guide till strömmande prenumerationer
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** – fullständig referens för returkoder
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** – hur du skriver anpassad kod
- **[Your First Project](Your_First_Project.md)** – guide för installation och snabbstart
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** – alla tillgängliga enums
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** – utforska protobuf-typer

---

"Handla säkert, koda rent, och må dina async-funktioner alltid vänta på ett elegant sätt."
