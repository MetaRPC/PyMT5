

# PyMT5 গ্লসারি

PyMT5 প্রজেক্টের নিজস্ব পরিভাষা ও ধারণাসমূহ। এই গ্লসারিতে সম্পূর্ণ কোডবেসজুড়ে ব্যবহৃত PyMT5-এর আর্কিটেকচার, কম্পোনেন্ট এবং ট্রেডিং অটোমেশন-সংক্রান্ত পরিভাষাগুলো তুলে ধরা হয়েছে।

---

## 🏗️ আর্কিটেকচার-সংক্রান্ত পরিভাষা

### তিন-স্তরবিশিষ্ট আর্কিটেকচার (Three-Tier Architecture)

PyMT5-এর মূল ডিজাইন প্যাটার্ন, যেখানে তিনটি abstraction level রয়েছে:

- **Tier 1 (MT5Account):** MT5 টার্মিনালের সঙ্গে Low-level gRPC যোগাযোগ।
- **Tier 2 (MT5Service):** Dataclass এবং Python type ব্যবহার করে তৈরি Wrapper method।
- **Tier 3 (MT5Sugar):** আগে থেকে তৈরি ব্যবহারিক প্যাটার্নসহ High-level convenience method।

---

### MT5Account

**🔹 ধাপ ১ - Low-Level API**

এই বেস লেয়ারটি gRPC প্রোটোকলের মাধ্যমে MT5 টার্মিনালে সরাসরি অ্যাক্সেস প্রদান করে।

**প্রধান বৈশিষ্ট্য:**

- MT5 টার্মিনালে সরাসরি Raw gRPC call।
- সংযোগ বিচ্ছিন্ন হলেও স্বয়ংক্রিয়ভাবে পুনঃসংযোগের ব্যবস্থা।
- Protobuf Request/Response object নিয়ে কাজ করে।
- সম্পূর্ণ নিয়ন্ত্রণের সুবিধা, তবে সর্বোচ্চ জটিলতা।
- **৪৩টি async method**, যা MT5-এর সব ধরনের অপারেশন কভার করে।
- Protobuf Data object রিটার্ন করে।
- Exponential Backoff ব্যবহার করে স্বয়ংক্রিয় পুনঃসংযোগ।
- UUID tracking-সহ Session Management।

**কখন ব্যবহার করবেন:** অভিজ্ঞ ব্যবহারকারীদের জন্য, যাদের সূক্ষ্ম পর্যায়ে নিয়ন্ত্রণ, কাস্টম ইন্টিগ্রেশন অথবা নিজস্ব Wrapper তৈরি করার প্রয়োজন রয়েছে।

**অবস্থান:** `package/MetaRpcMT5/mt5_account.py` (প্রায় ১৯০০ লাইন) — `MetaRpcMT5` থেকে Export করা Class।

**ডকুমেন্টেশন:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)

---

### MT5Service

**🔸 Tier 2 - Wrappers API**

এটি মধ্যবর্তী স্তর, যা Protobuf-এর জটিলতা ছাড়াই সহজ Method Signature প্রদান করে।

**প্রধান বৈশিষ্ট্য:**

- সাধারণ Python type রিটার্ন করে (`float`, `int`, `str`, `datetime`)।
- Protobuf-এর `.data` Wrapper স্বয়ংক্রিয়ভাবে Unpack করে।
- `Timestamp`-কে `datetime` object-এ রূপান্তর করে।
- Type Conversion (proto থেকে Python primitive/dataclass-এ রূপান্তর)।
- সহজ ও সংক্ষিপ্ত Method Name।
- স্বয়ংক্রিয় Normalization করে না (Precision আপনার নিয়ন্ত্রণে থাকে)।
- সাধারণ ব্যবহারের জন্য **৩৭টি Method**।
- প্রধান উদ্দেশ্য: MT5Sugar-এর জন্য Architectural Middleware Layer হিসেবে কাজ করা।

**মেথডগুলোর উপযোগিতা (Value Distribution):**

- ✅ **১১টি HIGH/VERY HIGH value method** — একাধিক RPC Call একত্র করে, জটিল Protobuf Unpacking এবং Datetime Conversion সম্পন্ন করে।
- ⚪ **২৫টি NONE/LOW value method** — সরাসরি পাস করে দেয়, অথবা নির্দিষ্ট একটি field বের করে।

**কখন ব্যবহার করবেন:** এমন Custom Strategy তৈরি করার সময়, যেখানে MT5Sugar-এর তুলনায় বেশি নিয়ন্ত্রণ প্রয়োজন, কিন্তু MT5Account-এর সম্পূর্ণ জটিলতা প্রয়োজন নেই।

**অবস্থান:** `src/pymt5/mt5_service.py` (১২০০+ লাইন)।

**ডকুমেন্টেশন:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)

---

### MT5Sugar

**🔺 Tier 3 - Convenience API**

সাধারণ ট্রেডিং অপারেশনগুলোর জন্য High-level API।

**প্রধান বৈশিষ্ট্য:**

