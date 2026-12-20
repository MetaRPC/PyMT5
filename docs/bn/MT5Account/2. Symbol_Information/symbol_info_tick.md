# বর্তমান symbol tick-এর তথ্য নিন

> **Request:** নির্দিষ্ট symbol-এর বর্তমান tick data সংগ্রহ করুন (Bid, Ask, last, volume, time)।

**API information:**

* **low-level API:** `MT5Account.symbol_info_tick(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolInfoTick` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 সংক্ষেপে

* **কাজ কী।** symbol-এর সর্বশেষ tick snapshot দেয়; এতে Bid/Ask price, volume ও timestamp থাকে।
* **কেন দরকার।** quote দেখা, Spread হিসাব করা এবং trading-এর আগে data কতটা সাম্প্রতিক তা যাচাই করতে real-time price data কাজে লাগে।
* **কখন ব্যবহার করবেন।** একবারের tick query-র জন্য এই method ব্যবহার করুন। নিয়মিত update পেতে streaming method `on_symbol_tick()` ব্যবহার করুন।

---

## 🎯 কী কাজে লাগে

বর্তমান market data পেতে এই method ব্যবহার করুন। যেমন:

* UI-তে live Bid/Ask price দেখানো
* বর্তমান Spread হিসাব করা
* quote কতটা সাম্প্রতিক তা দেখা (tick-এর বয়স)
* সর্বশেষ trade-এর price ও volume নেওয়া
* order পাঠানোর আগে market data যাচাই করা
* latency বোঝার জন্য tick timestamp দেখা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ ধাপে ধাপে ব্যাখ্যা দেখুন:

**-> [symbol_info_tick - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Method signature

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Request message:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Reply message:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ----------- | ----------------------- | -------------------- |
| `symbol` | `str` (required) | symbol-এর নাম |
| `deadline` | `datetime` (optional) | gRPC call-এর সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation বাতিল করার event |

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time` | `int64` | `int` | broker server-এর timezone-এ tick-এর Unix timestamp (সেকেন্ডে) |
| `time_utc` | `int64` | `int` | একই মুহূর্তের UTC timestamp |
| `bid` | `double` | `float` | বর্তমান সেরা Bid price |
| `ask` | `double` | `float` | বর্তমান সেরা Ask price |
| `last` | `double` | `float` | সর্বশেষ deal-এর price (থাকলে) |
| `volume` | `uint64` | `int` | tick volume (tick-এর সংখ্যা) |
| `time_msc` | `int64` | `int` | broker server-এর timezone-এ tick-এর সময় (মিলিসেকেন্ডে) |
| `time_msc_utc` | `int64` | `int` | একই মুহূর্তের UTC সময় (মিলিসেকেন্ডে) |
| `flags` | `uint32` | `int` | tick-এর flag-গুলোর bitmask (MT5 tick flags) |
| `volume_real` | `double` | `float` | প্রকৃত volume (broker দিলে) |

**Return value:** method-টি tick data-র সব field-সহ `MrpcMqlTick` object ফেরত দেয়।

---

## 🧩 নোট ও পরামর্শ

* **Automatic reconnection:** সাময়িক gRPC error হলে `execute_with_reconnect` স্বয়ংক্রিয়ভাবে আবার সংযোগ স্থাপন করে।
* **Default timeout:** `deadline`-এর মান `None` হলে method-টি অনির্দিষ্টকাল অপেক্ষা করবে, অথবা server timeout হওয়া পর্যন্ত।
* **Symbol synchronization:** বৈধ data পেতে symbol-টি select করা এবং synchronize হওয়া দরকার। Bid/Ask শূন্য হলে আগে `symbol_select()` ও `symbol_is_synchronized()` call করুন।
* **Time field:** `time` (সেকেন্ডে) ও `time_msc` (মিলিসেকেন্ডে) broker server-এর timezone অনুযায়ী Unix timestamp। একই সময় UTC-তে পেতে `time_utc` / `time_msc_utc` ব্যবহার করুন।
* **Spread হিসাব:** Spread = `ask - bid`। মধ্যবর্তী price = `(ask + bid) / 2`।
* **Volume field:** `volume` হলো tick-এর সংখ্যা (`uint64`); `volume_real` হলো বাস্তবে trade হওয়া volume (`double`)।
* **Flags field:** কোন tick property বদলেছে তা bitmask-এ বোঝানো হয় (Bid, Ask, last বা volume পরিবর্তন)।
* **সাম্প্রতিকতা যাচাই:** data পুরোনো কি না বুঝতে বর্তমান timestamp-এর সঙ্গে `time` তুলনা করুন।
* **শূন্য value:** tick data-র সব value শূন্য হলে symbol-টি হয়তো select বা synchronize করা হয়নি।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) বর্তমান Bid/Ask ও Spread নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# বর্তমান tick নিন
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  মধ্যবর্তী মূল্য: {(tick.bid + tick.ask) / 2}")
```

### 2) tick কতটা সাম্প্রতিক তা যাচাই করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# tick নিন এবং এর বয়স যাচাই করুন
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"tick-এর বয়স: {age_seconds} সেকেন্ড")

    if age_seconds > 5:
        print("সতর্কতা: tick data পুরোনো হতে পারে!")
    else:
        print("tick data সাম্প্রতিক")
