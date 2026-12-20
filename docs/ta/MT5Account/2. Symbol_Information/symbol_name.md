# Index மூலம் symbol பெயரைப் பெறுதல்

> பட்டியலிலுள்ள இட எண்ணைக் கொடுத்து, அந்த வர்த்தகக் குறியீட்டின் பெயரைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_name(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolName` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** symbol பட்டியலில் உள்ள எண் index அடிப்படையில் symbol பெயரைப் பெறவும்.
* **எதற்குப் பயன்படும்?** கிடைக்கும் symbol-களை நிரலின் மூலம் வரிசையாகப் பட்டியலிடவும் சுற்றிப் பார்க்கவும்.
* **எப்போது பயன்படுத்த வேண்டும்?** அனைத்து symbol-களையும் அல்லது Market Watch symbol-களையும் சுற்றிப் பார்க்க `symbols_total()` உடன் இதைப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

symbol-களைப் பட்டியலிட இதைப் பயன்படுத்துங்கள்:

* கிடைக்கக்கூடிய symbols அனைத்திலும் வரிசையாகச் செல்ல
* Market Watch symbol-களை அவற்றின் இடத்தின் அடிப்படையில் பெற
* code மூலம் symbol பட்டியல்களை உருவாக்க
* symbol தேர்வு UI உருவாக்க
* கிடைக்கக்கூடிய trading கருவிகளைக் கண்டறிய
* index எண்களை symbol பெயர்களுடன் பொருத்த

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_name - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Request message:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Reply message:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 உள்ளீடு

| அளவுரு     | வகை                    | விளக்கம்                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (required)        | symbol index (0-இல் தொடங்கும் zero-based எண்)          |
| `selected`    | `bool` (required)       | True = Market Watch மட்டும்; False = கிடைக்கும் symbols அனைத்தும் |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                    |

---

## ⬆️ வெளியீடு

| புலம்  | வகை     | Python Type | விளக்கம்                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | குறிப்பிட்ட index-இல் உள்ள symbol பெயர் |

**திரும்பும் மதிப்பு:** இந்த method, symbol பெயரைக் கொண்ட `name` புலத்துடன் `SymbolNameData` object-ஐத் தரும்.

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **மதிப்பை அணுகுதல்:** திரும்பும் object-இல் symbol பெயரைக் கொண்ட `.name` field இருக்கும்.
* **Index வரம்பு:** செல்லுபடியாகும் index-கள் 0 முதல் `symbols_total() - 1` வரை. வரம்புக்கு வெளியே உள்ள index error ஏற்படுத்தும்.
* **தேர்ந்தவை அல்லது அனைத்தும்:** Market Watch symbol-களுக்கு `selected=True`; broker வழங்கும் எல்லா symbol-களுக்கும் `selected=False` பயன்படுத்துங்கள்.
* **வரிசை மாறலாம்:** Market Watch மாற்றப்பட்டால் அழைப்புகளுக்கிடையில் symbol வரிசை மாறலாம்.
* **Zero-based index:** முதல் symbol-இன் index 1 அல்ல, 0.
* **symbols_total உடன் பயன்படுத்துதல்:** செல்லுபடியாகும் index வரம்பைப் பெற முதலில் `symbols_total()` அழைக்கவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) Market Watch symbols அனைத்தையும் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Market Watch-இல் உள்ள அனைத்து symbol-களின் பட்டியலைப் பெறுதல்"""

    # Market Watch symbol-களின் மொத்த எண்ணிக்கையைப் பெறுதல்
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Market Watch-இல் {total} symbol-கள் உள்ளன")

    # ஒவ்வொரு symbol-ஆகச் சென்று பெயர்களைச் சேகரித்தல்
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# பயன்பாடு
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch symbol-கள்: {mw_symbols}")
```

### 2) broker வழங்கும் symbols அனைத்தையும் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """broker-இல் கிடைக்கும் அனைத்து symbol-களின் பட்டியலைப் பெறுதல்"""

    # அனைத்து symbol-களின் மொத்த எண்ணிக்கையைப் பெறுதல்
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"broker-இல் மொத்தம் {total} symbol-கள் உள்ளன")

    # ஒவ்வொரு symbol-ஆகச் சென்று பெயர்களைச் சேகரித்தல்
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# பயன்பாடு
all_symbols = await get_all_broker_symbols(account)
print(f"கிடைக்கும் symbol-களின் மொத்த எண்ணிக்கை: {len(all_symbols)}")
```

### 3) முதல் 10 Market Watch symbol-களைக் காட்டுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Market Watch-இன் முதல் N symbol-களைக் காட்டுதல்"""

    print(f"First {count} Market Watch symbol-கள்:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[பிழை] index {i}: {e}")
            break

# பயன்பாடு
await print_first_symbols(account, count=10)
```

