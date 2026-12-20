# ດຶງຂໍ້ມູນ position ຕາມ symbol (`get_positions_by_symbol`)

> **Sugar method:** ສົ່ງ position ທັງໝົດຂອງ symbol ທີ່ລະບຸກັບ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_positions_by_symbol(symbol)`
* **ຄ່າທີ່ສົ່ງກັບ:** ລາຍການ position ຂອງ symbol (ອາດວ່າງເປົ່າ)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-------------|--------|----------|---------------|----------------|
| `symbol` | `str` | Yes | - | symbol ທີ່ໃຊ້ເທຣດ (ເຊັ່ນ "EURUSD") |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|--------|----------------|
| `list[PositionInfo]` | ລາຍການ position ຂອງ symbol (ລາຍການວ່າງເປົ່າຖ້າບໍ່ມີ) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ກັ່ນຕອງ position ທີ່ເປີດຢູ່ທັງໝົດຕາມ symbol
- ສົ່ງລາຍການ position ທີ່ກົງກັບກັບ
- ສົ່ງລາຍການວ່າງເປົ່າກັບຖ້າບໍ່ມີລາຍການກົງກັນ
- ການກວດຊື່ symbol ແຍກຕົວພິມໃຫຍ່-ນ້ອຍ

**ພຶດຕິກຳຫຼັກ:**

- ສົ່ງເປັນ list (ອາດວ່າງເປົ່າ)
- ຕ້ອງກົງກັບຊື່ symbol ທຸກຕົວອັກສອນ
- ລວມທັງ position BUY ແລະ SELL
- ຮອງຮັບຫຼາຍ position ຂອງ symbol ດຽວກັນ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_positions_by_symbol()
    ↓ ເອີ້ນ
MT5Service.get_opened_orders(sort_mode=0)
    ↓ ກັ່ນຕອງ position_infos
    ↓ pos.symbol == symbol
    ↓ ສົ່ງລາຍການທີ່ກັ່ນຕອງແລ້ວກັບ
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_opened_orders()
2. Sugar ກັ່ນຕອງ position_infos ຕາມ symbol
3. ສົ່ງລາຍການ position ທີ່ກົງກັບກັບ
4. ສົ່ງລາຍການວ່າງເປົ່າກັບຖ້າບໍ່ມີລາຍການກົງກັນ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_positions_by_symbol()` ເມື່ອ:**

- ຈັດການ position ຂອງ symbol ທີ່ລະບຸ
- ຄຳນວນ exposure ສຳລັບ symbol ໂດຍສະເພາະ
- ປິດ position ທັງໝົດຂອງ symbol
- ໃຊ້ strategy ທີ່ເນັ້ນ symbol ໂດຍສະເພາະ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການ position ທັງໝົດ (ໃຊ້ `get_open_positions()`)
- ຕ້ອງການພຽງຈຳນວນ (ໃຊ້ `count_open_positions(symbol)`)
- ກວດພຽງວ່າມີ position ຫຼືບໍ່ (ໃຊ້ `has_open_position(symbol)`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ດຶງ position EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ດຶງ position EURUSD ທັງໝົດ
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("ບໍ່ມີ position EURUSD")
    else:
        print(f"ຈຳນວນ position EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, ")
                  f"P&L: ${pos.profit:.2f}")

# ຜົນລັບ:
# position EURUSD: 2 ລາຍການ
#   #123456: BUY 0.1 lots, $12.50 ກຳໄລ
#   #123457: SELL 0.05 lots, -$3.20 ຂາດທຶນ
```

### ຕົວຢ່າງ 2: ປິດ position ທັງໝົດຂອງ symbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # ດຶງ position GBPUSD ທັງໝົດ
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"ກຳລັງປິດ position {symbol} ຈຳນວນ {len(positions)} ລາຍການ...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"ປິດ #{pos.ticket} ແລ້ວ")

    print(f"ປິດແລ້ວ {closed}/{len(positions)} position")
```

### ຕົວຢ່າງ 3: ວິເຄາະ exposure ຕາມ symbol

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # ຄຳນວນ exposure ສຸດທິ
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # ຄຳນວນ P&L
        total_profit = sum(p.profit for p in positions)

        print(f"exposure ຂອງ {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ແຍກຕົວພິມໃຫຍ່-ນ້ອຍ**
```python
# ERROR: ຕົວພິມໃຫຍ່-ນ້ອຍຂອງ symbol ມີຜົນ
positions = await sugar.get_positions_by_symbol("eurusd")
# ສົ່ງ [] ກັບຖ້າຊື່ position ແມ່ນ "EURUSD"
```

**ວິທີແກ້:** ໃຊ້ຊື່ symbol ຕົວພິມໃຫຍ່
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# ຫຼື
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**ຂໍ້ຜິດພາດ 2: ຄິດວ່າ list ຈະບໍ່ວ່າງເປົ່າ**
```python
# ERROR: ໂປຣແກຣມຈະຂັດຂ້ອງຖ້າບໍ່ມີ position
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError ຖ້າ list ວ່າງເປົ່າ
```

**ວິທີແກ້:** ກວດວ່າ list ວ່າງເປົ່າຫຼືບໍ່
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("ບໍ່ມີ position EURUSD")
```

**ຂໍ້ຜິດພາດ 3: ແກ້ໄຂລາຍການລະຫວ່າງວົນຜ່ານ**
```python
# ERROR: ປິດ position ໃນຂະນະວົນຜ່ານ
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # list ຈະບໍ່ອັບເດດລະຫວ່າງວົນຜ່ານ
```

**ວິທີແກ້:** ເກັບ ticket ກ່ອນ
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ຄຳນວນ position ສຸດທິ**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# ຄຳນວນ exposure ສຸດທິ (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"LONG ສຸດທິ: {net} lots")
elif net < 0:
    print(f"SHORT ສຸດທິ: {abs(net)} lots")
else:
    print("ບໍ່ມີ exposure (hedged)")
```

**ເຄັດລັບ 2: ຊອກຫາ position ທີ່ໃຫຍ່ທີ່ສຸດ**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"position ທີ່ໃຫຍ່ທີ່ສຸດ: #{largest.ticket} ({largest.volume} lots)")
```

**ເຄັດລັບ 3: ກວດທຸກ symbol ໃນຄັ້ງດຽວ**
```python
async def analyze_all_symbols(sugar):
    """ວິເຄາະ exposure ຂອງ symbol ທີ່ເທຣດທັງໝົດ."""
    all_positions = await sugar.get_open_positions()

    # ຈັດກຸ່ມຕາມ symbol
    symbols = set(p.symbol for p in all_positions)

    ສຳລັບ symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} position,"
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_open_positions](get_open_positions.md) - ດຶງ position ທັງໝົດ
- [get_position_by_ticket](get_position_by_ticket.md) - ດຶງ position ລາຍການທີ່ລະບຸ
- [count_open_positions](count_open_positions.md) - ນັບຕາມ symbol
- [get_profit_by_symbol](get_profit_by_symbol.md) - ກຳໄລຂອງ symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - ປິດທັງໝົດ ສຳລັບ symbol
