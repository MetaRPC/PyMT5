# تمام سمبلز حاصل کریں (`get_all_symbols`)

> **Sugar میتھڈ:** تمام دستیاب سمبلز کی فہرست واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_all_symbols()`
* **واپسی:** List of symbol names (strings)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 ان پٹ پیرامیٹرز

No parameters required.

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `List[str]` | List of all available symbol names (e.g., ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- بروکر کے تمام دستیاب سمبلز
- pagination کے ساتھ batch fetch
- فی صفحہ 100 سمبل
- الگ الگ سوالات سے بہتر

**اہم رویے:**

- pagination خود
- تمام سمبلز (صرف visible نہیں)
- ہر درخواست پر 100
- سینکڑوں سمبلز ہو سکتے ہیں
- صرف نام (مکمل info نہیں)

---

## ⚡ اندرونی کام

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

**کال چین:**

1. Sugar starts pagination loop (page=1, size=100)
2. Sugar calls Service.get_symbol_params_many() with no filter
3. Service forwards to Account.symbol_params_many()
4. Account sends gRPC request to terminal
5. Sugar extracts name from each SymbolParams
6. Continues pagination until all symbols fetched
7. سمبل ناموں کی مکمل فہرست واپس

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## کب استعمال کریں

**`get_all_symbols()` استعمال کریں جب:**

- سمبل انتخاب UI
- مواقع کے لیے تمام سمبلز سکین
- سمبل فہرست تصدیق
- دستیاب آلات دریافت
- autocomplete

**استعمال نہ کریں جب:**

- مخصوص سمبلز (ہارڈ کوڈ)
- صرف forex (فلٹرڈ)
- مکمل معلومات (`get_symbol_info()`)
- ایک سمبل (`is_symbol_available()`)

---

## 🔗 مثالیں

### مثال 1: تمام دستیاب سمبلز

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

    # تمام سمبلز
    symbols = await sugar.get_all_symbols()

    print(f"Total symbols available: {len(symbols)}")
    print(f"First 10 symbols: {symbols[:10]}")

# Output:
# Total symbols available: 358
# First 10 symbols: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### مثال 2: صرف forex pairs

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

    # تمام سمبلز
    all_symbols = await sugar.get_all_symbols()

    # عام forex کرنسی کوڈز
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # forex pairs فلٹر (دونوں کرنیاں فہرست میں)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Forex pairs: {len(forex_pairs)}")
    print(forex_pairs)

# Output:
# Forex pairs: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### مثال 3: مخصوص سمبل تلاش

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

    # تمام سمبلز
    all_symbols = await sugar.get_all_symbols()

    # سونے کے سمبلز
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Gold symbols: {gold_symbols}")

    # EUR pairs
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR pairs ({len(eur_pairs)}): {eur_pairs}")

    # crypto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Crypto: {crypto}")
```

---

## عام غلطیاں

**غلطی 1: ترتیب شدہ نتائج کی توقع**
```python
# سمبلز حروف تہجی میں نہیں بھی ہو سکتے
symbols = await sugar.get_all_symbols()
# ترتیب بروکر کے جواب پر منحصر
```

**حل:** ضرورت ہو تو دستی sort
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**غلطی 2: نتائج cache نہ کرنا**
```python
# بار بار تمام سمبلز لانا سست ہے
for i in range(10):
    symbols = await sugar.get_all_symbols()  # سست!
    # Do something with symbols
```

**حل:** فہرست cache کریں
```python
# ایک بار لائیں
symbols_cache = await sugar.get_all_symbols()

# cache فہرست استعمال
for i in range(10):
    # symbols_cache
    pass
```

**غلطی 3: سب سمبلز قابل ٹریڈ فرض کرنا**
```python
# ہر سمبل ابھی trade کے قابل نہیں
symbols = await sugar.get_all_symbols()

# کچھ غیر فعال یا محدود ہو سکتے ہیں
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # ناکام ہو سکتا ہے!
```

**حل:** پہلے قابل ٹریڈ چیک کریں
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # دستیابی چیک
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # اب trade محفوظ
        pass
```

---

## ماہرانہ تجاویز

**ٹپ 1: TTL کے ساتھ سمبلز cache**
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

# استعمال
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**ٹپ 2: قسم کے لحاظ سے گروپ**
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
        elif len(symbol) == 6:  # شاید forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symbols")
```

**ٹپ 3: symbol autocomplete بنائیں**
```python
async def autocomplete_symbol(prefix: str):
    """Autocomplete symbol names."""
    all_symbols = await sugar.get_all_symbols()

    # میچز
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # پہلے 10 میچز

# استعمال
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 مزید دیکھیں

- [get_symbol_info](get_symbol_info.md) — مکمل symbol پیرامیٹر
- [is_symbol_available](is_symbol_available.md) - Check if symbol exists
- [get_symbol_digits](get_symbol_digits.md) — سمبل کے decimal places
