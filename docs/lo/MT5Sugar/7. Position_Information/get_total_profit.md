# ດຶງກຳໄລລວມທີ່ຍັງບໍ່ຮັບຮູ້ (`get_total_profit`)

> **Sugar method:** ສົ່ງກຳໄລ/ຂາດທຶນທີ່ຍັງບໍ່ຮັບຮູ້ລວມຈາກ position ທີ່ເປີດຢູ່ທັງໝົດກັບ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_total_profit()`
* **ຄ່າທີ່ສົ່ງກັບ:** P&L ລວມທີ່ຍັງບໍ່ຮັບຮູ້ເປັນ float
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_total_profit(self) -> float
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

None

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|--------|----------------|
| `float` | ກຳໄລ/ຂາດທຶນລວມທີ່ຍັງບໍ່ຮັບຮູ້ໃນສະກຸນເງິນບັນຊີ (ຄ່າບວກ = ກຳໄລ, ຄ່າລົບ = ຂາດທຶນ) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ລວມກຳໄລ/ຂາດທຶນຈາກ position ທີ່ເປີດຢູ່ທັງໝົດ
- ສົ່ງຄ່າ P&L ທີ່ຍັງບໍ່ຮັບຮູ້ລວມກັບ
- ສົ່ງຄ່າ 0.0 ກັບຖ້າບໍ່ມີ position
- ຄຳນວນເປັນສະກຸນເງິນຂອງບັນຊີ (USD, EUR, etc.)

**ພຶດຕິກຳຫຼັກ:**

- ລວມ position ທີ່ເປີດຢູ່ທັງໝົດ
- ຄ່າບວກ = ກຳໄລລວມ
- ຄ່າລົບ = ຂາດທຶນລວມ
- ສົ່ງຄ່າ 0.0 ກັບຖ້າບໍ່ມີ position (ບໍ່ແມ່ນ None)
- ສະເພາະ P&L ທີ່ຍັງລອຍຕົວ (ຍັງບໍ່ຮັບຮູ້)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_total_profit()
    ↓ ເອີ້ນ
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ ສົ່ງຍອດລວມກັບ
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_opened_orders()
2. Sugar ວົນຜ່ານ position_infos
3. ລວມ pos.profit ຂອງ position ແຕ່ລະລາຍການ
4. ສົ່ງຜົນລວມກັບ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_total_profit()` ເມື່ອ:**

