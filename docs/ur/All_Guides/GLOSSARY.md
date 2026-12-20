# PyMT5 لغت

> پروجیکٹ کی مخصوص اصطلاحات اور تصورات۔ یہ لغت PyMT5 کی تعمیر، components، اور codebase میں استعمال ہونے والی ٹریڈنگ automation اصطلاحات کا احاطہ کرتی ہے۔

---

## 🏗️ تعمیراتی اصطلاحات

### تین سطحی تعمیر (Three-Tier Architecture)

PyMT5 کا بنیادی design pattern — تین abstraction levels:

- **Tier 1 (MT5Account):** MT5 ٹرمینل سے کم سطح کی gRPC communication
- **Tier 2 (MT5Service):** dataclasses اور Python types کے ساتھ wrapper methods
- **Tier 3 (MT5Sugar):** تیار patterns کے ساتھ اعلیٰ سطح کی convenience methods

---

### MT5Account

**🔹 Tier 1 - Low-Level API**

بنیادی تہہ — gRPC protocol کے ذریعے MT5 ٹرمینل تک براہِ راست رسائی۔

**اہم خصوصیات:**

- MT5 ٹرمینل کو خام gRPC calls
- خودکار reconnection کے ساتھ built-in connection resilience
- protobuf Request/Response objects
- مکمل کنٹرول، زیادہ پیچیدگی
- **43 async methods** — تمام MT5 operations
- protobuf Data objects لوٹاتا ہے
- exponential backoff کے ساتھ automatic reconnection
- UUID tracking کے ساتھ session management

**کب استعمال کریں:** granular control، custom integrations، اپنے wrappers بنانے والے advanced users۔

**مقام:** `package/MetaRpcMT5/mt5_account.py` (~1900 lines) — `MetaRpcMT5` export کردہ class

**دستاویز:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 - Wrappers API**

درمیانی تہہ — proto complexity کے بغیر سادہ method signatures۔

**اہم خصوصیات:**

- صاف Python types (float, int, str, datetime)
- protobuf `.data` wrappers خود unpack
- Timestamp → datetime
- قسم کی تبدیلی (proto → Python primitives/dataclasses)
- سادہ method names
- auto-normalization نہیں (آپ precision کنٹرول)
- **37 methods** عام scenarios کے لیے
- بنیادی مقصد: MT5Sugar کے لیے architectural middleware

**ویلیو تقسیم:**

- ✅ **11 HIGH/VERY HIGH value methods** — متعدد RPC aggregate، پیچیدہ protobuf unpacking، datetime conversions

- ⚪ **25 NONE/LOW value methods** — direct pass-through یا سادہ single-field extraction

**کب استعمال کریں:** Sugar سے زیادہ control چاہیے مگر MT5Account سے کم پیچیدگی۔

**مقام:** `src/pymt5/mt5_service.py` (1200+ lines)

**دستاویز:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 - Convenience API**

عام trading operations کے لیے اعلیٰ API۔

**اہم خصوصیات:**

- فوری رسائی properties (`await sugar.balance`)
- Context manager (`async with MT5Sugar(service) as sugar`)
- magic numbers کی بجائے Enums (`Period.TODAY`, `OrderType.BUY`)
- smart defaults کے ساتھ unified methods
- One-line operations
- ہر جگہ type hints
- سب سے سادہ API، edge cases handle
- **95% use cases کے لیے بہترین آغاز**
- **62 methods + 7 properties = 69 کل**

**اہم features:**

- `buy_market(symbol, volume)` — ایک لائن میں position
- `calculate_position_size(symbol, risk_percent, sl_pips)` — risk پر automatic volume
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — pips میں SL/TP
- `get_balance()`, `get_equity()` — اکاؤنٹ معلومات async methods
- `close_all_positions()` — emergency exit

**کب استعمال کریں:** تیز development، prototyping، سادہ strategies، quick scripts۔