### 4) வடிவத்துடன் பொருந்தும் symbol-களைக் கண்டறிதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """கொடுக்கப்பட்ட உரை வடிவத்துடன் பொருந்தும் symbol-களைத் தேடுதல்"""

    # மொத்த எண்ணிக்கையைப் பெறுதல்
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # பொருந்தும் symbol-களைத் தேடுதல்
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# பயன்பாடு
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"'USD' உள்ள {len(usd_symbols)} symbol-கள் கிடைத்தன: {usd_symbols}")
```

### 5) Market Watch symbol-களையும் கிடைக்கும் அனைத்தையும் ஒப்பிடுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Market Watch-இல் உள்ள symbols-ஐக் கிடைக்கும் அனைத்து symbols உடனும் ஒப்பிடவும்"""

    # Market Watch symbols-ஐப் பெறவும்
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Broker வழங்கும் அனைத்து symbols-ஐயும் பெறவும்
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"symbol புள்ளிவிவரங்கள்:")
    print(f"  Market Watch: {mw_total} symbol-கள்")
    print(f"  broker-இல் கிடைப்பவை: {all_total} symbol-கள்")
    print(f"  Market Watch-இல் இல்லாதவை: {all_total - mw_total} symbols")

# பயன்பாடு
await compare_symbol_lists(account)
```

### 6) error-handling உடன் symbol-களைப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """error-handling உடன் symbols-ஐப் பெறவும்"""

    symbols = []

    try:
        # மொத்த எண்ணிக்கையைப் பெறுதல்
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # பிழை கையாளலுடன் ஒவ்வொரு symbol-ஆகச் செல்லவும்
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"index {i}-இல் symbol பெறும்போது பிழை: {e}")
                # அடுத்த symbol-ஐத் தொடரவும்
                continue

        print(f"Successfully retrieved {len(symbols)} out of {total} symbol-கள்")

    except Exception as e:
        print(f"symbol எண்ணிக்கையைப் பெறும்போது பிழை: {e}")

    return symbols

# பயன்பாடு
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) timeout வரம்புடன் symbol பெயரைப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# deadline அமைக்கவும்
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"முதல் symbol: {symbol_data.name}")
except Exception as e:
    print(f"timeout அல்லது பிழை: {e}")
```

### 8) metadata உடன் symbol dictionary-ஐ உருவாக்குதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """index-களை symbol தகவலுடன் இணைக்கும் dictionary-ஐ உருவாக்குதல்"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # கூடுதல் தகவலைப் பெறுதல்
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# பயன்பாடு
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (தசம இலக்கங்கள்={info['digits']})")
```

---

## 📚 மேலும் பார்க்க

* [symbols_total](./symbols_total.md) - symbol-களின் மொத்த எண்ணிக்கையைப் பெற (`symbol_name`-ஐ அழைப்பதற்கு முன் பயன்படுத்தவும்)
* [symbol_exist](./symbol_exist.md) - குறிப்பிட்ட symbol உள்ளதா எனச் சரிபார்த்தல்
* [symbol_select](./symbol_select.md) - Market Watch-இல் symbol-களைச் சேர்த்தல்/நீக்குதல்
