# Glosaryo ng PyMT5

> Mga terminong at konseptong partikular sa proyekto. Saklaw ng glosaryong ito ang arkitektura ng PyMT5, mga component, at terminolohiya ng trading automation na ginagamit sa buong codebase.

---

## 🏗️ Mga Terminong Arkitektura

### Tatlong-Tier na Arkitektura

Pangunahing disenyo ng PyMT5 na may tatlong antas ng abstraksyon:

- **Tier 1 (MT5Account):** Low-level na gRPC communication sa MT5 terminal
- **Tier 2 (MT5Service):** Mga wrapper method na may dataclass at Python type
- **Tier 3 (MT5Sugar):** High-level na convenience method na may handang pattern

---

### MT5Account

**🔹 Tier 1 - Low-Level API**

Base layer na nagbibigay ng direktang access sa MT5 terminal sa pamamagitan ng gRPC protocol.

**Mga pangunahing katangian:**

- Raw na gRPC call sa MT5 terminal
- Built-in na connection resilience at awtomatikong reconnect
- Gumagana sa protobuf Request/Response object
- Buong kontrol, maximum na complexity
- **43 async method**, sumasaklaw sa lahat ng MT5 operation
- Nagbabalik ng protobuf Data object
- Awtomatikong reconnect na may exponential backoff
- Pamamahala ng session na may UUID tracking

**Kailan gamitin:** Mga advanced user na kailangan ng detalyadong kontrol, custom integration, o pagbuo ng sariling wrapper.

**Lokasyon:** `package/MetaRpcMT5/mt5_account.py` (~1900 linya) — klaseng inie-export ng `MetaRpcMT5`

**Dokumentasyon:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 - Wrappers API**

Gitnang layer na may pinasimpleng method signature nang walang proto complexity.

**Mga pangunahing katangian:**

- Nagbabalik ng malinis na Python type (float, int, str, datetime)
- Awtomatikong nag-u-unpack ng protobuf `.data` wrapper
- Nagko-convert ng Timestamp sa datetime object
- Type conversion (proto papuntang Python primitive/dataclass)
- Pinasimpleng pangalan ng method
- Walang auto-normalization (ikaw ang may kontrol sa precision)
- **37 method** para sa karaniwang scenario
- Pangunahing layunin: architectural middleware layer para sa MT5Sugar

**Distribusyon ng halaga:**

- ✅ **11 HIGH/VERY HIGH value method** — nag-a-aggregate ng maraming RPC call, komplikadong protobuf unpacking, datetime conversion

- ⚪ **25 NONE/LOW value method** — direktang pass-through o simpleng single-field extraction

**Kailan gamitin:** Pagbuo ng custom strategy na kailangan ng mas maraming kontrol kaysa Sugar pero mas kaunting complexity kaysa MT5Account.

**Lokasyon:** `src/pymt5/mt5_service.py` (1200+ linya)

**Dokumentasyon:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 - Convenience API**

High-level API para sa karaniwang trading operation.

**Mga pangunahing katangian:**

- Mga property para sa instant access (`await sugar.balance`)
- Suporta sa context manager (`async with MT5Sugar(service) as sugar`)
- Mga enum sa halip na magic number (`Period.TODAY`, `OrderType.BUY`)
- Pinag-isang method na may matalinong default
- One-line na operasyon
- Type hint sa lahat ng dako
- Pinakasimpleng API, nagha-handle ng edge case
- **Pinakamahusay na panimulang punto** para sa 95% ng use case
- **62 method + 7 property = 69 total**

**Mga pangunahing feature:**

- `buy_market(symbol, volume)` — isang linya para magbukas ng posisyon
- `calculate_position_size(symbol, risk_percent, sl_pips)` - awtomatikong pagkalkula ng volume batay sa risk
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - magbukas na may SL/TP sa pips
- `get_balance()`, `get_equity()` - mga async method para sa account info
- `close_all_positions()` - emergency exit

**Kailan gamitin:** Mabilis na pag-develop, prototyping, simpleng strategy, mabilis na script.

**Lokasyon:** `src/pymt5/mt5_sugar.py` (2100+ linya)

**Dokumentasyon:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Mga Konseptong Partikular sa Python

