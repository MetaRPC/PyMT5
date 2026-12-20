# PyMT5 சொற்களஞ்சியம்

> திட்டத்தில் பயன்படுத்தப்படும் குறிப்பிட்ட சொற்களும் கருத்துகளும். PyMT5 கட்டமைப்பு, கூறுகள், வர்த்தகத் தானியக்கம் தொடர்பான சொற்கள் இந்தச் சொற்களஞ்சியத்தில் விளக்கப்பட்டுள்ளன.

---

## 🏗️ கட்டமைப்பு தொடர்பான சொற்கள்

### மூன்று அடுக்கு கட்டமைப்பு

PyMT5 மூன்று அடுக்குகளாக அமைந்துள்ளது. ஒவ்வொரு அடுக்கும் வெவ்வேறு அளவிலான கட்டுப்பாட்டை வழங்குகிறது:

- **Tier 1 (MT5Account):** MT5 terminal-உடனான கீழ்நிலை gRPC தொடர்பு.
- **Tier 2 (MT5Service):** Python-இன் அடிப்படை வகைகளையும் `dataclass` வகைகளையும் வழங்கும் இடைநிலைச் செயல்முறைகள்.
- **Tier 3 (MT5Sugar):** முன்வரையறுக்கப்பட்ட முறைகளுடன் கூடிய மேல்நிலை வசதியான method-கள்.

---

### MT5Account

**🔹 Tier 1 — கீழ்நிலை API**

gRPC வழியாக MT5 terminal-ஐ நேரடியாக அணுக உதவும் கீழ்நிலை அடுக்கு.

**முக்கிய அம்சங்கள்:**

- MT5 terminal-க்கு raw gRPC call-கள்.
- தானியங்கி reconnect வசதியுடன் நிலையான இணைப்பு.
- protobuf Request/Response object-களுடன் வேலை செய்கிறது.
- முழுக் கட்டுப்பாடு; அதற்கேற்ப அதிக சிக்கலும் உண்டு.
- MT5 செயல்பாடுகள் அனைத்தையும் கையாளும் **43 async method-கள்**.
- protobuf Data object-களைத் திருப்பும்.
- exponential backoff உடன் தானியங்கி reconnect.
- UUID மூலம் session-களை அடையாளம் கண்டு நிர்வகித்தல்.

**எப்போது பயன்படுத்தலாம்:** நுணுக்கமான கட்டுப்பாடு, தனிப்பயன் ஒருங்கிணைப்பு அல்லது சொந்த wrapper உருவாக்கம் தேவைப்படும் மேம்பட்ட பயன்பாடுகளுக்கு.

**கோப்பு:** `package/MetaRpcMT5/mt5_account.py` (சுமார் 1900 வரிகள்) — `MetaRpcMT5` வெளியிடும் class.

**ஆவணங்கள்:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 — Wrapper API**

Protobuf தரவை வழக்கமான Python வகைகளுக்கு மாற்றித் தரும் நடுநிலை அடுக்கு. இதன் செயல்முறைகளை எளிய உள்ளீடுகளுடன் அழைக்கலாம்.

**முக்கிய அம்சங்கள்:**

- தெளிவான Python type-களைத் திருப்பும் (float, int, str, datetime).
- protobuf `.data` wrapper-களிலிருந்து தரவைத் தானாகப் பிரித்தெடுக்கும்.
- Timestamp-ஐ datetime object-ஆக மாற்றும்.
- proto-விலிருந்து Python அடிப்படை type அல்லது dataclass-ஆக மாற்றும்.
- எளிமையான method பெயர்கள்.
- தானியங்கி சீராக்கம் இல்லை (precision-ஐ நீங்களே கட்டுப்படுத்தலாம்).
- பொதுவான பயன்பாடுகளுக்கான **37 method-கள்**.
- MT5Sugar பயன்படுத்தும் இடைநிலை அடுக்காகச் செயல்படுகிறது.

**பயன்பாட்டு மதிப்பு:**

- ✅ **அதிகம் பயன்படும் 11 method-கள்** — பல RPC call-களை ஒருங்கிணைத்தல், சிக்கலான protobuf தரவைப் பிரித்தெடுத்தல், datetime மாற்றங்கள்.

- ⚪ **குறைந்த அல்லது மதிப்பில்லாத 25 method-கள்** — நேரடி pass-through அல்லது ஒற்றை field-ஐ எளிதாகப் பிரித்தெடுத்தல்.

**எப்போது பயன்படுத்தலாம்:** Sugar-ஐவிட அதிகக் கட்டுப்பாடும் MT5Account-ஐவிடக் குறைந்த சிக்கலும் தேவைப்படும் தனிப்பயன் strategy-களை உருவாக்கும்போது.

**கோப்பு:** `src/pymt5/mt5_service.py` (1200-க்கும் மேற்பட்ட வரிகள்).

**ஆவணங்கள்:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 — எளிய பயன்பாட்டு API**

பொதுவான வர்த்தகச் செயல்பாடுகளுக்கான மேல்நிலை API.

**முக்கிய அம்சங்கள்:**

- property-களைப் பயன்படுத்தி உடனடியாக அணுகலாம் (`await sugar.balance`).
- Context manager ஆதரவு (`async with MT5Sugar(service) as sugar`).
- magic number-களுக்குப் பதிலாக enum-கள் (`Period.TODAY`, `OrderType.BUY`).
- பொருத்தமான default-களுடன் ஒருங்கிணைந்த method-கள்.
- ஒரே வரியில் செய்யக்கூடிய செயல்பாடுகள்.
- எல்லா இடங்களிலும் type hint-கள்.
- எளிய API; edge case-களையும் கையாளும்.
- 95% பயன்பாடுகளுக்கான **சிறந்த தொடக்க இடம்**.
- **62 method-கள் + 7 property-கள் = மொத்தம் 69**.

**முக்கிய வசதிகள்:**

