# សទ្ទានុក្រម PyMT5

> ពាក្យ និងគំនិតជាក់លាក់របស់គម្រោង។ សទ្ទានុក្រមនេះគ្របដណ្តប់ស្ថាបត្យកម្ម PyMT5, សមាសធាតុ និងពាក្យស្វ័យប្រវត្តិកម្មជួញដែលប្រើពេញ codebase។

---

## 🏗️ ពាក្យស្ថាបត្យកម្ម

### ស្ថាបត្យកម្មបីស្រទាប់

លំនាំរចនាស្នូលរបស់ PyMT5 មានកម្រិតអរូបីបី៖

- **ស្រទាប់ 1 (MT5Account)៖** ទំនាក់ទំនង gRPC កម្រិតទាបជាមួយ terminal MT5
- **ស្រទាប់ 2 (MT5Service)៖** វិធី wrapper ជាមួយ dataclass និងប្រភេទ Python
- **ស្រទាប់ 3 (MT5Sugar)៖** វិធីងាយស្រួលកម្រិតខ្ពស់ ជាមួយលំនាំរួច

---

### MT5Account

**🔹 ស្រទាប់ 1 — API កម្រិតទាប**

ស្រទាប់មូលដ្ឋានដែលចូល terminal MT5 ផ្ទាល់តាមពិធីការ gRPC។

**លក្ខណៈសំខាន់៖**

- ការហៅ gRPC ឆៅទៅ terminal MT5
- ការតភ្ជាប់ធន់ ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិ
- ធ្វើការជាមួយវត្ថុ protobuf Request/Response
- គ្រប់គ្រងពេញ ភាពស្មុគស្មាញអតិបរមា
- **43 វិធី async** គ្របដណ្តប់ប្រតិបត្តិការ MT5 ទាំងអស់
- ត្រឡប់វត្ថុ protobuf Data
- ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិជាមួយ exponential backoff
- គ្រប់គ្រង session ដោយតាមដាន UUID

**ពេលណាគួរប្រើ៖** អ្នកកម្រិតខ្ពស់ដែលត្រូវការការគ្រប់គ្រងលម្អិត, ការរួមបញ្ចូលផ្ទាល់ខ្លួន, ការសង់ wrapper ផ្ទាល់ខ្លួន។

**ទីតាំង៖** `package/MetaRpcMT5/mt5_account.py` (~1900 បន្ទាត់) — class ដែល `MetaRpcMT5` នាំចេញ

**ឯកសារ៖** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 ស្រទាប់ 2 — API wrapper**

ស្រទាប់កណ្តាលដែលផ្តល់ហត្ថលេខាវិធីសាមញ្ញ ដោយគ្មានភាពស្មុគស្មាញ proto។

**លក្ខណៈសំខាន់៖**

- ត្រឡប់ប្រភេទ Python ស្អាត (float, int, str, datetime)
- ពន្លាវត្ថុរុំ protobuf `.data` ដោយស្វ័យប្រវត្តិ
- បម្លែង Timestamp ទៅវត្ថុ datetime
- បម្លែងប្រភេទ (proto ទៅ primitive/dataclass Python)
- ឈ្មោះវិធីសាមញ្ញ
- គ្មានការធ្វើឱ្យធម្មតាដោយស្វ័យប្រវត្តិ (អ្នកគ្រប់គ្រងភាពជាក់លាក់)
- **37 វិធី** សម្រាប់ស្ថានភាពញឹកញាប់
- គោលបំណងចម្បង៖ ស្រទាប់កណ្តាលស្ថាបត្យកម្មសម្រាប់ MT5Sugar

**ការចែកតម្លៃ៖**

- ✅ **11 វិធីតម្លៃខ្ពស់/ខ្ពស់ណាស់** — ប្រមូលការហៅ RPC ច្រើន, ពន្លា protobuf ស្មុគស្មាញ, បម្លែង datetime

- ⚪ **25 វិធីតម្លៃគ្មាន/ទាប** — ឆ្លងកាត់ផ្ទាល់ ឬស្រង់វាលតែមួយ

**ពេលណាគួរប្រើ៖** សង់យុទ្ធសាស្ត្រផ្ទាល់ខ្លួនដែលត្រូវការការគ្រប់គ្រងច្រើនជាង Sugar ប៉ុន្តែស្មុគស្មាញតិចជាង MT5Account។

**ទីតាំង៖** `src/pymt5/mt5_service.py` (1200+ បន្ទាត់)

**ឯកសារ៖** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 ស្រទាប់ 3 — API ងាយស្រួល**

API កម្រិតខ្ពស់សម្រាប់ប្រតិបត្តិការជួញញឹកញាប់។