### Async/Await Pattern
Built-in na asynchronous programming model ng Python.

**Lahat ng method sa PyMT5 ay async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Gumawa at kumonekta
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Dapat gumamit ng 'await' sa lahat ng async operation
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Patakbuhin ang async function
asyncio.run(main())
```

**Bakit async?**

- Non-blocking I/O para sa gRPC call
- Mas magandang performance para sa maraming operasyon
- Epektibong kaya ang streaming data
- Karaniwang Python pattern para sa network operation

**Dokumentasyon:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass
Structured data container ng Python.

**Gumagamit ang MT5Service ng dataclass para sa malinis na data structure:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Account login number
    balance: float                                  # Account balance
    equity: float                                   # Equity (saldo + P&L mengambang)
    user_name: str                                  # Pangalan ng kliyente
    leverage: int                                   # Account leverage (hal., 100)
    trade_mode: Any                                 # Trade mode (demo/real/contest)
    company_name: str                               # Pangalan ng broker company
    currency: str                                   # Deposit currency
    server_time: Optional[datetime]                 # Server time
    utc_timezone_shift_minutes: int                 # UTC timezone shift
    credit: float                                   # Credit facility
    margin: float                                   # Used margin
    free_margin: float                              # Free margin
    margin_level: float                             # Margin level %
    profit: float                                   # Floating P&L

# Paggamit
summary = await service.get_account_summary()
print(f"Balance: {summary.balance}")  # Malinis na attribute access
print(f"Waktu: {summary.server_time}")  # Datetime object na
```

**Mga benepisyo:**

- Type hint para sa IDE autocomplete
- Malinis na attribute access (walang dict key)
- Awtomatikong __repr__ at __eq__
- Immutable gamit ang frozen=True

---

### Async Generators
Paraan ng Python para mag-stream ng data nang async.

**Ang mga streaming method ay nagbabalik ng async generator:**
```python
# Ang streaming ay nagbabalik ng async generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Waktu: {tick.time}")

    # Puwedeng mag-break anumang oras
    if some_condition:
        break

# Awtomatikong cleanup kapag lumabas ang loop
```

**Mahalagang alituntunin:**

- Gamitin ang `async for` para kumonsumo ng data
- Awtomatikong humihinto ang generator kapag nag-break ka
- Hindi kailangan ng manual cleanup
- Puwedeng gumamit ng `async with` para sa scoped streaming

**Halimbawa na may timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Timeout sa pagproseso")
```

---

### ➕ Properties
Computed attribute ng Python na mukhang simpleng field.

**Gumagamit ang MT5Sugar ng properties para sa instant access:**

```python
# Property — hindi kailangan ng panaklong!
balance = await sugar.balance       # Hindi sugar.get_balance()
equity = await sugar.equity         # Bukan sugar.get_equity()
margin = await sugar.margin         # Bukan sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Lahat ay async property
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Mga benepisyo:**

- Mas malinis na syntax
- Mukhang attribute access
- Async pa rin sa likod
- Mas mainam para sa mabilis na script

---

### Context Managers
Python pattern para sa awtomatikong resource cleanup.

**Sinusuportahan ng MT5Sugar ang async with:**
```python
# Buuin ang buong stack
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

# Gamitin ang sugar gamit ang context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Mag-cleanup pagkatapos
await account.disconnect()
```

**Bakit context manager?**

- Mas malinis na istruktura ng code
- Karaniwang Python pattern
- Scoped na paggamit ng resource

**Mahalaga: Kailangan ang manual cleanup**

Tawagin ang `await account.disconnect()` kapag tapos ka na. Isinasara nito ang persistent gRPC connection (`account.channel`) at inilalabas ang mga resource:

- Isara ang persistent gRPC connection
- I-release ang network resource
- Pigilan ang connection leak
- Iwasan ang DEADLINE_EXCEEDED error kapag lumalabas

Kung walang `disconnect()`, nananatiling bukas ang koneksyon at maaaring magdulot ng resource leak o error kapag nag-shutdown ang program.

