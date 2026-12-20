# ປັບ SL/TP ຂອງ position (`modify_position_sltp`)

> **Sugar method:** ປັບ Stop Loss ແລະ/ຫຼື Take Profit ຂອງ position ທີ່ເປີດຢູ່.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **ຄ່າທີ່ສົ່ງກັບ:** `True` ຖ້າປັບແກ້ສຳເລັດ, ຖ້າບໍ່ສຳເລັດຈະໄດ້ `False`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | ໝາຍເລກ ticket ຂອງ position |
| `sl` | `Optional[float]` | No | `None` | ລາຄາ Stop Loss ໃໝ່ (None to keep current) |
| `tp` | `Optional[float]` | No | `None` | ລາຄາ Take Profit ໃໝ່ (None to keep current) |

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

- ດຶງ position ປັດຈຸບັນດ້ວຍ ticket
- ປັບ Stop Loss ແລະ/ຫຼື Take Profit
- ຄົງຄ່າເດີມຂອງຄ່າທີ່ບໍ່ໄດ້ປັບ
- ກວດສອບການປັບແກ້ກັບ terminal

**ພຶດຕິກຳຫຼັກ:**

- ສົ່ງ `None` ເພື່ອຄົງຄ່າ SL ຫຼື TP ປັດຈຸບັນໄວ້
- ຕ້ອງຄຳນຶງເຖິງລະດັບ Stop ຂັ້ນຕ່ຳທີ່ broker ກຳນົດ
- SL/TP ຕ້ອງຖືກທິດທາງຂອງ position
- ສົ່ງ False ກັບຖ້າປັບແກ້ບໍ່ສຳເລັດ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.modify_position_sltp()
    ↓ ດຶງຂໍ້ມູນ position
MT5Service.get_opened_orders()
    ↓ ຊອກຫາ position ແລະຄົງຄ່າ SL/TP ປັດຈຸບັນໄວ້
    ↓ ສ້າງ OrderModifyRequest
MT5Service.modify_order()
    ↓ ເອີ້ນໃຊ້
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ດຶງ position ທັງໝົດຜ່ານ Service.get_opened_orders()
2. Sugar ຊອກຫາ position ທີ່ມີ ticket ກົງກັນ
3. ຖ້າບໍ່ພົບ ຈະຍົກ ValueError
4. Sugar ຄົງຄ່າ SL/TP ປັດຈຸບັນໄວ້ ຖ້າຄ່າໃໝ່ເປັນ None
5. Sugar ສ້າງ OrderModifyRequest ພ້ອມ ticket ແລະຄ່າ SL/TP ໃໝ່
6. Sugar ເອີ້ນ Service.modify_order()
7. Service ສົ່ງຕໍ່ໄປຫາ Account.order_modify()
8. ສົ່ງ True ກັບຖ້າ returned_code == 10009, False otherwise

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `modify_position_sltp()` ເມື່ອ:**

- ປັບ Stop Loss ຫຼັງ position ເລີ່ມມີກຳໄລ
- ກຳນົດ Take Profit ຫຼັງຈາກເປີດ position
- ນຳໃຊ້ກົນລະຍຸດ trailing stop
- ປັບການຈັດການຄວາມສ່ຽງ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການປັບສະເພາະ SL (ໃຊ້ `modify_position_sl()` ເພື່ອໃຫ້ເຫັນຈຸດປະສົງຊັດເຈນ)
- ຕ້ອງການປັບສະເພາະ TP (ໃຊ້ `modify_position_tp()` ເພື່ອໃຫ້ເຫັນຈຸດປະສົງຊັດເຈນ)
- position ຖືກປິດແລ້ວ

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ເພີ່ມ SL/TP ໃຫ້ position ທີ່ມີຢູ່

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

    # ເປີດ position ໂດຍບໍ່ຕັ້ງ SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"ເປີດ position ແລ້ວ: #{ticket}")

    # ເພີ່ມ SL/TP ຫຼັງເປີດ position
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss ຢູ່ທີ່ 1.0800
        tp=1.0950   # Take Profit ຢູ່ທີ່ 1.0950
    )

    if success:
        print("ເພີ່ມ SL/TP ສຳເລັດແລ້ວ")
    else:
        print("ເພີ່ມ SL/TP ບໍ່ສຳເລັດ")

```

### ຕົວຢ່າງ 2: ຍ້າຍ Stop Loss ໄປທີ່ລາຄາເຂົ້າ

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

    # ເປີດ position BUY ເຂົ້າທີ່ລາຄາ 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL ເລີ່ມຕົ້ນຫ່າງ 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # ຕິດຕາມ position
    while True:
        current_price = await sugar.get_bid()

        # ເມື່ອໄດ້ກຳໄລ 30 pips ໃຫ້ຍ້າຍ SL ໄປທີ່ລາຄາເຂົ້າ
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # ຍ້າຍ SL ໄປທີ່ລາຄາເຂົ້າ
                tp=None          # ຄົງ TP ໄວ້ຄືເກົ່າ
            )

            if success:
                print("ຍ້າຍ Stop Loss ໄປທີ່ລາຄາເຂົ້າແລ້ວ")
                break

        await asyncio.sleep(5)

```

