# ດຶງຂໍ້ມູນ position ຕາມ ticket (`get_position_by_ticket`)

> **Sugar method:** ສົ່ງ position ທີ່ກົງກັບໝາຍເລກ ticket ກັບ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_position_by_ticket(ticket)`
* **ຄ່າທີ່ສົ່ງກັບ:** object ຂອງ position ຫຼື `None` ຖ້າບໍ່ພົບ
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-------------|--------|----------|---------------|----------------|
| `ticket` | `int` | Yes | - | ໝາຍເລກ ticket ຂອງ position ທີ່ຕ້ອງການຊອກຫາ |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|--------|----------------|
| `PositionInfo \| None` | object position ຖ້າພົບ, `None` ຖ້າບໍ່ພົບ |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ຊອກຫາ position ຕາມໝາຍເລກ ticket ທີ່ລະບຸ
- ສົ່ງຂໍ້ມູນ position ຄົບຖ້ວນກັບຖ້າພົບ
- ສົ່ງ `None` ກັບຖ້າບໍ່ພົບ position
- ຊອກຫາໃນ position ທີ່ເປີດຢູ່ທັງໝົດ

**ພຶດຕິກຳຫຼັກ:**

- ຖ້າບໍ່ພົບ ຈະສົ່ງ None ກັບ (ບໍ່ໄດ້ຍົກ exception)
- ຊອກຫາສະເພາະ position ທີ່ເປີດຢູ່ (ບໍ່ລວມທີ່ປິດແລ້ວ)
- ສົ່ງລາຍການທຳອິດທີ່ກົງກັບກັບ (ticket ບໍ່ຊ້ຳກັນ)
- object position ທີ່ມີທຸກ field

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ ສົ່ງ position ຫຼື None ກັບ
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_opened_orders()
2. Sugar ວົນຜ່ານ list position_infos
3. ປຽບທຽບ pos.ticket ຂອງແຕ່ລະ position ກັບ ticket ເປົ້າໝາຍ
4. ຖ້າພົບລາຍການກົງກັນ ຈະສົ່ງ object position ກັບ
5. ຖ້າບໍ່ພົບລາຍການກົງກັນ ຈະສົ່ງ None ກັບ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_position_by_ticket()` ເມື່ອ:**

