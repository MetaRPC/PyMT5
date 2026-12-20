# symbol-களின் மொத்த எண்ணிக்கையைப் பெறுதல்

> வர்த்தகத் தளத்தில் கிடைக்கும் குறியீடுகள் எத்தனை என்பதைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbols_total(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolsTotal` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** platform-இல் கிடைக்கும் symbol-களின் மொத்த எண்ணிக்கையைப் பெறவும்.
* **எதற்குப் பயன்படும்?** கிடைக்கும் அனைத்து symbol-களின் எண்ணிக்கையையோ Market Watch-இல் உள்ளவற்றின் எண்ணிக்கையையோ சரிபார்க்கவும்.
* **எப்போது பயன்படுத்த வேண்டும்?** symbol எண்ணிக்கையை விரைவாகப் பெற இதைப் பயன்படுத்தவும். symbol-களைச் சுற்றிப் பார்க்க பல `symbol_name()` call-களுக்குப் பதிலாக `symbol_params_many()` (ஒரே call) சிறந்தது.

---

## 🎯 நோக்கம்

symbol எண்ணிக்கையைப் பெற இதைப் பயன்படுத்துங்கள்:

* platform-இல் உள்ள symbol-களின் மொத்த எண்ணிக்கையைச் சரிபார்க்க
* Market Watch-இல் உள்ள symbol-களை எண்ண
* symbol கிடைப்பதை உறுதிப்படுத்த
* symbol-களை வரிசையாகப் பார்ப்பதற்கு முன் விரைவாகச் சரிபார்க்க
* symbol பட்டியலில் ஏற்படும் மாற்றங்களைக் கண்காணிக்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbols_total - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Request message:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Reply message:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Parameters பொருத்தம்:**
- Python-இன் `selected_only` parameter protobuf-இன் `mode` field-உடன் பொருந்தும்

---

## 🔽 உள்ளீடு

| அளவுரு     | வகை                    | விளக்கம்                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (required)     | True = Market Watch symbol-களை மட்டும் எண்ணு; False = அனைத்தையும் எண்ணு |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                    |

**பயன்பாடு:**

```python
from datetime import datetime, timedelta

# அனைத்து symbol-களையும் எண்ணுதல்
data = await account.symbols_total(selected_only=False)

# Market Watch symbol-களை மட்டும் எண்ணுதல்
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ வெளியீடு - `SymbolsTotalData`

| புலம்   | வகை    | Python Type | விளக்கம்                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | symbol-களின் மொத்த எண்ணிக்கை                    |

**திரும்பும் மதிப்பு:** இந்த method `SymbolsTotalData` object-ஐத் திருப்புகிறது. அதில் `total` புலம் உள்ளது.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

இந்த method-இல் enum-கள் பயன்படுத்தப்படவில்லை.

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாப்பு உள்ளமைக்கப்பட்டுள்ளது.
* **Market Watch அல்லது அனைத்தும்:** `selected_only=True` என்றால் Market Watch-இல் காணப்படும் symbol-களை மட்டும் எண்ணும்; `False` என்றால் கிடைக்கும் அனைத்தையும் எண்ணும்.
* **இணைப்பு தேவை:** முதலில் `connect_by_host_port()` அல்லது `connect_by_server_name()`-ஐ அழைக்கவும்.
* **Thread safety:** பல asyncio task-களிலிருந்து ஒரே நேரத்தில் அழைப்பது பாதுகாப்பானது.
* **செயல்திறன்:** இது இலகுவான call; செயல்பாடுகளுக்கு முன் சரிபார்க்கத் தயங்காமல் பயன்படுத்தலாம்.
* **திரும்பும் வகை:** இந்தச் செயல்முறை `SymbolsTotalData` protobuf பொருளை வழங்குகிறது. அதன் புலங்களைப் பொருத்தமான Python வகைகளில் அணுகலாம்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) symbol-களின் மொத்த எண்ணிக்கையைப் பெறுதல்

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # அனைத்து symbol-களையும் எண்ணுதல்
        data_all = await account.symbols_total(selected_only=False)
        print(f"கிடைக்கும் symbol-களின் மொத்த எண்ணிக்கை: {data_all.total}")

        # Market Watch-இல் உள்ள symbols-ஐ எண்ணவும்
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch symbol-கள்: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Market Watch மற்றும் எல்லா symbol-களையும் ஒப்பிடுதல்

```python
async def compare_symbol_counts(account: MT5Account):
    """Market Watch symbol எண்ணிக்கையையும் கிடைக்கும் மொத்த எண்ணிக்கையையும் ஒப்பிடுதல்"""
    # எண்ணிக்கைகளைப் பெறுதல்
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nsymbol புள்ளிவிவரங்கள்:")
    print(f"  கிடைக்கும் அனைத்தும்: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Market Watch-இல் இல்லாதவை: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# பயன்பாடு:
stats = await compare_symbol_counts(account)
```

