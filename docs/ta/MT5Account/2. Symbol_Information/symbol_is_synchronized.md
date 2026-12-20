# symbol ஒத்திசைக்கப்பட்டுள்ளதா எனச் சரிபார்த்தல்

> வர்த்தகக் குறியீட்டின் தரவு சேவையகத்துடன் ஒத்திசைக்கப்பட்டுள்ளதா என்று சரிபார்க்கலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_is_synchronized(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolIsSynchronized` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** symbol-இன் market data broker server-உடன் தற்போது ஒத்திசைந்துள்ளதா எனச் சரிபார்க்கவும்.
* **எதற்குப் பயன்படும்?** விலையைக் கேட்பதற்கு அல்லது order இடுவதற்கு முன் symbol-இல் சரியான, புதுப்பிக்கப்பட்ட data இருப்பதை உறுதிசெய்யவும்.
* **எப்போது பயன்படுத்த வேண்டும்?** symbol-ஐத் தேர்ந்தெடுத்த பிறகு, tick data படிப்பதற்கு முன் அல்லது symbol கிடைப்பதைச் சரிபார்க்கும்போது இதைப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

symbol data கிடைப்பதை உறுதிப்படுத்த இதைப் பயன்படுத்துங்கள்:

* trading-க்கு முன் symbol ஒத்திசைவு நிலையைச் சரிபார்க்க
* `symbol_select()` அழைத்த பிறகு symbol data-ஐச் சரிபார்க்க
* tick data தற்போதையதும் செல்லுபடியாகும்தானா என உறுதிப்படுத்த
* இல்லாத அல்லது பழைய சந்தைத் தரவை கண்டறிய
* symbol தேர்வுக்கு மீண்டும் முயலும் logic அமைக்க
* செயல்பாடுகளுக்கு முன் symbol இணைப்பைச் சரிபார்க்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_is_synchronized - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Request message:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Reply message:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 உள்ளீடு

| அளவுரு     | வகை                    | விளக்கம்                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | சரிபார்க்க வேண்டிய symbol பெயர்                        |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                    |

---

## ⬆️ வெளியீடு

| புலம்          | வகை   | Python Type | விளக்கம்                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | symbol data ஒத்திசைக்கப்பட்டிருந்தால் True        |

**திரும்பும் மதிப்பு:** இந்த method `SymbolIsSynchronizedData` object-ஐத் திருப்புகிறது. அதில் `synchronized` Boolean புலம் உள்ளது.

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **மதிப்பை அணுகுதல்:** திரும்பும் object-இல் `.synchronized` field இருக்கும் (`.is_synchronized` அல்ல).
* **symbol தேர்வு:** `synchronized` மதிப்பு `False` என்றால், symbol-ஐ Market Watch-இல் சேர்க்க `symbol_select(symbol, True)` அழைக்கவும்.
* **ஒத்திசைவு தாமதம்:** symbol தேர்வு செய்த பிறகு ஒத்திசைவுக்கு 1–2 விநாடிகள் ஆகலாம்.
* **மீண்டும் முயற்சி:** ஒத்திசைவுக்காகக் காத்திருக்கும்போது இடைவெளியுடன் polling செய்யுங்கள்.
* **Tick data சார்பு:** ஒத்திசைக்கப்படாவிட்டால் `symbol_info_tick()` பூஜ்ஜியம் அல்லது பழைய மதிப்புகளைத் தரலாம்.
* **இது error அல்ல:** `False` திரும்புவது இயல்பான நிலை; error என்று கருத வேண்டாம்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) symbol ஒத்திசைக்கப்பட்டுள்ளதா எனச் சரிபார்த்தல்

```python

# ஒத்திசைவு நிலையைச் சரிபார்த்தல்
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("symbol ஒத்திசைக்கப்பட்டுள்ளது")
else:
    print("symbol ஒத்திசைக்கப்படவில்லை")
```

### 2) tick பெறுவதற்கு முன் symbol ஒத்திசைந்துள்ளதை உறுதிப்படுத்தல்

```python

async def get_synchronized_tick(account, symbol: str):
    """symbol ஒத்திசைக்கப்பட்டிருந்தால் மட்டுமே tick data-ஐப் பெறுதல்"""

    # ஒத்திசைவைச் சரிபார்த்தல்
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"{symbol} ஒத்திசைக்கப்படவில்லை; தேர்ந்தெடுக்கிறது...")

        # symbol-ஐத் தேர்ந்தெடுத்தல்
        await account.symbol_select(symbol, True)

        # ஒத்திசைவுக்காகச் சிறிது நேரம் காத்திருத்தல்
        import asyncio
        await asyncio.sleep(1)

        # மீண்டும் சரிபார்த்தல்
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Failed to synchronize {symbol}")

    # இப்போது tick-ஐப் பாதுகாப்பாகப் பெறலாம்
    tick = await account.symbol_info_tick(symbol)
    return tick

