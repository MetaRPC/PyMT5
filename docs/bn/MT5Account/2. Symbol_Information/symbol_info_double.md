# Symbol-এর double property-এর মান সংগ্রহ করুন

> **Request:** কোনো symbol-এর নির্দিষ্ট double property-এর মান সংগ্রহ করুন।

**API সম্পর্কিত তথ্য:**

* **low-level API:** `MT5Account.symbol_info_double(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolInfoDouble` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** কোনো symbol-এর একটি double property-এর মান পাওয়া (BID, ASK, VOLUME ইত্যাদি)।
* **কেন এটি প্রয়োজন।** symbol-এর সব data না এনেও নির্দিষ্ট numeric property-এর মান পাওয়া যায়।
* **কখন ব্যবহার করবেন।** একাধিক property-এর জন্য `symbol_params_many()` ব্যবহার করুন। শুধু একটি property দরকার হলে এই method ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

symbol-এর নির্দিষ্ট double property-এর মান পেতে এই method ব্যবহার করুন:

* বর্তমান BID/ASK price পাওয়া
* trading volume পরীক্ষা করা
* margin requirement জানা
* swap rate জানা
* tick value এবং contract size পাওয়া
* session price এবং limit পর্যবেক্ষণ করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [symbol_info_double - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Method signature

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Request message:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Reply message:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol` | `str` (আবশ্যক) | symbol-এর নাম |
| `property` | `SymbolInfoDoubleProperty` (enum) | যে property-এর মান নিতে হবে (BID, ASK ইত্যাদি) |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট |

---

## ⬆️ আউটপুট — `SymbolInfoDoubleData`

| Field | Type | Python type | বিবরণ |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float` | request-এ নির্দিষ্ট করা property-এর মান |

**Return value:** method একটি `SymbolInfoDoubleData` object ফেরত দেয়। `.value` attribute থেকে numeric value নিন।

## 🧱 সংশ্লিষ্ট enum-সমূহ (proto থেকে)

> **নোট:** Python কোডে market_info মডিউল থেকে enum-এর সম্পূর্ণ পাথ ব্যবহার করুন।

### `SymbolInfoDoubleProperty`

`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত।

### Price-সংক্রান্ত properties

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | বর্তমান Bid মূল্য |
| `SYMBOL_BIDHIGH` | 1 | দিনের সর্বোচ্চ Bid মূল্য |
| `SYMBOL_BIDLOW` | 2 | দিনের সর্বনিম্ন Bid মূল্য |
| `SYMBOL_ASK` | 3 | বর্তমান Ask মূল্য |
| `SYMBOL_ASKHIGH` | 4 | দিনের সর্বোচ্চ Ask মূল্য |
| `SYMBOL_ASKLOW` | 5 | দিনের সর্বনিম্ন Ask মূল্য |
| `SYMBOL_LAST` | 6 | সর্বশেষ deal-এর মূল্য |
| `SYMBOL_LASTHIGH` | 7 | দিনের সর্বোচ্চ Last মূল্য |
| `SYMBOL_LASTLOW` | 8 | দিনের সর্বনিম্ন Last মূল্য |

### Volume-সংক্রান্ত properties

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | দিনের প্রকৃত volume |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | দিনের সর্বোচ্চ প্রকৃত volume |
| `SYMBOL_VOLUMELOW_REAL` | 11 | দিনের সর্বনিম্ন প্রকৃত volume |
| `SYMBOL_VOLUME_MIN` | 22 | একটি deal-এর সর্বনিম্ন volume |
| `SYMBOL_VOLUME_MAX` | 23 | একটি deal-এর সর্বোচ্চ volume |
| `SYMBOL_VOLUME_STEP` | 24 | volume পরিবর্তনের সর্বনিম্ন ধাপ |
| `SYMBOL_VOLUME_LIMIT` | 25 | সর্বোচ্চ অনুমোদিত মোট volume |

### Trading-সংক্রান্ত properties

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | symbol-এর point value |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | position-এর জন্য গণনা করা tick-এর মূল্য |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | লাভের জন্য গণনা করা tick-এর মূল্য |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | ক্ষতির জন্য গণনা করা tick-এর মূল্য |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | মূল্যের সর্বনিম্ন পরিবর্তন |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | trading কন্ট্রাক্টের সাইজ |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | সঞ্চিত সুদ |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | অভিহিত মূল্য |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | তারল্যের হার |

### Swap rate

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Long position-এর swap-এর মান |
| `SYMBOL_SWAP_SHORT` | 27 | Short position-এর swap-এর মান |
| `SYMBOL_SWAP_SUNDAY` | 28 | রবিবারের swap-এর মান |
| `SYMBOL_SWAP_MONDAY` | 29 | সোমবারের swap-এর মান |
| `SYMBOL_SWAP_TUESDAY` | 30 | মঙ্গলবারের swap-এর মান |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | বুধবারের swap-এর মান |
| `SYMBOL_SWAP_THURSDAY` | 32 | বৃহস্পতিবারের swap-এর মান |
| `SYMBOL_SWAP_FRIDAY` | 33 | শুক্রবারের swap-এর মান |
| `SYMBOL_SWAP_SATURDAY` | 34 | শনিবারের swap-এর মান |

### Margin requirement

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | প্রাথমিক margin |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | রক্ষণাবেক্ষণ margin |
| `SYMBOL_MARGIN_HEDGED` | 48 | Hedged margin |

### Session-সংক্রান্ত properties

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | বর্তমান session-এর মোট volume |
| `SYMBOL_SESSION_TURNOVER` | 38 | বর্তমান session-এর মোট turnover |
| `SYMBOL_SESSION_INTEREST` | 39 | মোট open interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | BUY orderের বর্তমান volume |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | SELL orderের বর্তমান volume |
| `SYMBOL_SESSION_OPEN` | 42 | বর্তমান session-এর ওপেন মূল্য |
| `SYMBOL_SESSION_CLOSE` | 43 | বর্তমান session-এর ক্লোজ মূল্য |
| `SYMBOL_SESSION_AW` | 44 | ভারিত গড় মূল্য |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | বর্তমান session-এর নিষ্পত্তি মূল্য |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | বর্তমান session-এর সর্বনিম্ন মূল্য |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | বর্তমান session-এর সর্বোচ্চ মূল্য |

### Price analysis ও options

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | অপশনের স্ট্রাইক মূল্য |
| `SYMBOL_PRICE_CHANGE` | 49 | শতাংশে মূল্যের পরিবর্তন |
| `SYMBOL_PRICE_VOLATILITY` | 50 | শতাংশে মূল্যের অস্থিরতা |
| `SYMBOL_PRICE_THEORETICAL` | 51 | অপশনের তাত্ত্বিক মূল্য |
| `SYMBOL_PRICE_DELTA` | 52 | অপশন/ওয়ারেন্টের delta |
| `SYMBOL_PRICE_THETA` | 53 | অপশন/ওয়ারেন্টের theta |
| `SYMBOL_PRICE_GAMMA` | 54 | অপশন/ওয়ারেন্টের gamma |
| `SYMBOL_PRICE_VEGA` | 55 | অপশন/ওয়ারেন্টের vega |
| `SYMBOL_PRICE_RHO` | 56 | অপশন/ওয়ারেন্টের rho |
| `SYMBOL_PRICE_OMEGA` | 57 | অপশন/ওয়ারেন্টের omega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | অপশন/ওয়ারেন্টের সংবেদনশীলতা |
| `SYMBOL_COUNT` | 59 | মোট property-এর সংখ্যা |

**Python-এ ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Price-related constant access করুন
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Method call-এ ব্যবহার করুন
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **ডিফল্ট timeout:** `deadline` যদি `None` হয়, method অনির্দিষ্টকাল অপেক্ষা করবে (অথবা server timeout পর্যন্ত)।
* **Property-এর availability:** সব symbol-এর সব property পাওয়া যায় না। নির্দিষ্ট symbol-এর property সম্পর্কে জানতে broker-এর documentation দেখুন।
* **Tick value:** নির্ভুল P/L হিসাবের জন্য `SYMBOL_TRADE_TICK_VALUE` property ব্যবহার করুন।
* **volume-এর সীমা:** order স্থাপন করার আগে সবসময় `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` এবং `SYMBOL_VOLUME_STEP` পরীক্ষা করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) BID এবং ASK মূল্য পান

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BID মূল্য পান (সংক্ষিপ্ত ফরম্যাট - প্রস্তাবিত)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# ASK মূল্য পান
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Spread গণনা করুন
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) tradingয়ের জন্য volume-এর সীমা পান

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """কোনো symbol-এর volume limit দেখুন"""

    # সর্বনিম্ন volume পান
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # সর্বোচ্চ volume পান
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # volume পরিবর্তনের ধাপ পান
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"{symbol}-এর volume-এর সীমা:")
    print(f"  সর্বনিম্ন: {min_vol_data.value:.2f} লট")
    print(f"  সর্বোচ্চ: {max_vol_data.value:.2f} লট")
    print(f"  ধাপ: {step_data.value:.2f} লট")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# ব্যবহার:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) swap রেট পান

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Long এবং Short position-এর swap রেট পান"""

    # Long swap পান
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Short swap পান
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol}-এর swap:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# ব্যবহার:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) tick সাইজ এবং contract size পান

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """নির্ভুল গণনার জন্য tick সাইজ এবং contract size পান"""

    # tick সাইজ পান (মূল্যের সর্বনিম্ন পরিবর্তন)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # contract size পান
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # point-এর মান পান
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"{symbol}-এর trading স্পেসিফিকেশন:")
    print(f"  tick সাইজ: {tick_size_data.value}")
    print(f"  contract size: {contract_size_data.value}")
    print(f"  point-এর মান: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# ব্যবহার:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) মূল্য session-এর সীমার মধ্যে রয়েছে কি না পরীক্ষা করুন

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """মূল্য বর্তমান session-এর সীমার মধ্যে রয়েছে কি না পরীক্ষা করুন"""

    # session-এর মূল্যের সীমা পান
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] মূল্য {price} নির্ধারিত সীমার মধ্যে রয়েছে [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] মূল্য {price} নির্ধারিত সীমার বাইরে রয়েছে [{min_price}, {max_price}]")
        return False

# ব্যবহার:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## প্রচলিত প্যাটার্নসমূহ

### order স্থাপন করার আগে volume যাচাই করুন

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """volume symbol-এর শর্ত পূরণ করে কি না যাচাই করুন"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # volume-এর সীমা পরীক্ষা করুন
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] volume {volume} নির্ধারিত সীমার বাইরে রয়েছে [{min_vol}, {max_vol}]")
        return False

    # volume পরিবর্তনের ধাপ পরীক্ষা করুন
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] volume {volume} নির্ধারিত ধাপ {step}-এর সঙ্গে সামঞ্জস্যপূর্ণ নয়")
        return False

    return True
```

### বর্তমান মার্কেট মূল্য পান

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """BUY অথবা SELL-এর জন্য বর্তমান মার্কেট মূল্য পান"""

    if side.upper() == "BUY":
        # BUY orderের জন্য ASK মূল্য ব্যবহার করুন
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # SELL orderের জন্য BID মূল্য ব্যবহার করুন
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 আরও দেখুন

* [symbol_info_integer](./symbol_info_integer.md) — integer type-এর property-এর মান পান
* [symbol_info_string](./symbol_info_string.md) — string type-এর property-এর মান পান
* [symbol_params_many](./symbol_params_many.md) — এক call-এ symbol-এর সব parameter পান
