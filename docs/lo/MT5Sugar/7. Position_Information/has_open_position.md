# ກວດວ່າມີ position ເປີດຢູ່ຫຼືບໍ່ (`has_open_position`)

> **Sugar method:** ກວດໄດ້ຢ່າງໄວວ່າມີ position ເປີດຢູ່ຫຼືບໍ່ (ສາມາດກັ່ນຕອງຕາມ symbol ໄດ້).

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **ຄ່າທີ່ສົ່ງກັບ:** `True` ຖ້າມີ position, ຖ້າບໍ່ມີຈະເປັນ `False`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-------------|--------|----------|---------------|----------------|
| `symbol` | `Optional[str]` | ບໍ່ | `None` | ກັ່ນຕອງຕາມ symbol (ບໍ່ມີ = ກວດທຸກ symbol) |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|--------|----------------|
| `bool` | `True` ຖ້າມີ position ທີ່ກົງກັບເງື່ອນໄຂ, ຖ້າບໍ່ມີຈະເປັນ `False` |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ກວດວ່າມີ position ເປີດຢູ່ຫຼືບໍ່
- ສາມາດກັ່ນຕອງຕາມ symbol ໄດ້
- ສົ່ງຄ່າ boolean (True/False) ກັບ
- ກວດໄດ້ໄວ ໂດຍບໍ່ຕ້ອງດຶງລາຍລະອຽດທັງໝົດ

**ພຶດຕິກຳຫຼັກ:**

- ບໍ່ລະບຸ symbol: ກວດວ່າມີ position ເປີດຢູ່ອັນໃດກໍໄດ້ຫຼືບໍ່
- ລະບຸ symbol: ກວດສະເພາະ position ຂອງ symbol ນັ້ນ
- ການກວດຊື່ symbol ແຍກຕົວພິມໃຫຍ່-ນ້ອຍ
- ສົ່ງ False ກັບຖ້າບໍ່ມີ position

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.has_open_position()
    ↓ ເອີ້ນ
MT5Service.get_opened_orders(sort_mode=0)
    ↓ ກວດວ່າ len(position_infos) > 0
    ↓ ຫຼືມີ pos.symbol == symbol
    ↓ ສົ່ງຄ່າ boolean ກັບ
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_opened_orders()
2. ຖ້າບໍ່ລະບຸ symbol: ກວດວ່າຄວາມຍາວຂອງ position_infos > 0 ຫຼືບໍ່
3. ຖ້າລະບຸ symbol: ກວດວ່າມີ position ໃດກົງກັບ symbol ຫຼືບໍ່
4. ສົ່ງ True ກັບຖ້າພົບ, ຖ້າບໍ່ຈະເປັນ False

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `has_open_position()` ເມື່ອ:**

- ກວດວ່າມີ position ຢູ່ຫຼືບໍ່ກ່ອນເຮັດວຽກ
- ຢືນຢັນວ່າບໍ່ມີ position ກ່ອນດຳເນີນການ
- ກຳນົດ logic ຕາມສະຖານະ position
- ກວດສອບກ່ອນເລີ່ມເຮັດວຽກ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການຈຳນວນ position (ໃຊ້ `count_open_positions()`)
- ຕ້ອງການລາຍລະອຽດ position (ໃຊ້ `get_open_positions()`)
- ຕ້ອງການ position ລາຍການໃດໜຶ່ງ (ໃຊ້ `get_position_by_ticket()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ກວດກ່ອນເປີດ position

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ເປີດກໍຕໍ່ເມື່ອບໍ່ມີ position
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"ເປີດ position #{ticket} ແລ້ວ")
    else:
        print("ມີ position ເປີດຢູ່ແລ້ວ, ຂ້າມຂັ້ນຕອນນີ້")
```

### ຕົວຢ່າງ 2: ກວດແຍກຕາມ symbol

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ກວດ symbol ທີ່ລະບຸ
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"position EURUSD: {'ມີ' if has_eurusd else 'ບໍ່ມີ'}")
    print(f"position GBPUSD: {'ມີ' if has_gbpusd else 'ບໍ່ມີ'}")

    # ເປີດກໍຕໍ່ເມື່ອບໍ່ມີ position EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### ຕົວຢ່າງ 3: ລໍຖ້າຈົນປິດທັງໝົດ

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ປິດ position ທັງໝົດ
    await sugar.close_all_positions()

    print("ກຳລັງລໍຖ້າໃຫ້ position ທັງໝົດປິດ...")

    # ລໍຖ້າຈົນບໍ່ເຫຼືອ position
    while await sugar.has_open_position():
        print("ຍັງມີ position ເປີດຢູ່...")
        await asyncio.sleep(2)

    print("ປິດ position ທັງໝົດແລ້ວ")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: symbol ແຍກຕົວພິມໃຫຍ່-ນ້ອຍ**