**مقام:** `src/pymt5/mt5_sugar.py` (2100+ lines)

**دستاویز:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python سے متعلق تصورات

### Async/Await Pattern
Python کا built-in asynchronous programming model۔

**PyMT5 میں تمام methods async ہیں:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Create and connect
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Must use 'await' for all async operations
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Run async function
asyncio.run(main())
```

**async کیوں؟**

- gRPC calls کے لیے non-blocking I/O
- متعدد operations پر بہتر performance
- streaming data مؤثر طریقے سے
- network operations کے لیے standard Python pattern

**دستاویز:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Python کے structured data containers۔

**MT5Service صاف data structures کے لیے dataclasses استعمال کرتا ہے:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Account login number
    balance: float                                  # Account balance
    equity: float                                   # Equity (balance + floating P&L)
    user_name: str                                  # Client name
    leverage: int                                   # Account leverage (e.g., 100)
    trade_mode: Any                                 # Trade mode (demo/real/contest)
    company_name: str                               # Broker company name
    currency: str                                   # Deposit currency
    server_time: Optional[datetime]                 # Server time
    utc_timezone_shift_minutes: int                 # UTC timezone shift
    credit: float                                   # Credit facility
    margin: float                                   # Used margin
    free_margin: float                              # Free margin
    margin_level: float                             # Margin level %
    profit: float                                   # Floating P&L

# Usage
summary = await service.get_account_summary()
print(f"Balance: {summary.balance}")  # Clean attribute access
print(f"Time: {summary.server_time}")  # Already datetime object
```

**فوائد:**

- IDE autocomplete کے لیے type hints
- صاف attribute access (dict keys نہیں)
- خودکار __repr__ اور __eq__
- frozen=True سے immutable

---

### Async Generators
Python میں data کو async طریقے سے stream کرنے کا طریقہ۔

**Streaming methods async generators لوٹاتے ہیں:**
```python
# Streaming returns async generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Time: {tick.time}")

    # Can break anytime
    if some_condition:
        break

# Auto cleanup when loop exits
```

**اہم قواعد:**

- data consume کے لیے `async for`
- break پر generator خود رک جاتا ہے
- manual cleanup نہیں
- scoped streaming کے لیے `async with`

**timeout کے ساتھ مثال:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Processing timeout")
```

---

### ➕ Properties
Python کے computed attributes جو سادہ fields لگتے ہیں۔

**MT5Sugar فوری رسائی کے لیے properties استعمال کرتا ہے:**

```python
# Properties - no parentheses needed!
balance = await sugar.balance       # Not sugar.get_balance()
equity = await sugar.equity         # Not sugar.get_equity()
margin = await sugar.margin         # Not sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# All are async properties
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**فوائد:**

- صاف syntax
- attribute access جیسا نظر
- نیچے پھر بھی async
- quick scripts کے لیے بہتر

---

### Context Managers
resources خود صاف کرنے کا Python pattern۔

**MT5Sugar `async with` سپورٹ کرتا ہے:**
```python
# Create full stack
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

# Use sugar with context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Clean up when done
await account.disconnect()
```

**context managers کیوں؟**

- صاف code structure
- standard Python pattern
- resources محدود scope میں

**اہم: دستی cleanup ضروری**

کام ختم ہو تو `await account.disconnect()` بلائیں۔ یہ persistent gRPC connection (`account.channel`) بند کر کے resources آزاد کرتا ہے:

- persistent gRPC connection بند
- network resources آزاد
- connection leaks روکے
- exit پر DEADLINE_EXCEEDED سے بچاؤ

`disconnect()` کے بغیر connection کھلا رہے گا — leaks یا shutdown errors۔

