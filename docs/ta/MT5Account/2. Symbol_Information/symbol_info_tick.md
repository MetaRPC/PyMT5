# symbol-இன் தற்போதைய Tick-ஐப் பெறுதல்

> ஒரு வர்த்தகக் குறியீட்டின் சமீபத்திய tick-இல் உள்ள bid, ask, கடைசி விலை, வர்த்தக அளவு, நேரம் ஆகியவற்றைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_info_tick(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolInfoTick` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** bid/ask விலைகள், volume, timestamp-களுடன் symbol-இன் சமீபத்திய tick snapshot-ஐப் பெறவும்.
* **எதற்குப் பயன்படும்?** quote-களுக்கான நிகழ்நேர விலைத் தரவைப் பெறவும், Spread-ஐக் கணக்கிடவும், trading-க்கு முன் data புதிதா எனச் சரிபார்க்கவும்.
* **எப்போது பயன்படுத்த வேண்டும்?** ஒரு tick-ஐப் பெற இதைப் பயன்படுத்தவும். தொடர்ந்து புதுப்பிக்க streaming method `on_symbol_tick()`-ஐப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

தற்போதைய சந்தைத் தரவைப் பெற இதைப் பயன்படுத்துங்கள்:

* UI-இல் நேரடி bid/ask விலைகளைக் காட்ட
* தற்போதைய spread-ஐக் கணக்கிட
* quote புதிதா எனச் சரிபார்க்க (tick வயது)
* கடைசி trade விலை மற்றும் volume-களைப் பெற
* order இடுவதற்கு முன் சந்தைத் தரவைச் சரிபார்க்க
* தாமதத்தைக் கண்காணிக்க tick timestamp-களைப் பார்க்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_info_tick - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

## 🔽 உள்ளீடு

| அளவுரு   | வகை                    | விளக்கம்          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (required)        | symbol பெயர்          |
| `deadline`    | `datetime` (optional)             | gRPC call-க்கான deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு |

---

## ⬆️ வெளியீடு

| புலம்         | வகை     | Python Type | விளக்கம்                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | broker server நேர மண்டலத்தில் tick நேரம், Unix timestamp (விநாடிகள்)           |
| `time_utc`    | `int64`  | `int`       | UTC-இல் உள்ள `time` (அதே நேரக் கணம்)    |
| `bid`         | `double` | `float`     | தற்போதைய சிறந்த bid விலை                     |
| `ask`         | `double` | `float`     | தற்போதைய சிறந்த ask விலை                     |
| `last`        | `double` | `float`     | கிடைத்தால் கடைசி deal விலை                    |
| `volume`      | `uint64` | `int`       | tick volume (tick-களின் எண்ணிக்கை)             |
| `time_msc`    | `int64`  | `int`       | broker server நேர மண்டலத்தில் tick நேரம் (மில்லி விநாடிகள்)      |
| `time_msc_utc`| `int64`  | `int`       | UTC-இல் உள்ள `time_msc` (அதே நேரக் கணம்)|
| `flags`       | `uint32` | `int`       | tick flag-களுக்கான bitmask (MT5 tick flags)      |
| `volume_real` | `double` | `float`     | broker வழங்கினால் உண்மையான volume              |

**திரும்பும் மதிப்பு:** இந்த method tick data-வின் அனைத்து புலங்களையும் கொண்ட `MrpcMqlTick` object-ஐத் தரும்.

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **symbol synchronization:** சரியான data-க்காக symbol தேர்ந்தெடுக்கப்பட்டு ஒத்திசைக்கப்பட்டிருக்க வேண்டும். bid/ask பூஜ்ஜியமாக இருந்தால் முதலில் `symbol_select()` மற்றும் `symbol_is_synchronized()`-ஐ அழைக்கவும்.
* **நேரப் புலங்கள்:** `time` (விநாடிகள்), `time_msc` (மில்லி விநாடிகள்) ஆகியவை broker server timezone-இன் Unix timestamp-கள். அதே நேரங்களை UTC-இல் பெற `time_utc` / `time_msc_utc`-ஐப் பயன்படுத்தவும்.
* **Spread calculation:** Spread = `ask - bid`. நடு விலை = `(ask + bid) / 2`.
* **Volume fields:** `volume` என்பது tick எண்ணிக்கை (uint64); `volume_real` என்பது உண்மையில் வர்த்தகமான volume (double).
* **`flags` புலம்:** tick-இன் எந்த மதிப்பு மாறியுள்ளது (`bid`, `ask`, `last` அல்லது `volume`) என்பதை ஒரு bitmask குறிக்கிறது.
* **Freshness check:** data பழையதா என அறிய `time`-ஐ தற்போதைய timestamp-உடன் ஒப்பிடவும்.
* **Zero values:** tick data பூஜ்ஜியமாக இருந்தால் symbol தேர்ந்தெடுக்கப்படாமலோ ஒத்திசைக்கப்படாமலோ இருக்கலாம்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) தற்போதைய bid/ask மற்றும் Spread-ஐப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# தற்போதைய tick-ஐப் பெறுதல்
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"வர்த்தகக் குறியீடு: EURUSD")
print(f"  விற்பனை விலை (BID): {tick.bid}")
print(f"  வாங்கும் விலை (ASK): {tick.ask}")
print(f"  விலை இடைவெளி: {tick.ask - tick.bid}")
print(f"  நடு விலை: {(tick.bid + tick.ask) / 2}")
```

### 2) tick தரவு புதிதானதா எனச் சரிபார்த்தல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# tick-ஐப் பெற்று அதன் வயதைச் சரிபார்த்தல்
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"tick-இன் வயது: {age_seconds} விநாடிகள்")

    if age_seconds > 5:
        print("Warning: tick data பழையதாக இருக்கலாம்!")
    else:
        print("tick data புதிதாக உள்ளது")
