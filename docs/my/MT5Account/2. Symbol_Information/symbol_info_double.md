# symbol double property ယူခြင်း

> **တောင်းဆိုမှု:** symbol အတွက် double အမျိုးအစား property တန်ဖိုး ယူ။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_info_double(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolInfoDouble` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol အတွက် double အမျိုးအစား property တန်ဖိုး တစ်ခု ယူတယ် (BID, ASK, VOLUME စသဖြင့်)။
* **ဘာလို့ လိုသလဲ.** symbol ဒေတာ အားလုံး မယူဘဲ ကိန်းဂဏန်း symbol property သီးသန့် ယူဖို့။
* **ဘယ်အချိန် သုံးမလဲ.** property အများ အတွက် `symbol_params_many()` သုံးပါ။ property တစ်ခု တည်း မေးဖို့ ဒီ မက်သဒ် သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

double symbol property သီးသန့် မေးဖို့ သုံးပါ:

* လက်ရှိ BID/ASK ဈေး ယူ
* အရောင်းအဝယ် volume စစ်
* margin လိုအပ်ချက် ယူ
* swap နှုန်း ယူ
* tick တန်ဖိုး နဲ့ စာချုပ် အရွယ် မေး
* session ဈေး နဲ့ ကန့်သတ်ချက် စောင့်ကြည့်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_info_double - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**ပြန်စာ:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol` | `str` (လိုအပ်) | symbol အမည် |
| `property` | `SymbolInfoDoubleProperty` (enum) | ယူမယ့် property (BID, ASK စသဖြင့်) |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

---

## ⬆️ ရလဒ် - `SymbolInfoDoubleData`

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float` | တောင်းထားတဲ့ property ရဲ့ တန်ဖိုး |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က `SymbolInfoDoubleData` object ပြန်တယ်။ ကိန်းဂဏန်း တန်ဖိုး ကို `.value` attribute နဲ့ ဖတ်ပါ။

## 🧱 ဆက်စပ် enum (proto က)

> **မှတ်ချက်:** Python ကုဒ် မှာ market_info module က enum လမ်း အပြည့် သုံးပါ။

### `SymbolInfoDoubleProperty`

`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်။

### ဈေး property

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | လက်ရှိ bid ဈေး |
| `SYMBOL_BIDHIGH` | 1 | ဒီနေ့ အမြင့်ဆုံး bid |
| `SYMBOL_BIDLOW` | 2 | ဒီနေ့ အနိမ့်ဆုံး bid |
| `SYMBOL_ASK` | 3 | လက်ရှိ ask ဈေး |
| `SYMBOL_ASKHIGH` | 4 | ဒီနေ့ အမြင့်ဆုံး ask |
| `SYMBOL_ASKLOW` | 5 | ဒီနေ့ အနိမ့်ဆုံး ask |
| `SYMBOL_LAST` | 6 | နောက်ဆုံး deal ဈေး |
| `SYMBOL_LASTHIGH` | 7 | ဒီနေ့ အမြင့်ဆုံး last |
| `SYMBOL_LASTLOW` | 8 | ဒီနေ့ အနိမ့်ဆုံး last |

### volume property

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | ဒီနေ့ တကယ့် volume |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | ဒီနေ့ အမြင့်ဆုံး တကယ့် volume |
| `SYMBOL_VOLUMELOW_REAL` | 11 | ဒီနေ့ အနိမ့်ဆုံး တကယ့် volume |
| `SYMBOL_VOLUME_MIN` | 22 | deal တစ်ခု အတွက် အနည်းဆုံး volume |
| `SYMBOL_VOLUME_MAX` | 23 | deal တစ်ခု အတွက် အများဆုံး volume |
| `SYMBOL_VOLUME_STEP` | 24 | volume ပြောင်း အနည်းဆုံး အဆင့် |
| `SYMBOL_VOLUME_LIMIT` | 25 | ခွင့်ပြုထားတဲ့ စုစုပေါင်း volume အများဆုံး |

### အရောင်းအဝယ် property

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | symbol point တန်ဖိုး |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | position အတွက် တွက်ထားတဲ့ tick ဈေး |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | အမြတ် အတွက် တွက်ထားတဲ့ tick ဈေး |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | အရှုံး အတွက် တွက်ထားတဲ့ tick ဈေး |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | အနည်းဆုံး ဈေး ပြောင်းလဲမှု |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | အရောင်းအဝယ် စာချုပ် အရွယ် |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | စုမိတဲ့ အတိုး |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | မျက်နှာဖုံး တန်ဖိုး |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | liquidity နှုန်း |

### swap နှုန်း

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | long swap တန်ဖိုး |
| `SYMBOL_SWAP_SHORT` | 27 | short swap တန်ဖိုး |
| `SYMBOL_SWAP_SUNDAY` | 28 | တနင်္ဂနွေ swap တန်ဖိုး |
| `SYMBOL_SWAP_MONDAY` | 29 | တနင်္လာ swap တန်ဖိုး |
| `SYMBOL_SWAP_TUESDAY` | 30 | အင်္ဂါ swap တန်ဖိုး |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | ဗုဒ္ဓဟူး swap တန်ဖိုး |
| `SYMBOL_SWAP_THURSDAY` | 32 | ကြာသပတေး swap တန်ဖိုး |
| `SYMBOL_SWAP_FRIDAY` | 33 | သောကြာ swap တန်ဖိုး |
| `SYMBOL_SWAP_SATURDAY` | 34 | စနေ swap တန်ဖိုး |

### margin လိုအပ်ချက်

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | စတင် margin |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | ထိန်းထား margin |
| `SYMBOL_MARGIN_HEDGED` | 48 | hedge margin |

### session property

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | လက်ရှိ session စုစုပေါင်း volume |
| `SYMBOL_SESSION_TURNOVER` | 38 | လက်ရှိ session စုစုပေါင်း လည်ပတ်ငွေ |
| `SYMBOL_SESSION_INTEREST` | 39 | စုစုပေါင်း open interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | ဝယ် order လက်ရှိ volume |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | ရောင်း order လက်ရှိ volume |
| `SYMBOL_SESSION_OPEN` | 42 | လက်ရှိ session ဖွင့်ဈေး |
| `SYMBOL_SESSION_CLOSE` | 43 | လက်ရှိ session ပိတ်ဈေး |
| `SYMBOL_SESSION_AW` | 44 | ပျမ်းမျှ အလေးချိန် ဈေး |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | လက်ရှိ session ရှင်းဈေး |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | လက်ရှိ session အနိမ့်ဆုံး ဈေး |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | လက်ရှိ session အမြင့်ဆုံး ဈေး |

### ဈေး ခွဲခြမ်း နဲ့ option

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | option strike ဈေး |
| `SYMBOL_PRICE_CHANGE` | 49 | ဈေး ပြောင်းလဲမှု ရာခိုင်နှုန်း |
| `SYMBOL_PRICE_VOLATILITY` | 50 | ဈေး volatility ရာခိုင်နှုန်း |
| `SYMBOL_PRICE_THEORETICAL` | 51 | option သီအိုရီ ဈေး |
| `SYMBOL_PRICE_DELTA` | 52 | option/warrant delta |
| `SYMBOL_PRICE_THETA` | 53 | option/warrant theta |
| `SYMBOL_PRICE_GAMMA` | 54 | option/warrant gamma |
| `SYMBOL_PRICE_VEGA` | 55 | option/warrant vega |
| `SYMBOL_PRICE_RHO` | 56 | option/warrant rho |
| `SYMBOL_PRICE_OMEGA` | 57 | option/warrant omega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | option/warrant sensitivity |
| `SYMBOL_COUNT` | 59 | property စုစုပေါင်း အရေအတွက် |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ဈေး ကိန်းသေ သုံး
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# မက်သဒ် ခေါ်တဲ့ နေရာ သုံး
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"bid: {bid_data.value}")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **property ရနိုင်မှု:** property အားလုံး က symbol အားလုံး မှာ မရပါ။ symbol အလိုက် property အတွက် broker စာရွက်စာတမ်း ကြည့်ပါ။
* **tick တန်ဖိုး:** အမြတ်/အရှုံး တိကျစွာ တွက်ဖို့ `SYMBOL_TRADE_TICK_VALUE` property တွေ သုံးပါ။
* **volume ကန့်သတ်:** order မတင်ခင် `SYMBOL_VOLUME_MIN`၊ `SYMBOL_VOLUME_MAX`၊ `SYMBOL_VOLUME_STEP` ကို အမြဲ စစ်ပါ။