- ຕິດຕາມຜົນງານບັນຊີໂດຍລວມ
- ຈັດການຄວາມສ່ຽງ (ປິດທັງໝົດຖ້າຂາດທຶນສູງເກີນໄປ)
- ຕິດຕາມກຳໄລ/ຂາດທຶນປະຈຳວັນ
- ກຳນົດຂີດຈຳກັດ P&L ສຳລັບທັງບັນຊີ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການກຳໄລຂອງ symbol ໃດໜຶ່ງ (ໃຊ້ `get_profit_by_symbol()`)
- ຕ້ອງການກຳໄລທີ່ຮັບຮູ້ແລ້ວ (ໃຊ້ method ສຳລັບປະຫວັດ)
- ຕ້ອງການຄ່າ floating profit (ໃຊ້ `get_floating_profit()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ກວດ P&L ພື້ນຖານ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ດຶງກຳໄລລວມ
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"ກຳໄລລວມ: ${total:.2f}")
    elif total < 0:
        print(f"ຂາດທຶນລວມ: ${abs(total):.2f}")
    else:
        print("ຄຸ້ມທຶນ ຫຼືບໍ່ມີ position")
```

### ຕົວຢ່າງ 2: ຈຳກັດຂາດທຶນຂອງ position ທັງໝົດ

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # ປິດທັງໝົດ if loss exceeds $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"P&L ປັດຈຸບັນ: ${total_profit:.2f}")

        if total_profit <= max_ຂາດທຶນ:
            print(f"ຮອດຂີດຈຳກັດຂາດທຶນແລ້ວ (${total_profit:.2f}), ກຳລັງປິດ position ທັງໝົດ")
            closed = await sugar.close_all_positions()
            print(f"ປິດ position ແລ້ວ {closed} ລາຍການ")
            break

        await asyncio.sleep(5)
```

### ຕົວຢ່າງ 3: ເປົ້າໝາຍກຳໄລ

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ເປີດຫຼາຍ position
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"ກຳລັງຕິດຕາມຈົນໄດ້ກຳໄລລວມ ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"ເຖິງເປົ້າໝາຍແລ້ວ: ${total:.2f}")

            # ປິດທັງໝົດເພື່ອຮັບກຳໄລໄວ້
            await sugar.close_all_positions()
            break

        print(f"ປັດຈຸບັນ: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ສັບສົນກັບ property floating_profit**
```python
# ທັງສອງວິທີໃຫ້ຜົນຄືກັນ ແຕ່ຂຽນຄົນລະແບບ
total1 = await sugar.get_total_profit()      # Method
total2 = await sugar.get_floating_profit()   # Also method (Account_Properties)

# ໃຊ້ get_floating_profit() ຈາກກຸ່ມ Account_Properties
```

**ຂໍ້ຜິດພາດ 2: ຄາດວ່າຈະໄດ້ ບໍ່ມີ ແທນ 0**
```python
# ສົ່ງຄ່າ 0.0 ກັບຖ້າບໍ່ມີ position, ບໍ່ແມ່ນ None
profit = await sugar.get_total_profit()

if profit:  # 0.0 is falsy, but valid
    print("ມີກຳໄລ/ຂາດທຶນ")
```

**ວິທີແກ້:** ປຽບທຽບຄ່າໂດຍກົງ
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("ບໍ່ມີ P&L ຫຼືບໍ່ມີ position")
```

**ຂໍ້ຜິດພາດ 3: ໃຊ້ຄ່ານີ້ແທນກຳໄລທີ່ຮັບຮູ້ແລ້ວ**
```python
# ERROR: get_total_profit() ສະແດງສະເພາະ position ທີ່ເປີດຢູ່
# ບໍ່ລວມກຳໄລຈາກ position ທີ່ປິດແລ້ວ
profit = await sugar.get_total_profit()
# ຄ່ານີ້ແມ່ນກຳໄລທີ່ຍັງລອຍຕົວ (ຍັງບໍ່ຮັບຮູ້) ເທົ່ານັ້ນ
```

**ວິທີແກ້:** ໃຊ້ method ປະຫວັດເພື່ອອ່ານກຳໄລທີ່ຮັບຮູ້ແລ້ວ
```python
# ກຳໄລທີ່ຍັງລອຍຕົວ (position ທີ່ເປີດຢູ່)
floating = await sugar.get_total_profit()

# ກຳໄລທີ່ຮັບຮູ້ແລ້ວ (ປິດມື້ນີ້)
# realized = await sugar.get_profit_today()

print(f"ກຳໄລທີ່ຍັງລອຍຕົວ: ${floating:.2f}")
# print(f"ກຳໄລທີ່ຮັບຮູ້ແລ້ວ: ${realized:.2f}")
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ຄຳນວນເປີເຊັນກຳໄລ**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"P&L ທີ່ຍັງລອຍຕົວ: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**ເຄັດລັບ 2: ປຽບທຽບກັບ margin ທີ່ໃຊ້**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"ຜົນຕອບແທນຕໍ່ margin: {return_on_margin:+.2f}%")
```

**ເຄັດລັບ 3: ບັນທຶກການປ່ຽນແປງຂອງກຳໄລ**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Log if change >= $1
            print(f"P&L ປ່ຽນແປງ: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_profit_by_symbol](get_profit_by_symbol.md) - ກຳໄລຂອງ symbol ທີ່ລະບຸ
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - ຄືກັບ get_total_profit
- [get_open_positions](get_open_positions.md) - ດຶງ position ທັງໝົດ
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - ປິດທັງໝົດ