- ຕ້ອງການລາຍລະອຽດ position ລາຍການໃດໜຶ່ງ
- ມີໝາຍເລກ ticket ຈາກການເຮັດວຽກກ່ອນໜ້າ
- ກວດວ່າ position ລາຍການນັ້ນຍັງເປີດຢູ່ຫຼືບໍ່
- ຕິດຕາມ trade ລາຍການນັ້ນໂດຍສະເພາະ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການ position ທັງໝົດ (ໃຊ້ `get_open_positions()`)
- ພຽງແຕ່ກວດວ່າມີຢູ່ຫຼືບໍ່ (ໃຊ້ `has_open_position()`)
- ຕ້ອງການ position ຕາມ symbol (ໃຊ້ `get_positions_by_symbol()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ກວດສະຖານະ position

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

    # ເປີດ position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"ເປີດ position #{ticket} ແລ້ວ")

    # ພາຍຫຼັງ: ດຶງລາຍລະອຽດ position
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"ພົບ position ແລ້ວ:")
        print(f"  ສັນຍາລັກ: {position.symbol}")
        print(f"  ປະລິມານ: {position.volume}")
        print(f"  ກຳໄລ: ${position.profit:.2f}")
    else:
        print(f"ບໍ່ພົບ position #{ticket} (ອາດປິດໄປແລ້ວ?)")
```

### ຕົວຢ່າງ 2: ຕິດຕາມ position ຈົນເຖິງເປົ້າໝາຍ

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

    # ເປີດ position
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"ກຳລັງຕິດຕາມ position #{ticket} ຈົນໄດ້ກຳໄລ ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("position ປິດແລ້ວ (ລາຄາເຖິງ SL/TP ຫຼືປິດດ້ວຍຕົນເອງ)")
            break

        print(f"ກຳໄລປັດຈຸບັນ: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("ເຖິງເປົ້າໝາຍແລ້ວ, ກຳລັງປິດ position")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### ຕົວຢ່າງ 3: ກວດຫຼາຍ position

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

    # ເປີດ position ຫຼາຍລາຍການ
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # ພາຍຫຼັງ: ກວດວ່າຍັງເປີດຢູ່ທັງໝົດຫຼືບໍ່
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"ຍັງເປີດຢູ່: {len(still_open)} ລາຍການ")
    print(f"ປິດແລ້ວ: {len(closed)} ລາຍການ")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ບໍ່ກວດວ່າຄ່າເປັນ None ຫຼືບໍ່**
```python
# ERROR: ໂປຣແກຣມຈະຂັດຂ້ອງຖ້າ position ປິດໄປແລ້ວ
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError ຖ້າຄ່າເປັນ None
```

**ວິທີແກ້:** ກວດສະເໝີວ່າຄ່າເປັນ None ຫຼືບໍ່
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("ບໍ່ພົບ position")
```

**ຂໍ້ຜິດພາດ 2: ໃຊ້ ticket ຜິດ**
```python
# ticket ຈາກການວາງ order (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERROR: ticket ຂອງ pending order != ticket ຂອງ position
position = await sugar.get_position_by_ticket(order_ticket)
# ສົ່ງ None ກັບຈົນກວ່າ order ຈະຖືກ fill
```

**ວິທີແກ້:** ແຍກໃຫ້ຊັດເຈນລະຫວ່າງ ticket ຂອງ order ແລະ position
```python
# ເມື່ອ limit order ຖືກ fill ມັນຈະກາຍເປັນ position ໂດຍໃຊ້ ticket ເດີມ
order_ticket = await sugar.buy_limit(price=1.0840)

# ລໍຖ້າໃຫ້ order ຖືກ fill...
# ຈາກນັ້ນ order ຈະກາຍເປັນ position
position = await sugar.get_position_by_ticket(order_ticket)
```

**ຂໍ້ຜິດພາດ 3: ເອີ້ນຊ້ຳຖີ່ເກີນໄປໃນ loop**
```python
# ບໍ່ມີປະສິດທິພາບ: ດຶງ position ທັງໝົດຊ້ຳໆ
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # ດຶງ position ທັງໝົດໃນທຸກຮອບຂອງ loop
    await asyncio.sleep(0.1)  # 10 times per second!
```

**ວິທີແກ້:** ກຳນົດຊ່ວງ polling ໃຫ້ເໝາະສົມ
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Once every 5 seconds
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ເກັບຂໍ້ມູນ position ໄວ້ໃຊ້ຊ້ຳ**

```python
# ຫຼີກລ້ຽງການຊອກຫາຊ້ຳ
position = await sugar.get_position_by_ticket(ticket)

if position:
    # ໃຊ້ຂໍ້ມູນທີ່ເກັບໄວ້ສຳລັບຫຼາຍຂັ້ນຕອນ
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**ເຄັດລັບ 2: ຕິດຕາມ position ລະຫວ່າງການເຮັດວຽກ**
```python
# ເປີດແລະຕິດຕາມ position
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# ຜ່ານໄປສັກພັກ
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"ລາຄາເຄື່ອນຈາກລາຄາເຂົ້າ {pips_moved:.1f} pips")
```

**ເຄັດລັບ 3: ກວດຫຼາຍ ticket ໃນຄັ້ງດຽວ**

```python
async def check_tickets(sugar, tickets):
    """ກວດ ticket ຫຼາຍລາຍການໃຫ້ໄວຂຶ້ນ."""
    # ດຶງ position ທັງໝົດຄັ້ງດຽວ
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # ກັ່ນຕອງໃນ memory
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# ວິທີໃຊ້
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"ພົບ {len(positions)} ຈາກ {len(tickets)} position")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_open_positions](get_open_positions.md) - ດຶງ position ທັງໝົດ
- [get_positions_by_symbol](get_positions_by_symbol.md) - ກັ່ນຕອງຕາມ symbol
- [has_open_position](has_open_position.md) - ກວດວ່າມີ position ຫຼືບໍ່
- [close_position](../6.%20Position_Management/close_position.md) - ປິດ position