**Inirerekomendang pattern na may tamang cleanup:**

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

    # Magtrabaho dito
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Laging mag-cleanup
```

---

## 📦 Mga Teknikal na Konsepto

### Auto-Normalization
Awtomatikong pag-aayos ng trading parameter ayon sa requirement ng broker.

**Ano ang nino-normalize:**

- **Volumes:** Niri-round sa volume step ng broker (hal., 0.01 lot)
- **Prices:** Niri-round sa tick size/digits ng symbol (hal., 5 decimal place para sa EURUSD)
- **Stop Loss / Take Profit:** Inaayon sa precision ng symbol

**Saan:** Ang MT5 terminal mismo ang humahawak ng normalization (parehong MT5Service at MT5Sugar ang nakikinabang)

**Halimbawa:**
```python
# Ipapasa mo: volume=0.0234
# Ino-normalize ng terminal sa: volume=0.02 (kung ang step ng broker ay 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Manual normalization kung kailangan:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Kunin ang volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# I-round sa step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Resulta: 0.02

# Kunin ang symbol digits para sa price normalization
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# I-round ang price sa digits
price = 1.09876543
normalized_price = round(price, digits)
# Resulta: 1.09877 (para sa 5-digit broker)
```

---

### Risk-Based Volume Calculation

Kalkulahin ang position size batay sa dollar risk sa halip na fixed lot size.

**Formula:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Mga parameter:**

- `risk_amount` — halagang dolyar na handa mong irisko (hal., $50)
- `stop_loss_pips` — distansya sa SL sa pips (hal., 20 pips)
- Resulta: Lot size na eksaktong nagri-risk ng $50 kapag tumama ang SL

**Mga method (MT5Sugar):**

```python
# Kalkulahin ang volume para sa ibinigay na risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% risk na may 50 pip SL

# Buy na may risk-based calculation
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Use case:** Pare-parehong risk management sa lahat ng trade.

---

### Points vs Pips
**Point:** Pinakamaliit na galaw ng presyo para sa isang symbol (1 tick).

**Pip:** Tradisyonal na unit sa forex (0.0001 para sa karamihan ng currency pair).

**Hubungan:**

- **Broker 5-digit:** 1 pip = 10 points (EURUSD: 1.10000 sa 1.10010 = 1 pip)
- **Broker 3-digit:** 1 pip = 1 point (USDJPY: 110.00 sa 110.01 = 1 pip)

**Sa PyMT5:** Lahat ng API ay gumagamit ng **points** para sa consistency.

**Konversi:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Kunin ang point size
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 para sa 5-digit broker

# I-convert ang pips sa points
pips = 20
points = pips * 10  # Para sa 5-digit pair
```

**Bakit points?** Universal sa lahat ng instrument (forex, metal, index, crypto).

---

### Pip-Based Methods
Mga convenience method na gumagana sa pips sa halip na points para sa forex trader.

**Mga method (MT5Sugar):**

```python
# Market order na may SL/TP sa pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# O gamitin ang alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# O gamitin ang alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pending order na may SL/TP sa pips (kailangan ng absolute price)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Mga benepisyo:**

- SL/TP sa pips (pamilyar sa forex trader)
- Awtomatikong conversion sa presyo
- Mas kaunting error kaysa manual na kalkulasyon

---

### Trailing Stop

Dynamic Stop Loss na sumusunod sa presyo pakanan ng profit.

**Paano ito gumagana:**

1. Bubuksan ang posisyon na may paunang SL
2. Kapag umabot ang profit sa threshold (hal., +40 pips)
3. Lilipat ang SL sa breakeven o mas maganda pa
4. Patuloy na susundin ng SL ang presyo sa nakatakdang distansya
5. Naka-lock ang profit habang pabor ang galaw ng presyo

**Halimbawa ng implementation:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Kunin ang posisyon para suriin ang profit
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dolyar
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Para sa 5-digit

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # I-angat lang ang SL (para sa BUY position)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Use case:** Pag-lock ng profit sa trending na market.

---

### Hedging
Pagbukas ng kabaligtarang posisyon para i-lock ang kasalukuyang profit/loss level.

**Paano ito gumagana:**

1. Bukas ang pangunahing posisyon (hal., BUY EURUSD 0.1 lot)
2. Gumalaw ang presyo laban sa iyo (-50 pips)
3. Na-trigger ang hedge: SELL EURUSD 0.1 lot
4. Netong posisyon = 0 (na-lock ang loss sa -50 pips)

