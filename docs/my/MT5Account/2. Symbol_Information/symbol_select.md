# Market Watch ထဲ symbol ထည့်ခြင်း သို့မဟုတ် ဖယ်ခြင်း

> **တောင်းဆိုမှု:** အရောင်းအဝယ် နဲ့ ဒေတာ စာရင်းသွင်းမှု အတွက် ရအောင် Market Watch ပြတင်းပေါက် ထဲ symbol ထည့် သို့မဟုတ် ဖယ်။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_select(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolSelect` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** Market Watch ပြတင်းပေါက် ထဲ symbol ထည့် သို့မဟုတ် ဖယ်တယ် (အရောင်းအဝယ် နဲ့ စာရင်းသွင်းမှု အတွက် symbol ကို ရ/မရ ဖြစ်စေတယ်)။
* **ဘာလို့ လိုသလဲ.** အရောင်းအဝယ် မလုပ်ခင်၊ symbol ဒေတာ မစာရင်းသွင်းခင် လိုတယ် — MT5 က Market Watch ထဲ က symbol မှာ ပဲ လုပ်ဆောင်ချက် ခွင့်ပြုတယ်။
* **ဘယ်အချိန် သုံးမလဲ.** symbol တစ်ခု အတွက် အရောင်းအဝယ် သို့မဟုတ် ဒေတာ စာရင်းသွင်းမှု မလုပ်ခင်၊ မသုံးတဲ့ symbol ရှင်းတဲ့အခါ။

---

## 🎯 ရည်ရွယ်ချက်

Market Watch စီမံဖို့ သုံးပါ:

* အရောင်းအဝယ် မလုပ်ခင် Market Watch ထဲ symbol ထည့်
* ဈေး စာရင်းသွင်းမှု အတွက် symbol ဖွင့်
* မသုံးတဲ့ symbol ဖယ်ပြီး ဝန် လျှော့
* အရောင်းအဝယ် ပတ်ဝန်းကျင် ကို ကုဒ် နဲ့ ပြင်
* အရောင်းအဝယ် session ပြီးရင် Market Watch ရှင်း
* လုပ်ဆောင်ချက် အတွက် symbol ရနိုင်မရ စစ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_select - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_select_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**ပြန်စာ:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (လိုအပ်) | symbol အမည် (ဥပမာ "EURUSD", "BTCUSD") |
| `select` | `bool` (လိုအပ်) | `True` ဆို Market Watch ထဲ ထည့်၊ `False` ဆို ဖယ် |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool` | အောင်ရင် `True`၊ မအောင်ရင် `False` |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က အောင်မြင်မှု အခြေအနေ ပါတဲ့ `SymbolSelectData` object ပြန်တယ်။

---

## 🧱 ဆက်စပ် enum

ဒီ မက်သဒ် မှာ enum မသုံးပါ။

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အရောင်းအဝယ် မလုပ်ခင် လိုတယ်:** symbol ကို အရောင်းအဝယ် လုပ်မယ်၊ ဒေတာ စာရင်းသွင်းမယ် ဆိုရင် Market Watch ထဲ **ရှိရမယ်**။
* **ထပ်လုပ်လို့ရ:** ရွေးပြီးသား symbol ကို ထပ်ထည့်၊ ဖယ်ပြီးသား ကို ထပ်ဖယ် ရင် လည်း အောင်မြင် ပြန်တယ်။
* **မရှိတဲ့ symbol:** မရှိတဲ့ symbol ကို ရွေးရင် `success=False` ပြန်တယ်။
* **Market Watch စီမံမှု:** MT5 မှာ ဘယ် symbol မြင်ရမလဲ ကို ကုဒ် နဲ့ စီမံဖို့ ဒါကို သုံးပါ။
* **မြန်နှုန်း:** Market Watch ထဲ က မသုံးတဲ့ symbol ဖယ်ရင် မြန်နှုန်း တက်ပြီး ကွန်ရက် အသွားအလာ လျော့တယ်။
* **symbol အုပ်စု:** broker တချို့ က symbol ကို အုပ်စု ခွဲထားတယ် — နောက်ဆက် အပါအဝင် အမည် အတိအကျ ဖြစ်ရမယ်။
* **အကြီးအသေး ခွဲတယ်:** symbol အမည် က အကြီးအသေး ခွဲတယ် (များသောအားဖြင့် စာလုံးကြီး)။
* **အောင်မြင်မှု ပြချက်:** လုပ်ဆောင်ချက် အောင်မအောင် `data.success` ကို အမြဲ စစ်ပါ။

---

## 🔗 ဥပမာ

### 1) Market Watch ထဲ symbol ထည့်ခြင်း (အကြံပြု)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """အရောင်းအဝယ် မလုပ်ခင် symbol ကို Market Watch ထဲ ထည့်တယ်။"""

    # symbol ထည့်
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} Market Watch ထဲ ထည့်ပြီး")
        return True
    else:
        print(f"{symbol} ကို Market Watch ထဲ ထည့်လို့ မရဘူး")
        return False