**صحیح cleanup کے ساتھ تجویز کردہ pattern:**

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

    # Work here
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Always cleanup
```

---

## 📦 تکنیکی تصورات

### Auto-Normalization
ٹریڈنگ parameters کا بروکر کی requirements کے مطابق خود ایڈجسٹ۔

**کیا normalize ہوتا ہے:**

- **Volumes:** بروکر کے volume step پر round (مثلاً 0.01 lot)
- **Prices:** symbol کے tick size/digits پر round (مثلاً EURUSD پر 5 decimal places)
- **Stop Loss / Take Profit:** symbol precision کے مطابق

**کہاں:** MT5 ٹرمینل خود normalization (MT5Service اور MT5Sugar دونوں فائدہ)

**مثال:**
```python
# You pass: volume=0.0234
# Terminal normalizes to: volume=0.02 (if broker's step is 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**ضرورت ہو تو دستی normalization:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Get volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Round to step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Result: 0.02

# Get symbol digits for price normalization
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Round price to digits
price = 1.09876543
normalized_price = round(price, digits)
# Result: 1.09877 (for 5-digit broker)
```

---

### Risk-Based Volume Calculation

fixed lot کے بجائے ڈالر risk پر position size۔

**Formula:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parameters:**

- `risk_amount` — آپ جو ڈالر risk لینے کو تیار (مثلاً $50)
- `stop_loss_pips` — SL تک فاصلہ pips میں (مثلاً 20 pips)
- نتیجہ: وہ lot size جس سے SL لگے تو بالکل $50 risk

**Methods (MT5Sugar):**

```python
# Calculate volume for given risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% risk with 50 pip SL

# Buy with risk-based calculation
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Use case:** ہر trade پر یکساں risk management۔

---

### Points vs Pips
**Point:** symbol کی سب سے چھوٹی قیمت حرکت (1 tick)۔

**Pip:** روایتی forex اکائی (زیادہ تر pairs پر 0.0001)۔

**تعلق:**

- **5-digit بروکرز:** 1 pip = 10 points (EURUSD: 1.10000 سے 1.10010 = 1 pip)
- **3-digit بروکرز:** 1 pip = 1 point (USDJPY: 110.00 سے 110.01 = 1 pip)

**PyMT5 میں:** یکسانیت کے لیے تمام APIs **points** استعمال کرتے ہیں۔

**Conversion:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Get point size
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 for 5-digit broker

# Convert pips to points
pips = 20
points = pips * 10  # For 5-digit pairs
```

**points کیوں؟** تمام instruments پر یکساں (forex، metals، indices، crypto)۔

---

### Pip-Based Methods
forex traders کے لیے points کی بجائے pips میں کام کرنے والی convenience methods۔

**Methods (MT5Sugar):**

```python
# Market orders with SL/TP in pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Or use alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Or use alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pending orders with SL/TP in pips (requires absolute price)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**فوائد:**

- SL/TP pips میں (forex traders کے لیے مانوس)
- قیمتوں میں خود conversion
- دستی حساب سے کم errors

---

### Trailing Stop

منافع کی سمت میں قیمت کے پیچھے چلنے والا dynamic Stop Loss۔

**کیسے کام کرتا ہے:**

1. ابتدائی SL کے ساتھ position کھلتی ہے
2. منافع threshold تک پہنچے (مثلاً +40 pips)
3. SL breakeven یا بہتر پر
4. SL fixed فاصلے پر قیمت follow
5. قیمت موافق جانے پر منافع lock

**Implementation example:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Get position to check profit
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # For 5-digit

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Only move SL up (for BUY position)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Use case:** trending markets میں منافع lock۔

---

### Hedging
موجودہ profit/loss level lock کرنے کے لیے مخالف position کھولنا۔

**کیسے کام کرتا ہے:**

1. main position کھلی (مثلاً BUY EURUSD 0.1 lot)
2. قیمت خلاف (-50 pips)
3. hedge: SELL EURUSD 0.1 lot
4. net position = 0 (loss -50 pips پر lock)

**مقصد:**

