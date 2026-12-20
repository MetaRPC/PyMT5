# ဈေး အပ်ဒိတ် ကို စောင့် (`wait_for_price`)

> **Sugar မက်သဒ်:** ချိန်ညှိလို့ရတဲ့ timeout နဲ့ မှန်တဲ့ ဈေး အပ်ဒိတ် ကို စောင့်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **ပြန်လာတဲ့ တန်ဖိုး:** ဈေး ရောက်ရင် `PriceInfo` dataclass
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | မဟုတ် | `None` | symbol အမည် (မပေးရင် default သုံးတယ်) |
| `timeout` | `float` | မဟုတ် | `5.0` | အများဆုံး စောင့်ချိန်၊ စက္ကန့် နဲ့ |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| `symbol` | `str` | symbol အမည် |
| `bid` | `float` | လက်ရှိ BID ဈေး (ရောင်းဈေး) |
| `ask` | `float` | လက်ရှိ ASK ဈေး (ဝယ်ဈေး) |
| `spread` | `float` | လက်ရှိ spread (ask - bid) |
| `time` | `datetime` | ဈေး အချိန် |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- timeout အတွင်း ဈေး ယူဖို့ ကြိုးစားတယ်
- အချိန် ကန့်သတ်ဖို့ asyncio.timeout သုံးတယ်
- အချိန်မီ ဈေး မရရင် TimeoutError ပစ်တယ်
- အောင်ရင် PriceInfo ပြန်ပေးတယ်

**အဓိက လုပ်ပုံ:**

- symbol မပေး၊ default လည်း မရှိရင် `ValueError` ပစ်တယ်
- ဈေး မရခင် timeout ကုန်ရင် `TimeoutError` ပစ်တယ်
- မူလ timeout က 5 စက္ကန့်
- အတွင်းပိုင်း က `get_price_info()` ကို ခေါ်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က `get_price_info()` ကို `asyncio.timeout` context နဲ့ ပတ်တယ်
2. timeout အတွင်း ဈေး ရရင် PriceInfo ပြန်ပေးတယ်
3. timeout ကုန်ရင် ဖော်ပြချက် ပါတဲ့ TimeoutError ပစ်တယ်
4. timeout ကြောင့် အကန့်အသတ်မဲ့ ရပ်မနေဘူး

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- `get_price_info` အတွင်းပိုင်း ခေါ်ဆို: `src/pymt5/mt5_sugar.py:530`

---

## ဘယ်အချိန် သုံးမလဲ

**`wait_for_price()` သုံးသင့်ချိန်:**

- စတင်ချိန် ဈေးကွက် ချိတ်ဆက်မှု ရှိကြောင်း သေချာအောင်
- symbol မှာ လက်ရှိ ဈေး ရောက်နေကြောင်း စစ်
- timeout အတွင်း ဈေး ရတာ သေချာချင်ရင်
- ခံနိုင်တဲ့ စတင် အစီအစဉ် ဆောက်ချိန်

**မသုံးသင့်တဲ့ အချိန်:**

- ဈေးကွက် ဖွင့်နေမှန်း သိရင် (`get_price_info()` သုံး)
- stream အပ်ဒိတ် လို (position အမြတ် stream သုံး)
- timeout မအရေးကြီးရင် (`get_price_info()` သုံး)

---

## 🔗 ဥပမာ

### ဥပမာ 1: လုံခြုံတဲ့ ချိတ်ဆက် စတင်

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # မှန်တဲ့ ဈေး အတွက် စက္ကန့် 10 အထိ စောင့်
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"ချိတ်ဆက်မှု စစ်ပြီး! BID: {price.bid}")

    except TimeoutError as e:
        print(f"ဈေး ယူတာ မအောင်မြင်နိုင်: {e}")
        await sugar.disconnect()
        return

    # အရောင်းအဝယ် ကို ဆက်လုပ်
    await sugar.disconnect()
```

### ဥပမာ 2: symbol အများ စစ်ဆေး

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: အဆင်ပြေ (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: quote မရှိ")

    await sugar.disconnect()
```

