# کل floating منافع حاصل کریں (`get_total_profit`)

> **Sugar میتھڈ:** تمام کھلی پوزیشنز کا کل floating P&L واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_total_profit()`
* **واپسی:** کل floating P&L بطور `float`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_total_profit(self) -> float
```

---

## 🔽 ان پٹ پیرامیٹرز

کچھ نہیں

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `float` | اکاؤنٹ کرنسی میں کل floating منافع/نقصان (مثبت = منافع، منفی = نقصان) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- تمام کھلی پوزیشنز کا منافع/نقصان جمع کرتا ہے
- کل غیر حقیقی P&L واپس کرتا ہے
- پوزیشن نہ ہو تو `0.0`
- اکاؤنٹ کرنسی میں (USD، EUR وغیرہ)

**اہم رویے:**

- تمام کھلی پوزیشنز شامل
- مثبت = کل منافع
- منفی = کل نقصان
- پوزیشن نہ ہو تو `0.0` (`None` نہیں)
- صرف floating (غیر حقیقی) P&L

---

## ⚡ اندرونی کام

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**کال چین:**

1. Sugar `Service.get_opened_orders()` کال کرتا ہے
2. Sugar `position_infos` پر لوپ
3. ہر پوزیشن کا `pos.profit` جمع
4. کل رقم واپس

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## کب استعمال کریں

**`get_total_profit()` استعمال کریں جب:**

- پورے اکاؤنٹ کی کارکردگی پر نظر
- رسک مینجمنٹ (زیادہ نقصان پر سب بند کریں)
- روزانہ P&L ٹریکنگ
- اکاؤنٹ سطح کے P&L حدود

**استعمال نہ کریں جب:**

- مخصوص سمبل کا منافع (`get_profit_by_symbol()`)
- حقیقی (realized) منافع (ہسٹری میتھڈز)
- floating profit property (`get_floating_profit()`)

---

## 🔗 مثالیں

### مثال 1: بنیادی P&L چیک

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # کل منافع
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"کل منافع: ${total:.2f}")
    elif total < 0:
        print(f"کل نقصان: ${abs(total):.2f}")
    else:
        print("برابر یا کوئی پوزیشن نہیں")
```

### مثال 2: زیادہ نقصان پر سب بند کریں

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # $100 سے زیادہ نقصان پر سب بند

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"موجودہ P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"زیادہ نقصان (${total_profit:.2f})، تمام پوزیشنز بند")
            closed = await sugar.close_all_positions()
            print(f"{closed} پوزیشنز بند")
            break

        await asyncio.sleep(5)
```

### مثال 3: منافع کا ہدف

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # متعدد پوزیشنز
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"${target_profit} کل منافع کا انتظار...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"ہدف پورا: ${total:.2f}")

            # سب بند کر کے منافع محفوظ
            await sugar.close_all_positions()
            break

        print(f"موجودہ: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## عام غلطیاں

**غلطی 1: `floating_profit` سے الجھنا**
```python
# دونوں تقریباً وہی کام، مختلف syntax
total1 = await sugar.get_total_profit()      # میتھڈ
total2 = await sugar.get_floating_profit()   # بھی میتھڈ (Account_Properties)

# Account_Properties گروپ سے get_floating_profit() بھی استعمال ہو سکتا ہے
```

**غلطی 2: `None` کی توقع `0.0` کی بجائے**
```python
# پوزیشن نہ ہو تو 0.0، None نہیں
profit = await sugar.get_total_profit()

if profit:  # 0.0 falsy ہے مگر درست
    print("منافع/نقصان ہے")
```

**حل:** واضح موازنہ
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("کوئی P&L نہیں یا کوئی پوزیشن نہیں")
```

**غلطی 3: realized منافع کے لیے استعمال**
```python
# غلط: get_total_profit() صرف کھلی پوزیشنز
# بند پوزیشنز کا منافع شامل نہیں
profit = await sugar.get_total_profit()
# صرف floating (unrealized) منافع
```

**حل:** realized کے لیے تاریخی میتھڈز
```python
# floating منافع (کھلی)
floating = await sugar.get_total_profit()

# realized (آج بند شدہ)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"Realized: ${realized:.2f}")
```

---

## ماہرانہ تجاویز

**ٹپ 1: منافع کا فیصد**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**ٹپ 2: استعمال شدہ margin سے موازنہ**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Margin پر واپسی: {return_on_margin:+.2f}%")
```

**ٹپ 3: P&L تبدیلی لاگ کریں**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # $1+ تبدیلی پر لاگ
            print(f"P&L بدلا: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 مزید دیکھیں

- [get_profit_by_symbol](get_profit_by_symbol.md) — مخصوص سمبل کا منافع
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — `get_total_profit` جیسا
- [get_open_positions](get_open_positions.md) — تمام پوزیشنز
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — سب بند کریں
