# symbol အားလုံး ယူ (`get_all_symbols`)

> **Sugar မက်သဒ်:** အရောင်းအဝယ် လုပ်လို့ရတဲ့ symbol အားလုံး စာရင်း ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_all_symbols()`
* **ပြန်လာတဲ့ တန်ဖိုး:** symbol အမည် စာရင်း (string)
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

ပါရာမီတာ မလိုပါ။

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `List[str]` | ရနိုင်တဲ့ symbol အမည် အားလုံး စာရင်း (ဥပမာ ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- broker မှာ ရနိုင်တဲ့ symbol အားလုံး စာရင်း ယူတယ်
- စာမျက်နှာ ခွဲပြီး အစုလိုက် ယူတာ ကို သုံးတယ်
- တစ်စာမျက်နှာ ကို symbol 100 ပြန်တယ်
- symbol တစ်ခုချင်း မေးတာထက် ပိုမြန်တယ်

**အဓိက လုပ်ပုံ:**

- စာမျက်နှာ ခွဲတာ ကို အလိုအလျောက် ကိုင်တယ်
- symbol အားလုံး ပြန်တယ် (မြင်နေတာ ချည်း မဟုတ်)
- တစ်ကြိမ် ကို symbol 100 ယူတယ်
- symbol ရာချီ ပြန်နိုင်တယ်
- symbol အမည် ပဲ ပြန်တယ် (အချက်အလက် အပြည့် မဟုတ်)

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က စာမျက်နှာ ခွဲ ကွင်း စတယ် (page=1, size=100)
2. Sugar က စစ်ထုတ်ချက် မပါဘဲ Service.get_symbol_params_many() ခေါ်တယ်
3. Service က Account.symbol_params_many() ဆီ ပို့တယ်
4. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
5. Sugar က SymbolParams တစ်ခုချင်း ကနေ name ထုတ်တယ်
6. symbol အားလုံး ရတဲ့အထိ စာမျက်နှာ ဆက်ခွဲတယ်
7. symbol အမည် စာရင်း အပြည့် ပြန်ပေးတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_all_symbols()` သုံးသင့်ချိန်:**

- symbol ရွေး မျက်နှာပြင် ဆောက်
- အခွင့်အလမ်း ရှာဖို့ symbol အားလုံး စစ်
- symbol စာရင်း မှန်မမှန် စစ်
- ရနိုင်တဲ့ အရောင်းအဝယ် ကိရိယာ ရှာ
- symbol အလိုအလျောက် ဖြည့်

**မသုံးသင့်တဲ့ အချိန်:**

- symbol အတိအကျ ပဲ လို (ကုဒ် ထဲမှာ ပုံသေ ရေးထား)
- forex စုံတွဲ ပဲ လို (စစ်ထုတ်တဲ့ နည်း သုံး)
- symbol အချက်အလက် အပြည့် လို (`get_symbol_info()` သုံး)
- symbol တစ်ခု ရှိမရှိ စစ် (`is_symbol_available()` သုံး)

---

## 🔗 ဥပမာ

### ဥပမာ 1: ရနိုင်တဲ့ symbol အားလုံး စာရင်း

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # symbol အားလုံး ယူ
    symbols = await sugar.get_all_symbols()

    print(f"ရနိုင်တဲ့ symbol စုစုပေါင်း: {len(symbols)}")
    print(f"ပထမ symbol 10: {symbols[:10]}")

# Output:
# ရနိုင်တဲ့ symbol စုစုပေါင်း: 358
# ပထမ symbol 10: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### ဥပမာ 2: forex စုံတွဲ ပဲ ရှာ

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # symbol အားလုံး ယူ
    all_symbols = await sugar.get_all_symbols()

    # အသုံးများတဲ့ forex ငွေကြေး ကုဒ်
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # forex စုံတွဲ စစ်ထုတ် (ငွေကြေး နှစ်ခုလုံး စာရင်း ထဲမှာ)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"forex စုံတွဲ: {len(forex_pairs)}")
    print(forex_pairs)

# Output:
# forex စုံတွဲ: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### ဥပမာ 3: symbol အတိအကျ ရှာ

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # symbol အားလုံး ယူ
    all_symbols = await sugar.get_all_symbols()

    # ရွှေ symbol ရှာ
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"ရွှေ symbol: {gold_symbols}")

    # EUR စုံတွဲ ရှာ
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR စုံတွဲ ({len(eur_pairs)}): {eur_pairs}")

    # crypto ရှာ
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"crypto: {crypto}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: ရလဒ် က အက္ခရာစဉ် ဖြစ်မယ် ထင်**
```python
# symbol တွေ က အက္ခရာစဉ် မကျနိုင်
symbols = await sugar.get_all_symbols()
# အစဉ် က broker အဖြေ အပေါ် မူတည်
```

**ဖြေရှင်းနည်း:** လိုရင် ကိုယ်တိုင် စီပါ
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**အမှား 2: ရလဒ် ကို မသိမ်းထား**
```python
# symbol အားလုံး ကို ထပ်ခါထပ်ခါ ယူရင် နှေးတယ်
for i in range(10):
    symbols = await sugar.get_all_symbols()  # နှေးတယ်!
    # symbol တွေ နဲ့ တစ်ခုခု လုပ်
```

**ဖြေရှင်းနည်း:** စာရင်း ကို သိမ်းထားပါ
```python
# တစ်ခါပဲ ယူ
symbols_cache = await sugar.get_all_symbols()

# မှတ်ထားတဲ့ စာရင်း သုံး
for i in range(10):
    # symbols_cache သုံး
    pass
```

**အမှား 3: symbol အားလုံး အရောင်းအဝယ် လုပ်လို့ရမယ် ထင်**
```python
# symbol အားလုံး အခု အရောင်းအဝယ် လုပ်လို့ မရနိုင်
symbols = await sugar.get_all_symbols()

# တချို့ ပိတ်ထားနိုင်၊ ဒါမှမဟုတ် ကန့်သတ်ထားနိုင်
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # မအောင်မြင်နိုင်!
```

**ဖြေရှင်းနည်း:** အရင် symbol အရောင်းအဝယ် လုပ်လို့ရသလား စစ်ပါ
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # ရနိုင်သလား စစ်
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # အခု အရောင်းအဝယ် လုပ်လို့ ရပြီ
        pass
```

---

## အကြံပြုချက်

**အကြံ 1: symbol ကို TTL နဲ့ သိမ်းထား**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """symbol တွေ ကို ၁ နာရီ cache နဲ့ ယူ။"""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# သုံးပုံ
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**အကြံ 2: အမျိုးအစား အလိုက် symbol ခွဲ**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """symbol တွေ ကို အုပ်စု ခွဲ။"""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['သတ္တု'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['crypto'].append(symbol)
        elif len(symbol) == 6:  # forex ဖြစ်နိုင်
            groups['forex'].append(symbol)
        else:
            groups['တခြား'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: symbol {len(syms)}")
```

**အကြံ 3: symbol အလိုအလျောက် ဖြည့် ဆောက်**
```python
async def autocomplete_symbol(prefix: str):
    """symbol အမည် အလိုအလျောက် ဖြည့်။"""
    all_symbols = await sugar.get_all_symbols()

    # တူတာ ရှာ
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # တူတာ 10 ခု ပြန်ပေး

# သုံးပုံ
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_symbol_info](get_symbol_info.md) - symbol ပါရာမီတာ အပြည့် ယူ
- [is_symbol_available](is_symbol_available.md) - symbol ရှိမရှိ စစ်
- [get_symbol_digits](get_symbol_digits.md) - symbol ရဲ့ ဒသမ နေရာ ယူ
