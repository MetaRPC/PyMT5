# چیک کریں سمبل دستیاب ہے (`is_symbol_available`)

> **Sugar میتھڈ:** چیک کرتی ہے کہ سمبل موجود اور دستیاب ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.is_symbol_available(symbol)`
* **واپسی:** سمبل موجود ہے یا نہیں (`bool`)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ہاں | - | چیک کرنے کا سمبل (مثال: `"EURUSD"`) |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `bool` | سمبل موجود اور دستیاب ہو تو `True`، ورنہ `False` |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- چیک کرتا ہے کہ سمبل بروکر پر موجود ہے
- سمبل فی الحال دستیاب ہے یا نہیں
- ٹریڈ سے پہلے تیز توثیق
- boolean (`True`/`False`) واپس کرتا ہے

**اہم رویے:**

- سمبل نہ ہو تو `False`
- سمبل غیر فعال ہو تو `False`
- سمبل نام case-sensitive ہیں
- تیز واحد سوال (batch نہیں)
- قابلِ ٹریڈ چیک نہیں (صرف موجودگی)

---

## ⚡ اندرونی کام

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

**کال چین:**

1. Sugar calls Service.symbol_exist() with symbol name
2. Service forwards to Account.symbol_exist()
3. Account sends gRPC request to terminal
4. Terminal checks if symbol exists
5. tuple واپس (exists: bool، unknown)
6. Sugar extracts and returns exists boolean

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## کب استعمال کریں

**`is_symbol_available()` استعمال کریں جب:**

- ٹریڈ سے پہلے ان پُٹ کی تصدیق
- معلومات سے پہلے وجود چیک
- لوپ میں غلطی سے بچاؤ
- کنفیگ میں سمبل تصدیق
- محفوظ ٹریڈنگ ایپس

**استعمال نہ کریں جب:**

- سمبل یقینی ہو (چیک چھوڑیں)
- مکمل معلومات (`get_symbol_info()`)
- تمام سمبلز (`get_all_symbols()`)
- سمبل ہارڈ کوڈ اور معلوم درست

---

## 🔗 مثالیں

### مثال 1: ٹریڈ سے پہلے سمبل چیک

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

    # سمبل موجود ہے؟
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} is available")

        # محفوظ ٹریڈ
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Order placed: {ticket}")
    else:
        print(f"{symbol} not available on this broker")

# Output:
# EURUSD is available
# Order placed: 123456789
```

### مثال 2: صارف ان پٹ کی تصدیق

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

    # صارف سمبل دیتا ہے
    user_symbol = input("Enter symbol: ").upper()

    # تصدیق
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Error: '{user_symbol}' is not available")
        print("Please check the symbol name and try again")
        return

    # درست سمبل کے ساتھ آگے
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# مثال تعامل:
# Enter symbol: FAKEUSD
# Error: 'FAKEUSD' is not available
# Please check the symbol name and try again
```

### مثال 3: سمبل فہرست کی تصدیق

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

    # صارف کی watchlist
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # تمام سمبلز چیک
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Valid symbols ({len(valid_symbols)}): {valid_symbols}")
    print(f"Invalid symbols ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# Valid symbols (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Invalid symbols (1): ['FAKEUSD']
```

---

## عام غلطیاں

**غلطی 1: حروف کا case**
```python
# غلط: سمبل case اہم ہے
exists = await sugar.is_symbol_available("eurusd")
# بروکر "EURUSD" استعمال کرے تو False
```

**حل:** بڑے حروف استعمال کریں
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**غلطی 2: دستیاب = قابل ٹریڈ فرض کرنا**
```python
# سمبل ہے مگر ابھی ٹریڈ نہ ہو سکے
if await sugar.is_symbol_available("EURUSD"):
    # ہو سکتا ہے:
    # - مارکیٹ بند
    # - ٹریڈنگ بند
    # - margin ناکافی
    await sugar.buy_market("EURUSD", volume=0.1)  # پھر ناکام ہو سکتا ہے
```

**حل:** ٹریڈ errors الگ ہینڈل کریں
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Trade failed: {e}")
```

**غلطی 3: ہر عمل سے پہلے چیک**
```python
# بے کار دہرائی
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # خود چیک کرتا ہے

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # بھی چیک
```

**حل:** ایک بار چیک، پھر آگے
```python
# ایک تصدیق
if await sugar.is_symbol_available("EURUSD"):
    # بعد کی کالز عام طور پر ٹھیک
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## ماہرانہ تجاویز

**ٹپ 1: fallback کے ساتھ تصدیق**
```python
async def get_symbol_with_fallback(primary, fallback):
    """پہلے primary، نہ ملے تو fallback۔"""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} not available, using {fallback}")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# استعمال
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**ٹپ 2: batch تصدیق helper**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """متعدد سمبلز مؤثر طریقے سے چیک."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# استعمال
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Valid: {valid}")
print(f"Invalid: {invalid}")
```

**ٹپ 3: محفوظ symbol getter**
```python
async def get_symbol_info_safe(symbol: str):
    """موجودگی چیک کے ساتھ symbol info。"""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# استعمال
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Got info: {info.name}")
except ValueError as e:
    print(f"Error: {e}")
```

---

## 📚 مزید دیکھیں

- [get_symbol_info](get_symbol_info.md) — مکمل symbol معلومات
- [get_all_symbols](get_all_symbols.md) - List all available symbols
- [get_symbol_digits](get_symbol_digits.md) — decimal places