# သုံးပုံ
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Market Watch ထဲ က symbol ဖယ်ခြင်း

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """ရှင်းအောင် symbol ကို Market Watch ကနေ ဖယ်တယ်။"""

    # symbol ဖယ်
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} Market Watch ကနေ ဖယ်ပြီး")
        return True
    else:
        print(f"{symbol} ကို ဖယ်လို့ မရဘူး")
        return False

# သုံးပုံ
await remove_from_market_watch(account, "GBPJPY")
```

### 3) အမှား ကိုင်တွယ်ပြီး symbol အများ ထည့်ခြင်း

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """symbol အများအပြား ကို Market Watch ထဲ ထည့်တယ်။"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nထည့်ပြီး: {len(results['added'])}, မအောင်ဘူး: {len(results['failed'])}")
    return results

# သုံးပုံ
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) အရောင်းအဝယ် ပတ်ဝန်းကျင် ပြင်ခြင်း

```python
async def setup_trading_symbols(account: MT5Account):
    """အရောင်းအဝယ် session မစခင် symbol တွေ ပြင်တယ်။"""

    # လိုတဲ့ symbol သတ်မှတ်
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("အရောင်းအဝယ် ပတ်ဝန်းကျင် ပြင်နေတယ်...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} အဆင်သင့်")
        else:
            print(f"  {symbol} မအောင်ဘူး - symbol အမည် စစ်ပါ")
            return False

    print("symbol အားလုံး အရောင်းအဝယ် အတွက် အဆင်သင့်!")
    return True

# သုံးပုံ
if await setup_trading_symbols(account):
    print("အရောင်းအဝယ် နည်းဗျူဟာ စနေတယ်...")
```

### 5) မသုံးတဲ့ symbol ရှင်းခြင်း

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """ပေးထားတာ ကလွဲပြီး symbol အားလုံး ဖယ်တယ်။"""

    # Market Watch ထဲ က symbol အားလုံး ယူ

    # symbol စုစုပေါင်း ယူ
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # အရင် အမည် အားလုံး စု: symbol ဖယ်ရင် index ရွေ့၊
    # ဒါကြောင့် index နဲ့ လှည့်ရင်း မဖယ်နဲ့။
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # ပြီးမှ သီးသန့် လှည့်ပြီး ထားမယ့် စာရင်း မှာ မပါတာ ဖယ်
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"ဖယ်ပြီး: {symbol}")

    print(f"\nMarket Watch ကနေ symbol {len(removed)} ခု ဖယ်ပြီး")
    return removed

# သုံးပုံ
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) timeout နဲ့ symbol ရွေးချယ်မှု စစ်ခြင်း

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """timeout နဲ့ symbol ရွေးတယ်။"""

    # deadline တွက်
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        if data.success:
            if select:
                print(f"{symbol} ကို Market Watch ထဲ ထည့်ပြီး")
            else:
                print(f"{symbol} ကို Market Watch ကနေ ဖယ်ပြီး")
        else:
            print(f"{symbol} ကို {'ထည့်' if select else 'ဖယ်'}လို့ မရဘူး")

        return data.success

    except Exception as e:
        print(f"{symbol} ရွေးရင်း timeout သို့မဟုတ် အမှား: {e}")
        return False

# သုံးပုံ
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) နည်းဗျူဟာ အတွက် symbol ပြင်ခြင်း

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    အရောင်းအဝယ် နည်းဗျူဟာ အတွက် Market Watch ပြင်တယ်။

    Args:
        strategy_symbols: {symbol: ရွေးမလား} dictionary
    """

    print("နည်းဗျူဟာ အတွက် Market Watch ပြင်နေတယ်...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
            verb = "ထဲ ထည့်ပြီး" if should_select else "ကနေ ဖယ်ပြီး"
        else:
            status = "[FAIL]"
            fail_count += 1
            verb = "ထဲ ထည့်လို့ မရဘူး" if should_select else "ကနေ ဖယ်လို့ မရဘူး"

        print(f"{status} {symbol} ကို Market Watch {verb}")

    print(f"\nရလဒ်: {success_count} အောင်တယ်၊ {fail_count} မအောင်ဘူး")

    if fail_count > 0:
        print("သတိ: symbol တချို့ မအောင်ဘူး - symbol အမည် စစ်ပါ")
        return False

    return True

# သုံးပုံ
strategy_config = {
    "EURUSD": True,   # ထည့်
    "GBPUSD": True,   # ထည့်
    "USDJPY": True,   # ထည့်
    "XAUUSD": False,  # ဖယ်
    "BTCUSD": False   # ဖယ်
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch ပြင်ပြီးပြီ!")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_exist](./symbol_exist.md) - server မှာ symbol ရှိမရှိ စစ်ခြင်း
* [symbol_name](./symbol_name.md) - index နဲ့ symbol အမည် ယူခြင်း
* [symbols_total](./symbols_total.md) - symbol စုစုပေါင်း အရေအတွက် ယူခြင်း
* [symbol_info_tick](./symbol_info_tick.md) - symbol tick ဒေတာ ယူခြင်း (symbol ကို အရင် ရွေးထားရမယ်)
