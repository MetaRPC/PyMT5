# ປັບ Stop Loss ຂອງ position (`modify_position_sl`)

> **Sugar method:** method ທີ່ຊ່ວຍປັບສະເພາະ Stop Loss ຂອງ position ໄດ້ສະດວກ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.modify_position_sl(ticket, sl)`
* **ຄ່າທີ່ສົ່ງກັບ:** `True` ຖ້າປັບແກ້ສຳເລັດ, ຖ້າບໍ່ສຳເລັດຈະໄດ້ `False`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | ໝາຍເລກ ticket ຂອງ position |
| `sl` | `float` | Yes | - | ລາຄາ Stop Loss ໃໝ່ |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `bool` | `True` ຖ້າປັບແກ້ສຳເລັດ (return_code == 10009), ຖ້າບໍ່ສຳເລັດຈະໄດ້ `False` |

**Exception ທີ່ອາດເກີດ:**
- `ValueError` ຖ້າບໍ່ພົບ position ທີ່ມີ ticket ນີ້

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ປັບສະເພາະລາຄາ Stop Loss
- ຄົງຄ່າ Take Profit ໄວ້ຄືເກົ່າ
- wrapper ທີ່ຊ່ວຍໃຫ້ເອີ້ນ `modify_position_sltp()` ໄດ້ສະດວກ
- ຮູບແບບການຂຽນກະຊັບຂຶ້ນເມື່ອປັບສະເພາະ SL

**ພຶດຕິກຳຫຼັກ:**

- ຄົງຄ່າ Take Profit ໄວ້ຄືເກົ່າ
- ຕ້ອງຄຳນຶງເຖິງລະດັບ Stop ຂັ້ນຕ່ຳທີ່ broker ກຳນົດ
- SL ຕ້ອງຖືກທິດທາງຂອງ position
- ພາຍໃນຈະເອີ້ນ `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.modify_position_sl()
    ↓ ເອີ້ນໃຊ້
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ ດຶງຂໍ້ມູນ position
MT5Service.get_opened_orders()
    ↓ ສ້າງ OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ modify_position_sltp() ໂດຍສົ່ງ sl ແລະຕັ້ງ tp=None
2. ເບິ່ງ [modify_position_sltp](modify_position_sltp.md) ສຳລັບລຳດັບການເຮັດວຽກທັງໝົດ
3. ຄ່າ Take Profit ຈາກ position ປັດຈຸບັນຈະຖືກຄົງໄວ້

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `modify_position_sl()` ເມື່ອ:**