### ဥပမာ 3: exponential backoff နဲ့ ပြန်ကြိုးစား

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"အကြိမ် {attempt + 1} မှာ အောင်ပြီ")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"အကြိမ် {attempt + 1} မအောင်မြင်နိုင်၊ ပြန်ကြိုးစားမယ်...")
            timeout *= 2  # ပြန်ကြိုးစားတိုင်း စောင့်ချိန် နှစ်ဆ

            if attempt == max_attempts - 1:
                print("အားလုံး မအောင်မြင်နိုင်")

    await sugar.disconnect()
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: timeout အရမ်း တို**
```python
# အမှား: ချိတ်ဆက်မှု နှေးရင် timeout တိုလွန်းတယ်
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # ချိတ်ဆက်မှု မှန်ရင်တောင် မအောင်ဘူး
    pass
```

**ဖြေရှင်းနည်း:** လျော်ကန်တဲ့ timeout သုံး (5-10 စက္ကန့်)
```python
# ကွန်ရက် နဲ့ terminal အတွက် အချိန် လုံလောက်အောင် ထား
price = await sugar.wait_for_price(timeout=10.0)
```

**အမှား 2: ဈေးကွက် ပိတ်ချိန် သုံး**
```python
# ဈေးကွက် ပိတ်နေရင် အမြဲ timeout ဖြစ်မယ်
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # စနေ တနင်္ဂနွေ နဲ့ ပိတ်ရက် မှာ ဖြစ်တတ်တယ်
    pass
```

**ဖြေရှင်းနည်း:** ဈေးကွက် ဖွင့်ချိန် ကို အရင် စစ်ပါ၊ ဒါမှမဟုတ် timeout ကို သေသပ်စွာ ကိုင်ပါ
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("ဈေးကွက် ပိတ်နေနိုင်တယ်၊ ဒါမှမဟုတ် symbol မရ")
```

**အမှား 3: TimeoutError ကို မကိုင်**
```python
# အမှား: ခြွင်းချက် မကိုင်ရင် ပရိုဂရမ် ပျက်ကျ
price = await sugar.wait_for_price(timeout=3.0)  # ပစ်နိုင်တယ်
```

**ဖြေရှင်းနည်း:** အမြဲ try-except နဲ့ ပတ်ပါ
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # timeout ကို သေသပ်စွာ ကိုင်တွယ်
    logger.error(f"ဈေး အချိန်ကုန်: {e}")
```

---

## အကြံပြုချက်

**အကြံ 1: ချိတ်ပြီးရင် ချိတ်ဆက်မှု စစ်**
```python
await sugar.quick_connect("YourBroker-Demo")

# ချိတ်ဆက်မှု အပြည့် အလုပ်လုပ်ကြောင်း သေချာအောင်
try:
    await sugar.wait_for_price(timeout=10.0)
    print("ချိတ်ဆက်မှု အဆင်သင့်")
except TimeoutError:
    print("ချိတ်ပြီးသား၊ ဈေးကွက် ဒေတာ မရှိ")
```

**အကြံ 2: ဈေးကွက် ဖွင့်ချိန် စစ်ဖို့ သုံး**
```python
# ဈေးကွက် ဖွင့်သလား အမြန် စစ်
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"ဈေးကွက် {'ဖွင့်' if market_open else 'ပိတ်'}")
```

**အကြံ 3: symbol ရွေးချယ် နဲ့ တွဲ**
```python
# symbol ရွေးထားပြီး ဈေး ရောက်အောင်
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# ရွေးထားတာ အလုပ်လုပ်ကြောင်း ဈေး ရောက်တာ စောင့်
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} ရွေးပြီး၊ quote ရနေပြီ")
except TimeoutError:
    print(f"{symbol} ရွေးတာ မအောင်မြင်နိုင်၊ ဒါမှမဟုတ် quote မရှိ")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_price_info](get_price_info.md) - timeout မပါဘဲ ဈေး ယူ
- [get_bid](get_bid.md) - BID ဈေး ပဲ ယူ
- [get_ask](get_ask.md) - ASK ဈေး ပဲ ယူ
- [get_spread](get_spread.md) - spread ပဲ ယူ
