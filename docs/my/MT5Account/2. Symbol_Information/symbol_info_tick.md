# symbol လက်ရှိ tick ယူခြင်း

> **တောင်းဆိုမှု:** symbol အတွက် လက်ရှိ tick ဒေတာ ယူ (bid, ask, last, volume, အချိန်)။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_info_tick(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolInfoTick` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol အတွက် နောက်ဆုံး tick ကို bid/ask ဈေး၊ volume၊ အချိန်တံဆိပ် နဲ့ ယူတယ်။
* **ဘာလို့ လိုသလဲ.** ဈေးပြ၊ spread တွက်၊ အရောင်းအဝယ် မလုပ်ခင် ဒေတာ အသစ်မသစ် စစ်ဖို့ ချက်ချင်း ရောက်လာတဲ့ ဈေး ဒေတာ ယူ။
* **ဘယ်အချိန် သုံးမလဲ.** tick တစ်ခုတည်း မေးဖို့ သုံးပါ။ ဆက်တိုက် အပ်ဒိတ် အတွက် stream မက်သဒ် `on_symbol_tick()` သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

လက်ရှိ ဈေးကွက် ဒေတာ ယူဖို့ သုံးပါ:

* UI မှာ ချက်ချင်း ရောက်လာတဲ့ bid/ask ဈေး ပြ
* လက်ရှိ spread တွက်
* ဈေးပြ အသစ်မသစ် စစ် (tick သက်တမ်း)
* နောက်ဆုံး အရောင်းအဝယ် ဈေး နဲ့ volume ယူ
* order မတင်ခင် ဈေးကွက် ဒေတာ မှန်မမှန် စစ်
* နှောင့်နှေးမှု အတွက် tick အချိန်တံဆိပ် စောင့်ကြည့်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_info_tick - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ----------- | ----------------------- | -------------------- |
| `symbol` | `str` (လိုအပ်) | symbol အမည် |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time` | `int64` | `int` | tick အချိန်၊ broker server အချိန်ဇုန် နဲ့ Unix timestamp (စက္ကန့်) |
| `time_utc` | `int64` | `int` | `time` ကို UTC နဲ့ ပြထားတာ (တူညီတဲ့ အချိန်) |
| `bid` | `double` | `float` | လက်ရှိ အကောင်းဆုံး bid ဈေး |
| `ask` | `double` | `float` | လက်ရှိ အကောင်းဆုံး ask ဈေး |
| `last` | `double` | `float` | နောက်ဆုံး deal ဈေး (ရှိရင်) |
| `volume` | `uint64` | `int` | tick volume (tick အရေအတွက်) |
| `time_msc` | `int64` | `int` | broker server အချိန်ဇုန် နဲ့ tick အချိန် (မီလီစက္ကန့်) |
| `time_msc_utc` | `int64` | `int` | `time_msc` ကို UTC နဲ့ ပြထားတာ (တူညီတဲ့ အချိန်) |
| `flags` | `uint32` | `int` | tick flag bitmask (MT5 tick flag) |
| `volume_real` | `double` | `float` | တကယ့် volume (broker ပေးရင်) |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က tick ဒေတာ အကွက် အားလုံး ပါတဲ့ `MrpcMqlTick` object ပြန်တယ်။

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **symbol တိုက်ဆိုင်မှု:** ဒေတာ မှန်ဖို့ symbol ကို ရွေးထားပြီး တိုက်ဆိုင်ပြီး ဖြစ်ရမယ်။ bid/ask က သုည ဆိုရင် `symbol_select()` နဲ့ `symbol_is_synchronized()` ကို အရင် ခေါ်ပါ။
* **အချိန် အကွက်:** `time` (စက္ကန့်) နဲ့ `time_msc` (မီလီစက္ကန့်) က broker server အချိန်ဇုန် နဲ့ Unix timestamp။ တူညီတဲ့ အချိန် ကို UTC နဲ့ ကြည့်ဖို့ `time_utc` / `time_msc_utc` သုံးပါ။
* **spread တွက်ပုံ:** spread = `ask - bid`။ အလယ် ဈေး = `(ask + bid) / 2`။
* **volume အကွက်:** `volume` က tick အရေအတွက် (uint64)၊ `volume_real` က တကယ် အရောင်းအဝယ် ဖြစ်တဲ့ volume (double)။
* **flags အကွက်:** tick ဂုဏ်သတ္တိ ပြတဲ့ bitmask (bid ပြောင်း၊ ask ပြောင်း၊ last ပြောင်း၊ volume ပြောင်း)။
* **အသစ်မသစ် စစ်:** ဟောင်းနေတဲ့ ဒေတာ ရှာဖို့ `time` ကို လက်ရှိ timestamp နဲ့ နှိုင်းပါ။
* **သုည တန်ဖိုး:** tick ဒေတာ က သုည ဆိုရင် symbol မတိုက်ဆိုင်သေး သို့မဟုတ် မရွေးရသေး ဖြစ်နိုင်တယ်။

---

## 🔗 ဥပမာ

### 1) လက်ရှိ bid/ask နဲ့ spread ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# လက်ရှိ tick ယူ
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"symbol: EURUSD")
print(f"  bid: {tick.bid}")
print(f"  ask: {tick.ask}")
print(f"  spread: {tick.ask - tick.bid}")
print(f"  အလယ်ဈေး: {(tick.bid + tick.ask) / 2}")
```

### 2) tick အသစ်မသစ် စစ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# tick ယူပြီး ဘယ်လောက် ကြာပြီလဲ စစ်
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"tick သက်တမ်း: {age_seconds} စက္ကန့်")

    if age_seconds > 5:
        print("သတိ: tick အချက်အလက် ဟောင်းနေနိုင်တယ်!")
    else:
        print("tick အချက်အလက် လတ်ဆတ်တယ်")
else:
    print("tick အချိန် မရနိုင်ဘူး")
```

