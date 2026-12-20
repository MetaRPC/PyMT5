# چیک کریں کہ پوزیشن موجود ہیں (`has_open_position`)

> **Sugar میتھڈ:** کھلی پوزیشن کی فوری جانچ؛ اختیاری سمبل فلٹر کے ساتھ۔

**API کی معلومات:**

* **میتھڈ:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **واپسی:** پوزیشن ہوں تو `True`، ورنہ `False`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | نہیں | `None` | سمبل فلٹر (`None` = کوئی بھی سمبل) |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `bool` | فلٹر سے ملنے والی پوزیشن ہوں تو `True`، ورنہ `False` |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- چیک کرتا ہے کہ کوئی کھلی پوزیشن ہے یا نہیں
- اختیاری طور پر سمبل سے فلٹر کرتا ہے
- boolean (`True`/`False`) واپس کرتا ہے
- مکمل تفصیل لائے بغیر تیز جانچ

**اہم رویے:**

- `symbol` نہ ہو: کوئی بھی کھلی پوزیشن
- `symbol` دیا ہو: صرف اس سمبل کی پوزیشنز
- سمبل نام case-sensitive ہیں
- پوزیشن نہ ہوں تو `False`

---

## ⚡ اندرونی کام

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**کال چین:**

1. Sugar `Service.get_opened_orders()` کال کرتا ہے
2. `symbol` نہ ہو تو `position_infos` کی لمبائی > 0 چیک
3. `symbol` دیا ہو تو کوئی پوزیشن میل کھاتی ہے یا نہیں
4. ملے تو `True`، ورنہ `False`

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## کب استعمال کریں

**`has_open_position()` استعمال کریں جب:**

- عمل سے پہلے فوری موجودگی کی جانچ
- کسی کام سے پہلے تصدیق کہ پوزیشن نہ ہوں
- پوزیشن کی بنیاد پر شرطی منطق
- پری فلائٹ چیکس

**استعمال نہ کریں جب:**

- تعداد چاہیے (`count_open_positions()`)
- تفصیل چاہیے (`get_open_positions()`)
- مخصوص پوزیشن (`get_position_by_ticket()`)

---

## 🔗 مثالیں

### مثال 1: کھولنے سے پہلے چیک

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # صرف اسی صورت میں کھولیں جب کوئی پوزیشن نہ ہو
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"پوزیشن کھل گئی: #{ticket}")
    else:
        print("پہلے سے کھلی پوزیشنز ہیں، چھوڑ رہے ہیں")
```

### مثال 2: مخصوص سمبل کی جانچ

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # مخصوص سمبل چیک کریں
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD پوزیشنز: {'ہاں' if has_eurusd else 'نہیں'}")
    print(f"GBPUSD پوزیشنز: {'ہاں' if has_gbpusd else 'نہیں'}")

    # صرف جب EURUSD نہ ہو تو کھولیں
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### مثال 3: سب بند ہونے تک انتظار

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # تمام پوزیشنز بند کریں
    await sugar.close_all_positions()

    print("تمام پوزیشنز بند ہونے کا انتظار...")

    # جب تک کوئی پوزیشن رہے، انتظار
    while await sugar.has_open_position():
        print("ابھی بھی کھلی پوزیشنز ہیں...")
        await asyncio.sleep(2)

    print("تمام پوزیشنز بند ہو گئیں")
```

---

## عام غلطیاں

**غلطی 1: سمبل case-sensitive ہے**
```python
# غلط: سمبل کے حروف کا فرق اہم ہے
has_pos = await sugar.has_open_position("eurusd")
# اگر پوزیشنز "EURUSD" پر ہیں تو False واپس ہوگا
```

**حل:** بڑے حروف والے سمبل استعمال کریں
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**غلطی 2: گنتی سے الجھنا**
```python
# has_open_position bool واپس کرتا ہے، گنتی نہیں
if await sugar.has_open_position():
    # کتنی پوزیشنز ہیں معلوم نہیں
    pass
```

**حل:** تعداد چاہیے ہو تو count استعمال کریں
```python
count = await sugar.count_open_positions()
print(f"{count} پوزیشنز ہیں")
```

**غلطی 3: await بھول جانا (async میتھڈ)**
```python
# غلط: await نہیں
if sugar.has_open_position():  # await غائب
    pass
```

**حل:** async میتھڈز پر ہمیشہ await
```python
if await sugar.has_open_position():
    pass
```

---

## ماہرانہ تجاویز

**ٹپ 1: عمل سے پہلے فوری چیک**
```python
# عام پیٹرن: کام سے پہلے چیک
if await sugar.has_open_position("EURUSD"):
    print("EURUSD پر پہلے سے ٹریڈ ہو رہی ہے")
else:
    # نئی پوزیشن کھولنا محفوظ
    await sugar.buy_market("EURUSD", volume=0.1)
```

**ٹپ 2: متعدد سمبل چیک کریں**
```python
# متعدد سمبلز مؤثر طریقے سے چیک کریں
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: ٹریڈ جاری")
    else:
        print(f"{symbol}: فلیٹ")
```

**ٹپ 3: assertion کے طور پر**
```python
# ٹیسٹ سے پہلے یقینی بنائیں کوئی پوزیشن نہ ہو
assert not await sugar.has_open_position(), "شروع میں کوئی پوزیشن نہ ہونی چاہیے"

# ٹیسٹ منطق
ticket = await sugar.buy_market(volume=0.01)

# تصدیق کہ پوزیشن کھل گئی
assert await sugar.has_open_position(), "پوزیشن کھلی ہونی چاہیے"
```

---

## 📚 مزید دیکھیں

- [count_open_positions](count_open_positions.md) — پوزیشن کی گنتی
- [get_open_positions](get_open_positions.md) — تمام پوزیشنز
- [get_positions_by_symbol](get_positions_by_symbol.md) — سمبل کی پوزیشنز
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — سب بند کریں
