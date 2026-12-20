# ດຶງຂໍ້ມູນ position ທີ່ເປີດຢູ່ທັງໝົດ (`get_open_positions`)

> **Sugar method:** ສົ່ງລາຍການ position ທີ່ກຳລັງເປີດຢູ່ທັງໝົດກັບ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_open_positions()`
* **ຄ່າທີ່ສົ່ງກັບ:** ລາຍການ object ຂອງ position
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_open_positions(self)
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

None

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|--------|----------------|
| `list[PositionInfo]` | ລາຍການ position ທີ່ເປີດຢູ່ທັງໝົດ (ລາຍການວ່າງເປົ່າຖ້າບໍ່ມີ) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ດຶງ position ທີ່ເປີດຢູ່ທັງໝົດຈາກ terminal
- ສົ່ງຜົນກັບເປັນ list ຂອງ Python
- position ແຕ່ລະລາຍການມີຂໍ້ມູນຄົບຖ້ວນ (ticket, symbol, volume, profit ແລະອື່ນໆ)
- ສົ່ງລາຍການວ່າງເປົ່າກັບຖ້າບໍ່ມີ position ເປີດຢູ່

**ພຶດຕິກຳຫຼັກ:**

- ສົ່ງ object ຂອງ position ຈິງກັບ (ບໍ່ແມ່ນພຽງຂໍ້ມູນສະຫຼຸບ)
- ລາຍການອາດວ່າງເປົ່າ (ບໍ່ມີ position)
- position ແຕ່ລະລາຍການມີ: ticket, symbol, type, volume, price_open, profit, sl, tp ແລະອື່ນໆ
- ຈັດລຽງຕາມ sort mode ເລີ່ມຕົ້ນ (0)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_open_positions()
    ↓ ເອີ້ນ
MT5Service.get_opened_orders(sort_mode=0)
    ↓ ເອີ້ນ
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ ສົ່ງ list ຂອງ position_infos ກັບ
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_opened_orders() ໂດຍກຳນົດ sort_mode=0
2. Service ສົ່ງຕໍ່ request ໄປຫາ Account.opened_orders()
3. Account ສົ່ງ gRPC request ໄປຫາ terminal
4. terminal ສົ່ງ position ທີ່ເປີດຢູ່ທັງໝົດກັບ
5. Sugar ປ່ຽນ position_infos ໃຫ້ເປັນ list ຂອງ Python
6. ສົ່ງເປັນ list (ອາດວ່າງເປົ່າ)

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_open_positions()` ເມື່ອ:**

- ຕ້ອງການວົນຜ່ານ position ທັງໝົດ
- ກວດລາຍລະອຽດ position
- ສ້າງເງື່ອນໄຂກັ່ນຕອງ position ຕາມຕ້ອງການ
- ຕິດຕາມ trade ທີ່ຍັງເປີດຢູ່ທັງໝົດ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການພຽງຈຳນວນ position (ໃຊ້ `count_open_positions()`)
- ພຽງແຕ່ກວດວ່າມີ position ຢູ່ຫຼືບໍ່ (ໃຊ້ `has_open_position()`)
- ຕ້ອງການພຽງ position ລາຍການໃດໜຶ່ງ (ໃຊ້ `get_position_by_ticket()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ສະແດງ position ທັງໝົດ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ດຶງ position ທັງໝົດ
    positions = await sugar.get_open_positions()

    if not positions:
        print("ບໍ່ມີ position ເປີດຢູ່")
    else:
        print(f"ເປີດ positions: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, ")
                  f"ກຳໄລ: ${pos.profit:.2f}")

# ຜົນລັບ:
# ເປີດ positions: 3
# #123456: EURUSD 0.1 lots, ກຳໄລ: $12.50
# #123457: GBPUSD 0.05 lots, ຂາດທຶນ: -$5.30
# #123458: USDJPY 0.2 lots, ກຳໄລ: $25.80
```

### ຕົວຢ່າງ 2: ຄຳນວນສະຖິຕິ

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # ຄຳນວນສະຖິຕິ
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"ຈຳນວນ position ທັງໝົດ: {len(positions)} ລາຍການ")
        print(f"volume ລວມ: {total_volume} lots")
        print(f"ກຳໄລລວມ: ${total_profit:.2f}")
        print(f"ມີກຳໄລ: {profitable}, ຂາດທຶນ: {losing}")
```

### ຕົວຢ່າງ 3: ປິດ position ທີ່ມີກຳໄລທັງໝົດ

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"ປິດ #{pos.ticket} ແລ້ວ ມີກຳໄລ ${pos.profit:.2f}")

    print(f"ປິດ position ທີ່ມີກຳໄລແລ້ວ {closed_count} ລາຍການ")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ຄິດວ່າລາຍການ position ຈະບໍ່ວ່າງເປົ່າ**
```python
# ERROR: ໂປຣແກຣມຈະຂັດຂ້ອງຖ້າບໍ່ມີ position
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError ຖ້າ list ວ່າງເປົ່າ
```

**ວິທີແກ້:** ກວດສະເໝີວ່າ list ວ່າງເປົ່າຫຼືບໍ່
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("ບໍ່ມີ position ເປີດຢູ່")
```

**ຂໍ້ຜິດພາດ 2: ແກ້ໄຂລາຍການລະຫວ່າງວົນຜ່ານ**
```python
# ERROR: ແກ້ໄຂ list ໃນຂະນະວົນຜ່ານ
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # list ອາດປ່ຽນລະຫວ່າງວົນຜ່ານ
```

**ວິທີແກ້:** ວົນຜ່ານສຳເນົາ ຫຼືເກັບ ticket ກ່ອນ
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ຈັດການ type ຂອງ position**
```python
# ຄິດວ່າ position ທຸກລາຍການເປັນ BUY
for pos in positions:
    # pos.type ອາດເປັນ SELL!
    pass
```

**ວິທີແກ້:** ກວດ type ຂອງ position
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"position BUY: {pos.symbol}")
    else:  # SELL
        print(f"position SELL: {pos.symbol}")
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ກັ່ນຕອງດ້ວຍຫຼາຍເງື່ອນໄຂ**
```python
positions = await sugar.get_open_positions()

# ດຶງ position EUR ຂະໜາດໃຫຍ່ທີ່ມີກຳໄລ
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"ພົບ position EUR ຂະໜາດໃຫຍ່ທີ່ມີກຳໄລ {len(eur_profitable)} ລາຍການ")
```

**ເຄັດລັບ 2: ຈັດກຸ່ມຕາມ symbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# ຈັດກຸ່ມ position ຕາມ symbol
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

ສຳລັບ symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} position,"
          f"{total_volume} lots, ${total_profit:.2f}")
```

**ເຄັດລັບ 3: ຈັດລຽງຕາມກຳໄລ**

```python
positions = await sugar.get_open_positions()

# ຈັດລຽງຕາມກຳໄລ (ຈາກຫຼາຍລົງໜ້ອຍ)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("ລາຍການທີ່ຜົນງານດີທີ່ສຸດ:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_position_by_ticket](get_position_by_ticket.md) - ດຶງ position ລາຍການທີ່ລະບຸ
- [get_positions_by_symbol](get_positions_by_symbol.md) - ກັ່ນຕອງຕາມ symbol
- [count_open_positions](count_open_positions.md) - ດຶງຈຳນວນ position
- [has_open_position](has_open_position.md) - ກວດວ່າມີ position ຫຼືບໍ່
