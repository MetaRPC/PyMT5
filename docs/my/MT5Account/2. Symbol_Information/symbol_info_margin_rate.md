# symbol margin နှုန်း ယူခြင်း

> **တောင်းဆိုမှု:** symbol နဲ့ order အမျိုးအစား အတွက် margin နှုန်း ယူ။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_info_margin_rate(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolInfoMarginRate` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol သတ်မှတ်ထားတာ နဲ့ order အမျိုးအစား အတွက် စတင် margin နှုန်း နဲ့ ထိန်းထား margin နှုန်း ယူတယ်။
* **ဘာလို့ လိုသလဲ.** order မတင်ခင် margin လိုအပ်ချက် တွက်ဖို့၊ leverage အခြေအနေ နားလည်ဖို့။
* **ဘယ်အချိန် သုံးမလဲ.** အရောင်းအဝယ် မလုပ်ခင် margin လိုအပ်ချက် ခန့်မှန်းဖို့ သုံးပါ၊ အထူးသဖြင့် order အမျိုးအစား မတူတာ (BUY/SELL)။

---

## 🎯 ရည်ရွယ်ချက်

margin လိုအပ်ချက် မေးဖို့ သုံးပါ:

* position မဖွင့်ခင် လိုတဲ့ margin တွက်
* BUY နဲ့ SELL order အကြား margin ကွာခြားချက် နားလည်
* margin ပေါ် leverage သက်ရောက်မှု ခန့်မှန်း
* အရောင်းအဝယ် မလုပ်ခင် ရနိုင်တဲ့ margin မှန်မမှန် စစ်
* symbol အများ အကြား margin လိုအပ်ချက် နှိုင်း
* margin ရနိုင်မှု အပေါ် မူတည်ပြီး position အရွယ် စီစဉ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_info_margin_rate - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**ပြန်စာ:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol` | `str` (လိုအပ်) | symbol အမည် |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | order အမျိုးအစား (BUY, SELL စသဖြင့်) |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate` | `double` | `float` | စတင် margin နှုန်း |
| `maintenance_margin_rate` | `double` | `float` | ထိန်းထား margin နှုန်း |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က margin နှုန်း အကွက် ပါတဲ့ `SymbolInfoMarginRateData` object ပြန်တယ်။

---

## 🧱 ဆက်စပ် enum (proto က)

> **မှတ်ချက်:** Python ကုဒ် မှာ market_info module က enum လမ်း အပြည့် သုံးပါ။

### `ENUM_ORDER_TYPE`

`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | ဝယ် market order |
| `ORDER_TYPE_SELL` | 1 | ရောင်း market order |
| `ORDER_TYPE_BUY_LIMIT` | 2 | စောင့်နေတဲ့ Buy Limit order |
| `ORDER_TYPE_SELL_LIMIT` | 3 | စောင့်နေတဲ့ Sell Limit order |
| `ORDER_TYPE_BUY_STOP` | 4 | စောင့်နေတဲ့ Buy Stop order |
| `ORDER_TYPE_SELL_STOP` | 5 | စောင့်နေတဲ့ Sell Stop order |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | စောင့်နေတဲ့ Buy Stop Limit order |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | စောင့်နေတဲ့ Sell Stop Limit order |
| `ORDER_TYPE_CLOSE_BY` | 8 | ဆန့်ကျင် order နဲ့ ပိတ် |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY order အတွက် margin နှုန်း ယူ
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"initial margin နှုန်း: {rates.initial_margin_rate}")
print(f"maintenance margin နှုန်း: {rates.maintenance_margin_rate}")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **margin နှုန်း အဓိပ္ပာယ်:**
  - **စတင် margin နှုန်း:** position ဖွင့်တဲ့အခါ သုံးတဲ့ နှုန်း (စာချုပ် တန်ဖိုး နဲ့ မြှောက်)
  - **ထိန်းထား margin နှုန်း:** ဖွင့်ထားတဲ့ position ထိန်းဖို့ သုံးတဲ့ နှုန်း