- তাৎক্ষণিক অ্যাক্সেসের জন্য Property (`await sugar.balance`)।
- Context Manager Support (`async with MT5Sugar(service) as sugar`)।
- Magic Number-এর পরিবর্তে Enum (`Period.TODAY`, `OrderType.BUY`)।
- Smart Default-সহ Unified Method।
- এক লাইনে অপারেশন সম্পন্ন করার সুবিধা।
- সর্বত্র Type Hint ব্যবহার করা হয়েছে।
- সবচেয়ে সহজ API, যা Edge Case-গুলোও সামলে নেয়।
- **৯৫% ব্যবহারের ক্ষেত্রে শুরু করার জন্য সবচেয়ে উপযুক্ত স্তর।**
- **৬২টি Method + ৭টি Property = মোট ৬৯টি।**

**প্রধান সুবিধা:**

- `buy_market(symbol, volume)` — এক লাইনে একটি Position Open করুন।
- `calculate_position_size(symbol, risk_percent, sl_pips)` — নির্ধারিত Risk অনুযায়ী স্বয়ংক্রিয়ভাবে Volume হিসাব করুন।
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — Pip অনুযায়ী SL/TP নির্ধারণ করে Position Open করুন।
- `get_balance()`, `get_equity()` — অ্যাকাউন্টের তথ্য পাওয়ার জন্য Async Method।
- `close_all_positions()` — জরুরি অবস্থায় সব Position বন্ধ করুন।

**কখন ব্যবহার করবেন:** দ্রুত Development, Prototyping, সাধারণ Strategy এবং ছোট Script তৈরির ক্ষেত্রে।

**অবস্থান:** `src/pymt5/mt5_sugar.py` (২১০০+ লাইন)।

**ডকুমেন্টেশন:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)

---

## 🧩 Python-নির্দিষ্ট ধারণা

### Async/Await প্যাটার্ন

Python-এর বিল্ট-ইন Asynchronous Programming Model।

**PyMT5-এর সব Method Async:**

```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2


async def main():
    # Account তৈরি করুন এবং সংযোগ স্থাপন করুন
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # সব Async Operation-এর জন্য 'await' ব্যবহার করতে হবে
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()


# Async Function চালান
asyncio.run(main())
```

**কেন Async ব্যবহার করা হয়?**

- gRPC Call-এর জন্য Non-blocking I/O নিশ্চিত করে।
- একাধিক Operation একসঙ্গে পরিচালনার ক্ষেত্রে ভালো Performance দেয়।
- Streaming Data দক্ষতার সঙ্গে পরিচালনা করতে পারে।
- Network Operation-এর জন্য Python-এর প্রচলিত Standard Pattern।

**ডকুমেন্টেশন:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass

Python-এর Structured Data Container।

**MT5Service পরিচ্ছন্ন Data Structure তৈরির জন্য Dataclass ব্যবহার করে:**

```python
from dataclasses import dataclass
from datetime import datetime


@dataclass
class AccountSummary:
    login: int                                      # অ্যাকাউন্টের Login Number
    balance: float                                  # অ্যাকাউন্টের Balance
    equity: float                                   # Equity (Balance + Floating P&L)
    user_name: str                                  # গ্রাহকের নাম
    leverage: int                                   # অ্যাকাউন্টের Leverage (যেমন, 100)
    trade_mode: Any                                 # অ্যাকাউন্টের Trade Mode (demo/real/contest)
    company_name: str                               # Broker প্রতিষ্ঠানের নাম
    currency: str                                   # Deposit Currency
    server_time: Optional[datetime]                 # Server Time
    utc_timezone_shift_minutes: int                 # UTC Timezone Shift
    credit: float                                   # Credit Facility
    margin: float                                   # ব্যবহৃত Margin
    free_margin: float                              # অব্যবহৃত Margin
    margin_level: float                             # Margin Level %
    profit: float                                   # Floating P&L


# ব্যবহার
summary = await service.get_account_summary()

print(f"ব্যালান্স: {summary.balance}")  # সরাসরি Attribute Access
print(f"সময়: {summary.server_time}")  # ইতিমধ্যে datetime Object-এ রূপান্তরিত
```

**সুবিধাসমূহ:**

- IDE Autocomplete-এর জন্য Type Hint।
- সহজ Attribute Access (Dictionary Key ব্যবহার করতে হয় না)।
- স্বয়ংক্রিয়ভাবে `__repr__` এবং `__eq__` তৈরি হয়।
- `frozen=True` ব্যবহার করে Immutable করা যায়।

---

### Async Generator

Python-এ Asynchronous পদ্ধতিতে Data Stream করার উপায়।

**Streaming Method-গুলো Async Generator রিটার্ন করে:**

```python
# Streaming একটি Async Generator রিটার্ন করে
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"সময়: {tick.time}")

    # যেকোনো সময় Loop থেকে বের হওয়া যায়
    if some_condition:
        break

# Loop শেষ হলে স্বয়ংক্রিয়ভাবে Cleanup হয়
```

**গুরুত্বপূর্ণ নিয়ম:**

- Data গ্রহণ করার জন্য `async for` ব্যবহার করুন।
- `break` করলে Generator স্বয়ংক্রিয়ভাবে বন্ধ হয়ে যায়।
- আলাদাভাবে Manual Cleanup করার প্রয়োজন নেই।
- নির্দিষ্ট Scope-এর মধ্যে Streaming পরিচালনার জন্য `async with` ব্যবহার করা যায়।

**Timeout-সহ উদাহরণ:**

```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("ডেটা প্রসেস করার সময়সীমা অতিক্রম করেছে")
```

---

### ➕ Properties (প্রপার্টি)

Python-এর Computed Attribute, যেগুলো সাধারণ Field-এর মতো দেখায়।

