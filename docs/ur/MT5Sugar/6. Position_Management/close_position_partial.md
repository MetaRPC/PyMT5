# پوزیشن جزوی بند کریں (`close_position_partial`)

> **Sugar میتھڈ:** مخصوص volume سے پوزیشن کا ایک حصہ بند کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.close_position_partial(ticket, volume)`
* **واپسی:** جزوی بندنگ کامیاب ہو تو `True`، ورنہ `False`
* **تہہ:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ہاں | - | پوزیشن کا ٹکٹ نمبر |
| `volume` | `float` | ہاں | - | بند کرنے کا volume (پوزیشن volume سے کم) |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `bool` | جزوی بندنگ کامیاب ہو تو `True`، ورنہ `False` |

**استثنا:**

- پوزیشن نہ ملے تو `ValueError`
- `volume >= position.volume` ہو تو `ValueError`

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- کھلی پوزیشن کا مخصوص volume بند کرتا ہے
- باقی volume اصل پوزیشن میں رہتا ہے
- اس volume کے لیے مخالف مارکیٹ آرڈر
- ٹکٹ برقرار، volume کم

**اہم رویے:**

- volume پوزیشن volume سے کم ہونا چاہیے
- BUY: BID پر SELL سے بند
- SELL: ASK پر BUY سے بند
- باقی پوزیشن کا وہی ٹکٹ
- ڈیفالٹ 10 points slippage

---

## ⚡ اندرونی کام

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**کال چین:**

1. Sugar تمام پوزیشنز سے ٹکٹ تلاش
2. نہ ملے تو `ValueError`
3. `volume < position.volume` کی تصدیق
4. مخالف آرڈر ٹائپ (BUY→SELL، SELL→BUY)
5. موجودہ tick (SELL کے لیے BID، BUY کے لیے ASK)
6. جزوی volume کے ساتھ `OrderSendRequest`
7. `Service.place_order()` سے بھیجیں
8. `returned_code == 10009` پر `True`

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## کب استعمال کریں

**`close_position_partial()` استعمال کریں جب:**

- ہدف پر جزوی منافع
- آہستہ scale out
- پوزیشن کھلی رکھ کر exposure کم
- درجہ وار exit

**استعمال نہ کریں جب:**

- پوری پوزیشن بند کرنی ہو (`close_position()`)
- volume پوزیشن کے برابر یا زیادہ
- پوزیشن پہلے ہی بند

---

## 🔗 مثالیں

### مثال 1: آدha منافع لیں

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.1 lot پوزیشن کھولیں
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Position opened: #{ticket}, 0.10 lots")

    # منافع کا انتظار (سادہ)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # آدھی پوزیشن بند
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Closed 0.05 lots, 0.05 lots remaining")
    else:
        print("Partial close failed")

```

### مثال 2: مرحلہ وار نکلنا

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.3 lot پوزیشن
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Position: #{ticket}, 0.30 lots at {entry_price}")

    # تین مراحل میں نکلنا
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # ہدف قیمت تک انتظار
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Closed {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("All targets hit, position fully closed")

```

### مثال 3: منافع پر رسک کم کریں

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # پوزیشن کھولیں
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # 50 pips منافع پر 75% بند، 25% چلنے دیں
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 0.15 lots (75%) بند، 0.05 (25%) رکھیں
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Closed 75%, letting 25% run with trailing stop")

                # باقی 0.05 lots breakeven پر
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## عام غلطیاں

**غلطی 1: بہت بڑا volume**
```python
# پوزیشن 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# غلط: 0.10 یا زیادہ بند نہیں
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**حل:** ہمیشہ پوزیشن volume سے کم بند کریں
```python
# حصہ بند کریں، پوری نہیں
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**غلطی 2: باقی volume ٹریک نہ کرنا**
```python
# 0.10 lots کھولیں
ticket = await sugar.buy_market(volume=0.10)

# 0.05 بند
await sugar.close_position_partial(ticket, volume=0.05)

# غلط: 0.06 بند نہیں (صرف 0.05 باقی)
await sugar.close_position_partial(ticket, volume=0.06)
```

**حل:** باقی volume چیک یا ٹریک کریں
```python
# بند کرنے سے پہلے volume
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Remaining volume: {remaining}")

        # جو باقی ہے اتنا ہی
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**غلطی 3: متعدد جزوی بند — volume اپ ڈیٹ نہیں**
```python
# 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# مراحل میں بند
await sugar.close_position_partial(ticket, 0.10)  # 0.20 باقی
await sugar.close_position_partial(ticket, 0.10)  # 0.10 باقی
await sugar.close_position_partial(ticket, 0.10)  # 0.00

# غلط: مکمل بند، مزید partial کے لیے ٹکٹ invalid
await sugar.close_position_partial(ticket, 0.05)
```

**حل:** پوزیشن ابھی کھلی ہے یا نہیں چیک کریں
```python
# ہر partial کے بعد
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Position fully closed")
```

---

## ماہرانہ تجاویز

**ٹپ 1: فیصد کے ساتھ scale out**
```python
# موجودہ پوزیشن volume
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # 50% بند
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Closed 50%: {close_volume} lots")
```

**ٹپ 2: SL ایڈجسٹ کے ساتھ ملائیں**
```python
# جزوی بند + SL breakeven
entry_price = 1.0850

# 50% بند
await sugar.close_position_partial(ticket, volume=0.05)

# باقی کا SL breakeven
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**ٹپ 3: pyramid exit**
```python
# pyramid انداز (پہلے زیادہ)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # آدha
    (0.10, "33%"),  # باقی کا تہائی
    (0.05, "17%")   # تھوڑا سا چلنے دیں
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Closed {label}: {volume} lots")

    await asyncio.sleep(60)  # exits کے درمیان انتظار
```

---

## 📚 مزید دیکھیں

- [close_position](close_position.md) — پوری پوزیشن بند
- [close_all_positions](close_all_positions.md) — تمام پوزیشنز بند
- [modify_position_sltp](modify_position_sltp.md) — SL/TP بدلیں
- [buy_market](../4.%20Simple_Trading/buy_market.md) — BUY پوزیشن کھولیں