* **နှုန်း ကွာခြား:** symbol တူရင်တောင် BUY နဲ့ SELL order မှာ margin နှုန်း ကွာနိုင်တယ်။
* **hedge အကောင့်:** hedge အကောင့် မှာ BUY နဲ့ SELL margin နှုန်း က များသောအားဖြင့် တူတယ်။
* **netting အကောင့်:** netting အကောင့် မှာ margin တွက်ပုံ က position ဦးတည်ချက် အပေါ် မူတည်ပြီး ကွာနိုင်တယ်။
* **တွက်ပုံ:** လိုတဲ့ margin = (စာချုပ် အရွယ် × volume × ဈေး) × margin နှုန်း
* **UUID ကိုင်တွယ်:** terminal instance UUID ကို မပေးရင် server က အလိုအလျောက် ထုတ်တယ်။ တိတိ ထိန်းချင်ရင် (ဥပမာ stream သုံးတဲ့ အခါ) constructor ကို `id_=uuid4()` ပို့ပါ။

---

## 🔗 ဥပမာ

### 1) BUY order အတွက် margin နှုန်း ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY order အတွက် margin နှုန်း ယူ
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY Order margin နှုန်း:")
print(f"  initial: {rates.initial_margin_rate}")
print(f"  maintenance: {rates.maintenance_margin_rate}")
```

### 2) BUY နဲ့ SELL margin နှုန်း နှိုင်းခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY margin နှုန်း ယူ
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL margin နှုန်း ယူ
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD margin နှုန်း:")
print(f"  BUY - initial: {buy_rates.initial_margin_rate}, maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - initial: {sell_rates.initial_margin_rate}, maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  နှစ်ဖက်လုံး margin နှုန်း တူတယ် (hedge အကောင့်)")
else:
    print("  margin နှုန်း မတူဘူး (အကောင့် အမျိုးအစား စစ်ပါ)")
```

### 3) အရောင်းအဝယ် မလုပ်ခင် လိုတဲ့ margin တွက်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """position ဖွင့်ဖို့ လိုအပ်တဲ့ margin တွက်တယ်။"""

    # margin နှုန်း ယူ
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # စာချုပ် အရွယ် ယူ
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # လက်ရှိ ဈေး ယူ (BUY ဆို ASK၊ SELL ဆို BID)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # margin တွက်
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# သုံးပုံ
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"လိုအပ်တဲ့ margin 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) margin လုံလောက်မလောက် စစ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """position ဖွင့်ဖို့ margin လုံလောက်မလဲ စစ်တယ်။"""

    # လိုတဲ့ margin တွက် (အရင် ဥပမာ က)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # လွတ်နေတဲ့ margin ယူ
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # လုံလောက်မလောက် စစ်
    if free_margin >= required_margin:
        print(f"[OK] margin လုံလောက်တယ်:")
        print(f"  လိုအပ်တာ: ${required_margin:.2f}")
        print(f"  ရနိုင်တာ: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] margin မလုံလောက်ဘူး:")
        print(f"  လိုအပ်တာ: ${required_margin:.2f}")
        print(f"  ရနိုင်တာ: ${free_margin:.2f}")
        print(f"  လိုငွေ: ${required_margin - free_margin:.2f}")
        return False

# သုံးပုံ
if await can_open_position(account, "EURUSD", 2.0):
    print("ဒီ ခန့်မှန်းချက် အရ 2.0 lot position ဖွင့်ဖို့ လွတ် margin လုံလောက်တယ်")
```

### 5) timeout နဲ့ margin နှုန်း ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# deadline သတ်မှတ်
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"margin နှုန်း ယူပြီး: {rates.initial_margin_rate}")
except Exception as e:
    print(f"timeout သို့မဟုတ် အမှား: {e}")
```

### 6) symbol အများ အကြား margin လိုအပ်ချက် နှိုင်းခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """symbol အများအပြား ရဲ့ margin လိုအပ်ချက် နှိုင်းတယ်။"""

    print(f"{'Symbol':<10} {'initial နှုန်း':<15} {'maintenance နှုန်း':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} အမှား: {e}")

# သုံးပုံ
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_info_double](./symbol_info_double.md) - symbol double property ယူခြင်း (စာချုပ် အရွယ်၊ ဈေး)
* [order_calc_margin](../5.%20Trading_Operations/order_calc_margin.md) - သတ်မှတ် order ပါရာမီတာ အတွက် margin တွက်ခြင်း
* [account_info_double](../1.%20Account_Information/account_info_double.md) - အကောင့် margin အချက် ယူခြင်း