**Layunin:**

- I-lock ang loss sa halip na isara sa stop-loss
- Protektahan ang posisyon kapag volatile o may balita
- Maghintay ng mas magandang pagkakataon para lumabas

**Implementation:**
```python
# Pangunahing posisyon
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... gumalaw ang presyo laban sa iyo ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Net position = 0, naka-lock ang loss
```

**BABALA:** Hindi lahat ng broker/regulasyon ay pinapayagan ang hedging. Karaniwang hindi sumusuporta ang US broker sa hedging.

---

### Pending Order
Order na awtomatikong na-e-execute kapag umabot ang presyo sa tinukoy na level.

**Mga uri:**

- **BUY LIMIT:** Bumili sa presyong MAS MABABA kaysa kasalukuyan (inaasahang pullback, tapos tataas)
- **SELL LIMIT:** Magbenta sa presyong MAS MATAAS kaysa kasalukuyan (inaasahang rally, tapos bababa)
- **BUY STOP:** Bumili sa presyong MAS MATAAS kaysa kasalukuyan (breakout pataas)
- **SELL STOP:** Magbenta sa presyong MAS MABABA kaysa kasalukuyan (breakout pababa)

**Mga method (MT5Sugar):**

```python
# Buy limit nang walang SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit na may SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop nang walang SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop na may SL/TP (walang dedicated method, gamitin ang sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Mga Termino sa gRPC at Protocol

### gRPC

High-performance RPC (Remote Procedure Call) framework na gumagamit ng HTTP/2.

**Sa PyMT5:**

- Ang MT5Account tier ay nagpapadala ng gRPC request sa MT5 terminal
- Tumatakbo ang terminal bilang gRPC server (naka-configure sa gateway)
- Request/Response pattern para sa lahat ng operasyon
- Async/await para sa non-blocking call

**Pag-setup ng koneksyon:**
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

**Dokumentasyon:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers — language-neutral na data serialization format mula sa Google.

**Sa PyMT5:**

- Lahat ng MT5Account method ay gumagamit ng protobuf Request/Response
- Ginawa mula sa `.proto` file
- Epektibong binary serialization
- Type-safe na message structure

**Halimbawa:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account level — nag-u-unpack na ng protobuf response sa loob
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returns: float (mis., 10000.0)
# TANDAAN: Sa loob, kinukuha ng method na ito ang res.data.requested_value bago magbalik

# MT5Service level — parehong resulta, iba lang ang pangalan ng method
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returns: float (mis., 10000.0)
```

**Parehong MT5Account at MT5Service ang nagbabalik ng malinis na Python type (float, int, str), hindi protobuf object.**

---

### ℹ️ Return Codes

Protobuf return code na nagpapahiwatig ng tagumpay o kabiguang ng operasyon.

**Mga karaniwang code:**

