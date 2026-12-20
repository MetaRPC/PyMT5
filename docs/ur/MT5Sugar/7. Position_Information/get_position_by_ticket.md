# ٹکٹ سے پوزیشن حاصل کریں (`get_position_by_ticket`)

> **Sugar میتھڈ:** ٹکٹ نمبر سے مخصوص پوزیشن واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_position_by_ticket(ticket)`
* **واپسی:** پوزیشن آبجیکٹ یا نہ ملے تو `None`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ہاں | - | تلاش کے لیے پوزیشن کا ٹکٹ نمبر |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `PositionInfo \| None` | ملے تو پوزیشن آبجیکٹ، ورنہ `None` |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- مخصوص ٹکٹ نمبر کی پوزیشن تلاش
- ملے تو مکمل معلومات
- نہ ملے تو `None`
- تمام کھلی پوزیشنز میں تلاش

**اہم رویے:**

- نہ ملے تو `None` (استثنا نہیں)
- صرف کھلی پوزیشنز (بند نہیں)
- پہلا میل (ٹکٹ unique)
- تمام فیلڈز کے ساتھ مکمل آبجیکٹ

---

## ⚡ اندرونی کام

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**کال چین:**

1. Sugar `Service.get_opened_orders()` کال کرتا ہے
2. Sugar `position_infos` پر لوپ چلاتا ہے
3. ہر `pos.ticket` کو ہدف ٹکٹ سے موازنہ
4. میل ہونے پر پوزیشن آبجیکٹ واپس
5. میل نہ ہو تو `None`

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## کب استعمال کریں

**`get_position_by_ticket()` استعمال کریں جب:**

- مخصوص پوزیشن کی تفصیل
- پچھلے عمل سے ٹکٹ نمبر
- مخصوص پوزیشن ابھی کھلی ہے یا نہیں
- مخصوص ٹریڈ پر نظر

**استعمال نہ کریں جب:**

- تمام پوزیشنز (`get_open_positions()`)
- صرف موجودگی چیک (`has_open_position()`)
- سمبل کی پوزیشنز (`get_positions_by_symbol()`)

---

## 🔗 مثالیں

### مثال 1: پوزیشن کی حیثیت چیک

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # پوزیشن کھولیں
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Opened position #{ticket}")

    # بعد میں: پوزیشن تفصیل
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Position found:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Profit: ${position.profit:.2f}")
    else:
        print(f"Position #{ticket} not found (already closed?)")
```

### مثال 2: ہدف تک پوزیشن مانیٹر

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # پوزیشن کھولیں
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Monitoring position #{ticket} until ${target_profit} profit")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Position closed (SL/TP hit or manually closed)")
            break

        print(f"Current profit: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Target reached, closing position")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### مثال 3: متعدد پوزیشنز کی تصدیق

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # متعدد پوزیشنز
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # بعد میں: سب کھلی ہیں یا نہیں
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Still open: {len(still_open)}")
    print(f"Closed: {len(closed)}")
```

---

## عام غلطیاں

**غلطی 1: None نہ چیک کرنا**
```python
# غلط: پوزیشن بند ہو تو کرش
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # None ہو تو AttributeError
```

**حل:** ہمیشہ None چیک کریں
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Position not found")
```

**غلطی 2: غلط ٹکٹ**
```python
# آرڈر لگاتے وقت کا ticket (pending)
order_ticket = await sugar.buy_limit(price=1.0840)

# غلط: pending آرڈر ٹکٹ ≠ پوزیشن ٹکٹ
position = await sugar.get_position_by_ticket(order_ticket)
# آرڈر fill ہونے تک None
```

**حل:** آرڈر اور پوزیشن ٹکٹ میں فرق
```python
# limit بھرنے پر وہی ticket والی پوزیشن بنتی ہے
order_ticket = await sugar.buy_limit(price=1.0840)

# آرڈر بھرنے کا انتظار...
# پھر پوزیشن بن جاتی ہے
position = await sugar.get_position_by_ticket(order_ticket)
```

**غلطی 3: تنگ لوپ میں بار بار کال**
```python
# غیر موثر: بار بار تمام پوزیشنز لانا
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # ہر iteration میں تمام پوزیشنز
    await asyncio.sleep(0.1)  # 10 times per second!
```

**حل:** معقول polling وقفہ
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # ہر 5 سیکنڈ میں ایک بار
```

---

## ماہرانہ تجاویز

**ٹپ 1: پوزیشن ڈیٹا cache**

```python
# بار بار lookup سے بچیں
position = await sugar.get_position_by_ticket(ticket)

if position:
    # متعدد کاموں کے لیے cache ڈیٹا
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**ٹپ 2: عملوں میں پوزیشن ٹریک**
```python
# کھولیں اور ٹریک
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# کچھ دیر بعد
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Moved {pips_moved:.1f} pips from entry")
```

**ٹپ 3: متعدد ٹکٹ batch چیک**

```python
async def check_tickets(sugar, tickets):
    """Check multiple tickets efficiently."""
    # ایک بار تمام پوزیشنز
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # میموری میں فلٹر
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# استعمال
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Found {len(positions)} of {len(tickets)} positions")
```

---

## 📚 مزید دیکھیں

- [get_open_positions](get_open_positions.md) — تمام پوزیشنز
- [get_positions_by_symbol](get_positions_by_symbol.md) — سمبل فلٹر
- [has_open_position](has_open_position.md) — پوزیشن موجود ہیں یا نہیں
- [close_position](../6.%20Position_Management/close_position.md) — پوزیشن بند کریں
