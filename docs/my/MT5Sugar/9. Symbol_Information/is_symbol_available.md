# symbol ရနိုင်သလား (`is_symbol_available`)

> **Sugar မက်သဒ်:** အရောင်းအဝယ် symbol ရှိပြီး ရနိုင်သလား စစ်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.is_symbol_available(symbol)`
* **ပြန်လာတဲ့ တန်ဖိုး:** symbol ရှိရင် `True` ဖြစ်တဲ့ boolean
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ဟုတ် | - | စစ်မယ့် အရောင်းအဝယ် symbol (ဥပမာ "EURUSD") |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `bool` | symbol ရှိပြီး ရနိုင်ရင် `True`၊ မဟုတ်ရင် `False` |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- symbol က broker မှာ ရှိသလား စစ်တယ်
- symbol က အခု ရနိုင်သလား စစ်တယ်
- အရောင်းအဝယ် မလုပ်ခင် မြန်မြန် စစ်တယ်
- boolean ပြန်တယ် (True/False)

**အဓိက လုပ်ပုံ:**

- symbol မရှိရင် False ပြန်တယ်
- symbol ပိတ်ထားရင် False ပြန်တယ်
- symbol အမည် က အကြီးအသေး ခွဲတယ်
- မြန်တဲ့ မေးခွန်း တစ်ခု (အစုလိုက် မဟုတ်)
- အရောင်းအဝယ် လုပ်လို့ရသလား မစစ်ဘူး (ရှိမရှိ ပဲ)

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က symbol အမည် နဲ့ Service.symbol_exist() ခေါ်တယ်
2. Service က Account.symbol_exist() ဆီ ပို့တယ်
3. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
4. Terminal က symbol ရှိမရှိ စစ်တယ်
5. tuple ပြန်တယ် (exists: bool, မသိ)
6. Sugar က exists boolean ကို ထုတ်ပြီး ပြန်ပေးတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## ဘယ်အချိန် သုံးမလဲ

**`is_symbol_available()` သုံးသင့်ချိန်:**

- အရောင်းအဝယ် မလုပ်ခင် သုံးသူ ရိုက်တာ ကို စစ်
- အချက်အလက် မယူခင် symbol ရှိမရှိ စစ်
- အရောင်းအဝယ် ကွင်း ထဲမှာ အမှား မတက်အောင်
- ပြင်ဆင်ချက် ထဲက symbol စစ်
- လုံခြုံတဲ့ အရောင်းအဝယ် app ဆောက်

**မသုံးသင့်တဲ့ အချိန်:**

- symbol ရှိတာ သိပြီးသား (စစ်တာ ကျော်)
- symbol အချက်အလက် အပြည့် လို (`get_symbol_info()` သုံး)
- symbol အားလုံး စာရင်း လို (`get_all_symbols()` သုံး)
- symbol ကို ကုဒ် ထဲမှာ ပုံသေ ရေးထားပြီး မှန်တာ သိ

---

## 🔗 ဥပမာ

### ဥပမာ 1: အရောင်းအဝယ် မလုပ်ခင် symbol စစ်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # symbol ရှိမရှိ စစ်
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} ရနိုင်တယ်")

        # အရောင်းအဝယ် လုပ်လို့ ရပြီ
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"order တင်ပြီး: {ticket}")
    else:
        print(f"{symbol} က ဒီ broker မှာ မရနိုင်")

# Output:
# EURUSD ရနိုင်တယ်
# order တင်ပြီး: 123456789
```

