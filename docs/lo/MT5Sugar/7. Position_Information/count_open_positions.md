# ນັບຈຳນວນ position ທີ່ເປີດຢູ່ (`count_open_positions`)

> **Sugar method:** ສົ່ງຈຳນວນ position ທີ່ເປີດຢູ່ກັບ (ສາມາດກັ່ນຕອງຕາມ symbol ໄດ້).

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **ຄ່າທີ່ສົ່ງກັບ:** ຈຳນວນ position ເປັນ integer
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-------------|--------|----------|---------------|----------------|
| `symbol` | `Optional[str]` | ບໍ່ | `None` | ກັ່ນຕອງຕາມ symbol (ບໍ່ມີ = ນັບທັງໝົດ) |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|--------|----------------|
| `int` | ຈຳນວນ position ທີ່ເປີດຢູ່ (0 ຖ້າບໍ່ມີ) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ນັບຈຳນວນ position ທີ່ເປີດຢູ່
- ສາມາດກັ່ນຕອງຕາມ symbol ໄດ້
- ສົ່ງຄ່າຈຳນວນ integer ກັບ
- ສົ່ງຄ່າ 0 ກັບຖ້າບໍ່ມີ position

**ພຶດຕິກຳຫຼັກ:**

- ບໍ່ລະບຸ symbol: ນັບ position ທັງໝົດ
- ລະບຸ symbol: ນັບສະເພາະ position ຂອງ symbol ນັ້ນ
- ການກວດຊື່ symbol ແຍກຕົວພິມໃຫຍ່-ນ້ອຍ
- ສົ່ງຄ່າ integer ກັບສະເໝີ (ຖ້າບໍ່ມີ position ຈະໄດ້ 0)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.count_open_positions()
    ↓ ເອີ້ນ
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ ສົ່ງຈຳນວນກັບ
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_opened_orders()
2. ຖ້າບໍ່ລະບຸ symbol: ສົ່ງ len(position_infos) ກັບ
3. ຖ້າລະບຸ symbol: ນັບ position ທີ່ກົງກັນ
4. ສົ່ງຄ່າຈຳນວນ integer ກັບ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `count_open_positions()` ເມື່ອ:**

- ຕ້ອງການຮູ້ຈຳນວນ position
- ຈຳກັດຈຳນວນ position ສູງສຸດ
- ຕິດຕາມຈຳນວນ position
- ສະຖິຕິ ແລະການລາຍງານ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ພຽງແຕ່ກວດວ່າມີຢູ່ຫຼືບໍ່ (ໃຊ້ `has_open_position()`)
- ຕ້ອງການລາຍລະອຽດ position (ໃຊ້ `get_open_positions()`)
- ຕ້ອງການ position ລາຍການໃດໜຶ່ງ (ໃຊ້ `get_position_by_ticket()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ນັບຈຳນວນ position ພື້ນຖານ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ນັບ position ທັງໝົດ
    total = await sugar.count_open_positions()
    print(f"ຈຳນວນ position ທີ່ເປີດຢູ່ທັງໝົດ: {total}")

    # ນັບຕາມ symbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"ຈຳນວນ EURUSD: {eurusd_count}")
    print(f"ຈຳນວນ GBPUSD: {gbpusd_count}")
```

### ຕົວຢ່າງ 2: ຈຳກັດຈຳນວນ position ສູງສຸດ

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # ກວດກ່ອນເປີດ position
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"ເປີດ position #{ticket} ແລ້ວ ({current_count + 1}/{max_positions})")
    else:
        print(f"ຮອດຈຳນວນ position ສູງສຸດແລ້ວ ({max_positions})")
```

### ຕົວຢ່າງ 3: ຈຳກັດຈຳນວນແຍກຕາມ symbol

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # ນັບ position EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"ເປີດ position {symbol} ແລ້ວ ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"ຮອດຈຳນວນ position {symbol} ສູງສຸດແລ້ວ")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: symbol ແຍກຕົວພິມໃຫຍ່-ນ້ອຍ**
```python
# ERROR: ຕົວພິມໃຫຍ່-ນ້ອຍຂອງ symbol ມີຜົນ
count = await sugar.count_open_positions("eurusd")
# ສົ່ງຄ່າ 0 ກັບຖ້າຊື່ position ເປັນ "EURUSD"
```

**ວິທີແກ້:** ໃຊ້ຊື່ symbol ຕົວພິມໃຫຍ່
```python
count = await sugar.count_open_positions("EURUSD")
```

**ຂໍ້ຜິດພາດ 2: ຄາດວ່າຈະໄດ້ ບໍ່ມີ ແທນ 0**
```python
# count_open_positions ສົ່ງ 0 ກັບ, ບໍ່ແມ່ນ None
count = await sugar.count_open_positions()

if count:  # This works (0 is falsy)
    print("ມີ position ເປີດຢູ່")
```

**ວິທີແກ້:** ປຽບທຽບຄ່າໂດຍກົງ ຫຼືກວດວ່າຄ່າເປັນ True/False
```python
# ໃຊ້ໄດ້ທັງສອງແບບ
if count > 0:
    print("ມີ position ເປີດຢູ່")

if count:
    print("ມີ position ເປີດຢູ່")
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ເກັບຄ່າຈຳນວນໄວ້ໃຊ້ຊ້ຳ**
```python
# ບໍ່ມີປະສິດທິພາບ: ນັບຊ້ຳໆໃນ loop
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # ດຶງ position ທັງໝົດໃນທຸກຮອບຂອງ loop
        pass
```

**ວິທີແກ້:** ເກັບຄ່າຈຳນວນໄວ້ ຖ້າຈະກວດຊ້ຳຫຼາຍຄັ້ງ
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # ໃຊ້ຄ່າທີ່ເກັບໄວ້
        pass
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ກວດຈຳນວນ position ສູງສຸດ**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """ກວດວ່າຍັງສາມາດເປີດ position ໄດ້ອີກຈັກລາຍການ."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# ວິທີໃຊ້
remaining = await get_remaining_capacity(sugar)
print(f"ຍັງເປີດ position ໄດ້ອີກ {remaining} ລາຍການ")
```

**ເຄັດລັບ 2: ວິເຄາະການກະຈາຍ position ຕາມ symbol**
```python
# ວິເຄາະການກະຈາຍ position ຕາມ symbol
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

ສຳລັບ symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} position")
```

**ເຄັດລັບ 3: ລໍຖ້າຈົນຈຳນວນຮອດເປົ້າໝາຍ**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """ລໍຖ້າຈົນຈຳນວນ position ເຖິງຄ່າທີ່ກຳນົດ."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"ມີ position ຮອດ {current} ລາຍການແລ້ວ")
            break

        print(f"ກຳລັງລໍຖ້າ... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [has_open_position](has_open_position.md) - ກວດວ່າມີ position ຫຼືບໍ່
- [get_open_positions](get_open_positions.md) - ດຶງ position ທັງໝົດ
- [get_positions_by_symbol](get_positions_by_symbol.md) - ດຶງ position ຕາມ symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - ປິດທັງໝົດ
