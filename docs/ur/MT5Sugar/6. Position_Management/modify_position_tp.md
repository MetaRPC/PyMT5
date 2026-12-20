# صرف Take Profit بدلیں (`modify_position_tp`)

> **Sugar میتھڈ:** پوزیشن کا صرف Take Profit بدلنے کے لیے آسان میتھڈ۔

**API کی معلومات:**

* **میتھڈ:** `sugar.modify_position_tp(ticket, tp)`
* **واپسی:** ترمیم کامیاب ہو تو `True`، ورنہ `False`
* **تہہ:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ہاں | - | پوزیشن کا ٹکٹ نمبر |
| `tp` | `float` | ہاں | - | نیا Take Profit قیمت |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `bool` | ترمیم کامیاب ہو تو `True`، ورنہ `False` |

**استثنا:**
- دیے گئے ٹکٹ کی پوزیشن نہ ملے تو `ValueError`

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- صرف Take Profit بدلتا ہے
- Stop Loss ویسا کا ویسا
- `modify_position_sltp()` کے گرد آسان wrapper
- صرف TP کے لیے صاف syntax

**اہم رویے:**

- Stop Loss نہیں بدلتا
- بروکر کی کم از کم stop level
- TP پوزیشن کی سمت کے مطابق
- اندرونی طور پر `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ اندرونی کام

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**کال چین:**

1. Sugar `modify_position_sltp()` کو `tp` اور `sl=None` کے ساتھ کال کرتا ہے
2. مکمل چین: [modify_position_sltp](modify_position_sltp.md)
3. موجودہ Stop Loss برقرار

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## کب استعمال کریں

**`modify_position_tp()` استعمال کریں جب:**

- صرف Take Profit بدلنا ہو
- منافع کا ہدف بڑھانا
- بغیر TP پوزیشن میں TP
- Stop Loss ویسا ہی رہنا چاہیے

**استعمال نہ کریں جب:**

- SL اور TP دونوں (`modify_position_sltp()`)
- صرف SL (`modify_position_sl()`)

---

## 🔗 مثالیں

### مثال 1: پوزیشن پر TP شامل کریں

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # TP کے بغیر پوزیشن
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # ابتدا میں TP نہیں
    )

    print(f"Position opened: #{ticket} with SL only")

    # بعد میں Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP added at {tp_price}")

```

### مثال 2: منافع کا ہدف بڑھائیں

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # محتاط TP کے ساتھ
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # محتاط 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Initial TP: {initial_tp} (50 pips)")

    # رجحان جاری رہے تو TP بڑھائیں
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # TP 100 pips تک
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP extended to {new_tp} (100 pips)")

```

### مثال 3: volatility پر dynamic TP

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # پوزیشن کھولیں
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # حالیہ حرکت پر TP (سادہ)
    # عملی طور پر ATR وغیرہ استعمال کریں
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # TP = موجودہ spread کا 3 گنا
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamic TP set at {tp_price}")
        print(f"TP distance: {tp_distance:.5f}")

```

---

## عام غلطیاں

**غلطی 1: SL ویسا ہی رہتا ہے — بھولنا**
```python
# SL 1.0800 پر تھا تو ویسا ہی رہے گا
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL اب بھی 1.0800، ہٹایا نہیں
```

**حل:** SL بھی بدلنا ہو تو `modify_position_sltp()`
```python
# دونوں
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**غلطی 2: غلط TP سمت**
```python
# BUY 1.0850 پر
ticket = await sugar.buy_market()

# غلط: TP entry سے نیچے
await sugar.modify_position_tp(ticket, tp=1.0800)  # غلط سمت
```

**حل:** BUY: TP entry سے اوپر
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # درست
```

**غلطی 3: TP بہت قریب**
```python
# بروکر کم از کم فاصلہ
bid = await sugar.get_bid()  # 1.0850

# غلط: TP صرف 2 pips (کم از کم 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# False واپس
```

**حل:** بروکر کی کم از کم stop level
```python
bid = await sugar.get_bid()

# کم از کم بروکر حد (مثلاً 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## ماہرانہ تجاویز

**ٹپ 1: TP ہٹانے کے لیے 0**
```python
# Take Profit ہٹائیں (SL رکھیں)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**ٹپ 2: پوزیشن سائز کے مطابق TP**
```python
# بڑی پوزیشن = قریب TP (کم رسک)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # بڑی: محتاط TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # چھوٹی: جارحانہ TP (100 pips)
        tp = pos.price_open + 0.0100

    # BUY پوزیشنز
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**ٹپ 3: بتدریج TP ایڈجسٹ**
```python
# منافع بڑھنے پر TP بڑھائیں
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # بتدریج اہداف

for new_tp in tps:
    # قیمت موجودہ TP کے قریب آئے
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP extended to {new_tp}")
```

---

## 📚 مزید دیکھیں

- [modify_position_sl](modify_position_sl.md) — صرف Stop Loss
- [modify_position_sltp](modify_position_sltp.md) — SL اور TP دونوں
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — SL/TP کے ساتھ کھولیں
- [close_position](close_position.md) — پوزیشن بند کریں