**MT5Sugar তাৎক্ষণিক অ্যাক্সেসের জন্য Property ব্যবহার করে:**

```python
# Property - Parentheses প্রয়োজন নেই!
balance = await sugar.balance       # sugar.get_balance() নয়
equity = await sugar.equity         # sugar.get_equity() নয়
margin = await sugar.margin         # sugar.get_margin() নয়
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit


# সবগুলোই Async Property
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**সুবিধাসমূহ:**

- আরও পরিচ্ছন্ন Syntax।
- সাধারণ Attribute Access-এর মতো দেখায়।
- ভেতরে Async হিসেবেই কাজ করে।
- দ্রুত Script তৈরির জন্য আরও সুবিধাজনক।

---

### Context Manager

Python-এর এমন একটি Pattern, যা স্বয়ংক্রিয়ভাবে Resource Cleanup করতে সাহায্য করে।

**MT5Sugar `async with` সমর্থন করে:**

```python
# সম্পূর্ণ Stack তৈরি করুন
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

# Context Manager ব্যবহার করে Sugar চালান
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# কাজ শেষ হলে Cleanup করুন
await account.disconnect()
```

**কেন Context Manager ব্যবহার করবেন?**

- কোডের Structure আরও পরিচ্ছন্ন হয়।
- Python-এর প্রচলিত Standard Pattern।
- নির্দিষ্ট Scope-এর মধ্যে Resource ব্যবহার করা যায়।

**গুরুত্বপূর্ণ: Manual Cleanup প্রয়োজন**

কাজ শেষ হলে `await account.disconnect()` কল করুন। এটি Persistent gRPC Connection (`account.channel`) বন্ধ করে এবং Resource মুক্ত করে:

- Persistent gRPC Connection বন্ধ করে।
- Network Resource মুক্ত করে।
- Connection Leak প্রতিরোধ করে।
- Program বন্ধ হওয়ার সময় `DEADLINE_EXCEEDED` Error এড়াতে সাহায্য করে।

`disconnect()` ব্যবহার না করলে Connection খোলা থেকে যায় এবং Resource Leak অথবা Program Shutdown-এর সময় Error তৈরি হতে পারে।

**সঠিক Cleanup-সহ প্রস্তাবিত Pattern:**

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

    # এখানে আপনার কাজ করুন
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # সবসময় Cleanup করুন
```

---

## 📦 টেকনিক্যাল ধারণা

### স্বয়ংক্রিয় Normalization

Broker-এর নির্ধারিত শর্ত অনুযায়ী Trading Parameter স্বয়ংক্রিয়ভাবে সমন্বয় করা।

**কোন বিষয়গুলো Normalize হয়:**

- **Volume:** Broker-এর Volume Step অনুযায়ী Round করা হয় (যেমন, 0.01 Lot)।
- **Price:** Symbol-এর Tick Size/Digits অনুযায়ী Round করা হয় (যেমন, EURUSD-এর জন্য ৫ Decimal Place)।
- **Stop Loss / Take Profit:** Symbol-এর Precision অনুযায়ী সমন্বয় করা হয়।

**কোথায়:** MT5 Terminal নিজেই Normalization পরিচালনা করে। (MT5Service এবং MT5Sugar উভয়ই এর সুবিধা পায়।)

**উদাহরণ:**

```python
# আপনি পাঠাচ্ছেন: volume=0.0234
# Terminal Normalize করে নিচ্ছে: volume=0.02 (যদি Broker-এর Step 0.01 হয়)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**প্রয়োজন হলে Manual Normalization:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2


# Volume Step সংগ্রহ করুন
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Step অনুযায়ী Round করুন
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# ফলাফল: 0.02


# Price Normalize করার জন্য Symbol-এর Digits সংগ্রহ করুন
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Digits অনুযায়ী Price Round করুন
price = 1.09876543
normalized_price = round(price, digits)
# ফলাফল: 1.09877 (৫-Digit Broker-এর ক্ষেত্রে)
```

---

### ঝুঁকির ভিত্তিতে volume হিসাব

Fixed Lot Size-এর পরিবর্তে Dollar Risk-এর ভিত্তিতে Position Size হিসাব করা।

**Formula:**

`volume = risk_amount / (stop_loss_pips * pip_value)`

**Parameter:**

- `risk_amount` — আপনি যত টাকা Risk নিতে প্রস্তুত (যেমন, $50)।
- `stop_loss_pips` — SL-এর দূরত্ব Pip-এ (যেমন, ২০ Pip)।
- ফলাফল: এমন Lot Size, যেখানে SL Hit করলে ঠিক $50 Risk হবে।

**Method (MT5Sugar):**

```python
# নির্দিষ্ট Risk অনুযায়ী Volume হিসাব করুন
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# ৫০ Pip SL-সহ ২% Risk


# Risk-ভিত্তিক হিসাব ব্যবহার করে Buy করুন
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**ব্যবহারের ক্ষেত্র:** সব Trade-এ একই ধরনের Risk Management বজায় রাখা।

---

### Points ও Pips

**Point:** কোনো Symbol-এর সর্বনিম্ন Price Movement (১ Tick)।

**Pip:** Forex-এ প্রচলিত Price Movement-এর একক (বেশিরভাগ Pair-এর ক্ষেত্রে 0.0001)।

**এদের সম্পর্ক:**

- **৫-Digit Broker:** ১ Pip = ১০ Point (EURUSD: 1.10000 থেকে 1.10010 = ১ Pip)।
- **৩-Digit Broker:** ১ Pip = ১ Point (USDJPY: 110.00 থেকে 110.01 = ১ Pip)।

**PyMT5-এ:** সামঞ্জস্য বজায় রাখার জন্য সব API-তে **Point** ব্যবহার করা হয়।

**Conversion:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2


# Point Size সংগ্রহ করুন
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# ৫-Digit Broker-এর ক্ষেত্রে point = 0.00001


# Pip-কে Point-এ রূপান্তর করুন
pips = 20
points = pips * 10  # ৫-Digit Pair-এর জন্য
```

