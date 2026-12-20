# index နဲ့ symbol အမည် ယူခြင်း

> **တောင်းဆိုမှု:** index နေရာ နဲ့ symbol အမည် ယူ။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_name(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolName` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol စာရင်း ထဲ က ဂဏန်း index နေရာ နဲ့ symbol အမည် ယူတယ်။
* **ဘာလို့ လိုသလဲ.** symbol တွေ ကို အစဉ်လိုက် ရေ၊ ရနိုင်တဲ့ symbol တွေ ကို ကုဒ် နဲ့ လှည့်ကြည့်ဖို့။
* **ဘယ်အချိန် သုံးမလဲ.** symbol အားလုံး သို့မဟုတ် Market Watch symbol တွေ လှည့်ဖို့ `symbols_total()` နဲ့ တွဲသုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

symbol စာရင်း ရေဖို့ သုံးပါ:

* ရနိုင်တဲ့ symbol အားလုံး လှည့်ကြည့်
* နေရာ နဲ့ Market Watch symbol ယူ
* ကုဒ် နဲ့ symbol စာရင်း ဆောက်
* symbol ရွေးတဲ့ UI ဆောက်
* ရနိုင်တဲ့ အရောင်းအဝယ် ကိရိယာ ရှာ
* index နေရာ ကို symbol အမည် နဲ့ ချိတ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_name - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_name_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index` | `int` (လိုအပ်) | symbol index (0 ကနေ စ၊ ပထမဆုံး က 0) |
| `selected` | `bool` (လိုအပ်) | True ဆို Market Watch ပဲ၊ False ဆို ရနိုင်တဲ့ symbol အားလုံး |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str` | သတ်မှတ်ထားတဲ့ index မှာ ရှိတဲ့ symbol အမည် |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က symbol အမည် ပါတဲ့ `name` အကွက် ရှိတဲ့ `SymbolNameData` object ပြန်တယ်။

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **တန်ဖိုး ဖတ်ပုံ:** ပြန်လာတဲ့ object မှာ symbol အမည် စာသား ပါတဲ့ `.name` အကွက် ရှိတယ်။
* **index အပိုင်းအခြား:** မှန်တဲ့ index က 0 ကနေ `symbols_total() - 1` အထိ။ အပြင် ရောက်ရင် အမှား တက်တယ်။
* **ရွေးထားတာ နဲ့ အားလုံး:** Market Watch symbol အတွက် `selected=True`၊ broker symbol အားလုံး အတွက် `selected=False`။
* **အစဉ် ပြောင်းနိုင်:** Market Watch ပြင်ရင် ခေါ်မှု အကြား symbol အစဉ် ပြောင်းနိုင်တယ်။
* **0 ကနေ စ:** ပထမ symbol က index 0၊ 1 မဟုတ်။
* **symbols_total နဲ့ တွဲ:** မှန်တဲ့ index အပိုင်းအခြား ရဖို့ `symbols_total()` ကို အရင် ခေါ်ပါ။

---

## 🔗 ဥပမာ

### 1) Market Watch symbol အားလုံး ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Market Watch ထဲက symbol အားလုံး စာရင်း ယူတယ်။"""

    # Market Watch symbol စုစုပေါင်း အရေအတွက် ယူ
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Market Watch ထဲက symbol {total} ခု တွေ့တယ်")

    # လှည့်ပြီး symbol အမည် အားလုံး စု
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# သုံးပုံ
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch symbol: {mw_symbols}")
```

### 2) broker ဆီ က ရနိုင်တဲ့ symbol အားလုံး ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """broker ဆီက ရနိုင်တဲ့ symbol အားလုံး စာရင်း ယူတယ်။"""

    # symbol အားလုံး ရဲ့ စုစုပေါင်း အရေအတွက် ယူ
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"broker ဆီက symbol စုစုပေါင်း {total} ခု တွေ့တယ်")

    # လှည့်ပြီး symbol အမည် အားလုံး စု
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# သုံးပုံ
all_symbols = await get_all_broker_symbols(account)
print(f"symbol စုစုပေါင်း ရနိုင်တယ်: {len(all_symbols)}")
```

### 3) Market Watch ရဲ့ ပထမ symbol 10 ခု ပုံနှိပ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Market Watch ကနေ symbol အစ N ခု ပြတယ်။"""

    print(f"Market Watch ရဲ့ ပထမ symbol {count} ခု:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] index {i}: {e}")
            break

# သုံးပုံ
await print_first_symbols(account, count=10)
```

### 4) ပုံစံ နဲ့ ကိုက်တဲ့ symbol ရှာခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """စာသား ပုံစံ နဲ့ ကိုက်တဲ့ symbol ရှာတယ်။"""

    # စုစုပေါင်း အရေအတွက် ယူ
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # ကိုက်တဲ့ symbol ရှာ
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# သုံးပုံ
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"'USD' ပါတဲ့ symbol {len(usd_symbols)} ခု တွေ့တယ်: {usd_symbols}")
```

### 5) Market Watch နဲ့ ရနိုင်တဲ့ symbol အားလုံး နှိုင်းခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Market Watch symbol တွေ ကို ရနိုင်တဲ့ symbol အားလုံး နဲ့ နှိုင်းတယ်။"""

    # Market Watch symbol ယူ
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # broker symbol အားလုံး ယူ
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"symbol စာရင်း:")
    print(f"  Market Watch: {mw_total} symbol")
    print(f"  broker ဆီက ရနိုင်တာ: {all_total} symbol")
    print(f"  Market Watch ထဲ မရှိဘူး: {all_total - mw_total} symbol")

# သုံးပုံ
await compare_symbol_lists(account)
```

### 6) အမှား ကိုင်တွယ်ပြီး symbol ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """အမှား ကို ခံနိုင်အောင် symbol တွေ ယူတယ်။"""

    symbols = []

    try:
        # စုစုပေါင်း အရေအတွက် ယူ
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # အမှား ကိုင်တွယ်ပြီး လှည့်
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"index {i} မှာ symbol ယူရင်း အမှား: {e}")
                # နောက် symbol ဆက်
                continue

        print(f"symbol {len(symbols)} / {total} ခု ယူပြီး")

    except Exception as e:
        print(f"symbol အရေအတွက် ယူရင်း အမှား: {e}")

    return symbols

# သုံးပုံ
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) timeout နဲ့ symbol အမည် ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# deadline သတ်မှတ်
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"ပထမ symbol: {symbol_data.name}")
except Exception as e:
    print(f"timeout သို့မဟုတ် အမှား: {e}")
```

### 8) အချက်အလက် ပါတဲ့ symbol dictionary ဆောက်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """index ကို symbol အချက်အလက် နဲ့ ချိတ်တဲ့ dictionary ဆောက်တယ်။"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # အချက် ထပ် ယူ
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

# သုံးပုံ
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbols_total](./symbols_total.md) - symbol စုစုပေါင်း အရေအတွက် ယူခြင်း (symbol_name မခေါ်ခင် သုံးပါ)
* [symbol_exist](./symbol_exist.md) - symbol သတ်မှတ်ထားတာ ရှိမရှိ စစ်ခြင်း
* [symbol_select](./symbol_select.md) - Market Watch ထဲ symbol ထည့်/ဖယ်ခြင်း
