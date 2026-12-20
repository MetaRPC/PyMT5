# پوزیشن کا SL/TP بدلیں (`modify_position_sltp`)

> **Sugar میتھڈ:** کھلی پوزیشن کا Stop Loss اور/یا Take Profit بدلتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **واپسی:** ترمیم کامیاب ہو تو `True`، ورنہ `False`
* **تہہ:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ہاں | - | پوزیشن کا ٹکٹ نمبر |
| `sl` | `Optional[float]` | نہیں | `None` | نیا Stop Loss (`None` = موجودہ رکھیں) |
| `tp` | `Optional[float]` | نہیں | `None` | نیا Take Profit (`None` = موجودہ رکھیں) |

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

- ٹکٹ سے موجودہ پوزیشن لاتا ہے
- Stop Loss اور/یا Take Profit بدلتا ہے
- جو فیلڈ بدلی نہ جائے وہ برقرار
- ٹرمینل سے ترمیم کی تصدیق

**اہم رویے:**

- موجودہ SL/TP رکھنے کے لیے `None` دیں
- بروکر کی کم از کم stop level ماننی ہوگی
- SL/TP پوزیشن کی سمت کے مطابق
- ناکامی پر `False`

---

## ⚡ اندرونی کام

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**کال چین:**

1. Sugar `Service.get_opened_orders()` سے پوزیشنز لاتا ہے
2. ملتا جلتا ٹکٹ تلاش
3. نہ ملے تو `ValueError`
4. نئی قدر `None` ہو تو موجودہ SL/TP برقرار
5. `OrderModifyRequest` بناتا ہے
6. `Service.modify_order()` کال
7. `Account.order_modify()` تک فارورڈ
8. `returned_code == 10009` ہو تو `True`، ورنہ `False`

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## کب استعمال کریں

**`modify_position_sltp()` استعمال کریں جب:**

- منافع میں پوزیشن کے بعد SL ایڈجسٹ
- کھولنے کے بعد Take Profit
- trailing stop
- رسک مینجمنٹ

**استعمال نہ کریں جب:**

- صرف SL (`modify_position_sl()`)
- صرف TP (`modify_position_tp()`)
- پوزیشن پہلے ہی بند

---

## 🔗 مثالیں

### مثال 1: موجودہ پوزیشن پر SL/TP

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SL/TP کے بغیر پوزیشن
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position opened: #{ticket}")

    # کھولنے کے بعد SL/TP
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss 1.0800
        tp=1.0950   # Take Profit 1.0950
    )

    if success:
        print("SL/TP added successfully")
    else:
        print("Failed to add SL/TP")

```

### مثال 2: Stop Loss breakeven پر

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY 1.0850 پر
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # ابتدائی SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # پوزیشن مانیٹر
    while True:
        current_price = await sugar.get_bid()

        # 30 pips منافع پر SL breakeven
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # SL entry (breakeven)
                tp=None          # TP ویسا ہی
            )

            if success:
                print("Stop Loss moved to breakeven")
                break

        await asyncio.sleep(5)

```

### مثال 3: Trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY پوزیشن
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # ابتدائی SL 50 pips

    # ابتدائی SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # stop کو trail کریں
    while True:
        current_price = await sugar.get_bid()

        # بہترین قیمت اپ ڈیٹ
        if current_price > best_price:
            best_price = current_price

            # نیا SL
            new_sl = best_price - trailing_distance

            # SL صرف اوپر، نیچے نہیں
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL trailed to {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## عام غلطیاں

**غلطی 1: غلط SL/TP سمت**
```python
# BUY 1.0850 پر کھلی
ticket = await sugar.buy_market()

# غلط: SL entry کے اوپر، TP نیچے
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # غلط: SL اوپر
    tp=1.0800   # غلط: TP نیچے
)
# ترمیم شاید ناکام
```

**حل:** BUY: SL نیچے، TP اوپر
```python
# BUY 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # درست: SL نیچے
    tp=1.0950   # درست: TP اوپر
)
```

**غلطی 2: پوزیشن نہ ملنے کا ہینڈل نہ کرنا**
```python
# پہلے ہی بند یا invalid ٹکٹ
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**حل:** پہلے پوزیشن موجودگی چیک کریں
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Position {ticket} not found")
```

**غلطی 3: SL/TP موجودہ قیمت کے بہت قریب**
```python
# بروکر کم از کم 10 pips stop level
bid = await sugar.get_bid()  # 1.0850

# غلط: SL صرف 2 pips (کم از کم 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # بہت قریب!
)
# False واپس
```

**حل:** بروکر کی کم از کم stop level مانیں
```python
bid = await sugar.get_bid()

# کم از کم بروکر حد (مثلاً 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips فاصلہ
)
```

---

## ماہرانہ تجاویز

**ٹپ 1: صرف جو بدلنا ہو**
```python
# صرف SL، TP ویسا ہی
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# صرف TP، SL ویسا ہی
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# دونوں
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**ٹپ 2: SL/TP ہٹانے کے لیے 0**
```python
# Stop Loss اور Take Profit ہٹائیں
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**ٹپ 3: متعدد پوزیشنز ایک ساتھ**
```python
# تمام پوزیشنز کا SL
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # منافع والی breakeven
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # entry قیمت
            tp=None
        )
        print(f"Position #{pos.ticket} moved to breakeven")
```

---

## 📚 مزید دیکھیں

- [modify_position_sl](modify_position_sl.md) — صرف Stop Loss
- [modify_position_tp](modify_position_tp.md) — صرف Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — SL/TP کے ساتھ کھولیں
- [close_position](close_position.md) — پوزیشن مکمل بند