**কেন Point ব্যবহার করা হয়?** Forex, Metals, Indices এবং Crypto-সহ সব ধরনের Instrument-এর ক্ষেত্রে এটি সর্বজনীনভাবে ব্যবহার করা যায়।

---

### Pip-ভিত্তিক Method

Forex Trader-দের সুবিধার জন্য তৈরি Convenience Method, যেগুলো Point-এর পরিবর্তে Pip ব্যবহার করে কাজ করে।

**Method (MT5Sugar):**

```python
# Pip-এ SL/TP নির্ধারণ করে Market Order দিন
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# অথবা Alias ব্যবহার করুন:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)


ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# অথবা Alias ব্যবহার করুন:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)


# Pip-এ SL/TP নির্ধারণ করে Pending Order দিন (Absolute Price প্রয়োজন)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)


current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**সুবিধাসমূহ:**

- Pip-এ SL/TP নির্ধারণ করা যায় (Forex Trader-দের কাছে পরিচিত পদ্ধতি)।
- স্বয়ংক্রিয়ভাবে Pip-কে Price-এ রূপান্তর করে।
- Manual Calculation-এর তুলনায় Error কম হয়।

---

### Trailing Stop

এমন একটি Dynamic Stop Loss, যা লাভের দিকে Price Movement অনুসরণ করে।

**যেভাবে কাজ করে:**

1. একটি Initial SL নির্ধারণ করে Position Open করা হয়।
2. Profit নির্দিষ্ট Threshold-এ পৌঁছালে (যেমন, +৪০ Pip)।
3. SL Breakeven অথবা তার চেয়ে ভালো অবস্থানে সরানো হয়।
4. এরপর SL নির্দিষ্ট দূরত্ব বজায় রেখে Price অনুসরণ করতে থাকে।
5. Price অনুকূলে চলতে থাকলে Profit Lock করে।

**Implementation-এর উদাহরণ:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2


async def trailing_stop_logic(sugar, ticket, symbol):
    # Profit পরীক্ষা করার জন্য Position সংগ্রহ করুন
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # ডলার
    trailing_distance_pips = 20  # ২০ Pip

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # ৫-Digit-এর জন্য

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # শুধুমাত্র SL উপরের দিকে সরান (BUY Position-এর ক্ষেত্রে)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**ব্যবহারের ক্ষেত্র:** Trend অনুসরণকারী Market-এ Profit Lock করা।

---

### Hedging

বর্তমান Profit/Loss-এর অবস্থান ধরে রাখার জন্য বিপরীতমুখী Position Open করা।

**যেভাবে কাজ করে:**

1. মূল Position Open করা হয় (যেমন, BUY EURUSD 0.1 Lot)।
2. Price আপনার বিপরীতে যায় (-৫০ Pip)।
3. Hedge Trigger হয়: SELL EURUSD 0.1 Lot।
4. Net Position = 0 (Loss -৫০ Pip-এ Lock হয়ে যায়)।

**উদ্দেশ্য:**

- Stop Loss-এ Position Close না করে Loss Lock করা।
- Volatility/News-এর সময় Position সুরক্ষিত রাখা।
- Exit করার জন্য আরও ভালো সুযোগের অপেক্ষা করা।

**Implementation:**

```python
# মূল Position
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... Price আপনার বিপরীতে যাচ্ছে ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Net Position = 0, Loss Lock হয়ে গেছে
```

**সতর্কতা:** সব Broker বা Regulation Hedging অনুমোদন করে না। সাধারণত US Broker-গুলো Hedging Support করে না।

---

### Pending Order

এমন একটি Order, যা Price নির্দিষ্ট Level-এ পৌঁছালে স্বয়ংক্রিয়ভাবে Execute হয়।

**ধরনসমূহ:**

- **BUY LIMIT:** বর্তমান Price-এর নিচে Buy করা (Price সাময়িকভাবে কমে পরে বাড়বে — এমন প্রত্যাশা)।
- **SELL LIMIT:** বর্তমান Price-এর উপরে Sell করা (Price সাময়িকভাবে বাড়ে পরে কমবে — এমন প্রত্যাশা)।
- **BUY STOP:** বর্তমান Price-এর উপরে Buy করা (উপরের দিকে Breakout-এর প্রত্যাশা)।
- **SELL STOP:** বর্তমান Price-এর নিচে Sell করা (নিচের দিকে Breakout-এর প্রত্যাশা)।

**Method (MT5Sugar):**

```python
# SL/TP ছাড়া Buy Limit
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# SL/TP-সহ Buy Limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# SL/TP ছাড়া Sell Stop
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# SL/TP-সহ Sell Stop (এর জন্য আলাদা Method নেই, sell_stop + modify ব্যবহার করুন)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC এবং Protocol-সংক্রান্ত পরিভাষা

### gRPC