- stop-loss پر بند کرنے کی بجائے loss lock
- volatility/news میں position محفوظ
- بہتر exit کا انتظار

**عمل درآمد:**
```python
# Main position
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... price moves against you ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Net position = 0, loss locked
```

**انتباہ:** ہر بروکر/regulation hedging نہیں دیتا۔ US بروکرز عام طور پر support نہیں کرتے۔

---

### Pending Order
جب قیمت مخصوص level پر پہنچے تو خود execute ہونے والا order۔

**اقسام:**

- **BUY LIMIT:** موجودہ سے نیچے خرید (pullback، پھر اوپر)
- **SELL LIMIT:** موجودہ سے اوپر فروخت (rally، پھر نیچے)
- **BUY STOP:** موجودہ سے اوپر خرید (breakout اوپر)
- **SELL STOP:** موجودہ سے نیچے فروخت (breakout نیچے)

**Methods (MT5Sugar):**

```python
# Buy limit without SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit with SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop without SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop with SL/TP (no dedicated method, use sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC اور protocol اصطلاحات

### gRPC

HTTP/2 استعمال کرنے والا high-performance RPC (Remote Procedure Call) framework۔

**PyMT5 میں:**

- MT5Account tier MT5 ٹرمینل کو gRPC requests بھیجتا ہے
- ٹرمینل gRPC server چلاتا ہے (gateway کے ذریعے configured)
- تمام operations پر Request/Response pattern
- non-blocking calls کے لیے async/await

**Connection setup:**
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

**دستاویز:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers — Google کا language-neutral ڈیٹا serialization فارمیٹ۔

**PyMT5 میں:**

- MT5Account کی تمام methods protobuf Request/Response استعمال کرتی ہیں
- `.proto` فائلوں سے generate
- موثر binary serialization
- type-safe message structures

**مثال:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account level - already unpacks protobuf response internally
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returns: float (e.g., 10000.0)
# NOTE: The method internally extracts res.data.requested_value before returning

# MT5Service level - same result, just different method name
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returns: float (e.g., 10000.0)
```

**MT5Account اور MT5Service دونوں صاف Python types (float, int, str) لوٹاتے ہیں، protobuf objects نہیں۔**

---

### ℹ️ Return Codes

عمل کی کامیابی/ناکامی بتانے والے protobuf return codes۔

**عام codes:**

