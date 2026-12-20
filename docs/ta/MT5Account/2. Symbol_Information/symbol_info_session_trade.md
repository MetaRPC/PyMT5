# symbol Trade session நேரங்களைப் பெறுதல்

> ஒரு குறியீட்டில் வர்த்தகம் செய்யக்கூடிய அமர்வின் தொடக்க, முடிவு நேரங்களைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_info_session_trade(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolInfoSessionTrade` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** வாரத்தின் குறிப்பிட்ட நாளில் symbol-க்கான trading session தொடக்க, முடிவு நேரங்களைப் பெறவும்.
* **எதற்குப் பயன்படும்?** symbol-களில் எப்போது trade செய்யலாம், trading நேரமும் quote நேரமும் எவ்வாறு வேறுபடுகின்றன என்பதை அறியவும்.
* **எப்போது பயன்படுத்த வேண்டும்?** trading எப்போது அனுமதிக்கப்படுகிறது எனச் சரிபார்க்கவும், order இடும் நேரத்தை உறுதிப்படுத்தவும், automated trading அட்டவணையைத் திட்டமிடவும் இதைப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

trade session அட்டவணைகளைப் பெற இதைப் பயன்படுத்துங்கள்:

* ஒவ்வொரு நாளுக்குமான symbol trade session நேரங்களைப் பெற
* order இட அனுமதி உள்ள நேரத்தைச் சரிபார்க்க
* trading நேரத்தையும் quote நேரத்தையும் ஒப்பிட்டு உறுதிப்படுத்த
* automated trading அட்டவணைகளைத் திட்டமிட
* session இடைவேளைகளைப் புரிந்துகொள்ள
* சந்தை நேரங்களுடன் ஒருங்கிணைக்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_info_session_trade - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

## 🔽 உள்ளீடு

| அளவுரு       | வகை                      | விளக்கம்                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (required)          | symbol பெயர்                  |
| `day_of_week`   | `DayOfWeek` (enum)        | வாரநாள் (SUNDAY, MONDAY போன்றவை) |
| `session_index` | `int` (required)          | session index (முதன்மை session பொதுவாக 0) |
| `deadline`    | `datetime` (optional)     | gRPC call-க்கான deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு |

---

## ⬆️ வெளியீடு

| புலம்   | வகை        | Python Type | விளக்கம்           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | session தொடக்க நேரம் (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | session முடிவு நேரம் (google.protobuf.Timestamp)   |

**திரும்பும் மதிப்பு:** இந்த method `SymbolInfoSessionTradeData` object-ஐத் திருப்புகிறது. அதில் `from` and `to` Timestamp புலங்கள் உள்ளது.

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

# திங்கட்கிழமை trading session-ஐப் பெறுதல்
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"trading நேரம்: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **Timestamp format:** `from`, `to` புலங்கள் `seconds`, `nanos` பண்புகளைக் கொண்ட `google.protobuf.Timestamp` object-கள்.
* **Time interpretation:** குறிப்பிட்ட நாளின் நள்ளிரவு (00:00) முதல் விநாடிகளாக நேரம் வழங்கப்படும்.
* **Session index:** பெரும்பாலான symbol-களுக்கு ஒரு முதன்மை session (index 0) இருக்கும். சிலவற்றுக்கு பல session-கள் இருக்கலாம் (உணவு இடைவேளை போன்றவை).
* **ஒரே நாளில் பல வர்த்தக அமர்வுகள்:** ஒவ்வொரு அமர்வுக்கும் அதற்குரிய `session_index` மதிப்பைப் பயன்படுத்துங்கள் (`0`, `1`, `2`, …).
* **Timezone:** நேரங்கள் UTC-இல் அல்ல; broker server-இன் timezone-இல் இருக்கும்.
* **session இல்லை:** அந்த session இல்லையெனில் method error அல்லது பூஜ்ஜிய timestamp-களைத் தரலாம்.
* **Trading மற்றும் quote session-கள்:** order இடக்கூடிய trading session-களும் விலை புதுப்பிக்கப்படும் quote session-களும் வேறுபடலாம். சந்தை நேரங்களை முழுமையாக அறிய இரண்டு method-களையும் பயன்படுத்தவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) திங்கட்கிழமை trade session-ஐப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get திங்கள் trade session
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"திங்கள் Trade Session:")
print(f"  தொடக்கம்: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  முடிவு: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) வாரத்தின் எல்லா trade session-களையும் பெறுதல்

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

print("EURUSD trading session-கள்:")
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
        print(f"  {day_name:10s} session இல்லை")
```

### 3) trade மற்றும் quote session-களை ஒப்பிடுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# trading session-ஐப் பெறுதல்
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# quote session-ஐப் பெறுதல்
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD திங்கள் Sessions:")
print(f"  trading: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  quote: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  trading மற்றும் quote session-கள் வேறுபடுகின்றன!")
```

### 4) தற்போது trading அனுமதிக்கப்பட்டுள்ளதா எனச் சரிபார்த்தல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """தற்போது trading அனுமதிக்கப்பட்டுள்ளதா எனச் சரிபார்த்தல்"""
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

        # நள்ளிரவிலிருந்து கடந்த வினாடிகளில் தற்போதைய நேரம்
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # trading session-க்குள் உள்ளதா எனச் சரிபார்த்தல்
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# பயன்பாடு
if await is_trading_allowed(account, "EURUSD"):
    print("trading அனுமதிக்கப்படுகிறது")
else:
    print("trading மூடப்பட்டுள்ளது")
```

### 5) ஒரு நாளின் எல்லா session-களையும் பெறுதல் (பல session-கள்)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """குறிப்பிட்ட நாளில் symbol-க்கான எல்லா trading session-களையும் பெறுதல்"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessions
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} trading session(கள்) கிடைத்தன:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) timeout வரம்புடன் session-ஐப் பெறுதல்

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
    print(f"session வெற்றிகரமாகப் பெறப்பட்டது")
except Exception as e:
    print(f"timeout அல்லது பிழை: {e}")
```

---

## 📚 மேலும் பார்க்க

* [symbol_info_session_quote](./symbol_info_session_quote.md) - quote session நேரங்களைப் பெற
* [symbol_info_integer](./symbol_info_integer.md) - பிற integer symbol property-களைப் பெற
* [symbol_info_double](./symbol_info_double.md) - double symbol property-களைப் பெற