# பயன்பாடு
tick = await get_synchronized_tick(account, "EURUSD")
print(f"விற்பனை விலை (BID): {tick.bid}, Ask: {tick.ask}")
```

### 3) timeout உடன் ஒத்திசைவுக்காகக் காத்திருத்தல்

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """timeout வரம்புக்குள் symbol ஒத்திசைவதற்குக் காத்திருத்தல்"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # தற்போதைய நிலையைச் சரிபார்த்தல்
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} ஒத்திசைக்கப்பட்டது")
            return True

        # timeout-ஐச் சரிபார்த்தல்
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"{symbol} ஒத்திசைவுக்காகக் காத்திருந்த timeout முடிந்தது")
            return False

        # அடுத்த சரிபார்ப்புக்கு முன் காத்திருத்தல்
        await asyncio.sleep(check_interval)

# பயன்பாடு
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("trading-க்குத் தயார்")
else:
    print("symbol கிடைக்கவில்லை")
```

### 4) பல symbol-களைத் தொகுப்பாகச் சரிபார்த்தல்

```python

async def check_symbols_sync(account, symbols: list[str]):
    """பல symbols-இன் synchronization நிலையைச் சரிபார்க்கவும்"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"{symbol}-ஐச் சரிபார்க்கும்போது பிழை: {e}")
            results[symbol] = False

    # முடிவுகளைக் காட்டுதல்
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronized" if is_synced else "Not synced"
        print(f"{symbol:<10} {status:<15}")

    return results

# பயன்பாடு
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) symbol-ஐத் தேர்ந்தெடுத்து ஒத்திசைவுக்காகக் காத்திருத்தல்

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Symbol-ஐத் தேர்ந்தெடுத்து synchronization முடியும் வரை காத்திருக்கவும்"""

    # ஏற்கனவே ஒத்திசைக்கப்பட்டுள்ளதா என முதலில் சரிபார்க்கவும்
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} ஏற்கனவே ஒத்திசைக்கப்பட்டுள்ளது")
        return True

    # symbol-ஐத் தேர்ந்தெடுத்தல்
    print(f"{symbol}-ஐத் தேர்ந்தெடுக்கிறது...")
    await account.symbol_select(symbol, True)

    # இடைவெளியை ஒவ்வொரு முறையும் அதிகரித்து மீண்டும் முயற்சிக்கவும்
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{attempt + 1} முயற்சிகளுக்குப் பிறகு {symbol} ஒத்திசைக்கப்பட்டது")
            return True

        print(f"முயற்சி {attempt + 1}/{max_retries}: இன்னும் காத்திருக்கிறது...")

    print(f"{max_retries} முயற்சிகளுக்குப் பிறகும் {symbol} ஒத்திசைக்கப்படவில்லை")
    return False

# பயன்பாடு
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"tick: {tick.bid}/{tick.ask}")
```

### 6) timeout அளவுருவுடன் ஒத்திசைவைச் சரிபார்த்தல்

```python
from datetime import datetime, timedelta, timezone

# deadline அமைக்கவும் for the call
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("symbol ஒத்திசைக்கப்பட்டுள்ளது")
    else:
        print("symbol-ஐ ஒத்திசைக்க வேண்டும்")
except Exception as e:
    print(f"timeout அல்லது பிழை: {e}")
```

### 7) trading செயல்பாட்டுக்கு முன் சரிபார்த்தல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Symbol வர்த்தகத்திற்குத் தயாராக உள்ளதா என்பதை முழுமையாகச் சரிபார்க்கவும்.
    Symbol இருந்தால், தேர்ந்தெடுக்கப்பட்டிருந்தால், synchronization முடிந்திருந்தால் மட்டுமே True வழங்கப்படும்.
    """

    # படி 1: symbol உள்ளதா எனச் சரிபார்க்கவும்
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"{symbol} symbol இல்லை")
        return False
    print(f"symbol உள்ளது")

    # படி 2: தேர்ந்தெடுக்கப்பட்டுள்ளதா எனச் சரிபார்க்கவும்
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"symbol தேர்ந்தெடுக்கப்படவில்லை; Market Watch-இல் சேர்க்கிறது...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # படி 3: ஒத்திசைவைச் சரிபார்க்கவும்
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"ஒத்திசைவுக்காகக் காத்திருக்கிறது...")

        # அதிகபட்சம் 5 விநாடிகள் காத்திருக்கவும்
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"{symbol} ஒத்திசைவதில் தோல்வி")
            return False

    print(f"{symbol} trading-க்குத் தயார்")
    return True

# பயன்பாடு
if await validate_symbol_ready(account, "EURUSD"):
    # இப்போது order-களைப் பாதுகாப்பாக இடலாம்
    print("வர்த்தகத்தைத் தொடர்கிறது...")
else:
    print("Symbol தயாராக இல்லாததால் வர்த்தகம் செய்ய முடியாது")
```

---

## 📚 மேலும் பார்க்க

* [symbol_select](./symbol_select.md) - Market Watch-இல் symbol-ஐத் தேர்ந்தெடுத்தல்/தேர்வை நீக்குதல்
* [symbol_exist](./symbol_exist.md) - symbol உள்ளதா எனச் சரிபார்க்க
* [symbol_info_tick](./symbol_info_tick.md) - தற்போதைய tick data-ஐப் பெறுதல் (symbol ஒத்திசைக்கப்பட்டிருக்க வேண்டும்)
* [symbol_info_integer](./symbol_info_integer.md) - symbol-இன் integer property-களைப் பெறுதல்