---

## 🔗 ဥပမာ

### 1) BID နဲ့ ASK ဈေး ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BID ဈေး ယူ (အတို ပုံစံ - အကြံပြု)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"bid: {bid_data.value}")

# ASK ဈေး ယူ
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ask: {ask_data.value}")

# spread တွက်
spread = ask_data.value - bid_data.value
print(f"spread: {spread:.5f}")
```

### 2) အရောင်းအဝယ် အတွက် volume ကန့်သတ် ယူခြင်း

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """symbol ရဲ့ volume ကန့်သတ်ချက် ယူတယ်။"""

    # အနည်းဆုံး volume ယူ
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # အများဆုံး volume ယူ
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # volume အဆင့် ယူ
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"volume ကန့်သတ်ချက် {symbol}:")
    print(f"  အနည်းဆုံး: {min_vol_data.value:.2f} lots")
    print(f"  အများဆုံး: {max_vol_data.value:.2f} lots")
    print(f"  အဆင့်: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# သုံးပုံ:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) swap နှုန်း ယူခြင်း

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """long နဲ့ short swap နှုန်း ယူတယ်။"""

    # long swap ယူ
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # short swap ယူ
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"swap {symbol}:")
    print(f"  long: {long_swap_data.value:.2f}")
    print(f"  short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# သုံးပုံ:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) tick အရွယ် နဲ့ စာချုပ် အရွယ် ယူခြင်း

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """တိကျအောင် tick size နဲ့ contract size ယူတယ်။"""

    # tick အရွယ် ယူ (ဈေး ပြောင်းလဲမှု အနည်းဆုံး)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # စာချုပ် အရွယ် ယူ
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # point တန်ဖိုး ယူ
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"အရောင်းအဝယ် အသေးစိတ် {symbol}:")
    print(f"  tick အရွယ်: {tick_size_data.value}")
    print(f"  contract အရွယ်: {contract_size_data.value}")
    print(f"  point တန်ဖိုး: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# သုံးပုံ:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) ဈေး က session ကန့်သတ် ထဲ ရှိမရှိ စစ်ခြင်း

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """ဈေး က လက်ရှိ session ကန့်သတ်ချက် ထဲ ရှိမရှိ စစ်တယ်။"""

    # session ဈေး ကန့်သတ် ယူ
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] ဈေး {price} က ကန့်သတ်ချက် ထဲ [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] ဈေး {price} က ကန့်သတ်ချက် အပြင် [{min_price}, {max_price}]")
        return False

# သုံးပုံ:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## အသုံးများတဲ့ ပုံစံ

### order မတင်ခင် volume စစ်

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """volume က symbol လိုအပ်ချက် နဲ့ ကိုက်မကိုက် စစ်တယ်။"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # အပိုင်းအခြား စစ်
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volume {volume} အကွာအဝေး အပြင် [{min_vol}, {max_vol}]")
        return False

    # အဆင့် စစ်
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volume {volume} အဆင့် နဲ့ မကိုက်ဘူး {step}")
        return False

    return True
```

### လက်ရှိ ဈေးကွက် ဈေး ယူ

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """ဝယ်/ရောင်း အတွက် လက်ရှိ ဈေး ယူတယ်။"""

    if side.upper() == "BUY":
        # buy order ဆိုရင် ASK ဈေး သုံး
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # sell order ဆိုရင် BID ဈေး သုံး
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_info_integer](./symbol_info_integer.md) - ကိန်းပြည့် property ယူခြင်း
* [symbol_info_string](./symbol_info_string.md) - စာသား property ယူခြင်း
* [symbol_params_many](./symbol_params_many.md) - symbol ပါရာမီတာ အားလုံး တစ်ခါတည်း ယူခြင်း
