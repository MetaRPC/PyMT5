# symbol တိုက်ဆိုင်ပြီးမပြီး စစ်ခြင်း

> **တောင်းဆိုမှု:** symbol ဒေတာ က server နဲ့ တိုက်ဆိုင်ပြီးမပြီး စစ်။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_is_synchronized(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolIsSynchronized` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol ရဲ့ ဈေးကွက် ဒေတာ က broker server နဲ့ လက်ရှိ တိုက်ဆိုင်ပြီးမပြီး စစ်တယ်။
* **ဘာလို့ လိုသလဲ.** ဈေး မမေးခင်၊ order မတင်ခင် symbol မှာ မှန်ပြီး နောက်ဆုံး ဒေတာ ရှိမရှိ သေချာအောင်။
* **ဘယ်အချိန် သုံးမလဲ.** symbol ရွေးပြီးနောက်၊ tick ဒေတာ မဖတ်ခင်၊ သို့မဟုတ် symbol ရနိုင်မရ စစ်တဲ့အခါ။

---

## 🎯 ရည်ရွယ်ချက်

symbol ဒေတာ ရနိုင်မရ စစ်ဖို့ သုံးပါ:

* အရောင်းအဝယ် မလုပ်ခင် symbol တိုက်ဆိုင်မှု အခြေအနေ စစ်
* `symbol_select()` ခေါ်ပြီးနောက် symbol ဒေတာ မှန်မမှန် စစ်
* tick ဒေတာ လက်ရှိ ဖြစ်ပြီး မှန်မမှန် သေချာအောင်
* ပျောက်နေတဲ့ သို့မဟုတ် ဟောင်းနေတဲ့ ဈေးကွက် ဒေတာ ရှာ
* symbol ရွေးချယ်မှု မအောင်ရင် ထပ်ကြိုးစား
* လုပ်ဆောင်ချက် မစခင် symbol ချိတ်ဆက်မှု စစ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_is_synchronized - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (လိုအပ်) | စစ်မယ့် symbol အမည် |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool` | symbol ဒေတာ တိုက်ဆိုင်ပြီးရင် True |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က `synchronized` boolean အကွက် ပါတဲ့ `SymbolIsSynchronizedData` object ပြန်တယ်။

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **တန်ဖိုး ဖတ်ပုံ:** ပြန်လာတဲ့ object မှာ `.synchronized` အကွက် ရှိတယ် (`.is_synchronized` မဟုတ်)။
* **symbol ရွေးချယ်မှု:** `synchronized` က `False` ဆိုရင် Market Watch ထဲ ထည့်ဖို့ `symbol_select(symbol, True)` ခေါ်ပါ။
* **တိုက်ဆိုင်မှု နှောင့်နှေး:** symbol ရွေးပြီးနောက် တိုက်ဆိုင်မှု က ၁-၂ စက္ကန့် ကြာနိုင်တယ်။
* **ထပ်ကြိုးစား:** တိုက်ဆိုင်မှု စောင့်ရင် ခဏနားပြီး ထပ်စစ်ပါ။
* **tick ဒေတာ အပေါ် မူတည်:** မတိုက်ဆိုင်ရင် `symbol_info_tick()` က သုည သို့မဟုတ် ဟောင်းနေတဲ့ တန်ဖိုး ပြန်နိုင်တယ်။
* **အမှား မဟုတ်:** `False` ပြန်တာ က ပုံမှန် အခြေအနေ၊ အမှား မဟုတ်။

---

## 🔗 ဥပမာ

### 1) symbol တိုက်ဆိုင်ပြီးမပြီး စစ်ခြင်း

```python

# တိုက်ဆိုင်မှု အခြေအနေ စစ်
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("symbol sync ပြီးပြီ")
else:
    print("symbol sync မဖြစ်သေးဘူး")
```

### 2) tick မယူခင် symbol တိုက်ဆိုင်အောင် လုပ်ခြင်း

```python

async def get_synchronized_tick(account, symbol: str):
    """symbol sync ပြီးမှ tick အချက်အလက် ယူတယ်။"""

    # တိုက်ဆိုင်မှု စစ်
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} sync မဖြစ်သေးဘူး၊ ရွေးနေတယ်...")

        # symbol ရွေး
        await account.symbol_select(symbol, True)

        # တိုက်ဆိုင်အောင် ခဏ စောင့်
        import asyncio
        await asyncio.sleep(1)

        # ပြန် စစ်
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"symbol {symbol} sync မအောင်မြင်နိုင်")

    # အခု tick ယူလို့ အန္တရာယ် ကင်း
    tick = await account.symbol_info_tick(symbol)
    return tick

# သုံးပုံ
tick = await get_synchronized_tick(account, "EURUSD")
print(f"bid: {tick.bid}, ask: {tick.ask}")
```

### 3) timeout နဲ့ တိုက်ဆိုင်မှု စောင့်ခြင်း

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """timeout နဲ့ symbol sync ဖြစ်တာ စောင့်တယ်။"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # လက်ရှိ အခြေအနေ စစ်
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} sync ပြီးပြီ")
            return True

        # timeout စစ်
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"စောင့်ရင်း timeout {symbol} sync")
            return False

        # နောက်တစ်ခါ မစစ်ခင် စောင့်
        await asyncio.sleep(check_interval)

# သုံးပုံ
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("အရောင်းအဝယ် အဆင်သင့်")
else:
    print("symbol မရနိုင်ဘူး")
```

### 4) symbol အများ တစ်ခါတည်း စစ်ခြင်း

```python

async def check_symbols_sync(account, symbols: list[str]):
    """symbol အများအပြား ရဲ့ sync အခြေအနေ စစ်တယ်။"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"{symbol} စစ်ရင်း အမှား: {e}")
            results[symbol] = False

    # ရလဒ် ပြ
    print(f"{'Symbol':<10} {'အခြေအနေ':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "sync ပြီး" if is_synced else "sync မဖြစ်သေး"
        print(f"{symbol:<10} {status:<15}")

    return results

# သုံးပုံ
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) ရွေးပြီး တိုက်ဆိုင်မှု စောင့်ခြင်း

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """symbol ရွေးပြီး sync ဖြစ်တာ စောင့်တယ်။"""

    # အရင် တိုက်ဆိုင်ပြီးပြီလား စစ်
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} sync ပြီးပြီးသား")
        return True

    # symbol ရွေး
    print(f"ရွေးနေတယ် {symbol}...")
    await account.symbol_select(symbol, True)

    # exponential backoff နဲ့ ပြန်ကြိုးစား
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} sync ပြီးပြီ၊ ကြိုးစားချက် {attempt + 1}")
            return True

        print(f"ကြိုးစားချက် {attempt + 1}/{max_retries}: ဆက်စောင့်နေတယ်...")

    print(f"{symbol} sync မအောင်မြင်နိုင်၊ ကြိုးစားချက် {max_retries} ခု ပြီး")
    return False