- **10009** = Success (TRADE_RETCODE_DONE)
- **10008** = Pending order placed (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Request rejected
- **10013** = Invalid request
- **10014** = Invalid volume
- **10015** = Invalid price
- **10016** = Invalid stops
- **10018** = Market closed
- **10019** = Not enough money
- **10031** = No connection to trade server

**ٹریڈنگ operations میں ہمیشہ `returned_code` چیک کریں۔**

**مثال:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Trade successful! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Not enough money")
else:
    print(f"Trade failed: code {result.returned_code}")
```

**دستاویز:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming Pattern
async generators کے ذریعے real-time ڈیٹا streams۔

**Streaming methods:**
```python
# Stream tick data
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Auto cleanup

# Stream trade events
async for trade_data in account.on_trade():
    print(f"Type: {trade_data.type}")
    if trade_data.event_data:
        print(f"New orders: {len(trade_data.event_data.new_orders)}")

# Stream position profit (poll every 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**اہم اصول:**

- stream consume کرنے کے لیے `async for` استعمال کریں
- روکنے کے لیے `break` (مناسب setup پر auto cleanup)
- بغیر `cancellation_event` کے manual cleanup ناکافی ہو سکتا ہے — [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md) دیکھیں
- وقت کی حد کے لیے `asyncio.timeout` (Python 3.11+)

**timeout کے ساتھ:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # 60 seconds max
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 and earlier - use asyncio.wait_for instead
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**دستاویز:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ ٹریڈنگ کی اصطلاحات

### بنیادی ٹریڈنگ اصطلاحات

MT5 پر کام سے پہلے ہر ٹریڈر کو سمجھنے والی بنیادی concepts۔

| Term | Description | Example / Details |
|------|-------------|-------------------|
| **Bid** | وہ قیمت جس پر بروکر آپ سے **خریدتا** ہے (آپ **Bid** پر **بیچتے** ہیں) | EURUSD Bid: 1.10000 |
| **Ask** | وہ قیمت جس پر بروکر آپ کو **بیچتا** ہے (آپ **Ask** پر **خریدتے** ہیں) | EURUSD Ask: 1.10002 |
| **Spread** | Ask اور Bid کا فرق (بروکر کی کمائی/commission) | Ask 1.10002 − Bid 1.10000 = 2 pips spread |
| **Long / Buy** | BUY position کھولنا (قیمت اوپر جائے تو منافع) | EURUSD 1.10000 پر خرید، 1.10050 پر بند = +50 pips |
| **Short / Sell** | SELL position کھولنا (قیمت نیچے جائے تو منافع) | EURUSD 1.10000 پر فروخت، 1.09950 پر بند = +50 pips |
| **Position** | کھلی ٹریڈ (BUY یا SELL) جس سے منافع یا نقصان | BUY 0.1 lot EURUSD @ 1.10000 (ابھی +$50 floating) |
| **Order** | position کھولنے کا command | Market Order (فوری)، Pending Order (مخصوص قیمت پر) |
| **Market Order** | موجودہ قیمت پر فوری execute | EURUSD موجودہ Ask پر BUY |
| **Pending Order** | قیمت level پر پہنچنے پر خود trigger | BUY LIMIT @ 1.09950 (قیمت وہاں آئے) |
| **Lot / Volume** | position کا سائز (1 lot = base currency کی 100,000 units) | 0.01 lot = 1,000 units (micro lot) |
| **Stop Loss (SL)** | نقصان محدود کرنے والی automatic exit قیمت | SL @ 1.09950 پر نقصان ~50 pips تک |
| **Take Profit (TP)** | منافع lock کرنے والی automatic exit قیمت | TP @ 1.10050 پر ~50 pips منافع |
| **Pip** | قیمت حرکت کی معیاری اکائی (زیادہ تر forex میں 0.0001) | EURUSD: 1.10000 سے 1.10001 = 1 pip |
| **Point** | سب سے چھوٹی قیمت حرکت (1 tick) | 5-digit بروکر: 1 pip = 10 points |
| **Leverage** | بروکر سے لیویجڈ سرمایہ (مثلاً 1:100) | 1:100 پر $1,000 margin سے $100,000 کنٹرول |
| **Margin** | کھلی positions کے collateral کے طور پر lock فنڈز | 1 lot EURUSD @ 1:100 ≈ $1,000 margin |
| **Free Margin** | نئی positions کے لیے دستیاب فنڈز | Balance $10,000 − Margin $1,000 = Free $9,000 |
| **Balance** | کھلی positions کے بغیر اکاؤنٹ فنڈز | deposit + بند ٹریڈز کا P/L |
| **Equity** | موجودہ اکاؤنٹ قیمت (Balance ± floating P/L) | Balance $10,000 + floating $500 = $10,500 |
| **Floating P/L** | کھلی positions کا unrealized منافع/نقصان | position ابھی +$50 (بند نہیں) |
| **Margin Level** | Equity اور Margin کا تناسب (%) | $10,500 / $1,000 = 1050% |
| **Margin Call** | Margin Level حد سے نیچے آنے پر انتباہ | اکثر 100% پر بروکر وارننگ |
| **Stop Out** | Margin Level بہت کم پر زبردستی positions بند | اکثر ~50% پر stop out |
| **Drawdown** | peak balance/equity سے کمی | peak $11,000 سے $10,000 = $1,000 (9.09%) |
| **Slippage** | متوقع اور execute قیمت کا فرق | درخواست 1.10000، execute 1.10003 = 3 pips |

**API استعمال کے لیے اہم:**

```python
# Get prices
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Get account state
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Open positions
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Close positions
await sugar.close_position(buy_ticket)

# Modify SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk Amount
SL لگنے پر آپ جو ڈالر risk لینے کو تیار ہیں۔

**مثال:** فی trade $50 risk کا مطلب SL پر تقریباً $50 نقصان۔

**استعمال:**

```python
# Calculate volume for 2% risk with 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Open with risk-based calculation
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Risk exactly 2% of balance
```

---

### Breakeven
Stop Loss کو entry قیمت پر لے آنا تاکہ risk ختم ہو۔

**مثال:**

- Entry: BUY at 1.10000
- Price rises to 1.10050 (+50 pips profit)
- Move SL from 1.09950 to 1.10000 (breakeven)
- اب risk-free: بدترین صورت breakeven

**عمل درآمد:**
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
موجودہ قیمت کے اوپر اور نیچے یکساں وقفے پر متعدد pending orders لگانے کی strategy۔

**کیسے کام کرتی ہے:**

1. موجودہ قیمت سے نیچے Buy Limit لگائیں (مثلاً ہر 20 pips)
2. موجودہ قیمت سے اوپر Sell Limit لگائیں (مثلاً ہر 20 pips)
3. قیمت کے اتار چڑھاؤ پر orders trigger ہو کر TP پر بند ہوتی ہیں
4. رینجنگ مارکیٹ میں بہترین

**مثال:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**عمل درآمد:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Convert pips to points

    # Buy Limit below Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit above Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**⚠️ انتباہ:** زیادہ volatility سے بہت سی orders trigger ہو سکتی ہیں اور exposure بڑھ سکتا ہے۔

---

### Scalping
چھوٹے منافع (5–25 pips) اور تنگ stops (10–20 pips) والی تیز strategy۔

**خصوصیات:**

- بہت مختصر hold (سیکنڈ–منٹ)
- زیادہ win rate، فی ٹریڈ چھوٹا منافع
- Risk:Reward عام طور پر 1:1 سے 1:2
- کم spreads درکار

**عمل درآمد:**
```python
# Scalp with 10 pip SL, 15 pip TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
بڑی news سے پہلے قیمت کے دونوں طرف orders لگانا۔

**کیسے کام کرتا ہے:**

1. خبر سے پہلے: اوپر Buy Stop + نیچے Sell Stop
2. خبر آتے ہی قیمت ایک سمت توڑتی ہے
3. ایک آرڈر trigger، دوسرا منسوخ
4. volatility spike پکڑیں

**مثال:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**عمل درآمد:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... wait for news ...

# NOTE: MT5Sugar doesn't have delete_order method
# To cancel pending orders, use MT5Service or MT5Account level methods
```

**⚠️ انتباہ:** news کے وقت slippage سے دونوں orders trigger ہو سکتے ہیں۔

---

### Volume Limits
position سائز پر بروکر کی پابندیاں۔

**حاصل کریں:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**استعمال:** volume کی validation۔

**Validation:**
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

    # Round to step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Configuration کی اصطلاحات

### settings.json

مثالیں اپنی configuration **`examples/0_common/settings.json`** سے پڑھتی ہیں — سادہ JSON جو `examples/0_common/demo_helpers.py` میں `load_settings()` لوڈ کرتا ہے۔ اس پروجیکٹ میں `.env` / environment-variable کی علیحدہ پرت نہیں۔

**Fields:**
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

- **لازمی** (`load_settings()` validate کرتا ہے): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **اختیاری:** `api_key` — پہلے `MRPC_API_KEY` env variable، پھر `"TRIAL"`.
- `host`, `port`, `test_volume` حوالے کے لیے ہیں مگر `load_settings()` / `create_and_connect_mt5()` **نہیں** پڑھتے۔

`grpc_server` MetaRPC gateway کا پتہ ہے؛ `mt_cluster` وہ MT5 server name ہے جو `connect_by_server_name()` کو جاتا ہے۔

**استعمال:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # reads settings.json
account = await create_and_connect_mt5(config)  # builds MT5Account, then connect_by_server_name(server_name=config["mt_cluster"])
```

**⚠️ انتباہ:** `settings.json` میں حقیقی credentials ہو سکتے ہیں — git میں نہ ڈالیں (`.gitignore` میں رکھیں)۔

---

## کراس-کمپوننٹ اصطلاحات

### Batch Operations
ایک ساتھ متعدد positions/orders پر عمل۔

**Methods (MT5Sugar):**
```python
# Close all positions
count = await sugar.close_all_positions()          # All positions
count = await sugar.close_all_positions("EURUSD")  # By symbol only
```

**نوٹ:** pending orders حذف کرنے کے لیے MT5Service یا MT5Account level methods استعمال کریں۔

**Use case:** emergency exit، سیشن ختم پر cleanup، strategy reset۔

---

### 📝 History Queries
تجزیے کے لیے ماضی کے orders اور positions حاصل کرنا۔

**Methods (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get order history
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Get position history
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Use case:** performance تجزیہ، trade logs، strategy validation۔

---

### Educational Project

PyMT5 کی examples اور helpers تعلیمی مواد اور API demos ہیں، production trading systems **نہیں**۔

**مطلوبہ رویہ:**

- کوڈ اور patterns سیکھیں (ہاں)
- اپنی ضرورت کے مطابق بدلیں (ہاں)
- demo accounts پر ٹیسٹ کریں (ہاں)
- اپنی strategies کے templates کے طور پر استعمال کریں (ہاں)
- جیسی کی تیسی real money پر نہ چلائیں (نہیں)
- production-grade risk management کی توقع نہ رکھیں (نہیں)
- ہر edge case پر مکمل error handling کی توقع نہ رکھیں (نہیں)

**یاد رکھیں:** یہ تعلیمی مثالیں ہیں، میدان میں آزمودہ production systems نہیں۔

---

## Python-specific patterns (Python کے انداز)

### Exception Handling
API errors کے لیے Python کا error handling۔

**Custom exceptions:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Connection failed: {e}")
except ApiExceptionMT5 as e:
    print(f"API error: {e}")
```

**ٹریڈنگ operation errors:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Position opened: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar raises RuntimeError if returned_code != 10009
    print(f"Trade failed: {e}")
except Exception as e:
    print(f"Unexpected error: {e}")
```

---

### Type Hints
بہتر IDE support کے لیے Python کی اختیاری static typing۔

**PyMT5 کا کوڈ type hints استعمال کرتا ہے:**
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

**فوائد:**

- IDE autocomplete
- static type checking (mypy)
- بہتر documentation
- runtime سے پہلے errors پکڑنا

---

### 🧱 Enums
ناموال constants کے لیے Python enumeration types۔

**PyMT5 magic numbers کی بجائے enums استعمال کرتا ہے:**
```python
# MT5Sugar enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Instead of magic numbers
order_type = OrderType.BUY  # Not 0
period = Period.TODAY       # Not 0

# Symbol properties
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Not 1
)

# Account properties
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Not 0
)
```

**دستاویز:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## مزید دیکھیں

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - مکمل کم سطح API حوالہ
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - درمیانی wrappers API
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - اعلیٰ Sugar API
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - streaming subscriptions گائیڈ
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - return codes مکمل حوالہ
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - custom code لکھنا
- **[Your First Project](Your_First_Project.md)** - سیٹ اپ اور فوری آغاز
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - دستیاب enums
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** — protobuf اقسام کا معائنہ

---

"محفوظ ٹریڈ کریں، صاف کوڈ لکھیں، اور آپ کے async functions ہمیشہ خوبصورتی سے await کریں۔"
