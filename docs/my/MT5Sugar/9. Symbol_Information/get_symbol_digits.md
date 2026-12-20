# symbol digits ယူ (`get_symbol_digits`)

> **Sugar မက်သဒ်:** symbol ဈေး ရဲ့ ဒသမ နေရာ အရေအတွက် ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_symbol_digits(symbol)`
* **ပြန်လာတဲ့ တန်ဖိုး:** ဒသမ အမှတ် နောက်က ဂဏန်း အရေအတွက် (integer)
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ဟုတ် | - | အရောင်းအဝယ် symbol (ဥပမာ "EURUSD") |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `int` | ဒသမ နေရာ အရေအတွက် (ဥပမာ EURUSD ဆို 5၊ USDJPY ဆို 3၊ XAUUSD ဆို 2) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- symbol ဈေး ရဲ့ ဒသမ တိကျမှု ယူတယ်
- ဈေး ပုံစံ ချဖို့ လိုတယ်
- ဈေး တွက်ချက် မှာ သုံးတယ်
- broker အလိုက် တန်ဖိုး

**အဓိက လုပ်ပုံ:**

- forex အဓိက စုံတွဲ က ပုံမှန် ဂဏန်း 5 လုံး (EURUSD: 1.08432)
- JPY စုံတွဲ က ပုံမှန် ဂဏန်း 3 လုံး (USDJPY: 149.385)
- သတ္တု က ပုံမှန် ဂဏန်း 2 လုံး (XAUUSD: 2043.50)
- ဈေး ပြဖို့ လိုတယ်
- ဈေး ညှိ တွက်ချက် မှာ သုံးတယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_symbol_digits()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က SYMBOL_DIGITS ဂုဏ်သတ္တိ နဲ့ Service.get_symbol_integer() ခေါ်တယ်
2. Service က Account.symbol_info_integer() ဆီ ပို့တယ်
3. Account က property enum ပါတဲ့ gRPC တောင်းဆိုမှု ပို့တယ်
4. Terminal က symbol ရဲ့ digits တန်ဖိုး ယူတယ်
5. integer ပြန်တယ် (ဒသမ နေရာ အရေအတွက်)

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_symbol_digits()` သုံးသင့်ချိန်:**

- ပြဖို့ ဈေး ပုံစံ ချ
- ဈေး ကို မှန်တဲ့ တိကျမှု အထိ ညှိ
- ဈေး ကွာခြားချက် တွက်
- ဈေး တန်ဖိုး မှတ်
- ဈေး ထည့်သွင်း စစ်ဆေး ဆောက်

**မသုံးသင့်တဲ့ အချိန်:**

- SymbolInfo ရှိပြီးသား (info.digits သုံး)
- digits သိပြီးသား symbol ကို ကုဒ် ထဲမှာ ပုံသေ ရေးထား
- တိကျတဲ့ ပုံစံ မလို
- volume နဲ့ အလုပ်လုပ် (ဈေး မဟုတ်)

---

## 🔗 ဥပမာ

### ဥပမာ 1: ဈေး ကို မှန်အောင် ပုံစံ ချ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # digits ယူ
        digits = await sugar.get_symbol_digits(symbol)

        # လက်ရှိ ဈေး ယူ
        bid = await sugar.get_bid(symbol)

        # ဒသမ နေရာ မှန်အောင် ဖော်ပြ
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} (ဒသမ {digits} လုံး)")

# Output:
# EURUSD: 1.08432 (ဒသမ 5 လုံး)
# USDJPY: 149.385 (ဒသမ 3 လုံး)
# XAUUSD: 2043.50 (ဒသမ 2 လုံး)
```

### ဥပမာ 2: ဈေး ကို မှန်တဲ့ တိကျမှု အထိ ညှိ

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # အသုံးပြုသူ က ဈေး ကိုယ်တိုင် တွက်
    calculated_price = 1.084567890123  # ဒသမ နေရာ များလွန်း

    # မှန်တဲ့ ဒသမ နေရာ ယူ
    digits = await sugar.get_symbol_digits(symbol)

    # မှန်တဲ့ ဒသမ နေရာ အတိုင်း ညှိ
    valid_price = round(calculated_price, digits)

    print(f"တွက်ထား: {calculated_price}")
    print(f"ညှိပြီး (ဒသမ {digits} လုံး): {valid_price:.{digits}f}")

    # order မှာ သုံးလို့ ရပြီ
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# တွက်ထား: 1.084567890123
# ညှိပြီး (ဒသမ 5 လုံး): 1.08457
```

