# Symbol-এর integer property-এর মান সংগ্রহ করুন

> **Request:** কোনো symbol-এর নির্দিষ্ট integer property-এর মান সংগ্রহ করুন।

**API সম্পর্কিত তথ্য:**

* **low-level API:** `MT5Account.symbol_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolInfoInteger` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** কোনো symbol-এর একটি integer property-এর মান পাওয়া (DIGITS, SPREAD, TRADE_MODE ইত্যাদি)।
* **কেন এটি প্রয়োজন।** symbol-এর সব data না এনেও নির্দিষ্ট integer property-এর মান পাওয়া যায়।
* **কখন ব্যবহার করবেন।** একাধিক property-এর জন্য `symbol_params_many()` ব্যবহার করুন। শুধু একটি property দরকার হলে এই method ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

symbol-এর নির্দিষ্ট integer property-এর মান পেতে এই method ব্যবহার করুন:

* symbol-এর digits (দশমিকের পরের অঙ্কের সংখ্যা) জানা
* point-এ বর্তমান Spread পরীক্ষা করা
* trading mode এবং execution mode জানা
* timestamp (শুরুর সময় ও মেয়াদ শেষ হওয়ার সময়) পাওয়া
* volume parameter পরীক্ষা করা
* trading-এর stops level এবং freeze level জানা
* swap rollover setting সম্পর্কে জানা
* order এবং filling mode পর্যবেক্ষণ করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [symbol_info_integer - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Method signature

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Request message:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Reply message:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol` | `str` (আবশ্যক) | symbol-এর নাম |
| `property` | `SymbolInfoIntegerProperty` (enum) | যে property-এর মান নিতে হবে (DIGITS, SPREAD ইত্যাদি) |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট |

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int` | property-এর integer মান |

**Return value:** method একটি `SymbolInfoIntegerData` object ফেরত দেয়; এর `value` field-এ request-এ নির্দিষ্ট property-এর মান থাকে।

---

## 🧱 সংশ্লিষ্ট enum-সমূহ (proto থেকে)

> **নোট:** Python কোডে market_info মডিউল থেকে enum-এর সম্পূর্ণ পাথ ব্যবহার করুন।

### `SymbolInfoIntegerProperty`

`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত।

### Symbol-এর status ও display

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | symbol আছে কি না নির্দেশকারী flag |
| `SYMBOL_SELECT` | 7 | MarketWatch-এ symbol selected |
| `SYMBOL_VISIBLE` | 8 | MarketWatch-এ symbol visible |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | subscription delay |
| `SYMBOL_CUSTOM` | 3 | custom symbol নির্দেশকারী flag |
| `SYMBOL_BACKGROUND_COLOR` | 4 | ব্যাকগ্রাউন্ডের রং |
| `SYMBOL_CHART_MODE` | 5 | চার্ট মোড |

### শ্রেণিবিন্যাস

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | অর্থনৈতিক খাত |
| `SYMBOL_INDUSTRY` | 2 | শিল্পখাত |

### সময় ও নির্ভুলতা

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | সর্বশেষ কোটেশনের সময় |
| `SYMBOL_TIME_MSC` | 16 | মিলিসেকেন্ডে সর্বশেষ কোটেশনের সময় |
| `SYMBOL_DIGITS` | 17 | দশমিক বিন্দুর পরের অঙ্কের সংখ্যা |
| `SYMBOL_START_TIME` | 23 | symbol-এর start time |
| `SYMBOL_EXPIRATION_TIME` | 24 | symbol-এর expiration time |

### Spread ও volume

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | points-এ Spread-এর মান |
| `SYMBOL_SPREAD_FLOAT` | 18 | পরিবর্তনশীল Spread নির্দেশকারী flag |
| `SYMBOL_VOLUME` | 12 | সর্বশেষ deal-এর volume |
| `SYMBOL_VOLUMEHIGH` | 13 | দিনের সর্বোচ্চ volume |
| `SYMBOL_VOLUMELOW` | 14 | দিনের সর্বনিম্ন volume |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOM-এ প্রদর্শিত request-এর সর্বোচ্চ সংখ্যা |

### Session data

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | বর্তমান session-এ deal-এর সংখ্যা |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | BUY order-এর সংখ্যা |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | SELL order-এর সংখ্যা |

### Trading-সংক্রান্ত properties

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | কন্ট্রাক্টের মূল্য গণনার মোড |
| `SYMBOL_TRADE_MODE` | 22 | symbol-এর জন্য অনুমোদিত trading mode |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | স্টপের সর্বনিম্ন দূরত্ব |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | যে দূরত্বের মধ্যে trading operation স্থগিত থাকে |
| `SYMBOL_TRADE_EXEMODE` | 27 | ডিলের execution mode |

### Order ও expiration mode

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | অনুমোদিত expiration mode-এর flags |
| `SYMBOL_FILLING_MODE` | 32 | অনুমোদিত filling mode-এর flags |
| `SYMBOL_ORDER_MODE` | 33 | অনুমোদিত order type-এর flags |
| `SYMBOL_ORDER_GTC_MODE` | 34 | pending order-এর expiration-এর GTC mode |

### Swap ও margin

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | swap গণনার mode |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | সপ্তাহের যে দিনে 3 দিনের swap charge করা হয় |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | বড় leg ব্যবহার করে hedged margin গণনা |

### অপশন

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | অপশনের ধরন |
| `SYMBOL_OPTION_RIGHT` | 36 | অপশনের অধিকার (Call/Put) |

**Python-এ ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# symbol-এর digits পান
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"দশমিকের পরের অঙ্কের সংখ্যা: {digits_data.value}")

# Spread পরীক্ষা করুন
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সাময়িক gRPC error হলে `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে আবার সংযোগ স্থাপনের ব্যবস্থা আছে।
* **Default timeout:** `deadline` যদি `None` হয়, method অনির্দিষ্টকাল অপেক্ষা করবে (অথবা server timeout পর্যন্ত)।
* **মান access করা:** ফেরত আসা `SymbolInfoIntegerData` object-এর `.value` field-এ integer মান থাকে।
* **Trading mode:** mode-সংক্রান্ত properties integer flags ফেরত দেয়—flag-এর অর্থ জানতে MT5 documentation দেখুন।
* **Timestamp:** TIME এবং TIME_MSC properties Unix timestamp ফেরত দেয় (সেকেন্ড অথবা মিলিসেকেন্ডে)।
* **Spread-এর একক:** `SYMBOL_SPREAD` points-এ Spread দেয়, pips-এ নয়।
* **Boolean flags:** `SYMBOL_EXIST`, `SYMBOL_SELECT`, `SYMBOL_VISIBLE`-এর মতো properties 0 অথবা 1 ফেরত দেয়।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) Symbol-এর digits ও Spread দেখুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# digits পান (দশমিকের পরের অঙ্কের সংখ্যা)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"দশমিকের পরের অঙ্কের সংখ্যা: {result.value}")  # Output: Digits: 5