- ຕ້ອງການປ່ຽນສະເພາະ Stop Loss
- ນຳໃຊ້ trailing stop
- ຍ້າຍ SL ໄປທີ່ຈຸດຄຸ້ມທຶນ
- ຕ້ອງການຄົງຄ່າ Take Profit ໄວ້

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການປັບທັງ SL ແລະ TP (ໃຊ້ `modify_position_sltp()`)
- ຕ້ອງການປັບສະເພາະ TP (ໃຊ້ `modify_position_tp()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ຍ້າຍ SL ໄປທີ່ລາຄາເຂົ້າ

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

    # ເປີດ position ທີ່ລາຄາ 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # ລໍຖ້າໃຫ້ໄດ້ກຳໄລ 30 pips
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # ຍ້າຍ SL ໄປທີ່ລາຄາເຂົ້າ (TP ຍັງຄົງເປົ້າໝາຍເດີມ)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"ຍ້າຍ SL ໄປທີ່ລາຄາເຂົ້າແລ້ວ: {entry_price}")
                break

        await asyncio.sleep(5)

```

### ຕົວຢ່າງ 2: ຂະຫຍັບ Stop Loss ໃຫ້ໃກ້ຂຶ້ນ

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

    # ເປີດ position ໂດຍຕັ້ງ SL ຫ່າງ 50 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"SL ເລີ່ມຕົ້ນ: {initial_sl}")

    # ຜ່ານໄປສັກພັກ ຂະຫຍັບ SL ໃຫ້ຫ່າງພຽງ 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"ຂະຫຍັບ SL ເຂົ້າມາເປັນ: {new_sl}")

```

### ຕົວຢ່າງ 3: Trailing Stop ແບບງ່າຍ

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

    # ເປີດ position
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Initial SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # ໃຊ້ trailing stop
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # ຂະຫຍັບ SL ຂຶ້ນເທົ່ານັ້ນ
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"ປັບ trailing SL ເປັນ: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ລືມວ່າ TP ຍັງຄົງເດີມ**
```python
# ຖ້າ position ມີ TP ຢູ່ທີ່ 1.0950 ຄ່າ TP ຈະຍັງເປັນ 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP ຍັງຢູ່ທີ່ 1.0950 ແລະບໍ່ໄດ້ຖືກລຶບ
```

**ວິທີແກ້:** ຖ້າຕ້ອງການປັບ TP ນຳ ໃຫ້ໃຊ້ modify_position_sltp()
```python
# ປັບທັງສອງຄ່າ
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**ຂໍ້ຜິດພາດ 2: ກຳນົດທິດທາງ SL ຜິດ**
```python
# position BUY ເຂົ້າທີ່ລາຄາ 1.0850
ticket = await sugar.buy_market()

# ERROR: SL ຢູ່ສູງກວ່າລາຄາເຂົ້າ
await sugar.modify_position_sl(ticket, sl=1.0900)  # Wrong direction
```

**ວິທີແກ້:** ຈື່ໄວ້ວ່າສຳລັບ BUY, SL ຕ້ອງຢູ່ຕ່ຳກວ່າລາຄາເຂົ້າ
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Correct
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ກວດຄ່າທີ່ສົ່ງກັບ**
```python
# ການປັບຄ່າອາດບໍ່ສຳເລັດ (ຂໍ້ຈຳກັດຂອງ broker ແລະອື່ນໆ)
await sugar.modify_position_sl(ticket, sl=1.0800)
# ຖ້າປັບບໍ່ສຳເລັດ ຄ່າ SL ອາດບໍ່ປ່ຽນ
```

**ວິທີແກ້:** ກວດຄ່າທີ່ສົ່ງກັບ
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("ປັບ SL ບໍ່ສຳເລັດ")
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ລຶບ SL ໂດຍຕັ້ງຄ່າເປັນ 0**
```python
# ລຶບ Stop Loss (ຄົງ TP ໄວ້)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**ເຄັດລັບ 2: ປັບ SL ຂອງທຸກ position ໃນຄັ້ງດຽວ**
```python
# ຍ້າຍ SL ຂອງທຸກ position ໄປທີ່ລາຄາເຂົ້າ
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # ຍ້າຍ SL ໄປທີ່ລາຄາເຂົ້າ
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"ຍ້າຍ SL ຂອງ position #{pos.ticket} ໄປທີ່ລາຄາເຂົ້າແລ້ວ")
```

**ເຄັດລັບ 3: ຂະຫຍັບ SL ໃຫ້ໃກ້ຂຶ້ນເປັນຂັ້ນ**
```python
# ຄ່ອຍໆຂະຫຍັບ SL ເຂົ້າມາຕາມການເຄື່ອນຂອງລາຄາ
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressively tighter

for new_sl in stops:
    # ລໍຖ້າໃຫ້ລາຄາເຄື່ອນໄປໃນທິດທາງທີ່ສົມຄວນຈຶ່ງຂະຫຍັບ SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"ຂະຫຍັບ SL ເຂົ້າມາເປັນ {new_sl}")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [modify_position_tp](modify_position_tp.md) — ປັບສະເພາະ Take Profit
- [modify_position_sltp](modify_position_sltp.md) — ປັບທັງ SL ແລະ TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — ເປີດ position ພ້ອມ SL/TP
- [close_position](close_position.md) — ປິດ position
