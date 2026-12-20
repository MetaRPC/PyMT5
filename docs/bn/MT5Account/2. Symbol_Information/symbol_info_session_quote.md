# Symbol-এর quote session-এর সময়সূচি নিন

> **Request:** নির্দিষ্ট symbol-এর quote session কখন শুরু ও শেষ হয়, তা জানুন।

**API information:**

* **low-level API:** `MT5Account.symbol_info_session_quote(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolInfoSessionQuote` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 সংক্ষেপে

* **কাজ কী।** সপ্তাহের নির্দিষ্ট দিনে কোনো symbol-এর quote session-এর শুরুর ও শেষের সময় জানায়।
* **কেন দরকার।** কখন symbol-এর price quote পাওয়া যায় এবং market কখন খোলা থাকে, তা বুঝতে সাহায্য করে।
* **কখন ব্যবহার করবেন।** quote পাওয়া যাচ্ছে কি না যাচাই করতে, automated trading-এর সময়সূচি তৈরি করতে, এবং market খোলার সময় নিশ্চিত করতে এই method ব্যবহার করুন।

---

## 🎯 কী কাজে লাগে

quote session-এর সময়সূচি জানতে এই method ব্যবহার করুন। যেমন:

* সপ্তাহের প্রতিটি দিনে symbol-এর quote session কখন চলে তা জানা
* কখন price update পাওয়া যায় তা যাচাই করা
* market খোলা ও বন্ধের সময় নিশ্চিত করা
* quote monitor করার সময়সূচি তৈরি করা
* session-এর বিরতি আছে কি না জানা
* trading session-এর সঙ্গে সময় মেলানো

---

## 📚 টিউটোরিয়াল

উদাহরণসহ ধাপে ধাপে ব্যাখ্যা দেখুন:

**-> [symbol_info_session_quote - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Method signature

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**Request message:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Reply message:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| --------------- | ------------------------- | ---------------------------- |
| `symbol` | `str` (required) | symbol-এর নাম |
| `day_of_week` | `DayOfWeek` (enum) | সপ্তাহের দিন (SUNDAY, MONDAY ইত্যাদি) |
| `session_index` | `int` (required) | session-এর index (প্রধান session-এর জন্য সাধারণত 0) |
| `deadline` | `datetime` (optional) | gRPC call-এর সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation বাতিল করার event |

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| ------- | ----------- | ----------- | --------------------- |
| `from` | `Timestamp` | `Timestamp` | session শুরুর সময় (`google.protobuf.Timestamp`) |
| `to` | `Timestamp` | `Timestamp` | session শেষের সময় (`google.protobuf.Timestamp`) |

**Return value:** method-টি `from` ও `to` Timestamp field-সহ `SymbolInfoSessionQuoteData` object ফেরত দেয়।

---

## 🧱 সংশ্লিষ্ট enum-সমূহ (proto থেকে)

> **Note:** Python code-এ `market_info` module থেকে constant সরাসরি ব্যবহার করুন।

### `DayOfWeek`

`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SUNDAY` | 0 | রবিবার |
| `MONDAY` | 1 | সোমবার |
| `TUESDAY` | 2 | মঙ্গলবার |
| `WEDNESDAY` | 3 | বুধবার |
| `THURSDAY` | 4 | বৃহস্পতিবার |
| `FRIDAY` | 5 | শুক্রবার |
| `SATURDAY` | 6 | শনিবার |

**Python-এ ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# সোমবারের quote session নিন
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"শুরু: {getattr(session, 'from').seconds}s, শেষ: {session.to.seconds}s")
```

---

## 🧩 নোট ও পরামর্শ

* **Automatic reconnection:** সাময়িক gRPC error হলে `execute_with_reconnect` স্বয়ংক্রিয়ভাবে আবার সংযোগ স্থাপন করে।
* **Default timeout:** `deadline`-এর মান `None` হলে method-টি অনির্দিষ্টকাল অপেক্ষা করবে, অথবা server timeout হওয়া পর্যন্ত।
* **Timestamp format:** `from` ও `to` হলো `google.protobuf.Timestamp` object; এগুলোতে `seconds` ও `nanos` attribute থাকে।
* **সময়ের হিসাব:** সময়গুলো নির্দিষ্ট দিনের মধ্যরাত (00:00) থেকে কত সেকেন্ড পেরিয়েছে, তা বোঝায়।
* **Session index:** বেশির ভাগ symbol-এর একটি প্রধান session থাকে (index 0)। কিছু symbol-এ একাধিক session থাকতে পারে, যেমন lunch break-এর আগে ও পরে।
* **একাধিক session:** দিনে একাধিক quote session থাকলে আলাদা `session_index` (0, 1, 2...) ব্যবহার করুন।
* **Timezone:** সময়গুলো broker server-এর timezone অনুযায়ী দেওয়া হয়, UTC অনুযায়ী নয়।
* **Session না থাকলে:** session না থাকলে method error দিতে পারে অথবা শূন্য timestamp ফেরত দিতে পারে।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) সোমবারের quote session নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# সোমবারের quote session নিন
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"সোমবারের quote session:")
print(f"  শুরু: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  শেষ: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) সপ্তাহের সব quote session নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "রবিবার",
    market_info_pb2.MONDAY: "সোমবার",
    market_info_pb2.TUESDAY: "মঙ্গলবার",
    market_info_pb2.WEDNESDAY: "বুধবার",
    market_info_pb2.THURSDAY: "বৃহস্পতিবার",
    market_info_pb2.FRIDAY: "শুক্রবার",
    market_info_pb2.SATURDAY: "শনিবার"
}

print("EURUSD-এর quote session:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} কোনো session নেই")
```

### 3) timestamp-কে পড়ার উপযোগী সময়ে রূপান্তর করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """protobuf Timestamp-কে datetime.time-এ রূপান্তর করে"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# session নিন
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# time object-এ রূপান্তর করুন
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Quote session: {from_time} - {to_time}")
# Output: Quote session: 00:00:00 - 23:59:59
```

### 4) নির্দিষ্ট দিনে symbol-এর quote session আছে কি না যাচাই করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """নির্দিষ্ট দিনে symbol-এর quote session আছে কি না যাচাই করুন"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # session-এর সময় শূন্য কি না যাচাই করুন
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# ব্যবহার
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("শনিবার EURUSD-এর quote পাওয়া যায়")
else:
    print("শনিবার EURUSD-এর quote পাওয়া যায় না")
```

### 5) timeout দিয়ে session নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print("Session সফলভাবে পাওয়া গেছে")
except Exception as e:
    print(f"Timeout বা error: {e}")
```

### 6) একাধিক session আছে কি না দেখুন (lunch break)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """নির্দিষ্ট দিনে symbol-এর সব quote session ফেরত দেয়"""
    sessions = []
    session_index = 0

    while session_index < 10:  # সর্বোচ্চ 10টি session
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # session-এ সময় আছে কি না যাচাই করুন
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# ব্যবহার
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)}টি quote session পাওয়া গেছে:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 আরও দেখুন

* [symbol_info_session_trade](./symbol_info_session_trade.md) — trading session-এর সময়সূচি নিন
* [symbol_info_integer](./symbol_info_integer.md) — symbol-এর অন্যান্য integer property নিন
* [symbol_info_double](./symbol_info_double.md) — symbol-এর double property নিন