else:
    print("tick நேரம் கிடைக்கவில்லை")
```

### 3) tick பெறுவதற்கு முன் symbol ஒத்திசைந்துள்ளதா என உறுதிப்படுத்துதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# symbol ஒத்திசைக்கப்பட்டுள்ளதா எனச் சரிபார்த்தல்
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"{symbol} ஒத்திசைக்கப்படவில்லை; தேர்ந்தெடுக்கிறது...")

    # symbol-ஐத் தேர்ந்தெடுத்தல்
    await account.symbol_select(symbol, True)

    # ஒத்திசைவுக்காகக் காத்திருத்தல்
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"ஒத்திசைவு நிலை: {sync_status.is_synchronized}")

# இப்போது tick-ஐப் பெறுதல்
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) volume விவரங்களைக் காட்டுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# volume data உடன் tick-ஐப் பெறுதல்
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"volume விவரம்:")
print(f"  tick volume (எண்ணிக்கை): {tick.volume}")
print(f"  உண்மையான volume: {tick.volume_real}")
print(f"  கடைசி trading விலை: {tick.last}")
```

### 5) timestamp-களைப் படிக்கக்கூடிய வடிவமாக மாற்றுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# tick-ஐப் பெறுதல்
tick = await account.symbol_info_tick(symbol="GBPUSD")

# timestamp-களை மாற்றுதல்
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"tick நேரம்: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"tick நேரம் (மில்லி விநாடி): {time_msc_dt.isoformat()}")
    print(f"மில்லி விநாடி துல்லியம்: {tick.time_msc_utc % 1000}ms")
```

### 6) timeout வரம்புடன் tick-ஐப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# ரத்து செய்யும் event-ஐ உருவாக்குதல்
cancel_event = asyncio.Event()

# deadline அமைக்கவும்
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"tick பெறப்பட்டது: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"timeout அல்லது பிழை: {e}")
```

### 7) trading-க்கு முன் tick data-ஐச் சரிபார்த்தல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Tick data சமீபத்தியதா, வர்த்தகத்திற்குப் பொருத்தமானதா எனச் சரிபார்க்கவும்"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Bid/Ask மதிப்புகள் பூஜ்ஜியமாக இல்லை என்பதைச் சரிபார்க்கவும்
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"தவறான விலைகள்: bid={tick.bid}, ask={tick.ask}")
            return False

        # Spread-ஐச் சரிபார்த்தல் is reasonable (not zero, not too wide)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"தவறான Spread: {spread}")
            return False

        # tick தரவு புதிதானதா எனச் சரிபார்த்தல் (less than 10 seconds old)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick பழையது: {age} seconds")
                return False

        print(f"Tick சரிபார்ப்பு வெற்றி பெற்றது")
        return True

    except Exception as e:
        print(f"சரிபார்ப்பில் error: {e}")
        return False

# பயன்பாடு
if await validate_tick(account, "EURUSD"):
    print("Order வைக்கத் தயார்")
else:
    print("Tick சரிபார்ப்பு தோல்வியடைந்ததால் வர்த்தகம் செய்ய முடியாது")
```

---

## 📚 மேலும் பார்க்க

* [symbol_is_synchronized](./symbol_is_synchronized.md) - symbol ஒத்திசைவு நிலையைச் சரிபார்த்தல்
* [symbol_select](./symbol_select.md) - Market Watch-இல் symbol-ஐத் தேர்ந்தெடுத்தல்/தேர்வை நீக்குதல்
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - நிகழ்நேர tick புதுப்பிப்புகளுக்கு subscribe செய்தல்
* [symbol_info_double](./symbol_info_double.md) - double symbol property-களைப் பெற
