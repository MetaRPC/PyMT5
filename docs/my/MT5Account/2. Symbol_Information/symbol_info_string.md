# symbol စာသား property ယူခြင်း

> **တောင်းဆိုမှု:** symbol အတွက် စာသား အမျိုးအစား property တန်ဖိုး ယူ။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_info_string(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolInfoString` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol အတွက် စာသား အမျိုးအစား property တန်ဖိုး တစ်ခု ယူတယ် (DESCRIPTION, CURRENCY_BASE, PATH စသဖြင့်)။
* **ဘာလို့ လိုသလဲ.** ငွေကြေး ကုဒ်၊ ဖော်ပြချက်၊ metadata လို စာသား symbol property သီးသန့် ယူဖို့။
* **ဘယ်အချိန် သုံးမလဲ.** property အများ အတွက် `symbol_params_many()` သုံးပါ။ property တစ်ခု တည်း မေးဖို့ ဒီ မက်သဒ် သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

စာသား symbol property သီးသန့် မေးဖို့ သုံးပါ:

* symbol ဖော်ပြချက် နဲ့ ပြသ အမည် ယူ
* ငွေကြေး ကုဒ် ယူ (အခြေ၊ အမြတ်၊ margin)
* symbol လမ်း နဲ့ အမျိုးအစား ခွဲမှု စစ်
* exchange နဲ့ ISIN အချက် ယူ
* symbol ပုံသေနည်း နဲ့ metadata မေး
* ဘဏ် နဲ့ နိုင်ငံ အချက် စစ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_info_string - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**ပြန်စာ:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol` | `str` (လိုအပ်) | symbol အမည် |
| `property` | `SymbolInfoStringProperty` (enum) | ယူမယ့် property (DESCRIPTION, PATH စသဖြင့်) |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str` | property ရဲ့ စာသား တန်ဖိုး |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က တောင်းထားတဲ့ property ပါတဲ့ `value` အကွက် ရှိတဲ့ `SymbolInfoStringData` object ပြန်တယ်။

---

## 🧱 ဆက်စပ် enum (proto က)

> **မှတ်ချက်:** Python ကုဒ် မှာ market_info module က enum လမ်း အပြည့် သုံးပါ။

### `SymbolInfoStringProperty`

`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | symbol အခြေ |
| `SYMBOL_CATEGORY` | 1 | symbol အမျိုးအစား |
| `SYMBOL_COUNTRY` | 2 | symbol နိုင်ငံ |
| `SYMBOL_SECTOR_NAME` | 3 | ကဏ္ဍ အမည် |
| `SYMBOL_INDUSTRY_NAME` | 4 | လုပ်ငန်း အမည် |
| `SYMBOL_CURRENCY_BASE` | 5 | အခြေ ငွေကြေး |
| `SYMBOL_CURRENCY_PROFIT` | 6 | အမြတ် ငွေကြေး |
| `SYMBOL_CURRENCY_MARGIN` | 7 | margin ငွေကြေး |
| `SYMBOL_BANK` | 8 | feeder ဘဏ် |
| `SYMBOL_DESCRIPTION` | 9 | symbol ဖော်ပြချက် |
| `SYMBOL_EXCHANGE` | 10 | exchange အမည် |
| `SYMBOL_FORMULA` | 11 | ကိုယ်ပိုင် symbol အတွက် ပုံသေနည်း |
| `SYMBOL_ISIN` | 12 | ISIN ကုဒ် |
| `SYMBOL_PAGE` | 13 | ဝဘ်စာမျက်နှာ URL |
| `SYMBOL_PATH` | 14 | symbol သစ်ပင် ထဲ က symbol လမ်း |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# symbol ဖော်ပြချက် ယူ
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"ဖော်ပြချက်: {desc.value}")

# ငွေကြေး စုံတွဲ ယူ
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"pair: {base.value}/{profit.value}")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **တန်ဖိုး ဖတ်ပုံ:** ပြန်လာတဲ့ `SymbolInfoStringData` object မှာ စာသား ပါတဲ့ `.value` အကွက် ရှိတယ်။
* **ငွေကြေး property:** margin နဲ့ အမြတ် တွက်ဖို့ CURRENCY_BASE၊ CURRENCY_PROFIT၊ CURRENCY_MARGIN က အရေးကြီးတယ်။
* **လမ်း ပုံစံ:** SYMBOL_PATH က backslash ခွဲတယ် (ဥပမာ "Forex\\Majors\\EURUSD")။
* **ဗလာ တန်ဖိုး:** broker မသတ်မှတ်ရင် property တချို့ က ဗလာ စာသား ပြန်နိုင်တယ်။
* **ISIN ကုဒ်:** စတော့ နဲ့ ဘွန်း လို ငွေချေးသက်သေ အတွက် ပဲ ရတယ်။

---

## 🔗 ဥပမာ

### 1) symbol ဖော်ပြချက် ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# symbol ဖော်ပြချက် ယူ
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"ဖော်ပြချက်: {result.value}")  # Output: ဖော်ပြချက်: Euro vs US Dollar
```

### 2) ငွေကြေး သုံးခု ယူခြင်း (အခြေ၊ အမြတ်၊ margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ငွေကြေး ကုဒ် သုံးခုလုံး ယူ
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD ငွေကြေး:")
print(f"  အခြေခံ: {base.value}")      # XAU (ရွှေ)
print(f"  အမြတ်: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) symbol လမ်း ယူပြီး အဆင့်ဆင့် ခွဲခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# လမ်း အဆင့်ဆင့် ခွဲ
path = result.value
folders = path.split("\\")

print(f"symbol လမ်းကြောင်း: {path}")
print(f"အဆင့်ဆင့်: {' > '.join(folders)}")
# Output: အဆင့်ဆင့်: Forex > Majors > EURUSD
```

### 4) စတော့ အတွက် ISIN ကုဒ် ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN မရနိုင်ဘူး")
```

### 5) exchange အမည် ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"exchange: {result.value}")
```

### 6) symbol metadata ပြခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """symbol ရဲ့ စာသား metadata အပြည့် ပြတယ်။"""

    # ဖော်ပြချက် ယူ
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # လမ်း ယူ
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # ငွေကြေး ယူ
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"symbol metadata: {symbol}")
    print(f"  ဖော်ပြချက်: {desc.value}")
    print(f"  လမ်းကြောင်း: {path.value}")
    print(f"  အခြေခံ ငွေကြေး: {base_curr.value}")
    print(f"  အမြတ် ငွေကြေး: {profit_curr.value}")

# သုံးပုံ
await display_symbol_metadata(account, "EURUSD")
```

### 7) timeout နဲ့ symbol ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"ဖော်ပြချက်: {result.value}")
except Exception as e:
    print(f"timeout သို့မဟုတ် အမှား: {e}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_info_double](./symbol_info_double.md) - double property ယူခြင်း
* [symbol_info_integer](./symbol_info_integer.md) - ကိန်းပြည့် property ယူခြင်း
* [symbol_params_many](./symbol_params_many.md) - symbol ပါရာမီတာ အားလုံး တစ်ခါတည်း ယူခြင်း
