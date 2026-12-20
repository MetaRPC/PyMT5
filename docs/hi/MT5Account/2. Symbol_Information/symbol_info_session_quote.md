# symbol के quote session का समय प्राप्त करें

> **Request:** symbol के quote session का शुरू और समाप्त होने का समय प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_info_session_quote(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolInfoSessionQuote` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** सप्ताह के किसी खास दिन के लिए symbol के quote session का शुरू और समाप्त होने का समय देता है।
* **इसकी ज़रूरत क्यों पड़ती है।** जानें कि symbol के price quotes कब मिलेंगे और market hours समझें।
* **कब इस्तेमाल करें।** quote उपलब्धता जाँचने, automated trading का schedule बनाने और market खुलने के समय की पुष्टि के लिए।

---

## 🎯 उद्देश्य

quote session का schedule जानने के लिए इसका उपयोग करें:

* हर दिन के लिए symbol के quote session के समय प्राप्त करें
* जाँचें कि price updates कब उपलब्ध होते हैं
* market खुलने और बंद होने के समय की पुष्टि करें
* quotes की निगरानी का schedule बनाएँ
* session के बीच के breaks समझें
* trading sessions के साथ तालमेल रखें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_info_session_quote - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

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

**Request का message:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Reply का message:**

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

## 🔽 इनपुट

| पैरामीटर       | प्रकार                      | विवरण                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (required)          | symbol का नाम                  |
| `day_of_week`   | `DayOfWeek` (enum)        | सप्ताह का दिन (SUNDAY, MONDAY आदि) |
| `session_index` | `int` (required)          | session index (आमतौर पर मुख्य session के लिए 0) |
| `deadline`    | `datetime` (optional)     | gRPC call की समय-सीमा (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event |

---

## ⬆️ आउटपुट

| फ़ील्ड   | प्रकार        | Python Type | विवरण           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | session शुरू होने का समय (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | session समाप्त होने का समय (google.protobuf.Timestamp)   |

**Return value:** method `from` और `to` Timestamp fields वाला `SymbolInfoSessionQuoteData` object लौटाता है।

---

## 🧱 संबंधित enum (proto से)

> **Note:** Python code में market_info module से constants सीधे इस्तेमाल करें।

### `DayOfWeek`

`mt5-term-api-market-info.proto`.

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SUNDAY` | 0 | रविवार |
| `MONDAY` | 1 | सोमवार |
| `TUESDAY` | 2 | मंगलवार |
| `WEDNESDAY` | 3 | बुधवार |
| `THURSDAY` | 4 | गुरुवार |
| `FRIDAY` | 5 | शुक्रवार |
| `SATURDAY` | 6 | शनिवार |

**Python में इस्तेमाल:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: Monday quote session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"से: {getattr(session, 'from').seconds}s, तक: {session.to.seconds}s")
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** `execute_with_reconnect` के ज़रिए अस्थायी gRPC errors से बचाव की built-in सुविधा।
* **Default timeout:** अगर `deadline` की value `None` है, तो method अनिश्चित समय तक (या server timeout होने तक) प्रतीक्षा करेगा।
* **Timestamp format:** `from` और `to` fields, `seconds` और `nanos` attributes वाले `google.protobuf.Timestamp` objects होते हैं।
* **समय का अर्थ:** समय दिए गए दिन की आधी रात (00:00) से बीते सेकंड दर्शाता है।
* **Session index:** अधिकतर symbols का एक मुख्य session (index 0) होता है। कुछ में कई sessions हो सकते हैं (जैसे lunch break)।
* **कई sessions:** अगर symbol के एक दिन में कई quote sessions हों, तो अलग-अलग `session_index` values (0, 1, 2...) इस्तेमाल करें।
* **Timezone:** समय broker के server timezone में होता है, UTC में नहीं।
* **कोई session न हो:** session मौजूद न होने पर method error या zero timestamps लौटा सकता है।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) सोमवार का quote session प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: Monday quote session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"सोमवार का quote session:")
print(f"  शुरू: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  समाप्त: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) पूरे सप्ताह के quote sessions प्राप्त करें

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

print("EURUSD के quote sessions:")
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
        print(f"  {day_name:10s} कोई session नहीं")
```

### 3) timestamp को पढ़ने योग्य समय में बदलें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """protobuf Timestamp को datetime.time में बदलें।"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# प्राप्त करें: session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# समय को time objects में बदलें
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"quote session: {from_time} - {to_time}")
# Output: Quote session: 00:00:00 - 23:59:59
```

### 4) जाँचें कि किसी खास दिन symbol का quote session है या नहीं

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """जाँचें कि दिए गए दिन symbol का quote session है या नहीं।"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # जाँचें: if session has valid times (not zero)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# इस्तेमाल:
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("शनिवार को EURUSD के quotes उपलब्ध हैं")
else:
    print("शनिवार को EURUSD के quotes उपलब्ध नहीं हैं")
```

### 5) timeout के साथ session प्राप्त करें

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
    print(f"session सफलतापूर्वक मिला")
except Exception as e:
    print(f"timeout या error: {e}")
```

### 6) कई sessions जाँचें (lunch break सहित)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """किसी खास दिन के लिए symbol के सभी quote sessions प्राप्त करें।"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessions
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # जाँचें: if session is valid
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

# इस्तेमाल:
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} quote sessions मिले:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 यह भी देखें

* [symbol_info_session_trade](./symbol_info_session_trade.md) - trading session का समय प्राप्त करें
* [symbol_info_integer](./symbol_info_integer.md) - symbol की अन्य integer properties प्राप्त करें
* [symbol_info_double](./symbol_info_double.md) - symbol की double properties प्राप्त करें