HTTP/2 ব্যবহার করে তৈরি একটি উচ্চগতির RPC (Remote Procedure Call) Framework।

**PyMT5-এ:**

- MT5Account Tier MT5 Terminal-এ gRPC Request পাঠায়।
- Terminal একটি gRPC Server চালায় (Gateway-এর মাধ্যমে কনফিগার করা হয়)।
- সব Operation-এর জন্য Request/Response Pattern ব্যবহার করা হয়।
- Non-blocking Call-এর জন্য Async/Await ব্যবহৃত হয়।

**Connection Setup:**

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

**ডকুমেন্টেশন:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers — Google-এর তৈরি একটি Language-Neutral Data Serialization Format।

**PyMT5-এ:**

- MT5Account-এর সব Method Protobuf Request/Response ব্যবহার করে।
- `.proto` File থেকে Generate করা হয়।
- দক্ষ Binary Serialization নিশ্চিত করে।
- Type-Safe Message Structure প্রদান করে।

**উদাহরণ:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2


# MT5Account Level - Protobuf Response ইতিমধ্যে Method-এর ভেতরে Unpack করা হয়
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)

# রিটার্ন করে: float (যেমন, 10000.0)
# দ্রষ্টব্য: রিটার্ন করার আগে Method-এর ভেতরে res.data.requested_value Extract করা হয়


# MT5Service Level - একই ফলাফল, শুধু Method-এর নাম আলাদা
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)

# রিটার্ন করে: float (যেমন, 10000.0)
```

**MT5Account এবং MT5Service — উভয়ই Protobuf Object নয়, সাধারণ Python Type (`float`, `int`, `str`) রিটার্ন করে।**

---

### ℹ️ Return Codes

Protobuf Return Code, যা কোনো Operation সফল হয়েছে নাকি ব্যর্থ হয়েছে তা নির্দেশ করে।

**সাধারণ Code-গুলো:**

- **10009** = সফল (TRADE_RETCODE_DONE)
- **10008** = Pending Order স্থাপন করা হয়েছে (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Request প্রত্যাখ্যান করা হয়েছে
- **10013** = Invalid Request
- **10014** = Invalid Volume
- **10015** = Invalid Price
- **10016** = Invalid Stops
- **10018** = Market বন্ধ
- **10019** = পর্যাপ্ত অর্থ নেই
- **10031** = Trade Server-এর সঙ্গে কোনো Connection নেই

**Trading Operation-এর ক্ষেত্রে সবসময় `returned_code` পরীক্ষা করুন।**

**উদাহরণ:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"ট্রেড সফল হয়েছে! টিকিট: {result.order}")
elif result.returned_code == 10019:
    print("পর্যাপ্ত অর্থ নেই")
else:
    print(f"ট্রেড ব্যর্থ হয়েছে: কোড {result.returned_code}")
```

**ডকুমেন্টেশন:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming Pattern

Async Generator ব্যবহার করে Real-time Data Stream পরিচালনা করা।

**Streaming Method:**

```python
# Tick Data Stream করুন
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # স্বয়ংক্রিয় Cleanup


# Trade Event Stream করুন
async for trade_data in account.on_trade():
    print(f"ধরন: {trade_data.type}")
    if trade_data.event_data:
        print(f"নতুন Order: {len(trade_data.event_data.new_orders)}")


# Position Profit Stream করুন (প্রতি ৫০০ms পর Poll করা হয়)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"টিকিট {pos.ticket}: ${pos.profit}")
```

**গুরুত্বপূর্ণ নিয়ম:**

- Stream থেকে Data গ্রহণ করতে `async for` ব্যবহার করুন।
- Stream বন্ধ করতে `break` ব্যবহার করুন (স্বয়ংক্রিয় Cleanup হবে)।
- Manual Cleanup-এর প্রয়োজন নেই।
- সময়সীমা নির্ধারণের জন্য `asyncio.timeout` ব্যবহার করা যায় (Python 3.11+)।

**Timeout-সহ:**

