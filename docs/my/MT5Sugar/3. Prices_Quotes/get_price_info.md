# ဈေး အချက်အလက် အစုံ ယူ (`get_price_info`)

> **Sugar မက်သဒ်:** ဈေး ဒေတာ အစုံ (BID၊ ASK၊ spread၊ အချိန်) ကို ခေါ်ဆို တစ်ခုတည်း နဲ့ ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **ပြန်လာတဲ့ တန်ဖိုး:** bid၊ ask၊ spread၊ time၊ symbol ပါတဲ့ `PriceInfo` dataclass
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | မဟုတ် | `None` | symbol အမည် (မပေးရင် default သုံးတယ်) |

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

- MT5 terminal ကနေ tick ဒေတာ အစုံ ယူတယ်
- spread ကို အလိုအလျောက် တွက်တယ်
- စနစ်ကျတဲ့ PriceInfo dataclass ပြန်ပေးတယ်
- မပေးရင် default symbol သုံးတယ်

**အဓိက လုပ်ပုံ:**

- symbol မပေး၊ default လည်း မရှိရင် `ValueError` ပစ်တယ်
- ချက်ချင်း ရောက်လာတဲ့ ဈေးကွက် ဒေတာ ပြန်ပေးတယ်
- spread ကို တွက်တယ် (terminal ရဲ့ spread အကွက် က မယူ)

---

## ⚡ အတွင်းပိုင်း

```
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

1. Sugar က symbol ကို စစ်တယ် (default သုံး၊ ဒါမှမဟုတ် အမှား ပစ်)
2. Service က Account အလွှာ ကနေ tick ယူတယ်
3. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
4. Sugar က ရလဒ် ကို တွက်ထားတဲ့ spread နဲ့ PriceInfo dataclass ထဲ ထည့်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_price_info()` သုံးသင့်ချိန်:**

- အချိန် ပါတဲ့ ဈေး ဖတ်ချက် အစုံ လို
- ဈေး စောင့်ကြည့် စနစ် ဆောက်ချိန်
- ဈေး ဒေတာ ကို အချိန် အတိအကျ နဲ့ မှတ်ချင်
- ခေါ်ဆို သီးခြား မလုပ်ဘဲ စနစ်ကျ ဒေတာ လို

**မသုံးသင့်တဲ့ အချိန်:**

- BID ဒါမှမဟုတ် ASK ပဲ လို (`get_bid()` ဒါမှမဟုတ် `get_ask()` သုံး)
- spread ပဲ လို (`get_spread()` သုံး)
- stream အပ်ဒိတ် လို (position အမြတ် stream သုံး)

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ ဈေး အချက်အလက်

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ဈေး အချက်အလက် အစုံ ယူ
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"အချိန်: {price.time}")

    await sugar.disconnect()

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# အချိန်: 2026-02-03 14:23:15
```

### ဥပမာ 2: symbol တစ်ခုချင်းရဲ့ ဈေး

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # symbol အများ အတွက် ဈေး ယူ
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### ဥပမာ 3: ဈေး မှတ်တမ်း စနစ်

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # စက္ကန့် 5 တိုင်း ဈေး မှတ်
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: default symbol မထား**
```python
# အမှား: symbol မပေး
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # ValueError ပစ်တယ်
```

**ဖြေရှင်းနည်း:** symbol ကို အမြဲ ပေးပါ၊ ဒါမှမဟုတ် default ထားပါ
```python
# နည်းလမ်း 1: default ထား
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# နည်းလမ်း 2: တိုက်ရိုက် ပေး
price = await sugar.get_price_info("EURUSD")
```

**အမှား 2: ဟောင်းနေတဲ့ ဈေး ဒေတာ သုံး**
```python
# ဈေး က တစ်ခါ ယူထားတာ၊ အလိုလို မပြောင်းဘူး
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # လွန်ခဲ့တဲ့ စက္ကန့် 60 က ဈေး ဟောင်း ပြတယ်
```

**ဖြေရှင်းနည်း:** မသုံးခင် ဒေတာ အသစ် ပြန်ယူပါ
```python
# လိုတဲ့အခါ ဈေး အသစ် ပြန်ယူ
price = await sugar.get_price_info()
print(price.bid)  # လက်ရှိ ဈေး
```

---

## အကြံပြုချက်

**အကြံ 1: သုံးရ လွယ်တဲ့ စနစ်ကျ ဒေတာ**

```python
price = await sugar.get_price_info()

# အကွက် အားလုံး ကို လွယ်လွယ် ယူ
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**အကြံ 2: ဈေး စစ်ဖို့ သုံး**

```python
price = await sugar.get_price_info()

# spread ကျယ်လွန်းသလား စစ်
if price.spread > 0.0005:  # EURUSD အတွက် pip 5
    print(f"သတိ: spread ကျယ်နေတယ် ({price.spread})")
```

**အကြံ 3: symbol အချက်အလက် နဲ့ တွဲ**

```python
# ဈေး ယူပြီး အကောင့် ငွေကြေး နဲ့ တွက်
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# ပုံစံ မှန်အောင် symbol digits နဲ့ ဈေး သုံး
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_bid](get_bid.md) - BID ဈေး ပဲ ယူ
- [get_ask](get_ask.md) - ASK ဈေး ပဲ ယူ
- [get_spread](get_spread.md) - spread ပဲ ယူ
- [wait_for_price](wait_for_price.md) - timeout နဲ့ ဈေး အပ်ဒိတ် ကို စောင့်