# points-এ Spread পান
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) MarketWatch-এ symbol selected কি না পরীক্ষা করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("symbol-টি MarketWatch-এ আছে")
else:
    print("symbol-টি MarketWatch-এ নেই")
```

### 3) Trading mode দেখুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# মানগুলোকে trading mode-এর নামের সঙ্গে map করুন
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Trading mode: {mode_name} (মান: {result.value})")
```

### 4) সর্বশেষ কোটেশনের timestamp পান

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# সেকেন্ডে timestamp পান
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# datetime-এ রূপান্তর করুন
quote_time = datetime.utcfromtimestamp(result.value)
print(f"সর্বশেষ কোটেশনের সময়: {quote_time}")

# অথবা মিলিসেকেন্ডে timestamp পান
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"সর্বশেষ কোটেশনের সময় (মিলিসেকেন্ডের নির্ভুলতায়): {quote_time_msc}")
```

### 5) Order দেওয়ার আগে stops level পরীক্ষা করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"সর্বনিম্ন stops level: {stops_level} points")
print(f"SL/TP বর্তমান price থেকে অন্তত {stops_level} points দূরে থাকতে হবে")
```

### 6) Freeze level পান

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze level: {freeze_level} points")
    print(f"price {freeze_level} points-এর মধ্যে থাকলে order পরিবর্তন করা যাবে না")
else:
    print("কোনো freeze level নির্ধারণ করা হয়নি")
```

### 7) অনুমোদিত order type পরীক্ষা করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE একটি bitfield
order_flags = result.value

# নির্দিষ্ট order type পরীক্ষা করুন (flag-এর উদাহরণ মান)
if order_flags & 1:
    print("MARKET order অনুমোদিত")
if order_flags & 2:
    print("LIMIT order অনুমোদিত")
if order_flags & 4:
    print("STOP order অনুমোদিত")
if order_flags & 8:
    print("STOP LIMIT order অনুমোদিত")
```

---

## 📚 আরও দেখুন

* [symbol_info_double](./symbol_info_double.md) — double type-এর property-এর মান পান
* [symbol_info_string](./symbol_info_string.md) — string type-এর property-এর মান পান
* [symbol_params_many](./symbol_params_many.md) — এক call-এ symbol-এর সব parameter পান