```python
import asyncio


# Python 3.11+
async with asyncio.timeout(60):  # সর্বোচ্চ ৬০ সেকেন্ড
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)


# Python 3.10 এবং এর আগের সংস্করণ - এর পরিবর্তে asyncio.wait_for ব্যবহার করুন
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**ডকুমেন্টেশন:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ ট্রেডিং-সংক্রান্ত পরিভাষা

### ট্রেডিংয়ের মৌলিক পরিভাষা

MT5 নিয়ে কাজ শুরু করার আগে প্রত্যেক Trader-এর যেসব মৌলিক Trading Concept বুঝতে হবে।

| পরিভাষা | বিবরণ | উদাহরণ / বিস্তারিত |
|---|---|---|
| **Bid** | যে দামে Broker আপনার কাছ থেকে **কিনে** (আপনি Bid Price-এ **Sell** করেন) | EURUSD Bid: 1.10000 |
| **Ask** | যে দামে Broker আপনার কাছে **বিক্রি করে** (আপনি Ask Price-এ **Buy** করেন) | EURUSD Ask: 1.10002 |
| **Spread** | Ask এবং Bid-এর মধ্যকার পার্থক্য (Broker-এর Commission) | Ask 1.10002 - Bid 1.10000 = ২ Pip Spread |
| **Long / Buy** | একটি BUY Position Open করা (Price বাড়লে Profit হয়) | 1.10000-এ EURUSD Buy করে 1.10050-এ Close করলে = +৫০ Pip Profit |
| **Short / Sell** | একটি SELL Position Open করা (Price কমলে Profit হয়) | 1.10000-এ EURUSD Sell করে 1.09950-এ Close করলে = +৫০ Pip Profit |
| **Position** | Open Trade (BUY অথবা SELL), যা Profit বা Loss তৈরি করতে পারে | 1.10000-এ EURUSD-এর 0.1 Lot BUY (বর্তমানে +$50 Profit) |
| **Order** | একটি Position Open করার নির্দেশ | Market Order (তাৎক্ষণিক), Pending Order (নির্দিষ্ট Price-এ) |
| **Market Order** | বর্তমান Price-এ তাৎক্ষণিকভাবে Execute হওয়া Order | বর্তমান Ask Price-এ EURUSD BUY |
| **Pending Order** | Price নির্দিষ্ট Level-এ পৌঁছালে স্বয়ংক্রিয়ভাবে Trigger হওয়া Order | 1.09950-এ BUY LIMIT (Price ওই Level-এ কমে এলে) |
| **Lot / Volume** | Position-এর Size (১ Lot = Base Currency-এর ১০০,০০০ Unit) | 0.01 Lot = ১,০০০ Unit (Micro Lot) |
| **Stop Loss (SL)** | স্বয়ংক্রিয়ভাবে Loss সীমিত করার জন্য নির্ধারিত Price Level | 1.09950-এ SL দিলে Loss ৫০ Pip-এ সীমিত হয় |
| **Take Profit (TP)** | স্বয়ংক্রিয়ভাবে Profit নেওয়ার জন্য নির্ধারিত Price Level | 1.10050-এ TP দিলে ৫০ Pip Profit নিশ্চিত হয় |
| **Pip** | Price Movement-এর প্রচলিত একক (বেশিরভাগ Forex-এর জন্য 0.0001) | EURUSD: 1.10000 থেকে 1.10001 = ১ Pip |
| **Point** | Price-এর সর্বনিম্ন Movement (১ Tick) | ৫-Digit Broker-এর ক্ষেত্রে: ১ Pip = ১০ Point |
| **Leverage** | Broker-এর কাছ থেকে পাওয়া ধার করা মূলধন (যেমন, 1:100) | 1:100 Leverage-এ $1,000 Margin দিয়ে $100,000 নিয়ন্ত্রণ করতে পারবেন |
| **Margin** | Open Position-এর জামানত হিসেবে আটকে রাখা অর্থ | 1:100 Leverage-এ ১ Lot EURUSD Open করলে = $1,000 Margin |
| **Free Margin** | নতুন Position Open করার জন্য উপলব্ধ অর্থ | Balance $10,000 - Margin $1,000 = Free Margin $9,000 |
| **Balance** | Open Position বিবেচনায় না নিয়ে অ্যাকাউন্টে থাকা অর্থ | Initial Deposit + Closed Trade-এর Profit/Loss |
| **Equity** | অ্যাকাউন্টের বর্তমান মূল্য (Balance +/- Floating Profit/Loss) | Balance $10,000 + Floating Profit $500 = Equity $10,500 |
| **Floating P/L** | Open Position-এর Unrealized Profit/Loss | Position-এ বর্তমানে +$50 Profit রয়েছে (এখনো Close করা হয়নি) |
| **Margin Level** | Equity এবং Margin-এর অনুপাত (%) | Equity $10,500 / Margin $1,000 = 1050% |
| **Margin Call** | Margin Level নির্ধারিত সীমার নিচে নেমে গেলে দেওয়া সতর্কবার্তা | Broker 100% Margin Level-এ সতর্ক করে |
| **Stop Out** | Margin Level অত্যন্ত কমে গেলে জোরপূর্বক Position Close করা | Broker 50% Margin Level-এ Position Close করে |
| **Drawdown** | সর্বোচ্চ Balance/Equity থেকে কমে যাওয়া | সর্বোচ্চ $11,000 থেকে বর্তমান $10,000 = $1,000 Drawdown (9.09%) |
| **Slippage** | প্রত্যাশিত এবং বাস্তবে Execute হওয়া Price-এর পার্থক্য | চাওয়া হয়েছিল 1.10000, Execute হয়েছে 1.10003-এ = ৩ Pip Slippage |

**API ব্যবহারের ক্ষেত্রে গুরুত্বপূর্ণ:**

```python
# Price সংগ্রহ করুন
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")


# Account State সংগ্রহ করুন
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin


# Position Open করুন
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)


# Position Close করুন
await sugar.close_position(buy_ticket)


# SL/TP পরিবর্তন করুন
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### ঝুঁকির পরিমাণ

Stop Loss Hit করলে আপনি সর্বোচ্চ যত টাকা Risk নিতে প্রস্তুত, সেই পরিমাণ।

**উদাহরণ:** প্রতি Trade-এ $50 Risk নেওয়ার অর্থ হলো SL Hit করলে আপনার Loss হবে ঠিক $50।

**যেখানে ব্যবহার হয়:**

```python
# ৫০ Pip SL-সহ ২% Risk-এর জন্য Volume হিসাব করুন
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)


# Risk-ভিত্তিক হিসাব ব্যবহার করে Position Open করুন
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Balance-এর ঠিক ২% Risk
```

---

### Break-even (ব্রেক-ইভেন)

Risk দূর করার জন্য Stop Loss-কে Entry Price-এ সরিয়ে নেওয়া।

