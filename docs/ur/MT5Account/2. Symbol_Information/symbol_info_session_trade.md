# trade session اوقات (`symbol_info_session_trade`)

> **درخواست:** ہفتے کے دن trade session اوقات۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.symbol_info_session_trade(...)` (`package/MetaRpcMT5/mt5_account.py` میں)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto definition:** `SymbolInfoSessionTrade` (`mt5-term-api-market-info.proto` میں)

### RPC

* **سروس:** `mt5_term_api.MarketInfo`
* **میتھڈ:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** ٹریڈ کب اجازت ہے۔
* **آپ کو کیوں چاہیے۔** آرڈر reject سے بچیں۔
* **کب استعمال کریں۔** quote session کے ساتھ ملا کر۔

---

## 🎯 مقصد

* trade hours
* session index
* weekday

---

## 📚 ٹیوٹوریل

قطار بہ قطار تفصیل اور مثالوں کے لیے دیکھیں:
**-> [symbol_info_session_trade — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## میتھڈ کا دستخط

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

**درخواست کا پیغام:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**جواب کا پیغام:**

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

## 🔽 ان پُٹ

| Parameter       | Type                      | وضاحت                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (required)          | Symbol name                  |
| `day_of_week`   | `DayOfWeek` (enum)        | Day of week (SUNDAY, MONDAY, etc.) |
| `session_index` | `int` (required)          | Session index (usually 0 for main session) |
| `deadline`    | `datetime` (optional)     | gRPC کال کی آخری تاریخ (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | آپریشن منسوخ کرنے کا event |

---

## ⬆️ آؤٹ پُٹ

| فیلڈ   | Type        | Python Type | وضاحت           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Session start time (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Session end time (google.protobuf.Timestamp)   |

**واپسی کی قدر:** `SymbolInfoSessionTradeData`؛ `from` اور `to` Timestamp فیلڈز۔

---

## 🧱 متعلقہ enums (proto سے)

> **نوٹ:** In Python code, use constants directly from the market_info module.

### `DayOfWeek`

بیان کردہ: `mt5-term-api-market-info.proto`.

| Constant | Value | وضاحت |
|----------|-------|-------------|
| `SUNDAY` | 0 | Sunday |
| `MONDAY` | 1 | Monday |
| `TUESDAY` | 2 | Tuesday |
| `WEDNESDAY` | 3 | Wednesday |
| `THURSDAY` | 4 | Thursday |
| `FRIDAY` | 5 | Friday |
| `SATURDAY` | 6 | Saturday |

**Python میں استعمال:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get Monday trading session
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Trading hours: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 نوٹس اور تجاویز

* **خودکار دوبارہ کنکشن:** `execute_with_reconnect` کے ذریعے عارضی gRPC غلطیوں پر تحفظ۔
* **ڈیفالٹ timeout:** اگر `deadline` `None` ہو تو میتھڈ لامحدود انتظار کرے گی (یا سرور timeout تک)۔
* **Timestamp فارمیٹ:** `from` اور `to` — `google.protobuf.Timestamp`؛ `seconds` اور `nanos`۔
* **وقت کا مطلب:** مخصوص دن کی آدھی رات (00:00) سے سیکنڈز۔
* **Session index:** زیادہ تر سمبلز کا ایک مین session (index 0)؛ کچھ کے متعدد sessions (lunch وغیرہ)۔
* **متعدد sessions:** دن میں کئی trade sessions ہوں تو مختلف `session_index` (0, 1, 2...)۔
* **Timezone:** بروکر سرور timezone؛ UTC نہیں۔
* **Session نہ ہو:** error یا صفر timestamps آ سکتے ہیں۔
* **Trade بمقابلہ Quote:** آرڈر لگانے والے sessions قیمت اپڈیٹ sessions سے مختلف ہو سکتے ہیں — مکمل شیڈول کے لیے دونوں میتھڈز۔

---

## 🔗 استعمال کی مثالیں

### 1) Get Monday trade session

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get Monday trade session
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Monday Trade Session:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Get all weekly trade sessions

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("EURUSD Trade Sessions:")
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
        print(f"  {day_name:10s} No session")
```

### 3) Compare trade vs quote sessions

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get trade session
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Get quote session
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD Monday Sessions:")
print(f"  Trade: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Quote: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Trade and quote sessions differ!")
```

### 4) Check if trading is allowed now

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Check if trading is allowed at current time"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Monday=1 in datetime, Monday=1 in enum
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Current time in seconds from midnight
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Check if within trading session
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Usage
if await is_trading_allowed(account, "EURUSD"):
    print("Trading is ALLOWED")
else:
    print("Trading is CLOSED")
```

### 5) Get all sessions for a day (multiple sessions)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Get all trade sessions for a symbol on a specific day"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessions
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Check if session is valid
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

# Usage
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Found {len(sessions)} trade session(s):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Get session with timeout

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
    print(f"Session retrieved successfully")
except Exception as e:
    print(f"Timeout or error: {e}")
```

---

## 📚 مزید دیکھیں

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Get quote session times
* [symbol_info_integer](./symbol_info_integer.md) - Get other symbol integer properties
* [symbol_info_double](./symbol_info_double.md) - Get symbol double properties
