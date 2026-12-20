# ປັບ Take Profit ຂອງ position (`modify_position_tp`)

> **Sugar method:** method ທີ່ຊ່ວຍປັບສະເພາະ Take Profit ຂອງ position ໄດ້ສະດວກ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.modify_position_tp(ticket, tp)`
* **ຄ່າທີ່ສົ່ງກັບ:** `True` ຖ້າປັບແກ້ສຳເລັດ, ຖ້າບໍ່ສຳເລັດຈະໄດ້ `False`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | ໝາຍເລກ ticket ຂອງ position |
| `tp` | `float` | Yes | - | ລາຄາ Take Profit ໃໝ່ |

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

- ປັບສະເພາະລາຄາ Take Profit
- ຄົງຄ່າ Stop Loss ໄວ້ຄືເກົ່າ
- wrapper ທີ່ຊ່ວຍໃຫ້ເອີ້ນ `modify_position_sltp()` ໄດ້ສະດວກ
- ຮູບແບບການຂຽນກະຊັບຂຶ້ນເມື່ອປັບສະເພາະ TP

**ພຶດຕິກຳຫຼັກ:**

- ຄົງຄ່າ Stop Loss ໄວ້ຄືເກົ່າ
- ຕ້ອງຄຳນຶງເຖິງລະດັບ Stop ຂັ້ນຕ່ຳທີ່ broker ກຳນົດ
- TP ຕ້ອງຖືກທິດທາງຂອງ position
- ພາຍໃນຈະເອີ້ນ `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.modify_position_tp()
    ↓ ເອີ້ນໃຊ້
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ ດຶງຂໍ້ມູນ position
MT5Service.get_opened_orders()
    ↓ ສ້າງ OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ modify_position_sltp() ໂດຍສົ່ງ tp ແລະຕັ້ງ sl=None
2. ເບິ່ງ [modify_position_sltp](modify_position_sltp.md) ສຳລັບລຳດັບການເຮັດວຽກທັງໝົດ
3. ຄ່າ Stop Loss ຈາກ position ປັດຈຸບັນຈະຖືກຄົງໄວ້

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `modify_position_tp()` ເມື່ອ:**

- ຕ້ອງການປ່ຽນສະເພາະ Take Profit
- ຕ້ອງການຂະຫຍາຍເປົ້າໝາຍກຳໄລ
- ຕ້ອງການເພີ່ມ TP ໃຫ້ position ທີ່ຍັງບໍ່ມີ TP
- ຕ້ອງການຄົງຄ່າ Stop Loss ໄວ້

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການປັບທັງ SL ແລະ TP (ໃຊ້ `modify_position_sltp()`)
- ຕ້ອງການປັບສະເພາະ SL (ໃຊ້ `modify_position_sl()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ເພີ່ມ TP ໃຫ້ position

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

    # ເປີດ position ໂດຍບໍ່ຕັ້ງ TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # No TP initially
    )

    print(f"ເປີດ position ແລ້ວ: #{ticket} with SL only")

    # ພາຍຫຼັງຈຶ່ງເພີ່ມ Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"ເພີ່ມ TP ທີ່ລາຄາ {tp_price} ແລ້ວ")

```

### ຕົວຢ່າງ 2: ຂະຫຍາຍເປົ້າໝາຍກຳໄລ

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

    # ເປີດ position ໂດຍຕັ້ງ TP ແບບລະມັດລະວັງ
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Conservative 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"TP ເລີ່ມຕົ້ນ: {initial_tp} (50 pips)")

    # ຖ້າແນວໂນ້ມຍັງດຳເນີນຕໍ່ ໃຫ້ຂະຫຍາຍ TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # ຂະຫຍາຍ TP ໃຫ້ຫ່າງ 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"ຂະຫຍາຍ TP ເປັນ {new_tp} (100 pips) ແລ້ວ")

