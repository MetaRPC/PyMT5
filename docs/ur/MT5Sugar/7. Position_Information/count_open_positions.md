# کھلی پوزیشنز گنیں (`count_open_positions`)

> **Sugar میتھڈ:** کھلی پوزیشنز کی تعداد واپس کرتی ہے؛ اختیاری سمبل فلٹر۔

**API کی معلومات:**

* **میتھڈ:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **واپسی:** پوزیشنز کی تعداد integer
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | نہیں | `None` | سمبل فلٹر (`None` = سب گنیں) |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `int` | کھلی پوزیشنز کی تعداد (0 اگر None) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- کھلی پوزیشنز گنتا ہے
- اختیاری طور پر سمبل سے فلٹر
- integer گنتی واپس کرتا ہے
- کوئی پوزیشن نہیں تو 0

**اہم رویے:**

- بغیر سمبل: تمام پوزیشنز
- سمبل کے ساتھ: صرف وہی سمبل
- سمبل نام case-sensitive
- ہمیشہ integer (`None` نہیں)

---

## ⚡ اندرونی کام

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**کال چین:**

1. Sugar `Service.get_opened_orders()` کال کرتا ہے
2. `symbol` نہ ہو: `len(position_infos)` واپس
3. `symbol` دیا ہو: میل کھانے والی پوزیشنز گنتا ہے
4. integer گنتی واپس کرتا ہے

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## کب استعمال کریں

**`count_open_positions()` استعمال کریں جب:**

- پوزیشنز کی تعداد چاہیے
- زیادہ سے زیادہ پوزیشنز کی حد
- پوزیشن گنتی پر نظر
- شماریات اور رپورٹنگ

**استعمال نہ کریں جب:**

- صرف موجودگی چیک (`has_open_position()`)
- تفصیل چاہیے (`get_open_positions()`)
- مخصوص پوزیشن (`get_position_by_ticket()`)

---

## 🔗 مثالیں

### مثال 1: بنیادی پوزیشن گنتی

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # تمام پوزیشنز گنیں
    total = await sugar.count_open_positions()
    print(f"کل کھلی پوزیشنز: {total}")

    # سمبل کے لحاظ سے
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### مثال 2: زیادہ سے زیادہ پوزیشنز کی حد

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # کھولنے سے پہلے چیک
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"پوزیشن #{ticket} کھلی ({current_count + 1}/{max_positions})")
    else:
        print(f"زیادہ سے زیادہ پوزیشنز ({max_positions}) پوری")
```

### مثال 3: مخصوص سمبل پر حد

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # EURUSD پوزیشنز گنیں
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"{symbol} پوزیشن کھلی ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"{symbol} پر زیادہ سے زیادہ پوزیشنز")
```

---

## عام غلطیاں

**غلطی 1: سمبل case-sensitive ہے**
```python
# غلط: سمبل کے حروف کا فرق اہم
count = await sugar.count_open_positions("eurusd")
# اگر پوزیشنز "EURUSD" پر ہیں تو 0 واپس ہوگا
```

**حل:** بڑے حروف والے سمبل
```python
count = await sugar.count_open_positions("EURUSD")
```

**غلطی 2: `None` کی توقع `0` کی بجائے**
```python
# count_open_positions 0 واپس کرتا ہے، None نہیں
count = await sugar.count_open_positions()

if count:  # 0 falsy ہے، کام کرتا ہے
    print("پوزیشنز ہیں")
```

**حل:** واضح موازنہ یا truthiness
```python
# دونوں درست
if count > 0:
    print("پوزیشنز ہیں")

if count:
    print("پوزیشنز ہیں")
```

**غلطی 3: گنتی cache نہ کرنا**
```python
# غیر موثر: لوپ میں بار بار گنتی
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # ہر بار تمام پوزیشنز fetch
        pass
```

**حل:** متعدد چیکس پر cache
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # cache شدہ قیمت
        pass
```

---

## ماہرانہ تجاویز

**ٹپ 1: باقی گنجائش چیک**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """مزید کتنی پوزیشنز کھولی جا سکتی ہیں۔"""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# استعمال
remaining = await get_remaining_capacity(sugar)
print(f"مزید {remaining} پوزیشنز کھول سکتے ہیں")
```

**ٹپ 2: سمبلز پر تقسیم**
```python
# سمبلز میں پوزیشنز کا تجزیہ
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} پوزیشنز")
```

**ٹپ 3: ہدف گنتی تک انتظار**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """پوزیشن گنتی متوقع ہدف تک پہنچنے تک انتظار۔"""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"{current} پوزیشنز ہو گئیں")
            break

        print(f"انتظار... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 مزید دیکھیں

- [has_open_position](has_open_position.md) — پوزیشن موجود ہیں یا نہیں
- [get_open_positions](get_open_positions.md) — تمام پوزیشنز
- [get_positions_by_symbol](get_positions_by_symbol.md) — سمبل کی پوزیشنز
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — سب بند کریں