**উদাহরণ:**

- Entry: 1.10000-এ BUY।
- Price বেড়ে 1.10050 হয়েছে (+৫০ Pip Profit)।
- SL 1.09950 থেকে 1.10000-এ সরানো হলো (Breakeven)।
- এখন Risk নেই: সবচেয়ে খারাপ পরিস্থিতিতেও ফলাফল হবে Breakeven।

**Implementation:**

```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # Pip

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading

এমন একটি Strategy, যেখানে বর্তমান Price-এর উপরে এবং নিচে সমান ব্যবধানে একাধিক Pending Order স্থাপন করা হয়।

**যেভাবে কাজ করে:**

1. বর্তমান Price-এর নিচে Buy Limit Order স্থাপন করুন (যেমন, প্রতি ২০ Pip অন্তর)।
2. বর্তমান Price-এর উপরে Sell Limit Order স্থাপন করুন (যেমন, প্রতি ২০ Pip অন্তর)।
3. Price ওঠানামা করার সঙ্গে সঙ্গে Order Trigger হয় এবং TP-তে Close হয়।
4. Range-bound Market-এ এটি সবচেয়ে ভালো কাজ করে।

**উদাহরণ:**

```
Price: 1.10000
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
    offset = i * grid_step_pips * 10 * point  # Pip-কে Point-এ রূপান্তর করুন

    # Ask-এর নিচে Buy Limit
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Bid-এর উপরে Sell Limit
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**সতর্কতা:** অতিরিক্ত Volatility-এর কারণে একসঙ্গে অনেক Order Trigger হতে পারে, ফলে Exposure বেড়ে যেতে পারে।

---

### Scalping

দ্রুত ট্রেডিং Strategy, যেখানে অল্প Profit (৫–২৫ Pip) এবং কাছাকাছি Stop (১০–২০ Pip) ব্যবহার করা হয়।

**বৈশিষ্ট্য:**

- খুব অল্প সময় Position ধরে রাখা হয় (কয়েক সেকেন্ড থেকে কয়েক মিনিট)।
- Win Rate বেশি, তবে প্রতি Trade-এ Profit কম।
- সাধারণত Risk:Reward Ratio 1:1 থেকে 1:2।
- কম Spread প্রয়োজন।

**Implementation:**

```python
# ১০ Pip SL এবং ১৫ Pip TP-সহ Scalping Trade
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### সংবাদভিত্তিক ট্রেডিং

বড় News Event প্রকাশের আগে Price-এর দুই পাশে Order স্থাপন করা।

**যেভাবে কাজ করে:**

1. News প্রকাশের আগে: উপরে Buy Stop এবং নিচে Sell Stop স্থাপন করুন।
2. News প্রকাশিত হলে: Price কোনো এক দিকে দ্রুত Breakout করে।
3. একটি Order Trigger হলে অন্যটি Cancel করুন।
4. Volatility Spike থেকে Profit নেওয়ার চেষ্টা করুন।

**উদাহরণ:**

```
বর্তমান Price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price দ্রুত বেড়ে 1.10050 হলো -> Buy Stop Trigger হলো -> Sell Stop Cancel করুন
```

**Implementation:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2


ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # ৩০ Pip

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)


# ... News-এর জন্য অপেক্ষা করুন ...


# দ্রষ্টব্য: MT5Sugar-এ delete_order Method নেই
# Pending Order Cancel করতে MT5Service অথবা MT5Account Level-এর Method ব্যবহার করুন
```

**সতর্কতা:** News প্রকাশের সময় Slippage-এর কারণে উভয় Order-ই Trigger হতে পারে।

---

### Volume-এর সীমা

Position Size-এর ওপর Broker-এর আরোপিত সীমাবদ্ধতা।

**যেভাবে সংগ্রহ করবেন:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2


min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)

max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)

step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**ব্যবহারের ক্ষেত্র:** Volume Validation।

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

    # Step অনুযায়ী Round করুন
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Configuration-সংক্রান্ত পরিভাষা

### settings.json

Example-গুলো তাদের Configuration পড়ে **`examples/0_common/settings.json`** থেকে। এটি একটি সাধারণ JSON File, যা `examples/0_common/demo_helpers.py`-এর `load_settings()` দিয়ে Load করা হয়। এই প্রজেক্টে কোনো `.env` বা Environment Variable Layer নেই।

**Field-সমূহ:**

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

- **আবশ্যক:** `load_settings()` যেসব Field Validate করে: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`।
- **ঐচ্ছিক:** `api_key` — প্রথমে `MRPC_API_KEY` Environment Variable ব্যবহার করার চেষ্টা করে; সেটি না থাকলে `"TRIAL"` ব্যবহার করে।
- `host`, `port` এবং `test_volume` তথ্যসূত্র হিসেবে রাখা হয়েছে, তবে `load_settings()` / `create_and_connect_mt5()` এগুলো **পড়ে না**।

`grpc_server` হলো MetaRPC Gateway-এর Address; `mt_cluster` হলো MT5 Server-এর নাম, যা `connect_by_server_name()`-এ পাঠানো হয়।

**ব্যবহার:**

```python
from demo_helpers import load_settings, create_and_connect_mt5