### ဥပမာ 2: သုံးသူ ရိုက်တာ စစ်

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # သုံးသူ က symbol ပေး
    user_symbol = input("symbol ထည့်: ").upper()

    # စစ်
    if not await sugar.is_symbol_available(user_symbol):
        print(f"အမှား: '{user_symbol}' မရနိုင်")
        print("symbol အမည် စစ်ပြီး ပြန်ကြိုးစားပါ")
        return

    # မှန်တဲ့ symbol နဲ့ ဆက်
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# ဥပမာ အပြန်အလှန်:
# symbol ထည့်: FAKEUSD
# အမှား: 'FAKEUSD' မရနိုင်
# symbol အမည် စစ်ပြီး ပြန်ကြိုးစားပါ
```

### ဥပမာ 3: symbol စာရင်း စစ်

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # သုံးသူ ရဲ့ စောင့်ကြည့် စာရင်း
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # symbol အားလုံး စစ်
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"မှန်တဲ့ symbol ({len(valid_symbols)}): {valid_symbols}")
    print(f"မှားတဲ့ symbol ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# မှန်တဲ့ symbol (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# မှားတဲ့ symbol (1): ['FAKEUSD']
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: အကြီးအသေး**
```python
# အမှား: symbol အကြီးအသေး က အရေးကြီး
exists = await sugar.is_symbol_available("eurusd")
# broker က "EURUSD" သုံးရင် False ပြန်လာ
```

**ဖြေရှင်းနည်း:** အမြဲ အကြီး သုံးပါ
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**အမှား 2: ရနိုင်တယ် ဆို အရောင်းအဝယ် လုပ်လို့ရမယ် ထင်**
```python
# symbol ရှိပေမဲ့ အခု အရောင်းအဝယ် လုပ်လို့ မရနိုင်
if await sugar.is_symbol_available("EURUSD"):
    # symbol ရှိတယ်၊ ဒါပေမဲ့ ဖြစ်နိုင်တာ:
    # - ဈေးကွက် ပိတ်
    # - အရောင်းအဝယ် ပိတ်ထား
    # - margin မလုံ
    await sugar.buy_market("EURUSD", volume=0.1)  # မအောင်မြင်နိုင်သေး
```

**ဖြေရှင်းနည်း:** အရောင်းအဝယ် အမှား ကို သီးသန့် ကိုင်ပါ
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"အရောင်းအဝယ် မအောင်မြင်နိုင်: {e}")
```

**အမှား 3: လုပ်ငန်း တိုင်း မလုပ်ခင် စစ်**
```python
# စစ်တာ ထပ်နေ
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # စစ်ပြီးသား

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # ဒါလည်း စစ်တယ်
```

**ဖြေရှင်းနည်း:** တစ်ကြိမ် စစ်ပြီး ဆက်လုပ်ပါ
```python
# တစ်ခါပဲ စစ်
if await sugar.is_symbol_available("EURUSD"):
    # နောက် ခေါ်တာ တွေ အလုပ်လုပ်မယ်
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## အကြံပြုချက်

**အကြံ 1: မရရင် အစားထိုး နဲ့ စစ်**
```python
async def get_symbol_with_fallback(primary, fallback):
    """ပင်မ symbol စမ်း၊ မရရင် အရန် ကို သုံး။"""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} မရနိုင်၊ {fallback} သုံးမယ်")
        return fallback
    else:
        raise ValueError(f"{primary} ရော {fallback} ရော မရနိုင်")

# သုံးပုံ
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**အကြံ 2: symbol အများ စစ်တဲ့ အကူ**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """symbol အများကြီး ကို တစ်ခါတည်း စစ်။"""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# သုံးပုံ
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"မှန်: {valid}")
print(f"မှား: {invalid}")
```

**အကြံ 3: လုံခြုံတဲ့ symbol ယူနည်း**
```python
async def get_symbol_info_safe(symbol: str):
    """ရှိမရှိ စစ်ပြီး symbol အချက်အလက် ယူ။"""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"symbol '{symbol}' မရနိုင်")

    return await sugar.get_symbol_info(symbol)

# သုံးပုံ
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"အချက်အလက် ရပြီ: {info.name}")
except ValueError as e:
    print(f"အမှား: {e}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_symbol_info](get_symbol_info.md) - symbol အချက်အလက် အပြည့် ယူ
- [get_all_symbols](get_all_symbols.md) - ရနိုင်တဲ့ symbol အားလုံး စာရင်း
- [get_symbol_digits](get_symbol_digits.md) - ဒသမ နေရာ ယူ
