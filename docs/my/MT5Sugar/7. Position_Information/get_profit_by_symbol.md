# symbol အလိုက် အမြတ် ယူခြင်း (`get_profit_by_symbol`)

> **Sugar မက်သဒ်:** သတ်မှတ် symbol ရဲ့ မပိတ်ရသေးတဲ့ အမြတ်/အရှုံး စုစုပေါင်း ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_profit_by_symbol(symbol)`
* **ပြန်လာတဲ့ တန်ဖိုး:** symbol ရဲ့ floating အမြတ်/အရှုံး `float`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | အကောင့် ငွေကြေး နဲ့ symbol ရဲ့ floating အမြတ်/အရှုံး စုစုပေါင်း (အပေါင်း = အမြတ်၊ အနုတ် = အရှုံး) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- သတ်မှတ် symbol ရဲ့ position အားလုံး အမြတ်/အရှုံး ကို ပေါင်းတယ်
- အဲဒီ symbol ရဲ့ မပိတ်ရသေးတဲ့ အမြတ်/အရှုံး စုစုပေါင်း ပြန်တယ်
- symbol အတွက် position မရှိရင် 0.0 ပြန်တယ်
- အကောင့် ငွေကြေး နဲ့ တွက်တယ်

**အဓိက လုပ်ပုံ:**

- symbol စာလုံး အကြီးအသေး ခွဲပြီး ကိုက်ညီမှု စစ်တယ်
- BUY ရော SELL position ရော ပါ
- ကိုက်တဲ့ position မရှိရင် 0.0 ပြန်တယ်
- floating (မပိတ်ရသေးတဲ့) အမြတ်/အရှုံး ပဲ

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က Service.get_opened_orders() ခေါ်တယ်
2. Sugar က position_infos ကို symbol နဲ့ စစ်ထုတ်တယ်
3. ကိုက်တဲ့ position ရဲ့ pos.profit ကို ပေါင်းတယ်
4. စုစုပေါင်း ပြန်တယ် (မကိုက်ရင် 0.0)

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_profit_by_symbol()` ကို ဒီအချိန် သုံးပါ:**

- symbol တစ်ခု ရဲ့ ရလဒ် စောင့်ကြည့်
- symbol အလိုက် အန္တရာယ် စီမံမှု
- symbol အချင်းချင်း အမြတ် နှိုင်း
- symbol ကို ဦးတည်တဲ့ နည်း

**မသုံးပါနဲ့:**

- symbol အားလုံး ရဲ့ အမြတ် စုစုပေါင်း လို (`get_total_profit()` သုံးပါ)
- position တစ်ခု ရဲ့ အမြတ် လို (`position.profit` သုံးပါ)
- ပိတ်ပြီးသား အမြတ် လို (သမိုင်း မက်သဒ် သုံးပါ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: symbol အခြေခံ အမြတ်/အရှုံး

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD အမြတ် ယူ
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD အမြတ်: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD အရှုံး: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD အရင်းရောက် ဒါမှမဟုတ် position မရှိ")
```

### ဥပမာ 2: symbol ရလဒ် နှိုင်း

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("symbol စွမ်းဆောင်ရည်:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "အမြတ်" if profit > 0 else "အရှုံး"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: position မရှိ")
```

### ဥပမာ 3: symbol တစ်ခု အရှုံး ကန့်သတ်

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # EURUSD အရှုံး $50 ကျော်ရင် ပိတ်

    # EURUSD position ဖွင့်
    await sugar.buy_market(symbol, volume=0.1)

    print(f"{symbol} ကို အရှုံး အများဆုံး ${max_loss} အထိ စောင့်ကြည့်နေ...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} အမြတ်/အရှုံး: ${profit:.2f}")

        if profit <= max_loss:
            print(f"အရှုံး အများဆုံး ရောက်ပြီ၊ {symbol} position အားလုံး ပိတ်မယ်")

            # symbol ရဲ့ position အားလုံး ပိတ်
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{symbol} position {closed} ပိတ်ပြီး")
            break

        await asyncio.sleep(5)
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: symbol စာလုံး အကြီးအသေး**
```python
# အမှား: symbol အက္ခရာ အကြီးအသေး ကွဲတယ်
profit = await sugar.get_profit_by_symbol("eurusd")
# position က "EURUSD" ဖြစ်နေရင် 0.0 ပြန် (အသေးနဲ့ ခေါ်လို့)
```

**ဖြေရှင်းနည်း:** symbol စာလုံး အကြီး သုံးပါ
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**အမှား 2: 0 အစား `None` မျှော်ခြင်း**
```python
# position မရှိရင် 0.0 ပြန်၊ None မဟုတ်
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 is falsy
    print("အမြတ်/အရှုံး ရှိတယ်")
```

**ဖြေရှင်းနည်း:** တိတိကျကျ နှိုင်းပါ
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD အမြတ်/အရှုံး: ${profit:.2f}")
else:
    print("EURUSD ပြား ဒါမှမဟုတ် position မရှိ")
```

**အမှား 3: position ရှိမရှိ မစစ်ခြင်း**
```python
# position မရှိတဲ့ symbol ရဲ့ အမြတ် ယူ
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 0.0 ပြန်၊ ဒီ နှစ်ခု ကို ခွဲမရ:
# 1. position မရှိ
# 2. position က အရင်းရောက်
```

**ဖြေရှင်းနည်း:** position အရေအတွက် ကို အရင် စစ်ပါ
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD position {count}: ${profit:.2f}")
else:
    print("XAUUSD position မရှိ")
```

---

## အကြံပြုချက်

**အကြံ 1: အကောင်းဆုံး/အဆိုးဆုံး symbol ရှာ**
```python
# အရောင်းအဝယ် လုပ်ထားတဲ့ symbol အားလုံး ယူ
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# အမြတ် အများဆုံး ကို ရှာ
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"အကောင်းဆုံး: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"အဆိုးဆုံး: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**အကြံ 2: symbol ဖွင့်ထားတဲ့ ပမာဏ နဲ့ အမြတ်/အရှုံး**
```python
async def symbol_exposure(sugar, symbol):
    """symbol အသားတင် အချက်အလက် အပြည့် ယူ။"""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# သုံးပုံ
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} ခု, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**အကြံ 3: အရှုံး များတဲ့ symbol ကို ပိတ်**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """အရှုံး က ကန့်သတ် ကျော်တဲ့ symbol ရဲ့ position ကို ပိတ်။"""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{symbol} position {closed} ပိတ်ပြီး (အရှုံး: ${profit:.2f})")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_total_profit](get_total_profit.md) - symbol အားလုံး ရဲ့ အမြတ် စုစုပေါင်း
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol ရဲ့ position ယူ
- [count_open_positions](count_open_positions.md) - symbol အလိုက် အရေအတွက်
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - symbol အတွက် အားလုံး ပိတ်
