# symbol ကိန်းပြည့် property ယူခြင်း

> **တောင်းဆိုမှု:** symbol အတွက် ကိန်းပြည့် အမျိုးအစား property တန်ဖိုး ယူ။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolInfoInteger` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol အတွက် ကိန်းပြည့် အမျိုးအစား property တန်ဖိုး တစ်ခု ယူတယ် (DIGITS, SPREAD, TRADE_MODE စသဖြင့်)။
* **ဘာလို့ လိုသလဲ.** symbol ဒေတာ အားလုံး မယူဘဲ ကိန်းပြည့် symbol property သီးသန့် ယူဖို့။
* **ဘယ်အချိန် သုံးမလဲ.** property အများ အတွက် `symbol_params_many()` သုံးပါ။ property တစ်ခု တည်း မေးဖို့ ဒီ မက်သဒ် သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

ကိန်းပြည့် symbol property သီးသန့် မေးဖို့ သုံးပါ:

* symbol digits (ဒသမ နေရာ) ယူ
* လက်ရှိ spread ကို point နဲ့ စစ်
* အရောင်းအဝယ် ပုံစံ နဲ့ အကောင်အထည် ပုံစံ မေး
* အချိန်တံဆိပ် ယူ (စချိန်၊ သက်တမ်းကုန်)
* volume ပါရာမီတာ စစ်
* အရောင်းအဝယ် stop နဲ့ freeze အဆင့် ယူ
* swap rollover သတ်မှတ်ချက် မေး
* order နဲ့ ပြည့်ပုံ ပုံစံ စောင့်ကြည့်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_info_integer - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**ပြန်စာ:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol` | `str` (လိုအပ်) | symbol အမည် |
| `property` | `SymbolInfoIntegerProperty` (enum) | ယူမယ့် property (DIGITS, SPREAD စသဖြင့်) |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int` | property ရဲ့ ကိန်းပြည့် တန်ဖိုး |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က တောင်းထားတဲ့ property ပါတဲ့ `value` အကွက် ရှိတဲ့ `SymbolInfoIntegerData` object ပြန်တယ်။

---

## 🧱 ဆက်စပ် enum (proto က)

> **မှတ်ချက်:** Python ကုဒ် မှာ market_info module က enum လမ်း အပြည့် သုံးပါ။

### `SymbolInfoIntegerProperty`

`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်။

### symbol အခြေအနေ နဲ့ ပြသမှု

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | symbol ရှိမရှိ အလံ |
| `SYMBOL_SELECT` | 7 | Market Watch မှာ symbol ရွေးထားမထား |
| `SYMBOL_VISIBLE` | 8 | Market Watch မှာ symbol မြင်ရမရ |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | စာရင်းသွင်းမှု နှောင့်နှေး |
| `SYMBOL_CUSTOM` | 3 | ကိုယ်ပိုင် symbol အလံ |
| `SYMBOL_BACKGROUND_COLOR` | 4 | နောက်ခံ အရောင် |
| `SYMBOL_CHART_MODE` | 5 | chart ပုံစံ |

### အမျိုးအစား ခွဲ

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | ကဏ္ဍ |
| `SYMBOL_INDUSTRY` | 2 | လုပ်ငန်း |

### အချိန် နဲ့ တိကျမှု

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | နောက်ဆုံး quote အချိန် |
| `SYMBOL_TIME_MSC` | 16 | နောက်ဆုံး quote အချိန်၊ မီလီစက္ကန့် နဲ့ |
| `SYMBOL_DIGITS` | 17 | ဒသမ နောက်က ဂဏန်း |
| `SYMBOL_START_TIME` | 23 | symbol စချိန် |
| `SYMBOL_EXPIRATION_TIME` | 24 | symbol သက်တမ်းကုန် အချိန် |

### spread နဲ့ volume

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | point နဲ့ spread တန်ဖိုး |
| `SYMBOL_SPREAD_FLOAT` | 18 | floating spread အလံ |
| `SYMBOL_VOLUME` | 12 | နောက်ဆုံး deal volume |
| `SYMBOL_VOLUMEHIGH` | 13 | ဒီနေ့ အများဆုံး volume |
| `SYMBOL_VOLUMELOW` | 14 | ဒီနေ့ အနည်းဆုံး volume |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOM မှာ ပြတဲ့ တောင်းဆိုမှု အများဆုံး အရေအတွက် |

### session ဒေတာ

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | လက်ရှိ session ထဲ deal အရေအတွက် |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | ဝယ် order အရေအတွက် |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | ရောင်း order အရေအတွက် |

### အရောင်းအဝယ် property

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | စာချုပ် ဈေး တွက်ပုံ |
| `SYMBOL_TRADE_MODE` | 22 | symbol အတွက် ခွင့်ပြုထားတဲ့ အရောင်းအဝယ် ပုံစံ |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | stop အနည်းဆုံး အကွာ |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | အရောင်းအဝယ် လုပ်ဆောင်ချက် ရပ်ထားတဲ့ အကွာ |
| `SYMBOL_TRADE_EXEMODE` | 27 | deal အကောင်အထည် ပုံစံ |