### ဥပမာ 3: pip တန်ဖိုး တွက်

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ဈေး နှစ်ခု ယူ
    price1 = 1.08432
    price2 = 1.08567

    # pip အရွယ် သိဖို့ digits ယူ
    digits = await sugar.get_symbol_digits(symbol)

    # ကွာခြားချက် တွက်
    diff = abs(price2 - price1)

    # digits အလိုက် pip ပြောင်း
    if digits == 5 or digits == 3:
        # ဒသမ 5 လုံး ဈေး: pip 1 = point 10
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # ဒသမ 4 လုံး ဈေး: pip 1 = point 1
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} (ဒသမ {digits} လုံး):")
    print(f"ဈေး 1: {price1:.{digits}f}")
    print(f"ဈေး 2: {price2:.{digits}f}")
    print(f"ကွာခြားချက်: {pips:.1f} pips")

# Output:
# EURUSD (ဒသမ 5 လုံး):
# ဈေး 1: 1.08432
# ဈေး 2: 1.08567
# ကွာခြားချက်: 13.5 pips
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: digits ကို ပုံသေ ရေး**
```python
# အမှား: digits က broker အလိုက် ပြောင်းနိုင်
price = 1.08432
formatted = f"{price:.5f}"  # ဒသမ 5 လုံး လို့ ယူဆ

# broker တချို့ မှာ ရ၊ တချို့ မှာ မရ
```

**ဖြေရှင်းနည်း:** အမြဲ တိုက်ရိုက် ယူပါ
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**အမှား 2: digits နဲ့ point ကို ရော**
```python
# အမှား: digits က point တန်ဖိုး မဟုတ်
digits = await sugar.get_symbol_digits("EURUSD")  # 5 ပြန်လာ

# ဒါ က point (0.00001) နဲ့ မတူ
point = 10 ** -digits  # 0.00001 ✓
```

**ဖြေရှင်းနည်း:** point အတွက် SymbolInfo သုံးပါ
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**အမှား 3: ဒသမ ပိုင်းခြား မှား**
```python
# စနစ် ဘာသာ အလိုက် ကော်မာ သုံးနိုင်
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # ဘာသာ တချို့ မှာ "1,08432" ပုံနှိပ်နိုင်

# MT5 က အစက် လိုချင်တယ်၊ ကော်မာ မဟုတ်
```

**ဖြေရှင်းနည်း:** အစက် ပိုင်းခြား ကိုပဲ သုံးပါ
```python
# MT5 အတွက် အစက် ပဲ သုံး
formatted = f"{price:.{digits}f}".replace(',', '.')

# ဒါမှမဟုတ် ပုံစံ ကို တိတိ သုံး
formatted = "{:.{}f}".format(price, digits)
```

---

## အကြံပြုချက်

**အကြံ 1: ဈေး ပုံစံချ အကူ**
```python
async def format_price(sugar, symbol, price):
    """symbol အတွက် မှန်တဲ့ ဒသမ နဲ့ ဈေး ပုံစံချ။"""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# သုံးပုံ
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"bid: {formatted}")
```

**အကြံ 2: ဈေး စစ်ဆေး**
```python
async def validate_price_precision(sugar, symbol, price):
    """ဈေး ဒသမ က မှန်မမှန် စစ်။"""
    digits = await sugar.get_symbol_digits(symbol)

    # မှန်တဲ့ ဒသမ နေရာ အတိုင်း ညှိ
    rounded = round(price, digits)

    # ပြောင်းသွားပြီလား စစ်
    if rounded != price:
        print(f"သတိ: ဈေး {price} ကို {rounded:.{digits}f} အထိ ညှိပြီး")
        return rounded

    return price

# သုံးပုံ
price = 1.084567890  # ဒသမ နေရာ များလွန်း
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**အကြံ 3: symbol အများ ဈေး ဇယား**
```python
async def price_table(sugar, symbols):
    """symbol အများ အတွက် ပုံစံချထားတဲ့ ဈေး ပြ။"""
    print(f"{'symbol':<10} {'bid':<12} {'ask':<12} {'spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# သုံးပုံ
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Output:
# symbol     bid          ask          spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_symbol_info](get_symbol_info.md) - symbol အချက်အလက် အပြည့် ယူ (digits ပါ)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - လက်ရှိ BID ဈေး ယူ
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - လက်ရှိ ASK ဈေး ယူ