**លក្ខណៈសំខាន់៖**

- property សម្រាប់ចូលភ្លាម (`await sugar.balance`)
- គាំទ្រ context manager (`async with MT5Sugar(service) as sugar`)
- enum ជំនួសលេខគ្មានឈ្មោះ (`Period.TODAY`, `OrderType.BUY`)
- វិធីរួមជាមួយលំនាំដើមដែលជ្រើសរួច
- ប្រតិបត្តិការមួយបន្ទាត់
- type hint គ្រប់ទី
- API សាមញ្ញបំផុត ដោះស្រាយករណីគែម
- **ចំណុចចាប់ផ្តើមល្អបំផុត** សម្រាប់ 95% នៃករណីប្រើ
- **62 វិធី + 7 property = 69 សរុប**

**មុខងារសំខាន់៖**

- `buy_market(symbol, volume)` — មួយបន្ទាត់ដើម្បីបើកទីតាំង
- `calculate_position_size(symbol, risk_percent, sl_pips)` — គណនាបរិមាណដោយស្វ័យប្រវត្តិតាមហានិភ័យ
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — បើកជាមួយ SL/TP គិតជា pip
- `get_balance()`, `get_equity()` — វិធី async សម្រាប់ព័ត៌មានគណនី
- `close_all_positions()` — ចេញបន្ទាន់

**ពេលណាគួរប្រើ៖** អភិវឌ្ឍលឿន, គំរូ, យុទ្ធសាស្ត្រសាមញ្ញ, script ខ្លី។

**ទីតាំង៖** `src/pymt5/mt5_sugar.py` (2100+ បន្ទាត់)

