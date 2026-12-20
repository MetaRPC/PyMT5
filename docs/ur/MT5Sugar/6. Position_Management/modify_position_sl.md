# صرف Stop Loss بدلیں (`modify_position_sl`)

> **Sugar میتھڈ:** پوزیشن کا صرف Stop Loss بدلنے کے لیے آسان میتھڈ۔

**API کی معلومات:**

* **میتھڈ:** `sugar.modify_position_sl(ticket, sl)`
* **واپسی:** ترمیم کامیاب ہو تو `True`، ورنہ `False`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ہاں | - | پوزیشن کا ٹکٹ نمبر |
| `sl` | `float` | ہاں | - | نئی Stop Loss قیمت |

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

- صرف Stop Loss بدلتا ہے
- Take Profit ویسا کا ویسا رہتا ہے
- `modify_position_sltp()` کے گرد آسان wrapper
- صرف SL کے لیے صاف syntax

**اہم رویے:**

- Take Profit نہیں بدلتا
- بروکر کی کم از کم stop level ماننی ہوگی
- SL پوزیشن کی سمت کے مطابق درست ہونا چاہیے
- اندرونی طور پر `modify_position_sltp(ticket, sl=sl, tp=None)` کال

---

## ⚡ اندرونی کام

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**کال چین:**

1. Sugar `modify_position_sltp()` کو `sl` اور `tp=None` کے ساتھ کال کرتا ہے
2. مکمل چین کے لیے [modify_position_sltp](modify_position_sltp.md) دیکھیں
3. موجودہ پوزیشن کا Take Profit برقرار

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## کب استعمال کریں

**`modify_position_sl()` استعمال کریں جب:**

- صرف Stop Loss بدلنا ہو
- trailing stop
- SL breakeven پر لے جانا
- Take Profit ویسا ہی رہنا چاہیے

**استعمال نہ کریں جب:**

- SL اور TP دونوں (`modify_position_sltp()`)
- صرف TP (`modify_position_tp()`)

---

## 🔗 مثالیں

### مثال 1: SL breakeven پر

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0850 پر پوزیشن کھولیں
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 30 pips منافع کا انتظار
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # SL breakeven پر (TP اصل ہدف پر رہے)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL moved to breakeven: {entry_price}")
                break

        await asyncio.sleep(5)

```

### مثال 2: Stop Loss تنگ کریں

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pip SL کے ساتھ کھولیں
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Initial SL: {initial_sl}")

    # کچھ دیر بعد 30 pips پر تنگ کریں
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL tightened to: {new_sl}")

```

### مثال 3: سادہ trailing stop

```python
async def simple_trailing():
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

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # ابتدائی SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # stop کو trail کریں
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL صرف اوپر لے جائیں
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL trailed to: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## عام غلطیاں

**غلطی 1: TP ویسا ہی رہتا ہے — بھولنا**
```python
# اگر TP 1.0950 پر تھا تو ویسا ہی رہے گا
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP اب بھی 1.0950، ہٹایا نہیں گیا
```

**حل:** TP بھی بدلنا ہو تو `modify_position_sltp()`
```python
# دونوں بدلیں
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**غلطی 2: غلط SL سمت**
```python
# BUY پوزیشن 1.0850 پر
ticket = await sugar.buy_market()

# غلط: SL entry سے اوپر
await sugar.modify_position_sl(ticket, sl=1.0900)  # غلط سمت
```

**حل:** BUY: SL entry سے نیچے
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # درست
```

**غلطی 3: واپسی چیک نہ کرنا**
```python
# ترمیم ناکام ہو سکتی ہے (بروکر حدود وغیرہ)
await sugar.modify_position_sl(ticket, sl=1.0800)
# ناکامی پر SL نہ بدلا ہو
```

**حل:** واپسی چیک کریں
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL ترمیم ناکام")
```

---

## ماہرانہ تجاویز

**ٹپ 1: SL ہٹانے کے لیے 0**
```python
# Stop Loss ہٹائیں (TP رکھیں)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**ٹپ 2: تمام پوزیشنز کا SL ایک ساتھ**
```python
# منافع والی پوزیشنز breakeven
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # SL entry قیمت پر
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"پوزیشن #{pos.ticket} breakeven پر")
```

**ٹپ 3: بتدریج SL تنگ کرنا**
```python
# قیمت بڑھنے پر آہستہ SL تنگ
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # بتدریج سخت

for new_sl in stops:
    # قیمت تنگ SL کی اجازت دے تو
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL {new_sl} پر تنگ")
```

---

## 📚 مزید دیکھیں

- [modify_position_tp](modify_position_tp.md) — صرف Take Profit
- [modify_position_sltp](modify_position_sltp.md) — SL اور TP دونوں
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — SL/TP کے ساتھ کھولیں
- [close_position](close_position.md) — پوزیشن بند کریں
