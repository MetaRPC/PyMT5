# تمام پوزیشنز بند کریں (`close_all_positions`)

> **Sugar میتھڈ:** تمام کھلی پوزیشنز بند کرتی ہے؛ اختیاری طور پر سمبل کے لحاظ سے فلٹر کریں۔

**API کی معلومات:**

* **میتھڈ:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **واپسی:** بند پوزیشنز کی تعداد (`int`)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | نہیں | `None` | اگر دیا ہو تو صرف اسی سمبل کی پوزیشنز بند ہوں |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `int` | کامیابی سے بند ہونے والی پوزیشنز کی تعداد |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- ٹرمینل سے تمام کھلی پوزیشنز لیتی ہے
- ہر پوزیشن ایک ایک کر کے بند کرتی ہے
- اختیاری طور پر سمبل سے فلٹر
- کچھ ناکام ہوں تو بھی بند کرنا جاری رکھتی ہے

**اہم رویے:**

- کامیابی سے بند پوزیشنز کی گنتی واپس کرتی ہے
- سمبل دیا ہو تو فلٹر لگاتی ہے
- انفرادی ناکامی پر لاگ کے ساتھ جاری رہتی ہے
- خالی فہرست پر محفوظ (0 واپس)

---

## ⚡ اندرونی کام

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**کال چین:**

1. Sugar تمام پوزیشنز کے لیے `Service.get_opened_orders()` کال کرتا ہے
2. Sugar `position_infos` پر لوپ چلاتا ہے
3. سمبل فلٹر ہو تو غیر مطابقت والی پوزیشنز چھوڑ دیتا ہے
4. ہر پوزیشن کے لیے اندرونی طور پر `close_position()`
5. کامیاب بندگیوں کو گنتا ہے (`close_position()` == True)
6. انفرادی ناکامی پر بھی جاری، error لاگ
7. کامیاب بندگیوں کی کل تعداد واپس

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Internal close: `src/pymt5/mt5_sugar.py:1141`

---

## کب استعمال کریں

**`close_all_positions()` استعمال کریں جب:**

- دن/سیشن کے اختتام پر صفائی
- ایمرجنسی — تمام پوزیشنز بند
- اسٹریٹیجی ری سیٹ یا دوبارہ شروع
- اکاؤنٹ سطح پر رسک مینجمنٹ

**استعمال نہ کریں جب:**

- مخصوص پوزیشن بند کرنی ہو (`close_position()`)
- جزوی بندنگ چاہیے (`close_position_partial()`)
- کچھ پوزیشنز کھلی رکھنی ہوں

---

## 🔗 مثالیں

### مثال 1: تمام پوزیشنز بند (بغیر فلٹر)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # متعدد پوزیشنز
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Opened positions: #{ticket1}, #{ticket2}, #{ticket3}")

    # تمام پوزیشنز بند کریں
    closed_count = await sugar.close_all_positions()

    print(f"Closed {closed_count} positions")

# Output:
# Opened positions: #123456, #123457, #123458
# Closed 3 positions
```

### مثال 2: مخصوص سمبل کی پوزیشنز بند

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # مختلف سمبلز پر پوزیشنز
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # صرف EURUSD پوزیشنز بند
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Closed {eurusd_closed} EURUSD positions")
    print("GBPUSD position still open")

# Output:
# Closed 2 EURUSD positions
# GBPUSD position still open
```

### مثال 3: دن کے اختتام پر صفائی

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # دن بھر ٹریڈنگ منطق...
    # (پوزیشنز کھولنا، مانیٹر وغیرہ)

    # شام 5 بجے تمام پوزیشنز بند
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("End of day - closing all positions")

            closed_count = await sugar.close_all_positions()
            print(f"Closed {closed_count} positions")

            # آخری balance
            balance = await sugar.get_balance()
            print(f"Final balance: ${balance}")

            break

        await asyncio.sleep(60)  # ہر منٹ چیک
```

---

## عام غلطیاں

**غلطی 1: سب بند ہونے کی توقع**
```python
# کچھ پوزیشنز بند نہیں ہو سکتیں
closed = await sugar.close_all_positions()

# 5 پوزیشنز ہوں تو closed 4 یا 3 ہو سکتا ہے
# (مارکیٹ حالت وغیرہ)
```

**حل:** واپسی چیک کریں اور تصدیق
```python
# بند کرنے سے پہلے گنتی
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# سب بند
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"تنبیہ: صرف {closed_count}/{initial_count} بند")
    # دوبارہ کوشش یا تحقیق
```

**غلطی 2: pending آرڈرز کے ساتھ الجھنا**
```python
# close_all_positions() صرف پوزیشنز بند کرتا ہے، pending آرڈرز نہیں
await sugar.buy_limit(price=1.0840)  # pending آرڈر
await sugar.buy_market()              # کھلی پوزیشن

closed = await sugar.close_all_positions()  # صرف پوزیشن بند
# pending آرڈر اب بھی فعال!
```

**حل:** pending آرڈرز الگ منسوخ کریں
```python
# پوزیشنز بند
await sugar.close_all_positions()

# نوٹ: close_all_positions() صرف کھلی پوزیشنز؛ pending آرڈرز
# متاثر نہیں — service/account لیئر سے منسوخ کریں۔
```

**غلطی 3: جزوی ناکامی نہ سنبھالنا**
```python
# 5 میں سے 1 ناکام ہو تو نظر نہ آئے
closed = await sugar.close_all_positions()
# خاموشی سے جاری، 5 کی بجائے 4 واپس
```

**حل:** لاگ اور چیک
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"{initial - closed} پوزیشنز بند نہیں ہوئیں")

    # کون سی بچی ہیں
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"پوزیشن #{pos.ticket} اب بھی کھلی")
```

---

## ماہرانہ تجاویز

**ٹپ 1: بند کرنے سے پہلے کل منافع**
```python
# سب بند کرنے سے پہلے P&L
total_profit = await sugar.get_floating_profit()

print(f"کل P&L: ${total_profit:.2f}")

# تمام پوزیشنز بند
closed = await sugar.close_all_positions()

print(f"{closed} پوزیشنز بند، P&L ${total_profit:.2f}")
```

**ٹپ 2: ترتیب سے سمبل کے لحاظ سے بند**
```python
# بہتر کنٹرول کے لیے ایک ایک سمبل
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count} پوزیشنز بند")
    total_closed += count

print(f"کل بند: {total_closed}")
```

**ٹپ 3: جزوی ناکامی پر دوبارہ کوشش**
```python
# بچی پوزیشنز دوبارہ بند کرنے کی کوشش
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("سب پوزیشنز بند")
        break

    print(f"کوشش {attempt + 1}: {remaining} پوزیشنز بند کر رہے ہیں")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("سب پوزیشنز بند")
        break

    await asyncio.sleep(2)  # retry سے پہلے انتظار
```

---

## 📚 مزید دیکھیں

- [close_position](close_position.md) — ٹکٹ سے مخصوص پوزیشن بند
- [close_position_partial](close_position_partial.md) — جزوی بندنگ
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — کل unrealized منافع
