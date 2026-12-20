# Market Watch-இல் symbol-ஐச் சேர்த்தல் அல்லது நீக்குதல்

> வர்த்தகம் செய்யவும் தரவுக்குச் சந்தா அமைக்கவும் ஒரு குறியீட்டை Market Watch சாளரத்தில் சேர்க்கலாம். தேவையில்லாதபோது அதை நீக்கலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_select(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolSelect` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** Market Watch சாளரத்தில் symbol-ஐச் சேர்க்கவும் அல்லது நீக்கவும் (இதனால் trading மற்றும் subscription-களுக்கு அது கிடைக்கும் அல்லது கிடைக்காது).
* **எதற்குப் பயன்படும்?** MT5-இல் வர்த்தகம் செய்யவோ தரவுக்குச் சந்தா அமைக்கவோ, குறியீடு Market Watch பட்டியலில் இருக்க வேண்டும்.
* **எப்போது பயன்படுத்த வேண்டும்?** symbol-இல் trading செயல்பாடு அல்லது data subscription தொடங்குவதற்கு முன், பயன்படுத்தாத symbol-களை நீக்கும்போது இதைப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

Market Watch-ஐ நிர்வகிக்க இதைப் பயன்படுத்துங்கள்:

* trading-க்கு முன் symbol-ஐ Market Watch-இல் சேர்க்க
* quote subscription-களுக்கு symbol-ஐச் செயல்படுத்த
* தேவையில்லாத symbol-களை நீக்கி கூடுதல் சுமையைக் குறைக்க
* code மூலம் trading சூழலைத் தயாரிக்க
* trading session முடிந்ததும் Market Watch-ஐச் சுத்தப்படுத்த
* செயல்பாடுகளுக்கு symbol கிடைக்கிறதா என உறுதிப்படுத்த

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_select - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Request message:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Reply message:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 உள்ளீடு

| அளவுரு     | வகை                    | விளக்கம்                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | symbol பெயர் (எ.கா., "EURUSD", "BTCUSD")                |
| `select`      | `bool` (required)       | `True` = Market Watch-இல் சேர்; `False` = நீக்கு          |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                    |

---

## ⬆️ வெளியீடு

| புலம்     | வகை   | Python Type | விளக்கம்                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | செயல்பாடு வெற்றியடைந்தால் `True`; தோல்வியடைந்தால் `False` |

**திரும்பும் மதிப்பு:** இந்த method வெற்றி நிலையைத் தெரிவிக்கும் `SymbolSelectData` object-ஐத் தரும்.

---

## 🧱 தொடர்புடைய enum-கள்

இந்த method-இல் enum-கள் பயன்படுத்தப்படவில்லை.

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **Trading-க்கு முன் அவசியம்:** symbol-இல் trade செய்யவோ அதன் data-க்கு subscribe செய்யவோ அது Market Watch-இல் இருக்க வேண்டும்.
* **மீண்டும் அழைத்தாலும் பாதுகாப்பானது:** ஏற்கெனவே தேர்ந்தெடுத்த symbol-ஐச் சேர்ப்பதும், ஏற்கெனவே நீக்கியதை நீக்குவதும் success-ஐத் திருப்பும்.
* **இல்லாத symbol:** இல்லாத symbol-ஐத் தேர்ந்தெடுத்தால் `success=False` திரும்பும்.
* **Market Watch நிர்வாகம்:** MT5-இல் எந்த symbols காணப்பட வேண்டும் என்பதை code மூலம் நிர்வகிக்க இதைப் பயன்படுத்துங்கள்.
* **செயல்திறன்:** தேவையில்லாத symbol-களை Market Watch-இலிருந்து நீக்குவது செயல்திறனை மேம்படுத்தி network traffic-ஐக் குறைக்கும்.
* **symbol குழுக்கள்:** சில broker-கள் symbol-களை குழுக்களாக அமைப்பார்கள்; suffix உட்பட பெயரைத் துல்லியமாகக் கொடுக்கவும்.
* **எழுத்து வேறுபாடு:** symbol பெயர்களில் பெரிய/சிறிய எழுத்து வேறுபாடு முக்கியம் (பொதுவாக uppercase).
* **வெற்றி நிலை:** செயல்பாடு வெற்றிகரமாக முடிந்ததா என `data.success`-ஐ எப்போதும் சரிபார்க்கவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) Market Watch-இல் symbol-ஐச் சேர்த்தல் (பரிந்துரைக்கப்படுகிறது)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """trading-க்கு முன் symbol-ஐ Market Watch-இல் சேர்த்தல்"""

    # symbol-ஐச் சேர்த்தல்
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} Market Watch-இல் சேர்க்கப்பட்டது")
        return True
    else:
        print(f"{symbol}-ஐ Market Watch-இல் சேர்க்க முடியவில்லை")
        return False

# பயன்பாடு
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Market Watch-இலிருந்து symbol-ஐ நீக்குதல்

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """தேவையற்றதை நீக்க symbol-ஐ Market Watch-இலிருந்து அகற்றுதல்"""

    # symbol-ஐ நீக்குதல்
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} Market Watch-இலிருந்து நீக்கப்பட்டது")
        return True
    else:
        print(f"{symbol}-ஐ நீக்க முடியவில்லை")
        return False

# பயன்பாடு
await remove_from_market_watch(account, "GBPJPY")
```

### 3) error-handling உடன் பல symbol-களைச் சேர்த்தல்

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """பல symbol-களை Market Watch-இல் சேர்த்தல்"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nசேர்க்கப்பட்டவை: {len(results['added'])}, தோல்வியடைந்தவை: {len(results['failed'])}")
    return results

# பயன்பாடு
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) trading சூழலை அமைத்தல்

```python
async def setup_trading_symbols(account: MT5Account):
    """trading session-க்கு முன் symbol-களை அமைத்தல்"""

    # தேவையான symbol-களை வரையறுத்தல்
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("trading சூழலை அமைக்கிறது...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} தயார்")
        else:
            print(f"  {symbol} தோல்வி - symbol பெயரைச் சரிபார்க்கவும்")
            return False

    print("அனைத்து symbol-களும் trading-க்குத் தயாராக உள்ளன!")
    return True

# பயன்பாடு
if await setup_trading_symbols(account):
    print("trading strategy-ஐத் தொடங்குகிறது...")
```

### 5) தேவையில்லாத symbol-களை நீக்குதல்

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """குறிப்பிட்டவற்றைத் தவிர மற்ற எல்லா symbol-களையும் நீக்குதல்"""

    # தற்போது Market Watch-இல் உள்ள அனைத்து symbol-களையும் பெறுதல்

    # மொத்த symbol எண்ணிக்கையைப் பெறுதல்
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # முதலில் எல்லா பெயர்களையும் சேகரிக்கவும்: symbol-களை நீக்கும்போது index மாறும்,
    # எனவே index அடிப்படையில் பட்டியலைச் சுற்றும்போதே நீக்க வேண்டாம்.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # பின்னர் தனி loop-இல், வைத்திருக்க வேண்டிய பட்டியலில் இல்லாதவற்றை நீக்கவும்
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"நீக்கப்பட்டது: {symbol}")

    print(f"\nMarket Watch-இலிருந்து {len(removed)} symbols நீக்கப்பட்டன")
    return removed

# பயன்பாடு
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) timeout உடன் symbol தேர்வைச் சரிபார்த்தல்

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """timeout வரம்புடன் symbol-ஐத் தேர்ந்தெடுத்தல்"""

    # deadline-ஐக் கணக்கிடுதல்
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "added to" if select else "removed from"
        verb = "add" if select else "remove"
        if data.success:
            print(f"{symbol} Market Watch-இல் {action}")
        else:
            print(f"{symbol}-இல் {verb} செய்ய முடியவில்லை")

        return data.success

    except Exception as e:
        print(f"{symbol}-ஐத் தேர்ந்தெடுக்கும்போது timeout அல்லது பிழை: {e}")
        return False

# பயன்பாடு
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) strategy-க்கான symbol-களைத் தயாரித்தல்

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Trading strategy-க்காக Market Watch-ஐத் தயாரிக்கவும்

    அளவுருக்கள்:
        strategy_symbols: {symbol: should_select} வடிவிலான dict
    """

    print("strategy-க்காக Market Watch-ஐ அமைக்கிறது...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Adding" if should_select else "Removing"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "to" if should_select else "from"
        print(f"{status} {action} {symbol} Market Watch-இல் {action_word}")

    print(f"\nமுடிவுகள்: {success_count} வெற்றி, {fail_count} தோல்வி")

    if fail_count > 0:
        print("WARNING: சில symbols தோல்வியடைந்தன; பெயர்களைச் சரிபார்க்கவும்")
        return False

    return True

# பயன்பாடு
strategy_config = {
    "EURUSD": True,   # Add
    "GBPUSD": True,   # Add
    "USDJPY": True,   # Add
    "XAUUSD": False,  # Remove
    "BTCUSD": False   # Remove
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch வெற்றிகரமாக அமைக்கப்பட்டது!")
```

---

## 📚 மேலும் பார்க்க

* [symbol_exist](./symbol_exist.md) - symbol உள்ளதா எனச் சரிபார்க்க on server
* [symbol_name](./symbol_name.md) - index மூலம் symbol பெயரைப் பெற
* [symbols_total](./symbols_total.md) - symbol-களின் மொத்த எண்ணிக்கையைப் பெறுதல்
* [symbol_info_tick](./symbol_info_tick.md) - symbol tick data-ஐப் பெற (requires symbol to be selected first)
