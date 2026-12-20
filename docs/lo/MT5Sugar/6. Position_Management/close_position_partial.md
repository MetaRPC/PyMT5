# ປິດ position ບາງສ່ວນ (`close_position_partial`)

> **Sugar method:** ປິດ position ບາງສ່ວນຕາມ volume ທີ່ລະບຸ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.close_position_partial(ticket, volume)`
* **ຄ່າທີ່ສົ່ງກັບ:** `True` ຖ້າປິດບາງສ່ວນສຳເລັດ, ຖ້າບໍ່ສຳເລັດຈະໄດ້ `False`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | ໝາຍເລກ ticket ຂອງ position |
| `volume` | `float` | Yes | - | volume ທີ່ຕ້ອງການປິດ (ຕ້ອງຕ່ຳກວ່າ volume ຂອງ position) |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `bool` | `True` ຖ້າປິດບາງສ່ວນສຳເລັດ (return_code == 10009), ຖ້າບໍ່ສຳເລັດຈະໄດ້ `False` |

**Exception ທີ່ອາດເກີດ:**

- `ValueError` ຖ້າບໍ່ພົບ position
- `ValueError` ຖ້າ volume ຫຼາຍກວ່າ ຫຼືເທົ່າກັບ volume ຂອງ position

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ປິດ position ທີ່ເປີດຢູ່ຕາມ volume ທີ່ລະບຸ
- volume ທີ່ເຫຼືອຍັງຄົງຢູ່ໃນ position ເດີມ
- ສ້າງ market order ທິດທາງກົງກັນຂ້າມຕາມ volume ທີ່ລະບຸ
- ticket ຂອງ position ເດີມຍັງຄົງເດີມ ແຕ່ volume ຫຼຸດລົງ

**ພຶດຕິກຳຫຼັກ:**

- volume ທີ່ຈະປິດຕ້ອງຕ່ຳກວ່າ volume ທັງໝົດຂອງ position
- position BUY: ປິດດ້ວຍ SELL ໃນລາຄາ BID
- position SELL: ປິດດ້ວຍ BUY ໃນລາຄາ ASK
- position ທີ່ເຫຼືອຍັງໃຊ້ໝາຍເລກ ticket ເດີມ
- ໃຊ້ slippage ເລີ່ມຕົ້ນ 10 points

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.close_position_partial()
    ↓ ດຶງຂໍ້ມູນ position
MT5Service.get_opened_orders()
    ↓ ກວດວ່າ volume < position.volume
    ↓ ກຳນົດປະເພດ order ທິດທາງກົງກັນຂ້າມ
    ↓ ດຶງລາຄາປັດຈຸບັນ
MT5Service.get_symbol_tick()
    ↓ ສ້າງ OrderSendRequest (ທິດທາງກົງກັນຂ້າມ)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ດຶງ position ທັງໝົດເພື່ອຊອກຫາ ticket ທີ່ກົງກັນ
2. ຍົກ ValueError ຖ້າບໍ່ພົບ position
3. ກວດວ່າ volume < position.volume (ຖ້າຫຼາຍກວ່າ ຫຼືເທົ່າກັນຈະຍົກ exception)
4. ກຳນົດປະເພດ order ທິດທາງກົງກັນຂ້າມ (BUY→SELL, SELL→BUY)
5. ດຶງລາຄາ tick ປັດຈຸບັນ (BID ສຳລັບ SELL, ASK ສຳລັບ BUY)
6. ສ້າງ OrderSendRequest ດ້ວຍຄຳສັ່ງທິດທາງກົງກັນຂ້າມ ແລະ volume ບາງສ່ວນ
7. ສົ່ງ order ຜ່ານ Service.place_order()
8. ສົ່ງ True ກັບຖ້າ returned_code == 10009

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `close_position_partial()` ເມື່ອ:**

- ຕ້ອງການຮັບກຳໄລບາງສ່ວນເມື່ອລາຄາຮອດເປົ້າໝາຍ
- ຄ່ອຍໆ ຫຼຸດຂະໜາດ position ເປັນຂັ້ນໆ
- ຫຼຸດຄວາມສ່ຽງລົງ ໂດຍຍັງຄົງເປີດ position ໄວ້
- ນຳໃຊ້ກົນລະຍຸດອອກຈາກເທຣດເປັນຂັ້ນໆ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການປິດ position ທັງໝົດ (ໃຊ້ `close_position()`)
- volume ທີ່ຈະປິດເທົ່າກັບ ຫຼືຫຼາຍກວ່າ volume ຂອງ position
- position ຖືກປິດແລ້ວ

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ປິດບາງສ່ວນເພື່ອຮັບກຳໄລເຄິ່ງໜຶ່ງ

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

    # ເປີດ position ຂະໜາດ 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"ເປີດ position ແລ້ວ: #{ticket}, 0.10 lots")

    # ລໍຖ້າໃຫ້ໄດ້ກຳໄລ (ຕົວຢ່າງແບບຫຍໍ້)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # ປິດ position ເຄິ່ງໜຶ່ງ
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("ປິດແລ້ວ 0.05 lots, ເຫຼືອ 0.05 lots")
    else:
        print("ປິດບາງສ່ວນບໍ່ສຳເລັດ")

```