else:
    print("tick-এর সময় পাওয়া যায়নি")
```

### 3) tick নেওয়ার আগে symbol synchronize হয়েছে কি না যাচাই করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# symbol synchronize হয়েছে কি না যাচাই করুন
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"symbol {symbol} synchronize হয়নি, select করা হচ্ছে...")

    # symbol select করুন
    await account.symbol_select(symbol, True)

    # synchronization-এর জন্য অপেক্ষা করুন
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synchronize হয়েছে: {sync_status.is_synchronized}")

# এবার tick নিন
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) volume-সংক্রান্ত তথ্য দেখুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# volume data-সহ tick নিন
tick = await account.symbol_info_tick(symbol="EURUSD")

print("Volume-সংক্রান্ত তথ্য:")
print(f"  Tick volume (সংখ্যা): {tick.volume}")
print(f"  প্রকৃত volume: {tick.volume_real}")
print(f"  সর্বশেষ trade-এর price: {tick.last}")
```

### 5) timestamp-গুলো পড়ার উপযোগী format-এ রূপান্তর করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# tick নিন
tick = await account.symbol_info_tick(symbol="GBPUSD")

# timestamp-গুলো রূপান্তর করুন
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"tick-এর সময়: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"tick-এর সময় (ms): {time_msc_dt.isoformat()}")
    print(f"মিলিসেকেন্ডের অংশ: {tick.time_msc_utc % 1000}ms")
```

### 6) timeout দিয়ে tick নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# cancellation event তৈরি করুন
cancel_event = asyncio.Event()

# deadline নির্ধারণ করুন
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick পাওয়া গেছে: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout বা error: {e}")
```

### 7) trading-এর আগে tick data যাচাই করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """tick data সাম্প্রতিক এবং trading-এর জন্য বৈধ কি না যাচাই করুন"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Bid/Ask শূন্যের বেশি কি না যাচাই করুন
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"অবৈধ মূল্য: bid={tick.bid}, ask={tick.ask}")
            return False

        # Spread গ্রহণযোগ্য কি না যাচাই করুন (শূন্যের বেশি এবং অতিরিক্ত বড় নয়)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"অবৈধ Spread: {spread}")
            return False

        # tick কতটা সাম্প্রতিক তা যাচাই করুন (10 সেকেন্ডের বেশি পুরোনো নয়)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick অনেক পুরোনো: {age} সেকেন্ড")
                return False

        print("tick data যাচাই করা হয়েছে")
        return True

    except Exception as e:
        print(f"যাচাই করতে error হয়েছে: {e}")
        return False

# ব্যবহার
if await validate_tick(account, "EURUSD"):
    print("order পাঠানোর জন্য প্রস্তুত")
else:
    print("tick যাচাই ব্যর্থ হয়েছে, trade করা যাবে না")
```

---

## 📚 আরও দেখুন

* [symbol_is_synchronized](./symbol_is_synchronized.md) — symbol-এর synchronization status যাচাই করুন
* [symbol_select](./symbol_select.md) — Market Watch-এ symbol select বা deselect করুন
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) — real-time tick update পেতে subscribe করুন
* [symbol_info_double](./symbol_info_double.md) — symbol-এর double property নিন