```python
# ERROR: ຕົວພິມໃຫຍ່-ນ້ອຍຂອງ symbol ມີຜົນ
has_pos = await sugar.has_open_position("eurusd")
# ສົ່ງ False ກັບຖ້າຊື່ position ແມ່ນ "EURUSD"
```

**ວິທີແກ້:** ໃຊ້ຊື່ symbol ຕົວພິມໃຫຍ່
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**ຂໍ້ຜິດພາດ 2: ສັບສົນກັບການນັບຈຳນວນ**
```python
# has_open_position ສົ່ງ bool ກັບ ບໍ່ແມ່ນຈຳນວນ
if await sugar.has_open_position():
    # ບໍ່ຮູ້ວ່າມີ position ຈັກລາຍການ
    pass
```

**ວິທີແກ້:** ໃຊ້ການນັບຈຳນວນ ຖ້າຕ້ອງການຮູ້ຈຳນວນ
```python
count = await sugar.count_open_positions()
print(f"ມີ {count} position")
```

**ຂໍ້ຜິດພາດ 3: ລືມ await (method ແບບ async)**
```python
# ERROR: ລືມ await
if sugar.has_open_position():  # ລືມ await
    pass
```

**ວິທີແກ້:** ໃຊ້ await ກັບ async method ສະເໝີ
```python
if await sugar.has_open_position():
    pass
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ຮູບແບບການກວດກ່ອນແບບໄວ**
```python
# ຮູບແບບທົ່ວໄປ: ກວດກ່ອນດຳເນີນການ
if await sugar.has_open_position("EURUSD"):
    print("ກຳລັງເທຣດ EURUSD ຢູ່ແລ້ວ")
else:
    # ສາມາດເປີດ position ໃໝ່ໄດ້ຢ່າງປອດໄພ
    await sugar.buy_market("EURUSD", volume=0.1)
```

**ເຄັດລັບ 2: ກວດຫຼາຍ symbol**
```python
# ກວດຫຼາຍ symbol ໄດ້ຢ່າງມີປະສິດທິພາບ
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

ສຳລັບ symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: ກຳລັງເທຣດ")
    else:
        print(f"{symbol}: ບໍ່ມີ position")
```

**ເຄັດລັບ 3: ໃຊ້ເປັນ assertion**
```python
# ກວດໃຫ້ແນ່ໃຈວ່າບໍ່ມີ position ກ່ອນທົດສອບ
assert not await sugar.has_open_position(), "Must start with no positions"

# ດຳເນີນ logic ສຳລັບທົດສອບ
ticket = await sugar.buy_market(volume=0.01)

# ກວດຢືນຢັນວ່າເປີດ position ແລ້ວ
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [count_open_positions](count_open_positions.md) - ດຶງຈຳນວນ position
- [get_open_positions](get_open_positions.md) - ດຶງ position ທັງໝົດ
- [get_positions_by_symbol](get_positions_by_symbol.md) - ດຶງ position ຕາມ symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - ປິດທັງໝົດ