- `buy_market(symbol, volume)` — ஒரே வரியில் position திறக்கலாம்.
- `calculate_position_size(symbol, risk_percent, sl_pips)` — risk அடிப்படையில் volume-ஐத் தானாகக் கணக்கிடும்.
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — pips-இல் SL/TP அமைத்து position திறக்கும்.
- `get_balance()`, `get_equity()` — account தகவல்களுக்கான async method-கள்.
- `close_all_positions()` — அவசரமாக எல்லா position-களையும் மூடும்.

**எப்போது பயன்படுத்தலாம்:** விரைவான மேம்பாடு, prototype, எளிய strategy, சுருக்கமான script போன்றவற்றுக்கு.

**கோப்பு:** `src/pymt5/mt5_sugar.py` (2100-க்கும் மேற்பட்ட வரிகள்)

**ஆவணங்கள்:** [MT5Sugar அறிமுகம்](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python-க்கான கருத்துகள்

### Async/Await முறை
Python-இல் உள்ளமைந்துள்ள asynchronous programming முறை.

**PyMT5-இன் எல்லா method-களும் async முறையில் இயங்கும்:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # உருவாக்கி இணைக்கவும்
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # எல்லா async செயல்பாடுகளுக்கும் 'await' பயன்படுத்த வேண்டும்
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# async function-ஐ இயக்குதல்
asyncio.run(main())
```

**Async ஏன்?**

- gRPC call-களுக்கு non-blocking I/O கிடைக்கும்.
- பல செயல்பாடுகளைச் செய்யும்போது சிறந்த செயல்திறன் கிடைக்கும்.
- Streaming தரவைத் திறமையாகக் கையாளலாம்.
- Network செயல்பாடுகளுக்கு இது Python-இல் வழக்கமான முறை.

**ஆவணங்கள்:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass-கள்
தரவை ஒழுங்கமைத்து வைத்திருக்க Python வழங்கும் அமைப்புகள்.

**தரவைத் தெளிவாக அமைக்க MT5Service, dataclass-களைப் பயன்படுத்துகிறது:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Account login எண்
    balance: float                                  # Account இருப்பு
    equity: float                                   # Equity (இருப்பு + மிதக்கும் P&L)
    user_name: str                                  # வாடிக்கையாளர் பெயர்
    leverage: int                                   # Account leverage (எ.கா., 100)
    trade_mode: Any                                 # Trading முறை (demo/real/contest)
    company_name: str                               # Broker நிறுவனத்தின் பெயர்
    currency: str                                   # Deposit currency
    server_time: Optional[datetime]                 # Server நேரம்
    utc_timezone_shift_minutes: int                 # UTC நேர மண்டல வேறுபாடு
    credit: float                                   # கடன் வசதி
    margin: float                                   # பயன்படுத்திய margin
    free_margin: float                              # பயன்படுத்தக் கிடைக்கும் margin
    margin_level: float                             # Margin level %
    profit: float                                   # மிதக்கும் P&L

# பயன்பாடு
summary = await service.get_account_summary()
print(f"இருப்பு: {summary.balance}")  # Attribute-ஐ நேரடியாக அணுகலாம்
print(f"நேரம்: {summary.server_time}")  # ஏற்கெனவே datetime object ஆக உள்ளது
```

**நன்மைகள்:**

- IDE autocomplete-க்கான type hint-கள்.
- dict key-கள் இல்லாமல் attribute-களை நேரடியாக அணுகலாம்.
- `__repr__`, `__eq__` தானாக உருவாக்கப்படும்.
- `frozen=True` அமைத்தால் மாற்ற முடியாத object ஆகும்.

---

### Async generator-கள்
Python-இல் data-ஐ asynchronous முறையில் stream செய்யும் வழி.

**Streaming method-கள் async generator-களைத் திருப்பும்:**
```python
# Streaming method async generator-ஐத் திருப்பும்
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"விற்பனை விலை (BID): {tick.bid}, Ask: {tick.ask}")
    print(f"நேரம்: {tick.time}")

    # தேவையான நேரத்தில் loop-ஐ நிறுத்தலாம்
    if some_condition:
        break

# loop முடிந்ததும் resource தானாக cleanup செய்யப்படும்
```

**முக்கிய விதிகள்:**

- Data-ஐப் பெற `async for` பயன்படுத்துங்கள்.
- `break` செய்ததும் generator தானாக நிற்கும்.
- கையால் cleanup செய்ய வேண்டியதில்லை.
- வரையறுக்கப்பட்ட scope-இல் streaming செய்ய `async with` பயன்படுத்தலாம்.

**Timeout உடன் எடுத்துக்காட்டு:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("செயலாக்க நேரம் முடிந்தது")
```

---

### ➕ Property-கள்
சாதாரண field-களைப் போலத் தோன்றும், கணக்கிட்டு வழங்கப்படும் Python attribute-கள்.

**உடனடியாக அணுக MT5Sugar property-களை வழங்குகிறது:**

```python
# Property-களை அழைக்க parentheses தேவையில்லை!
balance = await sugar.balance       # Not sugar.get_balance()
equity = await sugar.equity         # sugar.get_equity() என்று அழைக்க வேண்டாம்
margin = await sugar.margin         # sugar.get_margin() என்று அழைக்க வேண்டாம்
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# இவை அனைத்தும் async property-கள்
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**நன்மைகள்:**

- எளிய syntax.
- Attribute அணுகுவதைப் போலவே இருக்கும்.
- உள்ளே async முறையிலேயே செயல்படும்.
- விரைவான script-களுக்கு ஏற்றது.

---

### Context manager-கள்
Resource-களைத் தானாக cleanup செய்ய Python வழங்கும் முறை.

**MT5Sugar, `async with`-ஐ ஆதரிக்கிறது:**
```python
# முழு stack-ஐ உருவாக்குதல்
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

# Context manager வழியாக Sugar-ஐப் பயன்படுத்துதல்
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# வேலை முடிந்ததும் cleanup செய்தல்
await account.disconnect()
```

**Context manager-களை ஏன் பயன்படுத்த வேண்டும்?**

- Code அமைப்பு தெளிவாக இருக்கும்.
- Python-இல் வழக்கமான முறை.
- Resource-களை வரையறுக்கப்பட்ட scope-இல் பயன்படுத்தலாம்.

**முக்கியம்: cleanup-ஐக் கையால் செய்ய வேண்டும்**

வேலை முடிந்ததும் `await account.disconnect()` அழைக்கவும். இது தொடர்ந்து திறந்திருக்கும் gRPC இணைப்பை (`account.channel`) மூடி, resource-களை விடுவிக்கும்:

- தொடர்ந்து திறந்திருக்கும் gRPC இணைப்பை மூடும்.
- Network resource-களை விடுவிக்கும்.
- இணைப்புகள் திறந்தே தங்குவதைத் தடுக்கும்.
- வெளியேறும்போது DEADLINE_EXCEEDED பிழை வராமல் தவிர்க்கும்.

`disconnect()` அழைக்காவிட்டால் இணைப்பு திறந்தே இருக்கும்; இதனால் resource வீணாகலாம் அல்லது program முடிவடையும்போது பிழைகள் ஏற்படலாம்.

**Cleanup சரியாகச் செய்யப் பரிந்துரைக்கப்படும் முறை:**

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

    # உங்கள் செயல்பாட்டை இங்கே செய்யுங்கள்
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # முடிவில் எப்போதும் cleanup செய்யவும்
```

---

## 📦 தொழில்நுட்பக் கருத்துகள்

### தானியங்கி சீராக்கம்
Broker தேவைகளுக்கு ஏற்ப trading parameter-களைத் தானாகச் சரிசெய்தல்.

**எவை சீராக்கப்படுகின்றன:**

- **Volume:** Broker-இன் volume step-க்கு ஏற்ப வட்டமிடப்படும் (எ.கா., 0.01 lot).
- **விலை:** Symbol-இன் tick size அல்லது decimal இலக்கங்களுக்கு ஏற்ப வட்டமிடப்படும் (எ.கா., EURUSD-க்கு 5 decimal இடங்கள்).
- **Stop Loss / Take Profit:** Symbol-இன் துல்லிய அளவுக்கு ஏற்ப மாற்றப்படும்.

**எங்கு:** MT5 terminal-தான் சீராக்கத்தைச் செய்கிறது; MT5Service, MT5Sugar இரண்டும் இதனால் பயனடைகின்றன.

**எடுத்துக்காட்டு:**
```python
# நீங்கள் வழங்குவது: volume=0.0234
# Broker-இன் step 0.01 என்றால் terminal இதை volume=0.02 எனச் சீராக்கும்
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**தேவையெனில் கையால் சீராக்குதல்:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Volume step-ஐப் பெறுதல்
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Step-க்கு ஏற்ப வட்டமிடுதல்
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# முடிவு: 0.02

# விலையைச் சீராக்க symbol-இன் decimal இலக்கங்களைப் பெறுதல்
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# குறிப்பிட்ட decimal இலக்கங்களுக்கு விலையை வட்டமிடுதல்
price = 1.09876543
normalized_price = round(price, digits)
# முடிவு: 1.09877 (5 decimal இலக்கங்களைப் பயன்படுத்தும் broker-க்கு)
```

---

### Risk அடிப்படையில் volume கணக்கிடுதல்

நிலையான lot அளவுக்குப் பதிலாக, dollar-இல் ஏற்க விரும்பும் risk அடிப்படையில் position அளவைக் கணக்கிடுதல்.

**சூத்திரம்:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parameter-கள்:**

- `risk_amount` — நீங்கள் risk செய்யத் தயாராக உள்ள dollar தொகை (எ.கா., $50).
- `stop_loss_pips` — SL வரையிலான தூரம், pips-இல் (எ.கா., 20 pips).
- முடிவு: SL எட்டப்பட்டால் சரியாக $50 risk ஆகும் lot அளவு.

**MT5Sugar method-கள்:**

```python
# கொடுக்கப்பட்ட risk-க்கான volume-ஐக் கணக்கிடுதல்
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 50-pip SL உடன் 2% risk

# Risk அடிப்படையிலான கணக்கீட்டுடன் வாங்குதல்
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**பயன்பாடு:** எல்லா வர்த்தகங்களிலும் risk-ஐ ஒரே மாதிரியாக நிர்வகிக்கலாம்.

---

### Point மற்றும் Pip
**Point:** ஒரு symbol-இல் விலை நகரும் மிகச் சிறிய அளவு (1 tick).

**Pip:** Forex-இல் வழக்கமாகப் பயன்படுத்தப்படும் விலை அலகு (பெரும்பாலான pair-களுக்கு 0.0001).

**இவற்றின் தொடர்பு:**

- **5 தசம இலக்க விலைகள்:** 1 pip = 10 points (EURUSD: 1.10000 முதல் 1.10010 வரை = 1 pip).
- **3 தசம இலக்க விலைகள்:** 1 pip = 10 points (USDJPY: 110.000 முதல் 110.010 வரை = 1 pip).

**PyMT5-இல்:** ஒரே சீரான முறையைப் பின்பற்ற எல்லா API-களும் **point**-ஐப் பயன்படுத்துகின்றன.

**மாற்றிக் கணக்கிடுதல்:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Point அளவைப் பெறுதல்
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# 5 decimal இலக்க broker-க்கு point = 0.00001

# Pip-ஐ point-ஆக மாற்றுதல்
pips = 20
points = pips * 10  # For 5-digit pairs
```

**Point-ஐ ஏன் பயன்படுத்துகிறோம்?** Forex, metal, index, crypto என எல்லா instrument-களுக்கும் இதைப் பயன்படுத்தலாம்.

---

### Pip அடிப்படையிலான method-கள்
Forex வர்த்தகர்களுக்கு வசதியாக, point-களுக்குப் பதிலாக pip-களைப் பயன்படுத்தும் method-கள்.

**MT5Sugar method-கள்:**

```python
# Pips-இல் SL/TP அமைத்த market order-கள்
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# இதற்குப் பதிலாக alias-ஐயும் பயன்படுத்தலாம்:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# இதற்குப் பதிலாக alias-ஐயும் பயன்படுத்தலாம்:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pips-இல் SL/TP உடன் pending order-கள் (நேரடி விலை மதிப்பு தேவை)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**நன்மைகள்:**

- Forex வர்த்தகர்களுக்கு ஏற்கெனவே பரிச்சயமான pip-களில் SL/TP அமைக்கலாம்.
- விலையாகத் தானாக மாற்றப்படும்.
- கையால் கணக்கிடுவதைவிடப் பிழைகள் குறையும்.

---

### Trailing Stop

லாபம் கிடைக்கும் திசையில் விலையைப் பின்தொடரும் மாறும் Stop Loss.

**செயல்படும் விதம்:**

1. Position ஆரம்ப SL-உடன் திறக்கப்படும்.
2. லாபம் நிர்ணயித்த அளவை எட்டும் (எ.கா., +40 pips).
3. SL, breakeven நிலைக்கோ அதைவிடச் சாதகமான நிலைக்கோ நகரும்.
4. நிர்ணயித்த இடைவெளியில் SL விலையைத் தொடர்ந்து நகரும்.
5. விலை சாதகமாக நகரும்போது கிடைத்த லாபத்தைப் பாதுகாக்கும்.

**செயல்படுத்தும் எடுத்துக்காட்டு:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # லாபத்தைச் சரிபார்க்க position-ஐப் பெறுதல்
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollar
    trailing_distance_pips = 20  # 20 pip

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # 5 decimal இலக்க broker-க்கு

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # BUY position-இல் SL-ஐ மேலே மட்டுமே நகர்த்தவும்
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**பயன்பாடு:** தெளிவான போக்கில் நகரும் சந்தையில் லாபத்தைப் பாதுகாக்கலாம்.

---

### Hedging
தற்போதைய லாபம் அல்லது இழப்பு நிலையை அப்படியே வைத்திருக்க எதிர்திசையில் position திறத்தல்.

**செயல்படும் விதம்:**

1. முதன்மை position திறக்கப்படுகிறது (எ.கா., BUY EURUSD 0.1 lot).
2. விலை உங்களுக்கு எதிராக நகர்கிறது (-50 pips).
3. Hedge திறக்கப்படுகிறது: SELL EURUSD 0.1 lot.
4. Net position = 0 (இழப்பு -50 pips அளவில் நிலைநிறுத்தப்படுகிறது).

**பயன்பாடு:**

- Stop-loss-இல் மூடுவதற்குப் பதிலாக இழப்பை நிலைநிறுத்தலாம்.
- விலை ஏற்ற இறக்கம் அல்லது செய்தி நிகழ்வின்போது position-ஐப் பாதுகாக்கலாம்.
- வெளியேறச் சிறந்த வாய்ப்பு வரும் வரை காத்திருக்கலாம்.

**செயல்படுத்துதல்:**
```python
# முதன்மை position
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... விலை உங்களுக்கு எதிராக நகர்கிறது ...

# எதிர்திசை position
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Net position = 0; இழப்பு நிலைநிறுத்தப்பட்டது
```

**எச்சரிக்கை:** எல்லா broker-களும் அல்லது ஒழுங்குமுறைகளும் hedging-ஐ அனுமதிப்பதில்லை. பொதுவாக அமெரிக்க broker-கள் இதை ஆதரிக்காது.

---

### நிலுவையில் உள்ள order
விலை குறிப்பிட்ட அளவை எட்டும்போது தானாக நிறைவேறும் order.

**வகைகள்:**

- **BUY LIMIT:** தற்போதைய விலைக்குக் கீழே வாங்குதல் (விலை சற்று குறைந்து, பின்னர் உயரும் என எதிர்பார்த்தல்).
- **SELL LIMIT:** தற்போதைய விலைக்கு மேலே விற்றல் (விலை உயர்ந்து, பின்னர் குறையும் என எதிர்பார்த்தல்).
- **BUY STOP:** தற்போதைய விலைக்கு மேலே வாங்குதல் (மேல்நோக்கிய breakout எதிர்பார்த்தல்).
- **SELL STOP:** தற்போதைய விலைக்குக் கீழே விற்றல் (கீழ்நோக்கிய breakout எதிர்பார்த்தல்).

**MT5Sugar method-கள்:**

```python
# SL/TP இல்லாமல் Buy Limit இடுதல்
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# SL/TP உடன் Buy Limit இடுதல்
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# SL/TP இல்லாமல் Sell Stop இடுதல்
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# SL/TP உடன் Sell Stop (இதற்கென தனி method இல்லை; sell_stop பயன்படுத்தி பின்னர் மாற்றவும்)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC மற்றும் protocol தொடர்பான சொற்கள்

### gRPC

HTTP/2-ஐப் பயன்படுத்தும், உயர் செயல்திறன் கொண்ட RPC (Remote Procedure Call) framework.

**PyMT5-இல்:**

- MT5Account அடுக்கு gRPC கோரிக்கைகளை MT5 terminal-க்கு அனுப்பும்.
- Terminal-இல் gRPC server இயங்கும் (gateway வழியாக அமைக்கப்படுகிறது).
- எல்லா செயல்பாடுகளுக்கும் Request/Response முறை பயன்படுத்தப்படுகிறது.
- Blocking ஆகாமல் call செய்ய async/await பயன்படுகிறது.

**இணைப்பை அமைத்தல்:**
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

**ஆவணங்கள்:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers என்பது தரவைப் பரிமாறத் தேவையான வடிவத்துக்கு மாற்றும் முறை. Google உருவாக்கிய இந்த வடிவத்தைப் பல நிரலாக்க மொழிகளில் பயன்படுத்தலாம்.

**PyMT5-இல்:**

- MT5Account method-கள் அனைத்தும் protobuf Request/Response-ஐப் பயன்படுத்துகின்றன.
- `.proto` கோப்புகளிலிருந்து உருவாக்கப்படுகின்றன.
- Binary தரவைத் திறமையாக serialize செய்கிறது.
- Type-safe message structure-கள்.

**எடுத்துக்காட்டு:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account layer — protobuf response-இலிருந்து தேவையான மதிப்பை உள்ளேயே பிரித்தெடுக்கிறது
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# float-ஐத் திருப்பும் (எ.கா., 10000.0)
# குறிப்பு: திருப்புவதற்கு முன் method, res.data.requested_value-ஐ உள்ளே பிரித்தெடுக்கிறது

# MT5Service layer — அதே முடிவு; method பெயர் மட்டும் வேறு
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# float-ஐத் திருப்பும் (எ.கா., 10000.0)
```

இந்த எடுத்துக்காட்டில் இரு அழைப்புகளும் Python `float` மதிப்பை வழங்குகின்றன. `MT5Account.account_info_double()` protobuf பதிலிலிருந்து அந்த மதிப்பைப் பிரித்தெடுக்கிறது. மற்ற கீழ்நிலை அழைப்புகளில், திரும்பும் வகை அந்தச் செயல்முறையைப் பொறுத்தது.

---

### ℹ️ Return code-கள்

செயல்பாடு வெற்றியடைந்ததா அல்லது தோல்வியடைந்ததா என்பதைக் காட்டும் protobuf return code-கள்.

**பொதுவான code-கள்:**

- **10009** = வெற்றி (TRADE_RETCODE_DONE)
- **10008** = Pending order இடப்பட்டது (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Request நிராகரிக்கப்பட்டது
- **10013** = தவறான request
- **10014** = தவறான volume
- **10015** = தவறான விலை
- **10016** = தவறான stop மதிப்புகள்
- **10018** = Market மூடப்பட்டுள்ளது
- **10019** = பணம் போதவில்லை
- **10031** = Trading server-உடன் இணைப்பு இல்லை

**Trading operation-களில் returned_code-ஐ எப்போதும் சரிபார்க்கவும்.**

**எடுத்துக்காட்டு:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"வர்த்தகம் வெற்றி! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("பணம் போதவில்லை")
else:
    print(f"வர்த்தகம் தோல்வியடைந்தது: code {result.returned_code}")
```

**ஆவணம்:** [Return code-களுக்கான குறிப்பு](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming முறை
Async generator-களைப் பயன்படுத்தி தரவை நேரடியாக stream செய்தல்.

**Streaming method-கள்:**
```python
# Tick தரவை stream செய்தல்
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"விற்பனை விலை (BID): {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Resource தானாக cleanup செய்யப்படும்

# வர்த்தக நிகழ்வுகளை stream செய்தல்
async for trade_data in account.on_trade():
    print(f"வகை: {trade_data.type}")
    if trade_data.event_data:
        print(f"புதிய order-கள்: {len(trade_data.event_data.new_orders)}")

# Position லாபத்தை stream செய்தல் (ஒவ்வொரு 500ms-க்கும் poll செய்கிறது)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**முக்கிய விதிகள்:**

- Stream-இலிருந்து தரவைப் பெற `async for` பயன்படுத்துங்கள்.
- Stream-ஐ நிறுத்த `break` செய்யுங்கள் (cleanup தானாக நடைபெறும்).
- கையால் cleanup செய்ய வேண்டியதில்லை.
- நேர வரம்புக்கு `asyncio.timeout` பயன்படுத்தலாம் (Python 3.11+).

**Timeout உடன்:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # அதிகபட்சம் 60 வினாடிகள்
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 அல்லது அதற்கு முந்தைய பதிப்புகள் — asyncio.wait_for பயன்படுத்தவும்
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**ஆவணம்:** [gRPC Stream மேலாண்மை](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ வர்த்தகச் சொற்கள்

### அடிப்படை வர்த்தகச் சொற்கள்

MT5-இல் வேலை செய்வதற்கு முன் ஒவ்வொரு வர்த்தகரும் புரிந்துகொள்ள வேண்டிய அடிப்படைக் கருத்துகள்.

| சொல் | விளக்கம் | எடுத்துக்காட்டு / விவரம் |
|------|-------------|-------------------|
| **Bid** | Broker உங்களிடமிருந்து **வாங்கும்** விலை (நீங்கள் Bid விலையில் **விற்கிறீர்கள்**) | EURUSD விற்கும் விலை (Bid) 1.10000 |
| **Ask** | நீங்கள் வாங்குவதற்குத் தரகர் குறிப்பிடும் விலை | EURUSD வாங்கும் விலை (Ask) 1.10002 |
| **Spread** | Ask விலைக்கும் Bid விலைக்கும் இடையிலான வித்தியாசம் | Ask 1.10002 − Bid 1.10000 = 0.00002 விலை இடைவெளி (0.2 pip) |
| **Long / Buy** | BUY position திறத்தல் (விலை உயர்ந்தால் லாபம்) | EURUSD-ஐ 1.10000-இல் வாங்கி, 1.10050-இல் மூடினால் = +50 pips லாபம் |
| **Short / Sell** | SELL position திறத்தல் (விலை குறைந்தால் லாபம்) | EURUSD-ஐ 1.10000-இல் விற்று, 1.09950-இல் மூடினால் = +50 pips லாபம் |
| **Position** | லாபமோ இழப்போ தரக்கூடிய திறந்த BUY அல்லது SELL வர்த்தகம் | EURUSD-இல் 1.10000 விலையில் BUY 0.1 lot (தற்போதைய லாபம் +$50) |
| **Order** | Position திறப்பதற்கான கட்டளை | Market Order (உடனடி), நிலுவையில் உள்ள order (குறிப்பிட்ட விலையில்) |
| **Market Order** | தற்போதைய விலையில் உடனடியாக நிறைவேறும் order | தற்போதைய Ask விலையில் BUY EURUSD |
| **நிலுவையில் உள்ள order** | விலை குறிப்பிட்ட அளவை எட்டும்போது தானாகச் செயல்படும் order | 1.09950-இல் BUY LIMIT (விலை அந்த அளவுக்குக் குறையும்போது) |
| **Lot / Volume** | Position அளவு (1 lot = அடிப்படை currency-யின் 100,000 அலகுகள்) | 0.01 lot = 1,000 அலகுகள் (micro lot) |
| **Stop Loss (SL)** | இழப்பைக் கட்டுப்படுத்த தானாக வெளியேறும் விலை | 1.09950-இல் SL அமைத்தால் இழப்பு 50 pips-ஆகக் கட்டுப்படும் |
| **Take Profit (TP)** | இலக்கு லாபம் கிடைத்ததும் தானாக வெளியேறும் விலை | 1.10050-இல் TP அமைத்தால் 50 pips லாபம் உறுதியாகும் |
| **Pip** | விலை நகர்வை அளக்கும் வழக்கமான அலகு (பெரும்பாலான forex pair-களுக்கு 0.0001) | EURUSD: 1.10000-இலிருந்து 1.10001 வரை = 1 pip |
| **Point** | விலை நகரும் மிகச் சிறிய அளவு (1 tick) | 5 decimal இலக்க broker-இல்: 1 pip = 10 points |
| **Leverage** | Broker வழங்கும் கடன் மூலதனம் (எ.கா., 1:100) | 1:100 leverage-இல் $1,000 margin வைத்து $100,000 மதிப்பைக் கட்டுப்படுத்தலாம் |
| **Margin** | திறந்த position-களுக்காகப் பிணையாக ஒதுக்கப்படும் நிதி | 1:100 leverage-இல் EURUSD 1 lot திறக்க $1,000 margin தேவை |
| **Free Margin** | புதிய வர்த்தக நிலையைத் திறக்கக் கிடைக்கும் நிதி | Equity $10,000 − பயன்படுத்திய மார்ஜின் $1,000 = கிடைக்கும் மார்ஜின் $9,000 |
| **Balance** | திறந்த position-களைக் கணக்கில் கொள்ளாத account நிதி | ஆரம்ப deposit + மூடிய வர்த்தகங்களின் லாபம்/இழப்பு |
| **Equity** | தற்போதைய account மதிப்பு (Balance +/- மிதக்கும் லாபம்/இழப்பு) | Balance $10,000 + மிதக்கும் லாபம் $500 = Equity $10,500 |
| **Floating P/L** | திறந்த position-களின் இன்னும் உறுதியாகாத லாபம்/இழப்பு | தற்போது +$50 லாபத்தில் உள்ள, இன்னும் மூடப்படாத position |
| **Margin Level** | பயன்படுத்திய மார்ஜினில் equity எத்தனை சதவீதம் என்பதைக் குறிக்கும் | Equity $10,500 ÷ பயன்படுத்திய மார்ஜின் $1,000 × 100 = 1050% |
| **Margin Call** | Margin Level வரம்புக்குக் கீழே குறையும்போது வரும் எச்சரிக்கை | Margin Level 100%-ஆகும்போது broker எச்சரிக்கும் |
| **Stop Out** | Margin Level மிகவும் குறையும்போது position-களை கட்டாயமாக மூடுதல் | Margin Level 50%-ஆகும்போது broker position-களை மூடும் |
| **Drawdown** | உச்ச balance/equity-யிலிருந்து ஏற்பட்ட சரிவு | உச்சம் $11,000; இப்போது $10,000 = $1,000 drawdown (9.09%) |
| **Slippage** | எதிர்பார்த்த விலைக்கும் நிறைவேற்றப்பட்ட விலைக்கும் உள்ள வித்தியாசம் | 1.10000 கோரப்பட்டது; 1.10003-இல் நிறைவேறியது = 3 pips slippage |

**API-ஐப் பயன்படுத்தும்போது முக்கியமானவை:**

```python
# விலைகளைப் பெறுதல்
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Account நிலையைப் பெறுதல்
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Position திறத்தல்
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Position மூடுதல்
await sugar.close_position(buy_ticket)

# SL/TP-ஐ மாற்றுதல்
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk தொகை
Stop Loss எட்டப்பட்டால் இழக்கத் தயாராக உள்ள dollar தொகை.

**எடுத்துக்காட்டு:** ஒவ்வொரு வர்த்தகத்திலும் $50 risk எனில், SL எட்டும்போது சரியாக $50 இழப்பீர்கள்.

**பயன்பாடு:**

```python
# 50-pip SL உடன் 2% risk-க்கான volume-ஐக் கணக்கிடுதல்
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Risk அடிப்படையிலான கணக்கீட்டுடன் திறத்தல்
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Balance-இன் சரியாக 2%-ஐ risk செய்தல்
```

---

### Breakeven
Risk-ஐ நீக்க Stop Loss-ஐ நுழைவு விலைக்கு நகர்த்துதல்.

**எடுத்துக்காட்டு:**

- நுழைவு: 1.10000-இல் BUY.
- விலை 1.10050-க்கு உயர்கிறது (+50 pips லாபம்).
- SL-ஐ 1.09950-இலிருந்து 1.10000-க்கு நகர்த்துங்கள் (breakeven).
- இப்போது risk இல்லை: மோசமான முடிவிலும் breakeven-இல் முடியும்.

**செயல்படுத்துதல்:**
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
தற்போதைய விலைக்கு மேலேயும் கீழேயும் ஒரே இடைவெளியில் பல pending order-களை இடும் strategy.

**செயல்படும் விதம்:**

1. தற்போதைய விலைக்குக் கீழே Buy Limit order-களை இடுங்கள் (எ.கா., ஒவ்வொரு 20 pips இடைவெளியிலும்).
2. தற்போதைய விலைக்கு மேலே Sell Limit order-களை இடுங்கள் (எ.கா., ஒவ்வொரு 20 pips இடைவெளியிலும்).
3. விலை ஏறி இறங்கும்போது order-கள் செயல்பட்டு, TP-இல் மூடப்படும்.
4. விலை ஒரு வரம்புக்குள் நகரும் சந்தைகளில் சிறப்பாகச் செயல்படும்.

**எடுத்துக்காட்டு:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**செயல்படுத்துதல்:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # pips-ஐ points-ஆக மாற்றுதல்

    # Ask விலைக்குக் கீழே Buy Limit
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Bid விலைக்கு மேலே Sell Limit
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**எச்சரிக்கை:** அதிக விலை ஏற்ற இறக்கம் பல order-களைச் செயல்படுத்தி, உங்கள் risk exposure-ஐ அதிகரிக்கலாம்.

---

### Scalping
குறைந்த லாப இலக்கு (5–25 pips), குறுகிய stop (10–20 pips) கொண்டு வேகமாக வர்த்தகம் செய்யும் strategy.

**அம்சங்கள்:**

- Position-ஐ சில வினாடிகள் அல்லது நிமிடங்கள் மட்டுமே வைத்திருப்பது.
- வெற்றி விகிதம் அதிகம்; ஒவ்வொரு வர்த்தகத்திலும் லாபம் குறைவு.
- பொதுவாக Risk:Reward விகிதம் 1:1 முதல் 1:2 வரை இருக்கும்.
- குறைந்த spread தேவை.

**செயல்படுத்துதல்:**
```python
# 10-pip SL, 15-pip TP உடன் scalp செய்தல்
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### செய்தி அடிப்படையிலான trading
முக்கிய செய்தி வெளியாகும் முன் விலையின் இருபுறமும் order-களை இடுதல்.

**செயல்படும் விதம்:**

1. செய்தி வெளியாகும் முன்: மேலே Buy Stop, கீழே Sell Stop இடுங்கள்.
2. செய்தி வெளியானதும்: விலை ஒரு திசையில் வேகமாக நகரும்.
3. ஒரு order செயல்பட்டதும் மற்றொன்றை ரத்து செய்யுங்கள்.
4. விலை ஏற்ற இறக்கத்திலிருந்து லாபம் பெறுங்கள்.

**எடுத்துக்காட்டு:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**செயல்படுத்துதல்:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... செய்தி வெளியாகும் வரை காத்திருங்கள் ...

# குறிப்பு: MT5Sugar-இல் delete_order method இல்லை.
# Pending order-களை ரத்து செய்ய MT5Service அல்லது MT5Account method-களைப் பயன்படுத்தவும்.
```

**எச்சரிக்கை:** செய்தி வெளியாகும்போது ஏற்படும் slippage, இரண்டு order-களையும் செயல்படுத்திவிடலாம்.

---

### Volume வரம்புகள்
Position அளவுக்கு broker விதிக்கும் கட்டுப்பாடுகள்.

**பின்வருமாறு பெறலாம்:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**பயன்பாடு:** Volume சரிபார்ப்பு.

**சரிபார்த்தல்:**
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

    # Step-க்கு ஏற்ப வட்டமிடுதல்
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Configuration தொடர்பான சொற்கள்

### settings.json

எடுத்துக்காட்டுகள் தங்கள் அமைப்புகளை **`examples/0_common/settings.json`** கோப்பிலிருந்து பெறுகின்றன. `examples/0_common/demo_helpers.py`-இல் உள்ள `load_settings()` அந்தக் கோப்பை JSON ஆகப் படிக்கிறது. `.env` கோப்புகள் அல்லது சூழல் மாறிகளைச் செயலாக்க, எடுத்துக்காட்டுகளுக்குத் தனி அமைப்பு அடுக்கு கிடையாது.

**Field-கள்:**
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

- **கட்டாயம்** (`load_settings()` சரிபார்க்கும்): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **விருப்பத்திற்குரியது:** `api_key` — முதலில் `MRPC_API_KEY` environment variable-ஐப் பயன்படுத்தும்; அது இல்லையெனில் `"TRIAL"` பயன்படுத்தும்.
- `host`, `port`, `test_volume` ஆகியவை குறிப்புக்காக உள்ளன; `load_settings()` / `create_and_connect_mt5()` இவற்றை வாசிப்பதில்லை.

`grpc_server` என்பது MetaRPC gateway முகவரி; `mt_cluster` என்பது `connect_by_server_name()`-க்கு வழங்கப்படும் MT5 server பெயர்.

**பயன்பாடு:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # settings.json-ஐ வாசிக்கிறது
account = await create_and_connect_mt5(config)  # MT5Account உருவாக்கி connect_by_server_name(server_name=config["mt_cluster"]) அழைக்கிறது
```

**எச்சரிக்கை:** `settings.json`-இல் உண்மையான login விவரங்கள் உள்ளன. இதை git-இல் சேர்க்காதீர்கள்; `.gitignore`-இல் குறிப்பிடுங்கள்.

---

## கூறுகளுக்கிடையிலான சொற்கள்

### Batch செயல்பாடுகள்
பல position அல்லது order-களில் ஒரே நேரத்தில் செயலைச் செய்தல்.

**MT5Sugar method-கள்:**
```python
# எல்லா position-களையும் மூடுதல்
count = await sugar.close_all_positions()          # எல்லா position-களும்
count = await sugar.close_all_positions("EURUSD")  # இந்த symbol-இன் position-கள் மட்டும்
```

**குறிப்பு:** நிலுவை ஆர்டர்களை ரத்து செய்ய MT5Service அல்லது MT5Account அடுக்கின் செயல்முறைகளைப் பயன்படுத்துங்கள்.

**பயன்பாடு:** அவசரமாக வெளியேறுதல், session முடிவில் cleanup செய்தல், strategy-ஐ மீட்டமைத்தல்.

---

### 📝 History query-கள்
ஆய்வுக்காக முந்தைய order மற்றும் position விவரங்களைப் பெறுதல்.

**MT5Account method-கள்:**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Order history-ஐப் பெறுதல்
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Position history-ஐப் பெறுதல்
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**பயன்பாடு:** செயல்திறன் பகுப்பாய்வு, வர்த்தகப் பதிவு, strategy சரிபார்ப்பு.

---

### கற்றல் நோக்கத் திட்டம்

PyMT5 எடுத்துக்காட்டுகளும் helper-களும் கற்றல் பொருட்களும் API விளக்கங்களும் மட்டுமே; இவை production வர்த்தக அமைப்புகள் **அல்ல**.

**இதன் பொருள்:**

- Code மற்றும் அணுகுமுறைகளைக் கற்றுக்கொள்ளலாம் (ஆம்).
- உங்கள் தேவைக்கேற்ப மாற்றலாம் (ஆம்).
- Demo account-இல் சோதிக்கலாம் (ஆம்).
- உங்கள் strategy-களை உருவாக்க template-ஆகப் பயன்படுத்தலாம் (ஆம்).
- மாற்றமின்றி உண்மைப் பணத்தில் பயன்படுத்தக் கூடாது (இல்லை).
- Production தரத்திலான risk மேலாண்மை இருக்கும் என எதிர்பார்க்க வேண்டாம் (இல்லை).
- எல்லா edge case-களுக்கும் சரியான error handling இருக்கும் என எதிர்பார்க்க வேண்டாம் (இல்லை).

**நினைவில் கொள்ளுங்கள்:** இவை கற்றலுக்கான எடுத்துக்காட்டுகள். Production பயன்பாட்டிற்காக இவை முழுமையாகச் சோதிக்கப்படவில்லை.

---

## Python-க்கான வடிவங்கள்

### Exception கையாளுதல்
API பிழைகளை கையாள Python வழங்கும் முறை.

**தனிப்பயன் exception-கள்:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"இணைப்பு தோல்வியடைந்தது: {e}")
except ApiExceptionMT5 as e:
    print(f"API பிழை: {e}")
```

**Trading operation பிழைகள்:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Position திறக்கப்பட்டது: ticket {ticket}")
except RuntimeError as e:
    # returned_code != 10009 என்றால் MT5Sugar, RuntimeError எழுப்பும்
    print(f"வர்த்தகம் தோல்வியடைந்தது: {e}")
except Exception as e:
    print(f"எதிர்பாராத பிழை: {e}")
```

---

### Type hint-கள்
IDE ஆதரவை மேம்படுத்த உதவும் Python-இன் விருப்ப static typing.

**PyMT5 code முழுவதும் type hint-கள் பயன்படுத்தப்படுகின்றன:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Account இருப்பைப் பெறுதல்."""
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
    """தற்போதைய market விலையில் BUY position திறத்தல்.

    Returns:
        int: Ticket எண்
    """
    pass
```

**நன்மைகள்:**

- IDE-இல் தானாக நிறைவு செய்யும் வசதி.
- Static type சரிபார்ப்பு (mypy).
- தெளிவான ஆவணம்.
- இயக்குவதற்கு முன்பே பிழைகளைக் கண்டறியலாம்.

---

### 🧱 Enum-கள்
பெயரிடப்பட்ட constant-களை வரையறுக்க Python வழங்கும் enumeration type-கள்.

**Magic number-களுக்குப் பதிலாக PyMT5 enum-களைப் பயன்படுத்துகிறது:**
```python
# MT5Sugar enum-கள்
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enum-கள்
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Magic number-களுக்குப் பதிலாக
order_type = OrderType.BUY  # 0 அல்ல
period = Period.TODAY       # 0 அல்ல

# Symbol property-கள்
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # 1 அல்ல
)

# Account property-கள்
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # 0 அல்ல
)
```

**ஆவணம்:** [Enum பயன்பாட்டுக் குறிப்பு](ENUMS_USAGE_REFERENCE.md)

---

## தொடர்புடைய பக்கங்கள்

- **[MT5Account Master overview](../MT5Account/MT5Account.Master.Overview.md)** — கீழ்நிலை API-க்கான முழுக் குறிப்பு.
- **[MT5Service API overview](../MT5Service/MT5Service.Overview.md)** — நடுநிலை wrapper API.
- **[MT5Sugar API குறிப்பு](../MT5Sugar/MT5Sugar.Master.Overview.md)** — மேல்நிலை Sugar API.
- **[gRPC Stream மேலாண்மை](GRPC_STREAM_MANAGEMENT.md)** — streaming subscription-களுக்கான வழிகாட்டி.
- **[Return code-களுக்கான குறிப்பு](RETURN_CODES_REFERENCE.md)** — return code-களின் முழுப் பட்டியல்.
- **[User Code Sandbox வழிகாட்டி](USERCODE_SANDBOX_GUIDE.md)** — தனிப்பயன் code எழுதுவது எப்படி.
- **[உங்கள் முதல் திட்டம்](Your_First_Project.md)** — அமைப்பும் விரைவுத் தொடக்கமும்.
- **[Enum பயன்பாட்டுக் குறிப்பு](ENUMS_USAGE_REFERENCE.md)** — கிடைக்கும் enum-கள் அனைத்தும்.
- **[Protobuf Inspector வழிகாட்டி](PROTOBUF_INSPECTOR_GUIDE.md)** — protobuf type-களை ஆராயுங்கள்.

---

"பாதுகாப்பாக வர்த்தகம் செய்யுங்கள், தெளிவான code எழுதுங்கள்; உங்கள் async function-கள் எப்போதும் சரியாக await ஆகட்டும்."
