# symbol စုစုပေါင်း အရေအတွက် ယူခြင်း

> **တောင်းဆိုမှု:** အရောင်းအဝယ် platform မှာ ရနိုင်တဲ့ symbol စုစုပေါင်း အရေအတွက်။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbols_total(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolsTotal` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** platform မှာ ရနိုင်တဲ့ symbol စုစုပေါင်း အရေအတွက် ယူတယ်။
* **ဘာလို့ လိုသလဲ.** symbol ဘယ်နှစ်ခု ရနိုင်လဲ စစ်ဖို့ — အားလုံး လား၊ Market Watch ထဲ က ပဲ လား။
* **ဘယ်အချိန် သုံးမလဲ.** အရေအတွက် အမြန် စစ်ဖို့ သုံးပါ။ symbol စာရင်း လှည့်ကြည့်မယ် ဆိုရင် `symbol_name()` အကြိမ်ကြိမ် ထက် `symbol_params_many()` (ခေါ်မှု တစ်ကြိမ်) ကို ပိုသုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

symbol အရေအတွက် ယူဖို့ သုံးပါ:

* platform မှာ symbol စုစုပေါင်း ဘယ်နှစ်ခု ရှိလဲ စစ်
* Market Watch ထဲ က symbol အရေအတွက် ရေ
* symbol ရနိုင်မရ စစ်
* symbol စာရင်း မလှည့်ခင် အမြန် စစ်
* symbol စာရင်း ပြောင်းလဲမှု စောင့်ကြည့်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbols_total - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbols_total_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**ပြန်စာ:**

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

**ပါရာမီတာ ချိတ်ဆက်မှု:**
- Python ပါရာမီတာ `selected_only` က protobuf အကွက် `mode` နဲ့ ချိတ်တယ်

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (လိုအပ်) | True ဆို Market Watch symbol ပဲ ရေ၊ False ဆို အားလုံး ရေ |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**သုံးပုံ:**

```python
from datetime import datetime, timedelta

# symbol အားလုံး ရေတွက်
data = await account.symbols_total(selected_only=False)

# Market Watch symbol ပဲ ရေတွက်
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ ရလဒ် - `SymbolsTotalData`

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int` | symbol စုစုပေါင်း အရေအတွက် |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က `total` အကွက် ပါတဲ့ `SymbolsTotalData` object ပြန်တယ်။

---

## 🧱 ဆက်စပ် enum (proto က)

ဒီ မက်သဒ် မှာ enum မသုံးပါ။

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကာကွယ်မှု ပါတယ်။
* **Market Watch နဲ့ အားလုံး:** `selected_only=True` ဆို Market Watch မှာ မြင်ရတဲ့ symbol ပဲ ရေ။ `False` ဆို ရနိုင်တဲ့ symbol အားလုံး ရေ။
* **ချိတ်ဆက်မှု လိုတယ်:** ဒီ မက်သဒ် မသုံးခင် `connect_by_host_port()` သို့မဟုတ် `connect_by_server_name()` ခေါ်ရမယ်။
* **တစ်ပြိုင်နက် ခေါ်လို့ရ:** asyncio task အများ က တစ်ပြိုင်နက် ခေါ်လို့ ရတယ်။
* **မြန်နှုန်း:** ခေါ်မှု ပေါ့တယ် — လုပ်ဆောင်ချက် မစခင် စစ်ဖို့ လွတ်လပ်စွာ သုံးပါ။
* **ပြန်အမျိုးအစား:** မက်သဒ် က `SymbolsTotalData` protobuf object ပြန်တယ် (Python အမျိုးအစား က အကွက် အမျိုးအစား နဲ့ ကိုက်တယ်)။

---

## 🔗 ဥပမာ

### 1) symbol စုစုပေါင်း အရေအတွက် ယူခြင်း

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
        # symbol အားလုံး ရေတွက်
        data_all = await account.symbols_total(selected_only=False)
        print(f"symbol စုစုပေါင်း ရနိုင်တယ်: {data_all.total}")

        # Market Watch symbol ရေတွက်
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch symbol: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Market Watch နဲ့ symbol အားလုံး နှိုင်းခြင်း

```python
async def compare_symbol_counts(account: MT5Account):
    """Market Watch ကို ရနိုင်တဲ့ symbol အားလုံး နဲ့ နှိုင်းတယ်။"""
    # အရေအတွက် ယူ
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nsymbol စာရင်း:")
    print(f"  ရနိုင်တာ အားလုံး: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Market Watch ထဲ မရှိဘူး: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# သုံးပုံ:
stats = await compare_symbol_counts(account)
```

### 3) symbol ရနိုင်မရ စစ်ခြင်း

```python
async def has_symbols(account: MT5Account) -> bool:
    """symbol ရနိုင်တာ ရှိမရှိ စစ်တယ်။"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symbol ရနိုင်တယ်")
        return True
    else:
        print("[WARNING] symbol မရနိုင်ဘူး")
        return False

# သုံးပုံ:
if await has_symbols(account):
    print("အရောင်းအဝယ် အဆင်သင့်")
```

### 4) symbol အရေအတွက် ပြောင်းလဲမှု စောင့်ကြည့်ခြင်း

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """symbol အရေအတွက် ပြောင်းလဲမှု ကို စောင့်ကြည့်တယ်။"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] symbol ကို Market Watch ထဲ ထည့်ပြီး: {count} စုစုပေါင်း")
                else:
                    print(f"[-] symbol ကို Market Watch ကနေ ဖယ်ပြီး: {count} စုစုပေါင်း")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symbol")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# သုံးပုံ:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) စာရင်း မလှည့်ခင် စစ်ခြင်း

```python
async def iterate_symbols_safe(account: MT5Account):
    """စစ်ပြီး symbol တွေ ကို ဘေးကင်းစွာ လျှောက်တယ်။"""
    # အရင် အရေအတွက် စစ်
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Market Watch ထဲ symbol မရှိဘူး")
        return []

    print(f"[OK] symbol {data.total} ခု တွေ့တယ်")

    # အခု လှည့်လို့ အန္တရာယ် ကင်း
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# သုံးပုံ:
symbols = await iterate_symbols_safe(account)
print(f"symbol: {symbols}")
```

### 6) Market Watch သုံးနှုန်း တွက်ခြင်း

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Market Watch သုံးထားမှု စာရင်း တွက်တယ်။"""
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

    print(f"\nMarket Watch သုံးမှု:")
    print(f"  {total} ထဲက {used} symbol သုံးနေတယ် ({usage_pct:.1f}%)")

    return result

# သုံးပုံ:
usage = await calculate_mw_usage(account)
```

### 7) symbol တက်လာတဲ့အထိ စောင့်ခြင်း

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """symbol အနည်းဆုံး အရေအတွက် ရသည် အထိ စောင့်တယ်။"""
    import time
    start_time = time.time()

    print(f"symbol အနည်းဆုံး {min_symbols} ခု တင်လာတာ စောင့်နေတယ်...")

    while True:
        # timeout စစ်
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"timeout: စက္ကန့် {timeout_seconds} ကြာတဲ့အထိ symbol မတင်လာဘူး")

        # symbol အရေအတွက် စစ်
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symbol တင်ပြီး")
            return count

        print(f"[INFO] စောင့်နေတယ်... ({count} symbol)")
        await asyncio.sleep(check_interval)

# သုံးပုံ:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) symbol စာရင်းအင်း မှတ်ခြင်း

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """symbol စာရင်း အပြည့် မှတ်တယ်။"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("symbol စာရင်း")
    logging.info("=" * 60)
    logging.info(f"ရနိုင်တဲ့ symbol စုစုပေါင်း: {all_data.total}")
    logging.info(f"Market Watch symbol: {mw_data.total}")
    logging.info(f"မပြထားတဲ့ symbol: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# သုံးပုံ:
await log_symbol_statistics(account)
```

---

## အသုံးများတဲ့ ပုံစံ

### အရေအတွက် အမြန် စစ်ချက်

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Market Watch symbol အရေအတွက် ယူတယ်။"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### symbol တက်ပြီးမပြီး စစ်ချက်

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """symbol တွေ တင်ပြီးပြီလား စစ်တယ်။"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_params_many](./symbol_params_many.md) - symbol အားလုံး အတွက် ပါရာမီတာ အပြည့် ယူခြင်း (စာရင်း လှည့်ဖို့ **အကြံပြု**)
* [symbol_name](./symbol_name.md) - index နဲ့ symbol အမည် ယူခြင်း
* [symbol_exist](./symbol_exist.md) - symbol သတ်မှတ်ထားတာ ရှိမရှိ စစ်ခြင်း
* [symbol_select](./symbol_select.md) - Market Watch ထဲ symbol ထည့်/ဖယ်ခြင်း