```

### ຕົວຢ່າງ 3: TP ແບບປ່ຽນແປງຕາມຄວາມຜັນຜວນ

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

    # ເປີດ position
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # ຄຳນວນ TP ຈາກການເຄື່ອນໄຫວລາຄາລ່າສຸດ (ຕົວຢ່າງແບບຫຍໍ້)
    # ໃນການໃຊ້ງານຈິງ ຄວນໃຊ້ ATR ຫຼືຕົວວັດຄວາມຜັນຜວນອື່ນ
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # ຕັ້ງ TP ໃຫ້ຫ່າງ 3 ເທົ່າຂອງ spread ປັດຈຸບັນ
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"ຕັ້ງ TP ແບບປ່ຽນແປງໄວ້ທີ່ {tp_price}")
        print(f"ໄລຍະຫ່າງ TP: {tp_distance:.5f}")

```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ລືມວ່າ SL ຍັງຄົງເດີມ**
```python
# ຖ້າ position ມີ SL ຢູ່ທີ່ 1.0800 ຄ່າ SL ຈະຍັງເປັນ 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL ຍັງຢູ່ທີ່ 1.0800 ແລະບໍ່ໄດ້ຖືກລຶບ
```

**ວິທີແກ້:** ຖ້າຕ້ອງການປັບ SL ນຳ ໃຫ້ໃຊ້ modify_position_sltp()
```python
# ປັບທັງສອງຄ່າ
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**ຂໍ້ຜິດພາດ 2: ກຳນົດທິດທາງ TP ຜິດ**
```python
# position BUY ເຂົ້າທີ່ລາຄາ 1.0850
ticket = await sugar.buy_market()

# ERROR: TP ຢູ່ຕ່ຳກວ່າລາຄາເຂົ້າ
await sugar.modify_position_tp(ticket, tp=1.0800)  # Wrong direction
```

**ວິທີແກ້:** ສຳລັບ BUY, TP ຕ້ອງຢູ່ສູງກວ່າລາຄາເຂົ້າ
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Correct
```

**ຂໍ້ຜິດພາດ 3: ຕັ້ງ TP ໃກ້ເກີນໄປ**
```python
# broker ກຳນົດໄລຍະຫ່າງຂັ້ນຕ່ຳ
bid = await sugar.get_bid()  # 1.0850

# ERROR: TP ຫ່າງພຽງ 2 pips (ຄ່າຂັ້ນຕ່ຳຂອງ broker ແມ່ນ 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# ສົ່ງຄ່າ False ກັບ
```

**ວິທີແກ້:** ປະຕິບັດຕາມໄລຍະ stop ຂັ້ນຕ່ຳຂອງ broker
```python
bid = await sugar.get_bid()

# ກຳນົດໄລຍະຢ່າງໜ້ອຍເທົ່າກັບຄ່າຂັ້ນຕ່ຳຂອງ broker (ເຊັ່ນ 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ລຶບ TP ໂດຍຕັ້ງຄ່າເປັນ 0**
```python
# ລຶບ Take Profit (ຄົງ SL ໄວ້)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**ເຄັດລັບ 2: ປັບ TP ຕາມຂະໜາດ position**
```python
# position ທີ່ໃຫຍ່ກວ່າ = ຕັ້ງ TP ໃຫ້ໃກ້ກວ່າ (ຄວາມສ່ຽງໜ້ອຍລົງ)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # position ຂະໜາດໃຫຍ່: ຕັ້ງ TP ແບບລະມັດລະວັງ (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # position ຂະໜາດນ້ອຍ: ຕັ້ງ TP ແບບຮຸກຫຼາຍຂຶ້ນ (100 pips)
        tp = pos.price_open + 0.0100

    # ສຳລັບ position BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**ເຄັດລັບ 3: ປັບ TP ເປັນຂັ້ນ**
```python
# ຂະຫຍາຍ TP ເມື່ອ position ເຄື່ອນໄປໃນທິດທາງກຳໄລ
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # ເປົ້າໝາຍທີ່ຂະຫຍັບໄປເປັນຂັ້ນ

for new_tp in tps:
    # ລໍຖ້າໃຫ້ລາຄາເຂົ້າໃກ້ TP ປັດຈຸບັນ
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"ຂະຫຍາຍ TP ເປັນ {new_tp} ແລ້ວ")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [modify_position_sl](modify_position_sl.md) — ປັບສະເພາະ Stop Loss
- [modify_position_sltp](modify_position_sltp.md) — ປັບທັງ SL ແລະ TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — ເປີດ position ພ້ອມ SL/TP
- [close_position](close_position.md) — ປິດ position