### 3) symbols கிடைக்கிறதா எனச் சரிபார்த்தல்

```python
async def has_symbols(account: MT5Account) -> bool:
    """ஏதேனும் symbol-கள் உள்ளனவா எனச் சரிபார்த்தல்"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symbol-கள் உள்ளன")
        return True
    else:
        print("[எச்சரிக்கை] symbol-கள் எதுவும் இல்லை")
        return False

# பயன்பாடு:
if await has_symbols(account):
    print("trading-க்குத் தயார்")
```

### 4) symbol எண்ணிக்கையில் ஏற்படும் மாற்றங்களைக் கண்காணித்தல்

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """symbol எண்ணிக்கையில் ஏற்படும் மாற்றங்களைக் கண்காணித்தல்"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] symbol Market Watch-இல் சேர்க்கப்பட்டது: மொத்தம் {count}")
                else:
                    print(f"[-] symbol Market Watch-இலிருந்து நீக்கப்பட்டது: மொத்தம் {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symbol-கள்")

            previous_count = count

        except Exception as e:
            print(f"[பிழை] {e}")

        await asyncio.sleep(interval)

# பயன்பாடு:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) வரிசையாகப் பார்ப்பதற்கு முன் சரிபார்த்தல்

```python
async def iterate_symbols_safe(account: MT5Account):
    """சரிபார்ப்புடன் symbol-களைப் பாதுகாப்பாகச் சுற்றிப் பார்தல்"""
    # முதலில் எண்ணிக்கையைச் சரிபார்க்கவும்
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[எச்சரிக்கை] Market Watch-இல் symbols இல்லை")
        return []

    print(f"[OK] {data.total} symbols கிடைத்தன")

    # இப்போது பாதுகாப்பாகச் சுற்றிப் பார்க்கலாம்
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# பயன்பாடு:
symbols = await iterate_symbols_safe(account)
print(f"symbols: {symbols}")
```

### 6) Market Watch பயன்பாட்டைக் கணக்கிடுதல்

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Market Watch பயன்பாட்டுப் புள்ளிவிவரங்களைக் கணக்கிடுதல்"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watch பயன்பாடு:")
    print(f"  {total} symbol-களில் {used} பயன்படுத்தப்படுகிறது ({usage_pct:.1f}%)")

    return result

# பயன்பாடு:
usage = await calculate_mw_usage(account)
```

### 7) symbols ஏற்றப்படும் வரை காத்திருத்தல்

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """குறைந்தபட்ச symbol எண்ணிக்கை கிடைக்கும் வரை காத்திருத்தல்"""
    import time
    start_time = time.time()

    print(f"குறைந்தது {min_symbols} symbol(கள்) வரும் வரை காத்திருக்கிறது...")

    while True:
        # timeout-ஐச் சரிபார்த்தல்
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbols not loaded after {timeout_seconds}s")

        # symbol எண்ணிக்கையைச் சரிபார்க்கவும்
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symbol-கள் loaded")
            return count

        print(f"[INFO] காத்திருக்கிறது... ({count} symbol-கள்)")
        await asyncio.sleep(check_interval)

# பயன்பாடு:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[பிழை] {e}")
```

### 8) symbol புள்ளிவிவரங்களைப் பதிவு செய்தல்

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """symbol-களின் முழுமையான புள்ளிவிவரங்களைப் பதிவு செய்தல்"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOL STATISTICS")
    logging.info("=" * 60)
    logging.info(f"Total symbols available: {all_data.total}")
    logging.info(f"Market Watch symbol-கள்: {mw_data.total}")
    logging.info(f"Hidden symbols: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# பயன்பாடு:
await log_symbol_statistics(account)
```

---

## பொதுவான நடைமுறைகள்

### விரைவான எண்ணிக்கைச் சரிபார்ப்பு

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Market Watch-இல் உள்ள symbols எண்ணிக்கையைப் பெறவும்"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### symbols ஏற்றப்பட்டதை உறுதிப்படுத்துதல்

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Symbols ஏற்றப்பட்டுள்ளனவா எனச் சரிபார்க்கவும்"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 மேலும் பார்க்க

* [symbol_params_many](./symbol_params_many.md) - அனைத்து symbol-களின் முழுமையான parameter-களைப் பெறுதல் (சுற்றிப் பார்ப்பதற்கு பரிந்துரைக்கப்படுகிறது)
* [symbol_name](./symbol_name.md) - index மூலம் symbol பெயரைப் பெற
* [symbol_exist](./symbol_exist.md) - குறிப்பிட்ட symbol உள்ளதா எனச் சரிபார்த்தல்
* [symbol_select](./symbol_select.md) - Market Watch-இல் symbol-ஐச் சேர்க்க/நீக்க
