# symbol Quote session நேரங்களைப் பெறுதல்

> ஒரு வர்த்தகக் குறியீட்டுக்கு விலைகள் வழங்கப்படும் அமர்வு எப்போது தொடங்கி முடிகிறது என்பதை அறியலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_info_session_quote(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolInfoSessionQuote` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** வாரத்தின் குறிப்பிட்ட நாளில் symbol-க்கான quote session தொடக்க, முடிவு நேரங்களைப் பெறவும்.
* **எதற்குப் பயன்படும்?** விலை quote-கள் எப்போது கிடைக்கும், சந்தை நேரம் என்ன என்பதை அறியவும்.
* **எப்போது பயன்படுத்த வேண்டும்?** symbol-க்கு quote கிடைக்கிறதா எனச் சரிபார்க்கவும், automated trading அட்டவணையைத் திட்டமிடவும், சந்தை திறந்திருக்கும் நேரத்தை உறுதிப்படுத்தவும் இதைப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

quote session அட்டவணைகளைப் பெற இதைப் பயன்படுத்துங்கள்:

* ஒவ்வொரு நாளுக்குமான symbol quote session நேரங்களைப் பெற
* விலை update-கள் எப்போது கிடைக்கும் எனச் சரிபார்க்க
* சந்தை திறப்பு/மூடல் நேரங்களைச் சரிபார்க்க
* quote கண்காணிப்பு அட்டவணைகளைத் திட்டமிட
* session இடைவேளைகளைப் புரிந்துகொள்ள
* trading session-களுடன் ஒருங்கிணைக்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_info_session_quote - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

## 🔽 உள்ளீடு

| அளவுரு       | வகை                      | விளக்கம்                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (required)          | symbol பெயர்                  |
| `day_of_week`   | `DayOfWeek` (enum)        | வாரத்தின் நாள் (SUNDAY, MONDAY போன்றவை) |
| `session_index` | `int` (required)          | session index (முதன்மை session-க்கு வழக்கமாக 0) |
| `deadline`    | `datetime` (optional)     | gRPC call-க்கான deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு |

---

## ⬆️ வெளியீடு

| புலம்   | வகை        | Python Type | விளக்கம்           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | session தொடக்க நேரம் (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | session முடிவு நேரம் (google.protobuf.Timestamp)   |

**திரும்பும் மதிப்பு:** இந்த method `SymbolInfoSessionQuoteData` object-ஐத் திருப்புகிறது. அதில் `from` and `to` Timestamp புலங்கள் உள்ளது.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **குறிப்பு:** Python code-இல் market_info module-இலிருந்து constant-களை நேரடியாகப் பயன்படுத்துங்கள்.

### `DayOfWeek`

`mt5-term-api-market-info.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SUNDAY` | 0 | ஞாயிறு |
| `MONDAY` | 1 | திங்கள் |
| `TUESDAY` | 2 | செவ்வாய் |
| `WEDNESDAY` | 3 | புதன் |
| `THURSDAY` | 4 | வியாழன் |
| `FRIDAY` | 5 | வெள்ளி |
| `SATURDAY` | 6 | சனி |

**Python-இல் பயன்படுத்துவது:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# திங்கட்கிழமை quote session-ஐப் பெறுதல்
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"தொடக்கம்: {getattr(session, 'from').seconds}s, முடிவு: {session.to.seconds}s")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **Timestamp format:** `from`, `to` புலங்கள் `seconds`, `nanos` பண்புகளைக் கொண்ட `google.protobuf.Timestamp` object-கள்.
* **Time interpretation:** குறிப்பிட்ட நாளின் நள்ளிரவு (00:00) முதல் விநாடிகளாக நேரம் வழங்கப்படும்.
* **Session index:** பெரும்பாலான symbol-களுக்கு ஒரு முதன்மை session (index 0) இருக்கும். சிலவற்றுக்கு பல session-கள் இருக்கலாம் (உணவு இடைவேளை போன்றவை).
* **ஒரே நாளில் பல விலை அமர்வுகள்:** ஒவ்வொரு அமர்வுக்கும் அதற்குரிய `session_index` மதிப்பைப் பயன்படுத்துங்கள் (`0`, `1`, `2`, …).
* **Timezone:** நேரங்கள் UTC-இல் அல்ல; broker server-இன் timezone-இல் இருக்கும்.
* **session இல்லை:** அந்த session இல்லையெனில் method error அல்லது பூஜ்ஜிய timestamp-களைத் தரலாம்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) திங்கட்கிழமை quote session-ஐப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# திங்கட்கிழமை quote session-ஐப் பெறுதல்
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"திங்கட்கிழமை quote session:")
print(f"  தொடக்கம்: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  முடிவு: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) வாரத்தின் அனைத்து quote session-களையும் பெறுதல்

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

print("EURUSD quote session-கள்:")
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
        print(f"  {day_name:10s} session இல்லை")
```

### 3) timestamp-ஐப் படிக்கக்கூடிய நேரமாக மாற்றுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """protobuf Timestamp-ஐ datetime.time-ஆக மாற்றுதல்"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# session-ஐப் பெறுதல்
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# time object-களாக மாற்றுதல்
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Quote session நேரம்: {from_time} - {to_time}")
# வெளியீடு: quote session: 00:00:00 - 23:59:59
```

### 4) குறிப்பிட்ட நாளில் symbol-க்கு quote session உள்ளதா எனச் சரிபார்த்தல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """குறிப்பிட்ட நாளில் symbol-க்கு quote session உள்ளதா எனச் சரிபார்த்தல்"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # session நேரங்கள் செல்லுபடியாகிறதா (பூஜ்ஜியம் அல்லவா) எனச் சரிபார்க்கவும்
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# பயன்பாடு
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD-க்கு சனிக்கிழமை quote உள்ளது")
else:
    print("EURUSD-க்கு சனிக்கிழமை quote இல்லை")
```

### 5) timeout உடன் session-ஐப் பெறுதல்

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
    print(f"session வெற்றிகரமாகப் பெறப்பட்டது")
except Exception as e:
    print(f"timeout அல்லது பிழை: {e}")
```

### 6) பல session-கள் உள்ளனவா எனச் சரிபார்த்தல் (மதிய இடைவேளை)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """குறிப்பிட்ட நாளில் symbol-க்கான எல்லா quote session-களையும் பெறுதல்"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessions
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # session செல்லுபடியாகிறதா எனச் சரிபார்க்கவும்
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

# பயன்பாடு
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} quote session(கள்) கிடைத்தன:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 மேலும் பார்க்க

* [symbol_info_session_trade](./symbol_info_session_trade.md) - trading session நேரங்களைப் பெற
* [symbol_info_integer](./symbol_info_integer.md) - பிற integer symbol property-களைப் பெற
* [symbol_info_double](./symbol_info_double.md) - double symbol property-களைப் பெற
