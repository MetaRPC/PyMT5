# پوزیشن مکمل بند کریں (`close_position`)

> **Sugar میتھڈ:** ایک کال میں ٹکٹ نمبر سے کھلی پوزیشن بند کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.close_position(ticket: int)`
* **واپسی:** کامیابی پر `True`، ورنہ `False`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ہاں | - | بند کرنے کی پوزیشن کا ٹکٹ نمبر |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `bool` | پوزیشن بند ہو تو `True` (`return_code == 10009`)، ورنہ `False` |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- ٹکٹ نمبر سے پوری پوزیشن بند کرتا ہے
- خودکار طور پر مخالف مارکیٹ آرڈر بناتا ہے (BUY→SELL، SELL→BUY)
- کامیابی کی boolean حالت واپس کرتا ہے
- ٹرمینل سے واپس آنے والے return code کی تصدیق کرتا ہے

**اہم رویے:**

- BUY پوزیشنز BID پر SELL سے بند ہوتی ہیں
- SELL پوزیشنز ASK پر BUY سے بند ہوتی ہیں
- بندنگ ناکام ہو تو exception نہیں، `False` واپس ہوتا ہے
- کامیابی پر پوزیشن ٹرمینل سے ہٹ جاتی ہے

---

## ⚡ اندرونی کام

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**کال چین:**

1. Sugar ٹکٹ کے ساتھ `OrderCloseRequest` بناتا ہے
2. Sugar `Service.close_order()` کال کرتا ہے
3. Service `Account.order_close()` کو فارورڈ کرتا ہے
4. Account gRPC درخواست ٹرمینل کو بھیجتا ہے
5. ٹرمینل بند کرنے کے لیے مخالف مارکیٹ آرڈر بناتا ہے
6. Sugar چیک کرتا ہے `return_code == 10009` (TRADE_RETCODE_DONE)
7. کامیابی پر `True`، ناکامی پر `False`

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## کب استعمال کریں

**`close_position()` استعمال کریں جب:**

- پوزیشن سے مکمل نکلنا ہو
- منافع لیں یا نقصان کٹ کریں (دستی)
- ایمرجنسی بندنگ
- سیشن کے بعد صفائی

**استعمال نہ کریں جب:**

- جزوی بندنگ چاہیے (`close_position_partial()`)
- تمام پوزیشنز بند کرنی ہوں (`close_all_positions()`)
- پوزیشن پہلے ہی بند ہو

---

## 🔗 مثالیں

### مثال 1: سادہ بندنگ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # پوزیشن کھولیں
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position opened: #{ticket}")

    # پوزیشن بند کریں
    success = await sugar.close_position(ticket)

    if success:
        print(f"Position #{ticket} closed successfully")
    else:
        print(f"Failed to close position #{ticket}")
```

### مثال 2: منافع چیک کے ساتھ بند کریں

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # پوزیشن کھولیں
    ticket = await sugar.buy_market(volume=0.1)

    # منافع مانیٹر کریں
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Current profit: ${profit:.2f}")

        # منافع >= $50 یا نقصان >= $20 ہو تو بند کریں
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Position closed at ${profit:.2f}")
                break
            else:
                print("Close failed, retrying...")

        await asyncio.sleep(5)
```

### مثال 3: متعدد پوزیشنز بند کریں

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # متعدد پوزیشنز
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Position {i+1}: #{ticket}")

    # ہر پوزیشن بند کریں
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Closed #{ticket}")
        else:
            print(f"Failed #{ticket}")
```

---

## عام غلطیاں

**غلطی 1: واپسی کی قمیں نہ چیک کرنا**
```python
# غلط: بند ہمیشہ کامیاب فرض
await sugar.close_position(ticket)
# بند ناکام ہو تو پوزیشن کھلی رہ سکتی ہے!
```

**حل:** ہمیشہ واپسی چیک کریں
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Position {ticket} failed to close")
    # ناکامی ہینڈل کریں (retry، alert وغیرہ)
```

**غلطی 2: پہلے سے بند پوزیشن دوبارہ بند کرنا**
```python
# پوزیشن بند کریں
await sugar.close_position(ticket)

# غلط: دوبارہ بند کرنے کی کوشش
await sugar.close_position(ticket)  # False واپس
```

**حل:** بند شدہ ٹکٹس ٹرایک کریں
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# بعد میں: بند کرنے سے پہلے چیک
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**غلطی 3: مارکیٹ حالات نظراندسے کرنا**
```python
# ہفتے کے آخر میں مارکیٹ بند
success = await sugar.close_position(ticket)  # False واپس
```

**حل:** مارکیٹ اوقات چیک کریں یا gracefully ہینڈل کریں
```python
success = await sugar.close_position(ticket)

if not success:
    # مارکیٹ بند، کنکشن مسئلہ وغیرہ ہو سکتا ہے
    print("Close failed - check market status")
```

---

## ماہرانہ تجاویز

**ٹپ 1: بہتر robustness کے لیے try-except**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Position closed")
    else:
        print("Close returned False")

except Exception as e:
    print(f"Exception during close: {e}")
```

**ٹپ 2: منافع چیک کے ساتھ ملائیں**
```python
# بند کرنے سے پہلے آخری floating منافع
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Closed with profit: ${profit:.2f}")
```

**ٹپ 3: magic number سے پوزیشنز بند کریں**
```python
# تمام پوزیشنز
positions_data = await sugar._service.get_opened_orders()

# صرف مخصوص magic والی پوزیشنز بند کریں
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Closed magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 مزید دیکھیں

- [close_all_positions](close_all_positions.md) — تمام کھلی پوزیشنز بند کریں
- [close_position_partial](close_position_partial.md) — جزوی بندنگ
- [buy_market](../4.%20Simple_Trading/buy_market.md) — BUY پوزیشن کھولیں
- [sell_market](../4.%20Simple_Trading/sell_market.md) — SELL پوزیشن کھولیں