### order နဲ့ သက်တမ်းကုန် ပုံစံ

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | ခွင့်ပြုထားတဲ့ သက်တမ်းကုန် ပုံစံ အလံ |
| `SYMBOL_FILLING_MODE` | 32 | ခွင့်ပြုထားတဲ့ ပြည့်ပုံ အလံ |
| `SYMBOL_ORDER_MODE` | 33 | ခွင့်ပြုထားတဲ့ order အမျိုးအစား အလံ |
| `SYMBOL_ORDER_GTC_MODE` | 34 | စောင့်နေတဲ့ order သက်တမ်းကုန် GTC ပုံစံ |

### swap နဲ့ margin

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | swap တွက်ပုံ |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | swap ၃ ရက် ကောက်တဲ့ ရက်သတ္တပတ် နေ့ |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | ပိုကြီးတဲ့ ခြေ နဲ့ hedge margin တွက် |

### option

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | option အမျိုးအစား |
| `SYMBOL_OPTION_RIGHT` | 36 | option အခွင့် (Call/Put) |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# symbol digits ယူ
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"ဂဏန်း: {digits_data.value}")

# spread စစ်
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"spread: {spread_data.value} point")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **တန်ဖိုး ဖတ်ပုံ:** ပြန်လာတဲ့ `SymbolInfoIntegerData` object မှာ ကိန်းပြည့် ပါတဲ့ `.value` အကွက် ရှိတယ်။
* **အရောင်းအဝယ် ပုံစံ:** ပုံစံ property က ကိန်းပြည့် အလံ ပြန်တယ် — အလံ အဓိပ္ပာယ် အတွက် MT5 စာရွက်စာတမ်း ကြည့်ပါ။
* **အချိန်တံဆိပ်:** TIME နဲ့ TIME_MSC property က Unix timestamp ပြန်တယ် (စက္ကန့် သို့မဟုတ် မီလီစက္ကန့်)။
* **spread ယူနစ်:** SYMBOL_SPREAD က spread ကို point နဲ့ ပြန်တယ်၊ pip မဟုတ်။
* **boolean အလံ:** SYMBOL_EXIST၊ SYMBOL_SELECT၊ SYMBOL_VISIBLE လို property က 0 သို့မဟုတ် 1 ပြန်တယ်။

---

## 🔗 ဥပမာ

### 1) symbol digits နဲ့ spread ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# digits ယူ (ဒသမ နေရာ)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"ဂဏန်း: {result.value}")  # Output: ဂဏန်း: 5

# spread ကို point နဲ့ ယူ
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"spread: {spread_result.value} point")  # Output: spread: 10 point
```

### 2) Market Watch မှာ symbol ရွေးထားမထား စစ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("symbol က MarketWatch ထဲ ရှိတယ်")
else:
    print("symbol က MarketWatch ထဲ မရှိဘူး")
```

### 3) အရောင်းအဝယ် ပုံစံ ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# အရောင်းအဝယ် ပုံစံ အမည် ပြောင်း
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"အရောင်းအဝယ် mode: {mode_name} (value: {result.value})")
```

### 4) နောက်ဆုံး quote အချိန်တံဆိပ် ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# timestamp ကို စက္ကန့် နဲ့ ယူ
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# datetime ပြောင်း
quote_time = datetime.utcfromtimestamp(result.value)
print(f"နောက်ဆုံး quote အချိန်: {quote_time}")

# ဒါမှမဟုတ် millisecond timestamp ယူ
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"နောက်ဆုံး quote အချိန် (ms တိကျမှု): {quote_time_msc}")
```

### 5) order မတင်ခင် stops အဆင့် စစ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"stop အနည်းဆုံး အဆင့်: {stops_level} point")
print(f"SL/TP က အနည်းဆုံး {stops_level} point လက်ရှိ ဈေး ကနေ")
```

### 6) freeze အဆင့် ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"freeze အဆင့်: {freeze_level} point")
    print(f"ဈေး က အနီး ရောက်နေရင် order မပြင်နိုင်ဘူး {freeze_level} point")
else:
    print("freeze level မသတ်မှတ်ထားဘူး")
```

### 7) ခွင့်ပြုထားတဲ့ order အမျိုးအစား စစ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE က bitfield
order_flags = result.value

# သတ်မှတ် order အမျိုးအစား စစ် (ဥပမာ flag တန်ဖိုး)
if order_flags & 1:
    print("market order ခွင့်ပြုတယ်")
if order_flags & 2:
    print("limit order ခွင့်ပြုတယ်")
if order_flags & 4:
    print("stop order ခွင့်ပြုတယ်")
if order_flags & 8:
    print("stop limit order ခွင့်ပြုတယ်")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_info_double](./symbol_info_double.md) - double property ယူခြင်း
* [symbol_info_string](./symbol_info_string.md) - စာသား property ယူခြင်း
* [symbol_params_many](./symbol_params_many.md) - symbol ပါရာမီတာ အားလုံး တစ်ခါတည်း ယူခြင်း
