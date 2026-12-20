# Symbol-এর trading session-এর সময়সূচি নিন

> **Request:** নির্দিষ্ট symbol-এর trading session কখন শুরু ও শেষ হয়, তা জানুন।

**API information:**

* **low-level API:** `MT5Account.symbol_info_session_trade(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolInfoSessionTrade` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 সংক্ষেপে

* **কাজ কী।** সপ্তাহের নির্দিষ্ট দিনে কোনো symbol-এর trading session-এর শুরুর ও শেষের সময় জানায়।
* **কেন দরকার।** কখন symbol-এ trade করা বা order পাঠানো যাবে, এবং trading session ও quote session-এর মধ্যে পার্থক্য কী—তা বুঝতে সাহায্য করে।
* **কখন ব্যবহার করবেন।** trade করার সময় যাচাই করতে, order পাঠানোর সময় ঠিক করতে এবং automated trading-এর সময়সূচি তৈরি করতে এই method ব্যবহার করুন।

---

## 🎯 কী কাজে লাগে

trading session-এর সময়সূচি জানতে এই method ব্যবহার করুন। যেমন:

* সপ্তাহের প্রতিটি দিনে symbol-এর trading session কখন চলে তা জানা
* কখন order পাঠানো যাবে তা যাচাই করা
* trading session ও quote session-এর সময়ের তুলনা করা
* automated trading-এর সময়সূচি তৈরি করা
* session-এর বিরতি আছে কি না জানা
* market-এর কার্যক্রমের সময়ের সঙ্গে মিলিয়ে নেওয়া

---

## 📚 টিউটোরিয়াল

উদাহরণসহ ধাপে ধাপে ব্যাখ্যা দেখুন:

**-> [symbol_info_session_trade - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Method signature

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**Request message:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Reply message:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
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

**Return value:** method-টি `from` ও `to` Timestamp field-সহ `SymbolInfoSessionTradeData` object ফেরত দেয়।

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

# সোমবারের trading session নিন
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Trading session: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 নোট ও পরামর্শ

* **Automatic reconnection:** সাময়িক gRPC error হলে `execute_with_reconnect` স্বয়ংক্রিয়ভাবে আবার সংযোগ স্থাপন করে।
* **Default timeout:** `deadline`-এর মান `None` হলে method-টি অনির্দিষ্টকাল অপেক্ষা করবে, অথবা server timeout হওয়া পর্যন্ত।
* **Timestamp format:** `from` ও `to` হলো `google.protobuf.Timestamp` object; এগুলোতে `seconds` ও `nanos` attribute থাকে।
* **সময়ের হিসাব:** সময়গুলো নির্দিষ্ট দিনের মধ্যরাত (00:00) থেকে কত সেকেন্ড পেরিয়েছে, তা বোঝায়।
* **Session index:** বেশির ভাগ symbol-এর একটি প্রধান session থাকে (index 0)। কিছু symbol-এ একাধিক session থাকতে পারে, যেমন lunch break-এর আগে ও পরে।
* **একাধিক session:** দিনে একাধিক trading session থাকলে আলাদা `session_index` (0, 1, 2...) ব্যবহার করুন।
* **Timezone:** সময়গুলো broker server-এর timezone অনুযায়ী দেওয়া হয়, UTC অনুযায়ী নয়।
* **Session না থাকলে:** session না থাকলে method error দিতে পারে অথবা শূন্য timestamp ফেরত দিতে পারে।
* **Trading session ও quote session:** trading session-এ order পাঠানো যায়, আর quote session-এ price update পাওয়া যায়। এই দুই সময় আলাদা হতে পারে। market-এর পুরো সময়সূচি বুঝতে দুই method-এর তথ্যই দেখুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) সোমবারের trading session নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# সোমবারের trading session নিন
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"সোমবারের trading session:")
print(f"  শুরু: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  শেষ: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) সপ্তাহের সব trading session নিন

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

print("EURUSD-এর trading session:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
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

### 3) trading ও quote session-এর সময় তুলনা করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# trading session নিন
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# quote session নিন
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD-এর সোমবারের session:")
print(f"  Trading: {getattr(trade_session, 'from').seconds // 3600:02d}:{(getattr(trade_session, 'from').seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Quote: {getattr(quote_session, 'from').seconds // 3600:02d}:{(getattr(quote_session, 'from').seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Trading ও quote session-এর সময় আলাদা!")
```

### 4) এখন trading করা যাবে কি না যাচাই করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """বর্তমান সময়ে trading করা যাবে কি না যাচাই করুন"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # datetime-এ Monday=1, enum-এ Monday=1
    if day_of_week == 7:  # রবিবার
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # দিনের শুরু থেকে বর্তমান সময় পর্যন্ত সেকেন্ডের সংখ্যা
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # বর্তমান সময় trading session-এর মধ্যে পড়ে কি না যাচাই করুন
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# ব্যবহার
if await is_trading_allowed(account, "EURUSD"):
    print("Trading করা যাবে")
else:
    print("Trading বন্ধ")
```

### 5) এক দিনের সব session নিন (একাধিক session থাকলে)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """নির্দিষ্ট দিনে symbol-এর সব trading session ফেরত দেয়"""
    sessions = []
    session_index = 0

    while session_index < 10:  # সর্বোচ্চ 10টি session
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)}টি trading session পাওয়া গেছে:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) timeout দিয়ে session নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print("Session সফলভাবে পাওয়া গেছে")
except Exception as e:
    print(f"Timeout বা error: {e}")
```

---

## 📚 আরও দেখুন

* [symbol_info_session_quote](./symbol_info_session_quote.md) — quote session-এর সময়সূচি নিন
* [symbol_info_integer](./symbol_info_integer.md) — symbol-এর অন্যান্য integer property নিন
* [symbol_info_double](./symbol_info_double.md) — symbol-এর double property নিন