# သုံးပုံ
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) timeout ပါရာမီတာ နဲ့ တိုက်ဆိုင်မှု စစ်ခြင်း

```python
from datetime import datetime, timedelta, timezone

# ခေါ်မှု အတွက် deadline သတ်မှတ်
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("symbol sync ပြီးပြီ")
    else:
        print("symbol ကို sync လုပ်ဖို့ လိုတယ်")
except Exception as e:
    print(f"timeout သို့မဟုတ် အမှား: {e}")
```

### 7) အရောင်းအဝယ် မလုပ်ခင် စစ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    symbol က အရောင်းအဝယ် အတွက် အဆင်သင့် ဖြစ်မဖြစ် စုံစမ်း စစ်တယ်။
    symbol ရှိပြီး၊ ရွေးထားပြီး၊ sync ပြီးမှ သာ True ပြန်တယ်။
    """

    # အဆင့် 1: symbol ရှိမရှိ စစ်
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbol {symbol} မရှိဘူး")
        return False
    print(f"symbol ရှိတယ်")

    # အဆင့် 2: ရွေးထားမထား စစ်
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"symbol မရွေးရသေးဘူး၊ Market Watch ထဲ ထည့်နေတယ်...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # အဆင့် 3: တိုက်ဆိုင်မှု စစ်
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"sync ဖြစ်တာ စောင့်နေတယ်...")

        # 5 စက္ကန့် အထိ စောင့်
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbol {symbol} sync မအောင်ဘူး")
            return False

    print(f"Symbol {symbol} အရောင်းအဝယ် အတွက် အဆင်သင့်")
    return True

# သုံးပုံ
if await validate_symbol_ready(account, "EURUSD"):
    # order တင်လို့ အန္တရာယ် ကင်း
    print("အရောင်းအဝယ် ဆက်လုပ်နေတယ်...")
else:
    print("အရောင်းအဝယ် မလုပ်နိုင်ဘူး - symbol အဆင်သင့် မဖြစ်သေးဘူး")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_select](./symbol_select.md) - Market Watch မှာ symbol ရွေး/မရွေး
* [symbol_exist](./symbol_exist.md) - symbol ရှိမရှိ စစ်ခြင်း
* [symbol_info_tick](./symbol_info_tick.md) - လက်ရှိ tick ဒေတာ ယူခြင်း (symbol တိုက်ဆိုင်ပြီးမှ)
* [symbol_info_integer](./symbol_info_integer.md) - symbol ကိန်းပြည့် property ယူခြင်း