config = load_settings()                        # settings.json পড়ে
account = await create_and_connect_mt5(config)  # MT5Account তৈরি করে, তারপর connect_by_server_name(server_name=config["mt_cluster"]) কল করে
```

**সতর্কতা:** `settings.json`-এ প্রকৃত Login Credential থাকে — তাই এটি Git-এ অন্তর্ভুক্ত করবেন না (`.gitignore`-এ যোগ করুন)।

---

## আন্তঃকম্পোনেন্ট পরিভাষা (Cross-Component Terms)

### Batch Operation

একসঙ্গে একাধিক Position/Order-এর ওপর কোনো Action সম্পন্ন করা।

**Method (MT5Sugar):**

```python
# সব Position Close করুন
count = await sugar.close_all_positions()          # সব Position
count = await sugar.close_all_positions("EURUSD")  # শুধু নির্দিষ্ট Symbol-এর Position
```

**দ্রষ্টব্য:** Pending Order Delete করতে MT5Service অথবা MT5Account Level-এর Method ব্যবহার করুন।

**ব্যবহারের ক্ষেত্র:** জরুরি Exit, Session শেষের Cleanup এবং Strategy Reset।

---

### 📝 ইতিহাস কোয়েরি (History Queries)

বিশ্লেষণের জন্য অতীতের Order এবং Position-এর তথ্য সংগ্রহ করা।

**Method (MT5Account):**

```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2


# Order History সংগ্রহ করুন
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)


# Position History সংগ্রহ করুন
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**ব্যবহারের ক্ষেত্র:** Performance Analysis, Trade Log এবং Strategy Validation।

---

### শিক্ষামূলক Project

PyMT5-এর Example এবং Helper-গুলো শিক্ষামূলক উপকরণ ও API Demonstration — এগুলো কোনো Production Trading System নয়।

**এর অর্থ:**

- কোড এবং Pattern অধ্যয়ন করা (হ্যাঁ)।
- নিজের প্রয়োজন অনুযায়ী পরিবর্তন করা (হ্যাঁ)।
- Demo Account-এ পরীক্ষা করা (হ্যাঁ)।
- নিজের Strategy তৈরির Template হিসেবে ব্যবহার করা (হ্যাঁ)।
- কোনো পরিবর্তন ছাড়া সরাসরি Real Money দিয়ে ব্যবহার করা (না)।
- Production-Grade Risk Management আশা করা (না)।
- সব ধরনের Edge Case-এর জন্য যথাযথ Error Handling আশা করা (না)।

**মনে রাখবেন:** এগুলো শিক্ষামূলক উদাহরণ, বাস্তব Production Environment-এ দীর্ঘদিন পরীক্ষিত Trading System নয়।

---

## Python-নির্দিষ্ট Pattern

### Exception Handling

API Error পরিচালনার জন্য Python-এর Error Handling Mechanism।

**Custom Exception:**

```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"সংযোগ স্থাপন ব্যর্থ হয়েছে: {e}")
except ApiExceptionMT5 as e:
    print(f"API Error: {e}")
```

**Trading Operation-এর Error:**

```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Position Open হয়েছে: টিকিট {ticket}")
except RuntimeError as e:
    # returned_code != 10009 হলে MT5Sugar RuntimeError তৈরি করে
    print(f"ট্রেড ব্যর্থ হয়েছে: {e}")
except Exception as e:
    print(f"অপ্রত্যাশিত Error: {e}")
```

---

### Type Hint

IDE Support উন্নত করার জন্য Python-এর Optional Static Typing।

**PyMT5-এর সব Code-এ Type Hint ব্যবহার করা হয়েছে:**

```python
from typing import Optional, List
from datetime import datetime


async def get_balance(self) -> float:
    """অ্যাকাউন্টের Balance সংগ্রহ করুন।"""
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
    """বর্তমান Market Price-এ একটি BUY Position Open করুন।

    ফেরত দেয়:
        int: Ticket Number
    """
    pass
```

**সুবিধাসমূহ:**

- IDE Autocomplete।
- Static Type Checking (`mypy`)।
- উন্নত Documentation।
- Runtime-এর আগেই Error শনাক্ত করার সুবিধা।

---

### 🧱 Enums

নামযুক্ত Constant ব্যবহারের জন্য Python-এর Enumeration Type।

**PyMT5-এ Magic Number-এর পরিবর্তে Enum ব্যবহার করা হয়:**

```python
# MT5Sugar Enum
from pymt5.mt5_sugar import OrderType, Period


# Protobuf Enum
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2


# Magic Number-এর পরিবর্তে
order_type = OrderType.BUY  # 0 নয়
period = Period.TODAY       # 0 নয়


# Symbol Property
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # 1 নয়
)


# Account Property
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # 0 নয়
)
```

**ডকুমেন্টেশন:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## আরও দেখুন

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** — সম্পূর্ণ Low-level API Reference।
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** — Mid-level Wrapper API।
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** — High-level Sugar API।
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** — Streaming Subscription-এর নির্দেশিকা।
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** — Return Code-এর সম্পূর্ণ Reference।
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** — কীভাবে Custom Code লিখবেন।
- **[Your First Project](Your_First_Project.md)** — Setup এবং Quick Start Guide।
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** — উপলভ্য সব Enum।
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** — Protobuf Type-গুলো অনুসন্ধান ও পরীক্ষা করার নির্দেশিকা।

---

"নিরাপদে ট্রেড করুন, পরিচ্ছন্ন কোড লিখুন এবং আপনার Async Function-গুলো যেন সবসময় সুন্দরভাবে await হয়!"