### ຕົວຢ່າງ 3: Trailing Stop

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

    # ເປີດ position BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # SL ເລີ່ມຕົ້ນຫ່າງ 50 pips

    # ກຳນົດ SL ເລີ່ມຕົ້ນ
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # ໃຊ້ trailing stop
    while True:
        current_price = await sugar.get_bid()

        # ອັບເດດລາຄາທີ່ດີທີ່ສຸດ
        if current_price > best_price:
            best_price = current_price

            # ຄຳນວນຄ່າ SL ໃໝ່
            new_sl = best_price - trailing_distance

            # ຂະຫຍັບ SL ຂຶ້ນເທົ່ານັ້ນ, never down
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"ປັບ trailing SL ເປັນ {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ກຳນົດທິດທາງ SL/TP ຜິດ**
```python
# ເປີດ position BUY ທີ່ລາຄາ 1.0850
ticket = await sugar.buy_market()

# ERROR: SL ຢູ່ເທິງລາຄາເຂົ້າ ແລະ TP ຢູ່ລຸ່ມລາຄາເຂົ້າ (ກຳນົດກັບດ້ານ!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # ຜິດ: SL ຢູ່ເທິງລາຄາເຂົ້າ
    tp=1.0800   # ຜິດ: TP ຢູ່ລຸ່ມລາຄາເຂົ້າ
)
# ການປັບຄ່າມີແນວໂນ້ມສູງວ່າຈະບໍ່ສຳເລັດ
```

**ວິທີແກ້:** ສຳລັບ BUY, SL ຕ້ອງຢູ່ລຸ່ມ ແລະ TP ຕ້ອງຢູ່ເທິງລາຄາເຂົ້າ
```python
# position BUY ເຂົ້າທີ່ລາຄາ 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # ຖືກຕ້ອງ: SL ຢູ່ລຸ່ມລາຄາເຂົ້າ
    tp=1.0950   # ຖືກຕ້ອງ: TP ຢູ່ເທິງລາຄາເຂົ້າ
)
```

**ຂໍ້ຜິດພາດ 2: ບໍ່ຈັດການເມື່ອບໍ່ພົບ position**
```python
# position ປິດໄປແລ້ວ ຫຼື ticket ບໍ່ຖືກຕ້ອງ
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**ວິທີແກ້:** ກວດກ່ອນວ່າ position ຍັງມີຢູ່
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"ບໍ່ພົບ position {ticket}")
```

**ຂໍ້ຜິດພາດ 3: SL/TP ໃກ້ລາຄາປັດຈຸບັນເກີນໄປ**
```python
# broker ກຳນົດໄລຍະ stop ຂັ້ນຕ່ຳ 10 pips
bid = await sugar.get_bid()  # 1.0850

# ERROR: SL ຫ່າງພຽງ 2 pips (ຄ່າຂັ້ນຕ່ຳຂອງ broker ແມ່ນ 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # ໃກ້ເກີນໄປ!
)
# ສົ່ງຄ່າ False ກັບ
```

**ວິທີແກ້:** ປະຕິບັດຕາມໄລຍະ stop ຂັ້ນຕ່ຳຂອງ broker
```python
bid = await sugar.get_bid()

# ກຳນົດໄລຍະຢ່າງໜ້ອຍເທົ່າກັບຄ່າຂັ້ນຕ່ຳຂອງ broker (ເຊັ່ນ 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # ຫ່າງ 10 pips
)
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ປັບສະເພາະຄ່າທີ່ຈຳເປັນ**
```python
# ປັບສະເພາະ SL ແລະຄົງ TP ໄວ້
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# ປັບສະເພາະ TP ແລະຄົງ SL ໄວ້
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# ປັບທັງສອງຄ່າ
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**ເຄັດລັບ 2: ລຶບ SL/TP ໂດຍຕັ້ງຄ່າເປັນ 0**
```python
# ລຶບ Stop Loss ແລະ Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**ເຄັດລັບ 3: ປັບຫຼາຍ position ໃນຄັ້ງດຽວ**
```python
# ປັບ SL ຂອງທຸກ position
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # ຍ້າຍ SL ຂອງ position ທີ່ມີກຳໄລທັງໝົດໄປທີ່ລາຄາເຂົ້າ
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # ລາຄາເຂົ້າ
            tp=None
        )
        print(f"ຍ້າຍ SL ຂອງ position #{pos.ticket} ໄປທີ່ລາຄາເຂົ້າແລ້ວ")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [modify_position_sl](modify_position_sl.md) — ປັບສະເພາະ Stop Loss
- [modify_position_tp](modify_position_tp.md) — ປັບສະເພາະ Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — ເປີດ position ພ້ອມ SL/TP
- [close_position](close_position.md) — ປິດ position ທັງໝົດ