**ឯកសារ៖** [ទិដ្ឋភាពទូទៅ MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 គំនិតជាក់លាក់ Python

### លំនាំ Async/Await
គំរូកម្មវិធី asynchronous ដែលមានស្រាប់ក្នុង Python។

**វិធីទាំងអស់ក្នុង PyMT5 ជា async៖**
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

**ហេតុអ្វី async?**

- I/O មិនរារាំងសម្រាប់ការហៅ gRPC
- ដំណើរការល្អជាងពេលមានប្រតិបត្តិការច្រើន
- ដោះស្រាយទិន្នន័យ streaming បានល្អ
- លំនាំ Python ស្តង់ដារសម្រាប់ប្រតិបត្តិការបណ្តាញ

**ឯកសារ៖** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass
រចនាសម្ព័ន្ធទិន្នន័យមានទម្រង់របស់ Python។

**MT5Service ប្រើ dataclass សម្រាប់រចនាសម្ព័ន្ធទិន្នន័យស្អាត៖**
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

**អត្ថប្រយោជន៍៖**

- type hint សម្រាប់ autocomplete របស់ IDE
- ចូលគុណលក្ខណៈស្អាត (គ្មានកូនសោ dict)
- `__repr__` និង `__eq__` ស្វ័យប្រវត្តិ
- មិនប្តូរបានជាមួយ `frozen=True`

---

### Async generator
វិធី Python សម្រាប់ stream ទិន្នន័យ asynchronous។

**វិធី streaming ត្រឡប់ async generator៖**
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

**ច្បាប់សំខាន់៖**

- ប្រើ `async for` ដើម្បីទទួលទិន្នន័យ
- generator ឈប់ដោយខ្លួនឯងពេលអ្នក break
- មិនត្រូវការសម្អាតដោយដៃ
- អាចប្រើ `async with` សម្រាប់ streaming ក្នុងវិសាលភាព

**ឧទាហរណ៍ជាមួយ timeout៖**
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

### ➕ Property
គុណលក្ខណៈគណនារបស់ Python ដែលមើលទៅដូចវាលសាមញ្ញ។

**MT5Sugar ប្រើ property សម្រាប់ចូលភ្លាម៖**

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

**អត្ថប្រយោជន៍៖**

- វាក្យសម្ព័ន្ធស្អាតជាង
- មើលទៅដូចការចូលគុណលក្ខណៈ
- នៅតែ async ខាងក្នុង
- ល្អសម្រាប់ script ខ្លី

---

### Context manager
លំនាំ Python សម្រាប់សម្អាតធនធានដោយស្វ័យប្រវត្តិ។

**MT5Sugar គាំទ្រ async with៖**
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

**ហេតុអ្វី context manager?**

- រចនាសម្ព័ន្ធកូដស្អាតជាង
- លំនាំ Python ស្តង់ដារ
- ការប្រើធនធានក្នុងវិសាលភាព

**សំខាន់៖ ត្រូវសម្អាតដោយដៃ**

ហៅ `await account.disconnect()` ពេលធ្វើរួច។ វាបិទការតភ្ជាប់ gRPC អចិន្ត្រៃយ៍ (`account.channel`) ហើយដោះធនធាន៖

- បិទការតភ្ជាប់ gRPC អចិន្ត្រៃយ៍
- ដោះធនធានបណ្តាញ
- ការពារការលេចការតភ្ជាប់
- ជៀសកំហុស DEADLINE_EXCEEDED ពេលចេញ

បើគ្មាន `disconnect()` ការតភ្ជាប់នៅបើក ហើយអាចលេចធនធាន ឬកំហុសពេលបិទកម្មវិធី។

**លំនាំណែនាំជាមួយការសម្អាតត្រឹមត្រូវ៖**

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

## 📦 គំនិតបច្ចេកទេស

### ការបង្គត់តម្លៃ និងបរិមាណដោយស្វ័យប្រវត្តិ
ការកែប៉ារ៉ាម៉ែត្រជួញឱ្យត្រូវតម្រូវការ broker ដោយស្វ័យប្រវត្តិ។

**អ្វីដែលត្រូវបានបង្គត់៖**

- **បរិមាណ៖** បង្គត់ទៅជំហានបរិមាណរបស់ broker (ឧ. 0.01 lot)
- **តម្លៃ៖** បង្គត់ទៅទំហំ tick/ខ្ទង់របស់និមិត្តសញ្ញា (ឧ. 5 ខ្ទង់ទសភាគសម្រាប់ EURUSD)
- **Stop Loss / Take Profit៖** កែតាមភាពជាក់លាក់និមិត្តសញ្ញា

**កន្លែង៖** terminal MT5 ខ្លួនឯងបង្គត់តម្លៃ និងបរិមាណ (ទាំង MT5Service និង MT5Sugar ទទួលបានផលនេះ)

**ឧទាហរណ៍៖**
```python
# You pass: volume=0.0234
# Terminal normalizes to: volume=0.02 (if broker's step is 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**បង្គត់ដោយដៃបើត្រូវការ៖**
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

### ការគណនាបរិមាណតាមហានិភ័យ

គណនាទំហំទីតាំងតាមចំនួនលុយដែលហានិភ័យ ជំនួសទំហំ lot ថេរ។

**រូបមន្ត៖** `volume = risk_amount / (stop_loss_pips * pip_value)`

**ប៉ារ៉ាម៉ែត្រ៖**

- `risk_amount` — ចំនួនដុល្លារដែលអ្នកព្រមហានិភ័យ (ឧ. $50)
- `stop_loss_pips` — ចម្ងាយដល់ SL គិតជា pip (ឧ. 20 pip)
- លទ្ធផល៖ ទំហំ lot ដែលហានិភ័យពិតប្រាកដ $50 បើ SL ត្រូវ

**វិធី (MT5Sugar)៖**

```python
# Calculate volume for given risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% risk with 50 pip SL

# Buy with risk-based calculation
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**ករណីប្រើ៖** ការគ្រប់គ្រងហានិភ័យដូចគ្នាពេញពាណិជ្ជកម្មទាំងអស់។

---

### Point ធៀប Pip
**Point៖** ចលនាតម្លៃតូចបំផុតរបស់និមិត្តសញ្ញា (1 tick)។

**Pip៖** ឯកតា forex ប្រពៃណី (0.0001 សម្រាប់គូភាគច្រើន)។

**ទំនាក់ទំនង៖**

- **broker 5 ខ្ទង់៖** 1 pip = 10 point (EURUSD៖ 1.10000 ទៅ 1.10010 = 1 pip)
- **broker 3 ខ្ទង់៖** 1 pip = 1 point (USDJPY៖ 110.00 ទៅ 110.01 = 1 pip)

**ក្នុង PyMT5៖** API ទាំងអស់ប្រើ **point** ដើម្បីឱ្យដូចគ្នា។

**ការបម្លែង៖**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Get point size
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 for 5-digit broker

# Convert pips to points
pips = 20
points = pips * 10  # For 5-digit pairs
```

**ហេតុអ្វី point?** វាប្រើបានគ្រប់ឧបករណ៍ (forex, លោហៈ, សន្ទស្សន៍, crypto)។

---

### វិធីគិតជា pip
វិធីងាយស្រួលដែលធ្វើការជាមួយ pip ជំនួស point សម្រាប់អ្នកជួញ forex។

**វិធី (MT5Sugar)៖**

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

**អត្ថប្រយោជន៍៖**

- SL/TP កំណត់ជា pip (ស៊ាំសម្រាប់អ្នកជួញ forex)
- បម្លែងទៅតម្លៃដោយស្វ័យប្រវត្តិ
- កំហុសតិចជាងការគណនាដោយដៃ

---

### Trailing stop

Stop Loss ថាមវន្តដែលដើរតាមតម្លៃក្នុងទិសចំណេញ។

**របៀបដំណើរការ៖**

1. ទីតាំងបើកជាមួយ SL ដំបូង
2. ពេលចំណេញដល់កម្រិត (ឧ. +40 pip)
3. SL ផ្លាស់ទៅ breakeven ឬល្អជាង
4. SL បន្តដើរតាមតម្លៃនៅចម្ងាយថេរ
5. ចាក់សោចំណេញពេលតម្លៃដើរតាមទិសល្អ

**ឧទាហរណ៍អនុវត្ត៖**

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

**ករណីប្រើ៖** ចាក់សោចំណេញលើទីផ្សារដែលមានទិស។

---

### Hedging
បើកទីតាំងផ្ទុយ ដើម្បីចាក់សោកម្រិតចំណេញ/ខាតបច្ចុប្បន្ន។

**របៀបដំណើរការ៖**

1. ទីតាំងចម្បងបើក (ឧ. BUY EURUSD 0.1 lot)
2. តម្លៃដើរប្រឆាំង (−50 pip)
3. hedge កើតឡើង៖ SELL EURUSD 0.1 lot
4. ទីតាំងសុទ្ធ = 0 (ខាតត្រូវបានចាក់សោនៅ −50 pip)

**គោលបំណង៖**

- ចាក់សោការខាត ជំនួសការបិទនៅ stop-loss
- ការពារទីតាំងពេលប្រែប្រួល/ព័ត៌មាន
- រង់ចាំឱកាសល្អជាងដើម្បីចេញ

**អនុវត្ត៖**
```python
# Main position
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... price moves against you ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Net position = 0, loss locked
```

**ការព្រមាន៖** មិនមែន broker/បទប្បញ្ញត្តិទាំងអស់អនុញ្ញាត hedging។ broker អាមេរិកជាធម្មតាមិនគាំទ្រ hedging។

---

### ពាក្យបញ្ជារង់ចាំ
ពាក្យបញ្ជាដែលប្រតិបត្តិដោយស្វ័យប្រវត្តិពេលតម្លៃដល់កម្រិតដែលកំណត់។

**ប្រភេទ៖**

- **BUY LIMIT៖** ទិញនៅតម្លៃ **ក្រោម** បច្ចុប្បន្ន (រំពឹងថាថយ រួចឡើង)
- **SELL LIMIT៖** លក់នៅតម្លៃ **លើ** បច្ចុប្បន្ន (រំពឹងថាឡើង រួចចុះ)
- **BUY STOP៖** ទិញនៅតម្លៃ **លើ** បច្ចុប្បន្ន (បំបែកឡើង)
- **SELL STOP៖** លក់នៅតម្លៃ **ក្រោម** បច្ចុប្បន្ន (បំបែកចុះ)

**វិធី (MT5Sugar)៖**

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

## 🔌 ពាក្យ gRPC និងពិធីការ

### gRPC

ក្របខ័ណ្ឌ RPC (Remote Procedure Call) ល្បឿនខ្ពស់ ដែលប្រើ HTTP/2។

**ក្នុង PyMT5៖**

- ស្រទាប់ MT5Account ផ្ញើសំណើ gRPC ទៅ terminal MT5
- terminal រត់ម៉ាស៊ីនមេ gRPC (កំណត់តាម gateway)
- លំនាំ Request/Response សម្រាប់ប្រតិបត្តិការទាំងអស់
- async/await សម្រាប់ការហៅមិនរារាំង

**ការរៀបការតភ្ជាប់៖**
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

**ឯកសារ៖** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers — ទ្រង់ទ្រាយទិន្នន័យរបស់ Google ដែលប្រើបានគ្រប់ភាសា។

**ក្នុង PyMT5៖**

- វិធី MT5Account ទាំងអស់ប្រើ protobuf Request/Response
- បង្កើតពីឯកសារ `.proto`
- បំប្លែងជាគោលពីរបានលឿន
- រចនាសម្ព័ន្ធសារមានប្រភេទសុវត្ថិភាព

**ឧទាហរណ៍៖**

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

**ទាំង MT5Account និង MT5Service ត្រឡប់ប្រភេទ Python ស្អាត (float, int, str) មិនមែនវត្ថុ protobuf។**

---

### ℹ️ កូដត្រឡប់

កូដត្រឡប់ protobuf ដែលបង្ហាញជោគជ័យ/បរាជ័យនៃប្រតិបត្តិការ។

**កូដញឹកញាប់៖**

- **10009** = ជោគជ័យ (TRADE_RETCODE_DONE)
- **10008** = ពាក្យបញ្ជារង់ចាំបានដាក់ (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = សំណើត្រូវបានបដិសេធ
- **10013** = សំណើមិនត្រឹមត្រូវ
- **10014** = បរិមាណមិនត្រឹមត្រូវ
- **10015** = តម្លៃមិនត្រឹមត្រូវ
- **10016** = stop មិនត្រឹមត្រូវ
- **10018** = ទីផ្សារបិទ
- **10019** = លុយមិនគ្រប់
- **10031** = គ្មានការតភ្ជាប់ទៅម៉ាស៊ីនមេជួញ

**ពិនិត្យ `returned_code` ជានិច្ចក្នុងប្រតិបត្តិការជួញ។**

**ឧទាហរណ៍៖**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Trade successful! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Not enough money")
else:
    print(f"Trade failed: code {result.returned_code}")
```

**ឯកសារ៖** [ឯកសារយោងកូដត្រឡប់](RETURN_CODES_REFERENCE.md)

---

### 📡 លំនាំ Streaming
ស្ទ្រីមទិន្នន័យពេលវេលាពិត ដោយប្រើ async generator។

**វិធី streaming៖**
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

**ច្បាប់សំខាន់៖**

- ប្រើ `async for` ដើម្បីទទួលស្ទ្រីម
- break ដើម្បីបញ្ឈប់ស្ទ្រីម (សម្អាតដោយស្វ័យប្រវត្តិ)
- មិនត្រូវការសម្អាតដោយដៃ
- អាចប្រើ `asyncio.timeout` សម្រាប់កំណត់ពេល (Python 3.11+)

**ជាមួយ timeout៖**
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

**ឯកសារ៖** [ការគ្រប់គ្រង gRPC stream](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ ពាក្យជួញ

### ពាក្យជួញមូលដ្ឋាន

គំនិតជួញស្នូលដែលអ្នកជួញគ្រប់រូបត្រូវយល់ មុនធ្វើការជាមួយ MT5។

| ពាក្យ | ការពិពណ៌នា | ឧទាហរណ៍ / លម្អិត |
|------|-------------|-------------------|
| **Bid** | តម្លៃដែល broker **ទិញ** ពីអ្នក (អ្នក **លក់** នៅ Bid) | EURUSD Bid៖ 1.10000 |
| **Ask** | តម្លៃដែល broker **លក់** ឱ្យអ្នក (អ្នក **ទិញ** នៅ Ask) | EURUSD Ask៖ 1.10002 |
| **Spread** | ភាពខុសគ្នារវាង Ask និង Bid (កម្រៃ broker) | Ask 1.10002 − Bid 1.10000 = spread 2 pip |
| **Long / Buy** | បើកទីតាំង BUY (ចំណេញពេលតម្លៃឡើង) | ទិញ EURUSD នៅ 1.10000 បិទនៅ 1.10050 = ចំណេញ +50 pip |
| **Short / Sell** | បើកទីតាំង SELL (ចំណេញពេលតម្លៃចុះ) | លក់ EURUSD នៅ 1.10000 បិទនៅ 1.09950 = ចំណេញ +50 pip |
| **ទីតាំង** | ពាណិជ្ជកម្មបើក (BUY ឬ SELL) ដែលអាចចំណេញ ឬខាត | BUY 0.1 lot EURUSD នៅ 1.10000 (កំពុងចំណេញ +$50) |
| **ពាក្យបញ្ជា** | បញ្ជាឱ្យបើកទីតាំង | ពាក្យបញ្ជាទីផ្សារ (ភ្លាម), ពាក្យបញ្ជារង់ចាំ (នៅតម្លៃជាក់លាក់) |
| **ពាក្យបញ្ជាទីផ្សារ** | ពាក្យបញ្ជាដែលប្រតិបត្តិភ្លាមតាមតម្លៃបច្ចុប្បន្ន | BUY EURUSD តាមតម្លៃ Ask បច្ចុប្បន្ន |
| **ពាក្យបញ្ជារង់ចាំ** | ពាក្យបញ្ជាដែលកើតឡើងដោយស្វ័យប្រវត្តិពេលតម្លៃដល់កម្រិត | BUY LIMIT នៅ 1.09950 (ពេលតម្លៃចុះដល់កម្រិតនោះ) |
| **Lot / បរិមាណ** | ទំហំទីតាំង (1 lot = 100,000 ឯកតារូបិយប័ណ្ណមូលដ្ឋាន) | 0.01 lot = 1,000 ឯកតា (micro lot) |
| **Stop Loss (SL)** | កម្រិតតម្លៃសម្រាប់ចេញដោយស្វ័យប្រវត្តិដើម្បីកំណត់ការខាត | SL នៅ 1.09950 កំណត់ការខាតនៅ 50 pip |
| **Take Profit (TP)** | កម្រិតតម្លៃសម្រាប់ចេញដោយស្វ័យប្រវត្តិដើម្បីយកចំណេញ | TP នៅ 1.10050 ចាក់សោចំណេញ 50 pip |
| **Pip** | ឯកតាស្តង់ដារនៃចលនាតម្លៃ (0.0001 សម្រាប់ forex ភាគច្រើន) | EURUSD៖ 1.10000 ទៅ 1.10001 = 1 pip |
| **Point** | ចលនាតម្លៃតូចបំផុត (1 tick) | broker 5 ខ្ទង់៖ 1 pip = 10 point |
| **Leverage** | ដើមទុនខ្ចីពី broker (ឧ. 1:100) | ជាមួយ 1:100 អ្នកគ្រប់គ្រង $100,000 ដោយ margin $1,000 |
| **Margin** | លុយដែលចាក់សោជាទ្រព្យធានាសម្រាប់ទីតាំងបើក | បើក 1 lot EURUSD leverage 1:100 = margin $1,000 |
| **Free margin** | លុយដែលនៅសល់សម្រាប់បើកទីតាំងថ្មី | សមតុល្យ $10,000 − margin $1,000 = free margin $9,000 |
| **Balance** | លុយគណនីដោយមិនរាប់ទីតាំងបើក | ប្រាក់ដាក់ដំបូង + ចំណេញ/ខាតនៃពាណិជ្ជកម្មដែលបានបិទ |
| **Equity** | តម្លៃគណនីបច្ចុប្បន្ន (Balance ± ចំណេញ/ខាតអណ្តែត) | សមតុល្យ $10,000 + ចំណេញអណ្តែត $500 = equity $10,500 |
| **P/L អណ្តែត** | ចំណេញ/ខាតមិនទាន់សម្រេចនៃទីតាំងបើក | ទីតាំងកំពុងចំណេញ +$50 (មិនទាន់បិទ) |
| **កម្រិត margin** | សមាមាត្រ equity ទៅ margin (%) | equity $10,500 / margin $1,000 = 1050% |
| **Margin call** | ការព្រមានពេលកម្រិត margin ចុះក្រោមកម្រិត | broker ព្រមាននៅកម្រិត margin 100% |
| **Stop out** | ការបិទទីតាំងដោយបង្ខំពេលកម្រិត margin ទាបខ្លាំង | broker បិទទីតាំងនៅកម្រិត margin 50% |
| **Drawdown** | ការធ្លាក់ពីកំពូលសមតុល្យ/equity | កំពូល $11,000 ទៅបច្ចុប្បន្ន $10,000 = drawdown $1,000 (9.09%) |
| **Slippage** | ភាពខុសគ្នារវាងតម្លៃរំពឹង និងតម្លៃដែលបានប្រតិបត្តិ | ស្នើ 1.10000 ប្រតិបត្តិនៅ 1.10003 = slippage 3 pip |

**សំខាន់សម្រាប់ការប្រើ API៖**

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

### ចំនួនហានិភ័យ
ចំនួនដុល្លារដែលអ្នកព្រមហានិភ័យ បើ Stop Loss ត្រូវ។

**ឧទាហរណ៍៖** ហានិភ័យ $50 ក្នុងមួយពាណិជ្ជកម្ម មានន័យថាបើ SL ត្រូវ អ្នកខាតពិតប្រាកដ $50។

**ប្រើក្នុង៖**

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
ផ្លាស់ Stop Loss ទៅតម្លៃចូល ដើម្បីលុបហានិភ័យ។

**ឧទាហរណ៍៖**

- ចូល៖ BUY នៅ 1.10000
- តម្លៃឡើងដល់ 1.10050 (ចំណេញ +50 pip)
- ផ្លាស់ SL ពី 1.09950 ទៅ 1.10000 (breakeven)
- ឥឡូវគ្មានហានិភ័យ៖ ករណីអាក្រក់បំផុត = breakeven

**អនុវត្ត៖**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid trading
យុទ្ធសាស្ត្រដាក់ពាក្យបញ្ជារង់ចាំច្រើន នៅចន្លោះស្មើគ្នាខាងលើ និងខាងក្រោមតម្លៃបច្ចុប្បន្ន។

**របៀបដំណើរការ៖**

1. ដាក់ពាក្យបញ្ជា Buy Limit ក្រោមតម្លៃបច្ចុប្បន្ន (ឧ. រៀងរាល់ 20 pip)
2. ដាក់ពាក្យបញ្ជា Sell Limit លើតម្លៃបច្ចុប្បន្ន (ឧ. រៀងរាល់ 20 pip)
3. ពេលតម្លៃយោល ពាក្យបញ្ជាកើតឡើង ហើយបិទនៅ TP
4. ដំណើរការល្អបំផុតក្នុងទីផ្សារចល័តក្នុងជួរ

**ឧទាហរណ៍៖**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**អនុវត្ត៖**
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

**ការព្រមាន៖** ការប្រែប្រួលខ្ពស់អាចធ្វើឱ្យពាក្យបញ្ជាច្រើនកើតឡើង ហើយបង្កើនការប៉ះពាល់។

---

### Scalping
យុទ្ធសាស្ត្រជួញលឿន ចំណេញតូច (5–25 pip) និង stop ជិត (10–20 pip)។

**លក្ខណៈ៖**

- ពេលកាន់ខ្លីណាស់ (វិនាទី–នាទី)
- អត្រាឈ្នះខ្ពស់ ចំណេញតូចក្នុងមួយពាណិជ្ជកម្ម
- ហានិភ័យ:រង្វាន់ ជាធម្មតា 1:1 ដល់ 1:2
- ត្រូវការ spread ទាប

**អនុវត្ត៖**
```python
# Scalp with 10 pip SL, 15 pip TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### ជួញតាមព័ត៌មាន
ដាក់ពាក្យបញ្ជាទាំងសងខាងនៃតម្លៃ មុនព្រឹត្តិការណ៍ព័ត៌មានធំ។

**របៀបដំណើរការ៖**

1. មុនព័ត៌មាន៖ ដាក់ Buy Stop ខាងលើ + Sell Stop ខាងក្រោម
2. ព័ត៌មានចេញ៖ តម្លៃបំបែកទិសមួយ
3. ពាក្យបញ្ជាមួយកើតឡើង បោះបង់មួយទៀត
4. ចាប់ការកើនឡើងនៃការប្រែប្រួល

**ឧទាហរណ៍៖**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**អនុវត្ត៖**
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

**ការព្រមាន៖** slippage ពេលព័ត៌មានអាចធ្វើឱ្យពាក្យបញ្ជាទាំងពីរកើតឡើង។

---

### ដែនកំណត់បរិមាណ
ការរឹតត្បិតរបស់ broker លើទំហំទីតាំង។

**យកតាម៖**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**ប្រើសម្រាប់៖** ការផ្ទៀងផ្ទាត់បរិមាណ។

**ការផ្ទៀងផ្ទាត់៖**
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

## 🔑 ពាក្យការកំណត់

### settings.json

ឧទាហរណ៍អានការកំណត់ពី **`examples/0_common/settings.json`** — JSON ធម្មតាដែលផ្ទុកដោយ `load_settings()` ក្នុង `examples/0_common/demo_helpers.py`។ គម្រោងនេះគ្មានស្រទាប់ `.env` / អថេរបរិស្ថាន។

**វាល៖**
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

- **ចាំបាច់** (ផ្ទៀងផ្ទាត់ដោយ `load_settings()`)៖ `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`។
- **ជាជម្រើស៖** `api_key` — បើគ្មាន វាយកអថេរបរិស្ថាន `MRPC_API_KEY` រួចធ្លាក់ទៅ `"TRIAL"`។
- `host`, `port` និង `test_volume` ទុកសម្រាប់យោង ប៉ុន្តែ **មិន** ត្រូវបានអានដោយ `load_settings()` / `create_and_connect_mt5()`។

`grpc_server` គឺអាសយដ្ឋាន gateway MetaRPC។ `mt_cluster` គឺឈ្មោះម៉ាស៊ីនមេ MT5 ដែលបញ្ជូនទៅ `connect_by_server_name()`។

**ការប្រើ៖**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # reads settings.json
account = await create_and_connect_mt5(config)  # builds MT5Account, then connect_by_server_name(server_name=config["mt_cluster"])
```

**ការព្រមាន៖** `settings.json` ផ្ទុកព័ត៌មានចូលពិត — កុំដាក់វាក្នុង git (បន្ថែមទៅ `.gitignore`)។

---

## ពាក្យឆ្លងសមាសធាតុ

### ប្រតិបត្តិការជាក្រុម
ប្រតិបត្តិសកម្មភាពលើទីតាំង/ពាក្យបញ្ជាច្រើនក្នុងពេលតែមួយ។

**វិធី (MT5Sugar)៖**
```python
# Close all positions
count = await sugar.close_all_positions()          # All positions
count = await sugar.close_all_positions("EURUSD")  # By symbol only
```

**កំណត់សម្គាល់៖** ដើម្បីលុបពាក្យបញ្ជារង់ចាំ ប្រើវិធីកម្រិត MT5Service ឬ MT5Account។

**ករណីប្រើ៖** ចេញបន្ទាន់, សម្អាតចុងវគ្គ, កំណត់យុទ្ធសាស្ត្រឡើងវិញ។

---

### 📝 សំណួរប្រវត្តិ
យកពាក្យបញ្ជា និងទីតាំងកន្លងមកសម្រាប់វិភាគ។

**វិធី (MT5Account)៖**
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

**ករណីប្រើ៖** វិភាគលទ្ធផល, កំណត់ហេតុជួញ, ផ្ទៀងផ្ទាត់យុទ្ធសាស្ត្រ។

---

### គម្រោងសិក្សា

ឧទាហរណ៍ និងជំនួយ PyMT5 ជាសម្ភារៈសិក្សា និងការបង្ហាញ API មិនមែនប្រព័ន្ធជួញផលិតកម្ម។

**អត្ថន័យ៖**

- សិក្សាកូដ និងលំនាំ (បាន)
- កែតាមតម្រូវការ (បាន)
- សាកលើគណនី demo (បាន)
- ប្រើជាគំរូសម្រាប់សង់យុទ្ធសាស្ត្រ (បាន)
- កុំប្រើដូចដែលមានជាមួយលុយពិត (មិនបាន)
- កុំរំពឹងការគ្រប់គ្រងហានិភ័យកម្រិតផលិតកម្ម (មិនបាន)
- កុំរំពឹងការដោះស្រាយកំហុសពេញសម្រាប់ករណីគែមទាំងអស់ (មិនបាន)

**ចងចាំ៖** ទាំងនេះជាឧទាហរណ៍សិក្សា មិនមែនប្រព័ន្ធផលិតកម្មដែលបានសាកឱ្យច្បាស់។

---

## លំនាំជាក់លាក់ Python

### ការដោះស្រាយ exception
យន្តការដោះស្រាយកំហុសរបស់ Python សម្រាប់កំហុស API។

**exception ផ្ទាល់ខ្លួន៖**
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

**កំហុសប្រតិបត្តិការជួញ៖**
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

### Type hint
ការវាយប្រភេទស្ថិតិជាជម្រើសរបស់ Python សម្រាប់ IDE ល្អជាង។

**កូដ PyMT5 ទាំងអស់ប្រើ type hint៖**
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

**អត្ថប្រយោជន៍៖**

- autocomplete របស់ IDE
- ពិនិត្យប្រភេទស្ថិតិ (mypy)
- ឯកសារល្អជាង
- ចាប់កំហុសមុនពេលរត់

---

### 🧱 Enum
ប្រភេទរាប់របស់ Python សម្រាប់ថេរមានឈ្មោះ។

**PyMT5 ប្រើ enum ជំនួសលេខគ្មានឈ្មោះ៖**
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

**ឯកសារ៖** [ឯកសារយោងការប្រើ ENUM](ENUMS_USAGE_REFERENCE.md)

---

## មើលផងដែរ

- **[ទិដ្ឋភាពទូទៅសំខាន់ MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — ឯកសារយោង API កម្រិតទាបពេញ
- **[ទិដ្ឋភាពទូទៅ API MT5Service](../MT5Service/MT5Service.Overview.md)** — API wrapper កម្រិតកណ្តាល
- **[ឯកសារយោង API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — Sugar API កម្រិតខ្ពស់
- **[ការគ្រប់គ្រង gRPC stream](GRPC_STREAM_MANAGEMENT.md)** — មគ្គុទេសក៍ subscription streaming
- **[ឯកសារយោងកូដត្រឡប់](RETURN_CODES_REFERENCE.md)** — ឯកសារយោងកូដត្រឡប់ពេញ
- **[មគ្គុទេសក៍ User Code Sandbox](USERCODE_SANDBOX_GUIDE.md)** — របៀបសរសេរកូដផ្ទាល់ខ្លួន
- **[គម្រោងដំបូងរបស់អ្នក](Your_First_Project.md)** — ការរៀប និងចាប់ផ្តើមរហ័ស
- **[ឯកសារយោងការប្រើ ENUM](ENUMS_USAGE_REFERENCE.md)** — enum ទាំងអស់ដែលមាន
- **[មគ្គុទេសក៍ Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)** — រុករកប្រភេទ protobuf

---

«ជួញដោយសុវត្ថិភាព សរសេរកូដឱ្យស្អាត ហើយសូមឱ្យអនុគមន៍ async របស់អ្នក await ដោយរលូនជានិច្ច។»