- **10009** = Tagumpay (TRADE_RETCODE_DONE)
- **10008** = Nailagay ang pending order (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Tinanggihan ang request
- **10013** = Invalid na request
- **10014** = Invalid na volume
- **10015** = Invalid na price
- **10016** = Invalid na stops
- **10018** = Sarado ang market
- **10019** = Kulang ang pera
- **10031** = Walang koneksyon sa trade server

**Laging suriin ang `returned_code` sa mga trading operation.**

**Halimbawa:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Matagumpay ang trade! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Kulang ang pera")
else:
    print(f"Nabigo ang trade: code {result.returned_code}")
```

**Dokumentasyon:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming Pattern
Real-time data stream gamit ang async generator.

**Mga streaming method:**
```python
# Stream data tick
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Awtomatikong cleanup

# Stream trade event
async for trade_data in account.on_trade():
    print(f"Tipe: {trade_data.type}")
    if trade_data.event_data:
        print(f"Order bago: {len(trade_data.event_data.new_orders)}")

# Stream position profit (poll tuwing 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Mahalagang alituntunin:**

- Gamitin ang `async for` para kumonsumo ng stream
- Break para huminto ang stream (awtomatikong cleanup)
- Hindi kailangan ng manual cleanup
- Puwedeng gumamit ng asyncio.timeout para sa time limit (Python 3.11+)

**Gamit ang timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # maximum na 60 segundo
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 at mas luma — gamitin ang asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentasyon:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Mga Termino sa Trading

### Basic Trading Terms

Core trading concepts na dapat maintindihan ng bawat trader bago gumamit ng MT5.

| Termino | Paglalarawan | Halimbawa / Detalye |
|------|-------------|-------------------|
| **Bid** | Presyo kung saan **bumibili** ang broker mula sa iyo (ikaw ang **nagbebenta** sa Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Presyo kung saan **nagbebenta** ang broker sa iyo (ikaw ang **bumibili** sa Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Pagkakaiba ng Ask at Bid (komisyon ng broker) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Long / Buy** | Pagbukas ng BUY position (kumikita kapag tumataas ang presyo) | Buy EURUSD sa 1.10000, isara sa 1.10050 = +50 pips profit |
| **Short / Sell** | Pagbukas ng SELL position (kumikita kapag bumababa ang presyo) | Sell EURUSD sa 1.10000, isara sa 1.09950 = +50 pips profit |
| **Position** | Bukas na trade (BUY o SELL) na puwedeng kumita o malugi | BUY 0.1 lot EURUSD sa 1.10000 (kasalukuyang +$50 profit) |
| **Order** | Utos para magbukas ng posisyon | Market Order (agad-agad), Pending Order (sa partikular na presyo) |
| **Market Order** | Order na agad na na-e-execute sa kasalukuyang presyo | BUY EURUSD sa kasalukuyang Ask |
| **Pending Order** | Order na awtomatikong na-trigger kapag umabot ang presyo sa level | BUY LIMIT sa 1.09950 (kapag bumaba ang presyo sa level na iyon) |
| **Lot / Volume** | Laki ng posisyon (1 lot = 100,000 unit ng base currency) | 0.01 lot = 1,000 unit (micro lot) |
| **Stop Loss (SL)** | Price level para sa awtomatikong exit na nililimitahan ang loss | SL sa 1.09950 — hanggang 50 pips lang ang loss |
| **Take Profit (TP)** | Price level para sa awtomatikong exit na kumukuha ng profit | TP sa 1.10050 — naka-lock ang 50 pips profit |
| **Pip** | Karaniwang unit ng galaw ng presyo (0.0001 sa karamihan ng forex) | EURUSD: 1.10000 to 1.10001 = 1 pip |
| **Point** | Pinakamaliit na galaw ng presyo (1 tick) | Sa 5-digit broker: 1 pip = 10 points |
| **Leverage** | Hiniram na capital mula sa broker (hal., 1:100) | Sa 1:100, kumokontrol ka ng $100,000 gamit ang $1,000 margin |
| **Margin** | Pondong naka-lock bilang collateral para sa bukas na posisyon | Bukas na 1 lot EURUSD sa 1:100 leverage = $1,000 margin |
| **Free Margin** | Available na pondo para magbukas ng bagong posisyon | Balance $10,000 - Margin $1,000 = Free Margin $9,000 |
| **Balance** | Pondo sa account nang hindi isinasaalang-alang ang bukas na posisyon | Initial deposit + profit/loss ng naisarang trade |
| **Equity** | Kasalukuyang halaga ng account (Balance +/- floating profit/loss) | Balance $10,000 + Floating profit $500 = Equity $10,500 |
| **Floating P/L** | Hindi pa na-realize na profit/loss ng bukas na posisyon | Posisyon na kasalukuyang +$50 (hindi pa isinara) |
| **Margin Level** | Ratio ng Equity sa Margin (%) | Equity $10,500 / Margin $1,000 = 1050% |
| **Margin Call** | Babala kapag bumaba ang Margin Level sa threshold | Nagbabala ang broker sa 100% Margin Level |
| **Stop Out** | Sapilitang pagsasara ng posisyon kapag kritikal na baba ang Margin Level | Isinasara ng broker ang posisyon sa 50% Margin Level |
| **Drawdown** | Pagbaba mula sa peak balance/equity | Peak $11,000 to Current $10,000 = $1,000 drawdown (9.09%) |
| **Slippage** | Pagkakaiba ng inaasahan at na-execute na presyo | Hiniling 1.10000, na-execute sa 1.10003 = 3 pips slippage |

**Mahalaga para sa paggamit ng API:**

```python
# Kunin ang presyo
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Kunin ang account state
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Magbukas ng posisyon
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Isara ang posisyon
await sugar.close_position(buy_ticket)

# Baguhin ang SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk Amount
Dollar na handa mong irisko kapag tumama ang Stop Loss.

**Halimbawa:** Kung $50 ang risk mo bawat trade, kapag na-hit ang SL, $50 lang ang mawawala sa iyo.

**Ginagamit sa:**

```python
# Kalkulahin ang volume para sa 2% risk na may 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Magbukas gamit ang risk-based calculation
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Eksaktong 2% risk ng balance
```

---

### Breakeven
Paglipat ng Stop Loss sa entry price para alisin ang risk.

**Halimbawa:**

- Entry: BUY sa 1.10000
- Tumaas ang presyo sa 1.10050 (+50 pips profit)
- Ilipat ang SL mula 1.09950 patungong 1.10000 (breakeven)
- Risk-free na: pinakamasamang senaryo = breakeven

**Implementation:**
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
Strategy na naglalagay ng maraming pending order sa pantay na interval sa itaas at ibaba ng kasalukuyang presyo.

**Paano ito gumagana:**

1. Maglagay ng Buy Limit order sa ibaba ng kasalukuyang presyo (hal., tuwing 20 pips)
2. Maglagay ng Sell Limit order sa itaas ng kasalukuyang presyo (hal., tuwing 20 pips)
3. Habang umaalon-alon ang presyo, na-trigger ang mga order at nagsasara sa TP
4. Pinakamainam sa ranging na market

**Halimbawa:**
```
Presyo: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Implementation:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # I-convert ang pips sa points

    # Buy Limit sa ibaba ng Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit sa itaas ng Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**BABALA:** Maaaring mag-trigger ng maraming order ang mataas na volatility at dagdagan ang exposure.

---

### Scalping
Mabilis na trading strategy na may maliit na profit (5–25 pips) at masikip na stop (10–20 pips).

**Mga katangian:**

- Napakaikling hold time (segundo hanggang minuto)
- Mataas na win rate, maliit na profit bawat trade
- Karaniwang Risk:Reward na 1:1 hanggang 1:2
- Kailangan ng mababang spread

**Implementation:**
```python
# Scalp na may 10 pip SL, 15 pip TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
Paglalagay ng order sa magkabilang panig ng presyo bago ang malaking balita.

**Paano ito gumagana:**

1. Bago ang balita: Maglagay ng Buy Stop sa itaas at Sell Stop sa ibaba
2. Paglabas ng balita: Tumutok ang presyo sa isang direksyon
3. Isang order ang na-trigger, kanselahin ang isa pa
4. Samantalahin ang spike ng volatility

**Halimbawa:**
```
Kasalukuyang presyo: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Balita -> Tumalon ang presyo sa 1.10050 -> Na-trigger ang Buy Stop -> Kanselahin ang Sell Stop
```

**Implementation:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... maghintay ng balita ...

# TANDAAN: Walang delete_order method ang MT5Sugar
# Para kanselahin ang pending order, gamitin ang method sa antas ng MT5Service o MT5Account
```

**BABALA:** Maaaring ma-trigger ang parehong order kapag may slippage sa oras ng balita.

---

### Volume Limits
Mga limitasyon ng broker sa laki ng posisyon.

**Kunin sa pamamagitan ng:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Ginagamit para sa:** Pag-validate ng volume.

**Validasi:**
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

    # I-round sa step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Mga Termino sa Configuration

### settings.json

Ang mga halimbawa ay kumukuha ng configuration mula sa **`examples/0_common/settings.json`** — plain JSON na nilo-load ng `load_settings()` sa `examples/0_common/demo_helpers.py`. Walang `.env` / environment-variable layer sa proyektong ito.

**Field:**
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

- **Required** (niva-validate ng `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Opsional:** `api_key` — babalik sa environment variable na `MRPC_API_KEY`, pagkatapos sa `"TRIAL"`.
- Ang `host`, `port` at `test_volume` ay naka-keep bilang sanggunian ngunit **hindi** binabasa ng `load_settings()` / `create_and_connect_mt5()`.

Ang `grpc_server` ay address ng MetaRPC gateway; ang `mt_cluster` ay pangalan ng MT5 server na ipinapasa sa `connect_by_server_name()`.

**Paggamit:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # nagbabasa ng settings.json
account = await create_and_connect_mt5(config)  # gumagawa ng MT5Account, pagkatapos connect_by_server_name(server_name=config["mt_cluster"])
```

**BABALA:** May tunay na credentials ang `settings.json` — huwag isama sa git (idagdag sa `.gitignore`).

---

## Cross-Component Terms

### Batch Operations
Pagsasagawa ng aksyon sa maraming posisyon/order nang sabay-sabay.

**Mga method (MT5Sugar):**
```python
# Isara ang lahat ng posisyon
count = await sugar.close_all_positions()          # Lahat ng posisyon
count = await sugar.close_all_positions("EURUSD")  # Ayon sa symbol lamang
```

**Tandaan:** Para mag-delete ng pending order, gamitin ang method sa antas ng MT5Service o MT5Account.

**Use case:** Emergency exit, end-of-session cleanup, strategy reset.

---

### 📝 History Queries
Pagkuha ng nakaraang order at posisyon para sa pagsusuri.

**Method (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Kunin ang order history
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Kunin ang position history
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Use case:** Performance analysis, trade log, strategy validation.

---

### Educational Project

Ang mga halimbawa at helper ng PyMT5 ay educational material at demonstrasyon ng API, HINDI production trading system.

**Mga implikasyon:**

- Pag-aralan ang code at pattern (OO)
- Baguhin ayon sa iyong pangangailangan (OO)
- Subukan sa demo account (OO)
- Gamitin bilang template sa pagbuo ng sariling strategy (OO)
- Huwag gamitin nang as-is gamit ang tunay na pera (HINDI)
- Huwag asahan ang production-grade na risk management (HINDI)
- Huwag asahan ang tamang error handling sa lahat ng edge case (HINDI)

**Tandaan:** Educational na halimbawa lang ito, hindi battle-tested na production system.

---

## Python-Specific Patterns

### Exception Handling
Mekanismo ng Python para sa API error.

**Exception khusus:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Nabigo ang koneksyon: {e}")
except ApiExceptionMT5 as e:
    print(f"API error: {e}")
```

**Error operasi trading:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Nabuksan ang posisyon: ticket {ticket}")
except RuntimeError as e:
    # Nag-throw ang MT5Sugar ng RuntimeError kung returned_code != 10009
    print(f"Nabigo ang trade: {e}")
except Exception as e:
    print(f"Hindi inaasahang error: {e}")
```

---

### Type Hints
Opsyonal na static typing ng Python para sa mas mahusay na suporta ng IDE.

**Lahat ng PyMT5 code ay may type hint:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Kunin ang account balance."""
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
    """Magbukas ng BUY position sa market price.

    Returns:
        int: Ticket number
    """
    pass
```

**Mga benepisyo:**

- IDE autocomplete
- Static type checking (mypy)
- Mas malinaw na dokumentasyon
- Nahuhuli ang error bago runtime

---

### 🧱 Enums
Mga enumeration type ng Python para sa pinangalanang constant.

**Gumagamit ang PyMT5 ng enum sa halip na magic number:**
```python
# MT5Sugar enum
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enum
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Sa halip na magic number
order_type = OrderType.BUY  # Hindi 0
period = Period.TODAY       # Hindi 0

# Symbol property
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Hindi 1
)

# Account property
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Hindi 0
)
```

**Dokumentasyon:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## Tingnan Din

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - Kumpletong low-level API reference
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - Mid-level API wrapper
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - High-level Sugar API
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - Gabay sa streaming subscription
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - Kumpletong return codes reference
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - Paano magsulat ng custom code
- **[Your First Project](Your_First_Project.md)** - Setup at mabilis na simula
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - Lahat ng available enum
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** - Galugarin ang protobuf type

---

"Mag-trade nang ligtas, magsulat ng malinis na code, at nawa’y laging mag-await nang maayos ang iyong mga async function."