### 3) tick မယူခင် symbol တိုက်ဆိုင်အောင် လုပ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# symbol တိုက်ဆိုင်ပြီးမပြီး စစ်
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbol {symbol} sync မဖြစ်သေးဘူး၊ ရွေးနေတယ်...")

    # symbol ရွေး
    await account.symbol_select(symbol, True)

    # တိုက်ဆိုင်မှု စောင့်
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"sync ပြီးပြီ: {sync_status.is_synchronized}")

# အခု tick ယူ
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - bid: {tick.bid}, ask: {tick.ask}")
```

### 4) volume အချက် ပြခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# volume ဒေတာ ပါတဲ့ tick ယူ
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"volume အချက်အလက်:")
print(f"  tick volume (count): {tick.volume}")
print(f"  တကယ့် volume: {tick.volume_real}")
print(f"  နောက်ဆုံး အရောင်းအဝယ် ဈေး: {tick.last}")
```

### 5) timestamp ကို ဖတ်လို့ရတဲ့ ပုံစံ ပြောင်းခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# tick ယူ
tick = await account.symbol_info_tick(symbol="GBPUSD")

# timestamp ပြောင်း
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick အချိန်: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick အချိန် (ms): {time_msc_dt.isoformat()}")
    print(f"မီလီစက္ကန့် တိကျမှု: {tick.time_msc_utc % 1000}ms")
```

### 6) timeout နဲ့ tick ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# ပယ်ဖျက် event ဆောက်
cancel_event = asyncio.Event()

# deadline သတ်မှတ်
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick ယူပြီး: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"timeout သို့မဟုတ် အမှား: {e}")
```

### 7) အရောင်းအဝယ် မလုပ်ခင် tick ဒေတာ စစ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """tick အချက်အလက် က လတ်ဆတ်ပြီး အရောင်းအဝယ် အတွက် မှန်မမှန် စစ်တယ်။"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # bid/ask က သုည မဟုတ်ဘူးလား စစ်
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"ဈေး မမှန်ဘူး: bid={tick.bid}, ask={tick.ask}")
            return False

        # spread သင့်တော်မတော် စစ် (သုည မဟုတ်၊ ကျယ်လွန်း မနေ)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"spread မမှန်ဘူး: {spread}")
            return False

        # tick အသစ်မသစ် စစ် (10 စက္ကန့် မကျော်သေး)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick အရမ်းဟောင်းနေပြီ: {age} စက္ကန့်")
                return False

        print(f"tick စစ်ဆေးမှု အောင်တယ်")
        return True

    except Exception as e:
        print(f"စစ်ဆေးမှု အမှား: {e}")
        return False

# သုံးပုံ
if await validate_tick(account, "EURUSD"):
    print("order တင်ဖို့ အဆင်သင့်")
else:
    print("tick စစ်ဆေးမှု မအောင်ဘူး၊ အရောင်းအဝယ် မလုပ်နိုင်ဘူး")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_is_synchronized](./symbol_is_synchronized.md) - symbol တိုက်ဆိုင်မှု အခြေအနေ စစ်ခြင်း
* [symbol_select](./symbol_select.md) - Market Watch မှာ symbol ရွေး/မရွေး
* [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - ချက်ချင်း ရောက်လာတဲ့ tick အပ်ဒိတ် ကို စာရင်းသွင်းခြင်း
* [symbol_info_double](./symbol_info_double.md) - symbol double property ယူခြင်း
