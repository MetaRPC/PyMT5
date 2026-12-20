# সব Symbol-এর নাম দেখুন (`get_all_symbols`)

> **Sugar method:** সব উপলভ্য trading symbol-এর সম্পূর্ণ তালিকা ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_all_symbols()`
* **ফেরত দেয়:** symbol name-এর list (string)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Input parameters

কোনো parameter দেওয়ার প্রয়োজন নেই.

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `List[str]` | উপলভ্য সব Symbol-এর নামের তালিকা (যেমন, ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- broker-এ উপলভ্য সব symbol-এর সম্পূর্ণ তালিকা আনে
- pagination-সহ optimized batch পদ্ধতিতে data আনে
- প্রতি page-এ ১০০টি symbol ফেরত দেয়
- প্রতিটি symbol আলাদাভাবে query করার চেয়ে বেশি কার্যকর

**গুরুত্বপূর্ণ আচরণ:**

- Automatically handles pagination
- শুধু দৃশ্যমান নয়, সব symbol ফেরত দেয়
- প্রতি request-এ ১০০টি symbol আনে
- শত শত symbol ফেরত দিতে পারে
- শুধু symbol name ফেরত দেয় (সম্পূর্ণ তথ্য নয়)

---

## ⚡ ভেতরে কীভাবে কাজ করে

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

**কলের ধাপ:**

1. Sugar pagination loop শুরু করে (page=1, size=100)
2. Sugar কোনো filter ছাড়াই Service.get_symbol_params_many() call করে
3. Service request-টি Account.symbol_params_many()-এ পাঠায়
4. Account terminal-এ gRPC request পাঠায়
5. Sugar প্রতিটি SymbolParams থেকে name বের করে
6. সব symbol না পাওয়া পর্যন্ত pagination চালিয়ে যায়
7. symbol name-এর সম্পূর্ণ list ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## কখন ব্যবহার করবেন

**`get_all_symbols()()` ব্যবহার করুন, যখন:**

- symbol বাছাইয়ের UI তৈরি করা
- সুযোগ খুঁজতে সব symbol scan করতে
- Validating symbol lists
- Discovering available instruments
- Symbol autocomplete features

**ব্যবহার করবেন না, যখন:**

- শুধু নির্দিষ্ট symbol দরকার হলে (সেগুলো hardcode করুন)
- শুধু forex pair দরকার হলে (filter পদ্ধতি ব্যবহার করুন)
- symbol-এর সম্পূর্ণ তথ্য দরকার হলে (`get_symbol_info()` ব্যবহার করুন)
- একটি symbol আছে কি না পরীক্ষা করতে (`is_symbol_available()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: List All Available Symbols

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

    # সব symbol নিন
    symbols = await sugar.get_all_symbols()

    print(f"উপলভ্য মোট symbol: {len(symbols)}")
    print(f"প্রথম ১০টি symbol: {symbols[:10]}")

# Output:
# Total symbols available: 358
# First 10 symbols: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### উদাহরণ ২: Find Forex Pairs Only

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

    # সব symbol নিন
    all_symbols = await sugar.get_all_symbols()

    # প্রচলিত forex মুদ্রার code
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # forex pair filter করুন (দুটি মুদ্রাই প্রচলিত তালিকায় থাকতে হবে)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Forex pair: {len(forex_pairs)}")
    print(forex_pairs)

# Output:
# Forex pairs: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### উদাহরণ ৩: Search for Specific Symbols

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

    # সব symbol নিন
    all_symbols = await sugar.get_all_symbols()

    # gold symbol খুঁজুন
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Gold symbol: {gold_symbols}")

    # EUR pair খুঁজুন
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR pair ({len(eur_pairs)}): {eur_pairs}")

    # crypto symbol খুঁজুন
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Crypto: {crypto}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Expecting sorted results**
```python
# symbol-গুলো বর্ণানুক্রমিক নাও হতে পারে
symbols = await sugar.get_all_symbols()
# ক্রম broker-এর response-এর ওপর নির্ভর করে
```

**সমাধান:** Sort manually if needed
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**সাধারণ ভুল ২: Not caching results**
```python
# বারবার সব symbol আনা ধীর
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Slow!
    # symbol-গুলো নিয়ে কাজ করুন
```

**সমাধান:** Cache the list
```python
# একবারই fetch করুন
symbols_cache = await sugar.get_all_symbols()

# cache করা তালিকা ব্যবহার করুন
for i in range(10):
    # symbols_cache ব্যবহার করুন
    pass
```

**সাধারণ ভুল ৩: সব symbol-ই trade করা যায় ধরে নেওয়া**
```python
# সব symbol বর্তমানে trade করার উপযোগী নাও হতে পারে
symbols = await sugar.get_all_symbols()

# কিছু symbol বন্ধ বা সীমাবদ্ধ থাকতে পারে
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # May fail!
```

**সমাধান:** আগে symbol trade করা যায় কি না পরীক্ষা করুন
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # উপলভ্যতা পরীক্ষা করুন
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # এখন trade করা নিরাপদ
        pass
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Cache symbols with TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Get symbols with 1-hour cache."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# ব্যবহার
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**পরামর্শ ২: Group symbols by type**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Group symbols into categories."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Likely forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symbols")
```

**পরামর্শ ৩: Create symbol autocomplete**
```python
async def autocomplete_symbol(prefix: str):
    """Autocomplete symbol names."""
    all_symbols = await sugar.get_all_symbols()

    # মিলে যাওয়া ফল খুঁজুন
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Return top 10 matches

# ব্যবহার
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 আরও দেখুন

- [get_symbol_info](get_symbol_info.md) - symbol-এর সম্পূর্ণ parameter পান
- [is_symbol_available](is_symbol_available.md) - symbol আছে কি না পরীক্ষা করুন
- [get_symbol_digits](get_symbol_digits.md) - symbol-এর দশমিক ঘরসংখ্যা দেখুন