### ຕົວຢ່າງ 2: ກົນລະຍຸດປິດ position ເປັນຂັ້ນ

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

    # ເປີດ position ຂະໜາດ 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"position: #{ticket}, 0.30 lots ທີ່ລາຄາ {entry_price}")

    # ປິດ position ເປັນ 3 ຂັ້ນ
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # ລໍຖ້າລາຄາໄປເຖິງເປົ້າໝາຍ
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - ປິດແລ້ວ {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("ລາຄາເຖິງທຸກເປົ້າໝາຍແລ້ວ ແລະປິດ position ຄົບທັງໝົດ")

```

### ຕົວຢ່າງ 3: ຫຼຸດຄວາມສ່ຽງເມື່ອມີກຳໄລ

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

    # ເປີດ position
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # ເມື່ອໄດ້ກຳໄລ 50 pips ໃຫ້ປິດ 75% ແລະປ່ອຍອີກ 25% ໃຫ້ເຮັດວຽກຕໍ່
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # ປິດ 0.15 lots (75%) ແລະເຫຼືອ 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("ປິດແລ້ວ 75% ແລະປ່ອຍ 25% ໃຫ້ເຮັດວຽກຕໍ່ພ້ອມ trailing stop")

                # ຍ້າຍ SL ຂອງ 0.05 lots ທີ່ເຫຼືອໄປທີ່ລາຄາເຂົ້າ
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ປະລິມານຫຼາຍເກີນໄປ**
```python
# position ມີປະລິມານ 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ERROR: ປິດ 0.10 lots ຫຼືຫຼາຍກວ່ານີ້ບໍ່ໄດ້
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**ວິທີແກ້:** ປິດປະລິມານໃຫ້ໜ້ອຍກວ່າປະລິມານຂອງ position ສະເໝີ
```python
# ປິດພຽງບາງສ່ວນ ບໍ່ແມ່ນປິດທັງໝົດ
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**ຂໍ້ຜິດພາດ 2: ບໍ່ຕິດຕາມປະລິມານທີ່ເຫຼືອ**
```python
# ເປີດ position ຂະໜາດ 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ປິດ 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# ERROR: ປິດ 0.06 lots ບໍ່ໄດ້ (ເຫຼືອພຽງ 0.05 lots)
await sugar.close_position_partial(ticket, volume=0.06)
```

**ວິທີແກ້:** ຕິດຕາມ ຫຼືກວດປະລິມານທີ່ເຫຼືອ
```python
# ກວດປະລິມານ position ກ່ອນປິດ
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"ປະລິມານທີ່ເຫຼືອ: {remaining}")

        # ປິດບໍ່ເກີນປະລິມານທີ່ເຫຼືອ
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ອັບເດດປະລິມານຫຼັງປິດບາງສ່ວນຫຼາຍຄັ້ງ**
```python
# ເປີດ position ຂະໜາດ 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# ປິດເປັນຂັ້ນ
await sugar.close_position_partial(ticket, 0.10)  # 0.20 left
await sugar.close_position_partial(ticket, 0.10)  # 0.10 left
await sugar.close_position_partial(ticket, 0.10)  # 0.00 left

# ERROR: ປິດ position ຄົບແລ້ວ, ticket ນີ້ໃຊ້ປິດບາງສ່ວນຕໍ່ບໍ່ໄດ້
await sugar.close_position_partial(ticket, 0.05)
```

**ວິທີແກ້:** ກວດວ່າ position ຍັງມີຢູ່ຫຼືບໍ່
```python
# ຫຼັງປິດແຕ່ລະຄັ້ງ ໃຫ້ກວດວ່າ position ຍັງມີຢູ່
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # ກວດວ່າ position ຍັງມີຢູ່ຫຼືບໍ່
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("ປິດ position ຄົບແລ້ວ")
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ຄ່ອຍໆປິດຕາມເປີເຊັນ**
```python
# ອ່ານປະລິມານ position ປັດຈຸບັນ
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # ປິດ position 50%
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"ປິດແລ້ວ 50%: {close_volume} lots")
```

**ເຄັດລັບ 2: ໃຊ້ຄູ່ກັບການປັບ SL**
```python
# ປິດບາງສ່ວນ ແລະຍ້າຍ SL ໄປທີ່ລາຄາເຂົ້າ
entry_price = 1.0850

# ປິດ 50%
await sugar.close_position_partial(ticket, volume=0.05)

# ຍ້າຍ SL ຂອງສ່ວນທີ່ເຫຼືອໄປທີ່ລາຄາເຂົ້າ
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**ເຄັດລັບ 3: ກົນລະຍຸດປິດແບບຂັ້ນບັນໄດ**
```python
# ປິດແບບຂັ້ນບັນໄດ ໂດຍປິດປະລິມານຫຼາຍກ່ອນ
total_volume = 0.30

exits = [
    (0.15, "50%"),  # ປິດເຄິ່ງໜຶ່ງ
    (0.10, "33%"),  # ປິດໜຶ່ງສ່ວນສາມຂອງປະລິມານທີ່ເຫຼືອ
    (0.05, "17%")   # ປ່ອຍປະລິມານສ່ວນນ້ອຍໃຫ້ເຮັດວຽກຕໍ່
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"ປິດ {label} ແລ້ວ: {volume} lots")

    await asyncio.sleep(60)  # Wait between exits
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [close_position](close_position.md) — ປິດ position ທັງໝົດ
- [close_all_positions](close_all_positions.md) — ປິດ position ທັງໝົດ
- [modify_position_sltp](modify_position_sltp.md) — ປັບ SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — ເປີດ position BUY
