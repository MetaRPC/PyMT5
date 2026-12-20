# ປິດ position ທັງໝົດ (`close_all_positions`)

> **Sugar method:** ປິດ position ທີ່ເປີດຢູ່ທັງໝົດ ໂດຍສາມາດກັ່ນຕອງຕາມ symbol ໄດ້.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **ຄ່າທີ່ສົ່ງກັບ:** Number of positions closed (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | ຖ້າລະບຸ ຈະປິດສະເພາະ position ຂອງ symbol ນີ້ |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `int` | ຈຳນວນ position ທີ່ປິດສຳເລັດ |

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ດຶງ position ທີ່ເປີດຢູ່ທັງໝົດຈາກ terminal
- ປິດ position ແຕ່ລະລາຍການຕາມລຳດັບ
- ສາມາດກັ່ນຕອງຕາມ symbol ໄດ້
- ຍັງຄົງປິດ position ລາຍການອື່ນຕໍ່ ເຖິງວ່າບາງລາຍການຈະປິດບໍ່ສຳເລັດ

**ພຶດຕິກຳຫຼັກ:**

- ສົ່ງຈຳນວນ position ທີ່ປິດສຳເລັດກັບ
- ກັ່ນຕອງຕາມ symbol ຖ້າລະບຸ
- ດຳເນີນຕໍ່ເມື່ອການປິດບາງລາຍການລົ້ມເຫຼວ (ມີການບັນທຶກ error)
- ຮອງຮັບລາຍການ position ວ່າງເປົ່າ (ສົ່ງຄ່າ 0 ກັບ)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.close_all_positions()
    ↓ ດຶງ position ທັງໝົດ
MT5Service.get_opened_orders()
    ↓ ວົນຜ່ານລາຍການ ແລະປິດແຕ່ລະລາຍການ
MT5Sugar.close_position() (for each)
    ↓ ເອີ້ນໃຊ້
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_opened_orders() ເພື່ອດຶງ position ທັງໝົດ
2. Sugar ວົນຜ່ານລາຍການ position_infos
3. ຖ້າລະບຸການກັ່ນຕອງ symbol ຈະຂ້າມ position ທີ່ບໍ່ກົງກັບ symbol ນັ້ນ
4. ສຳລັບແຕ່ລະ position ຈະເອີ້ນ close_position() ພາຍໃນ
5. ນັບຈຳນວນການປິດທີ່ສຳເລັດ (close_position ສົ່ງ True ກັບ)
6. ດຳເນີນຕໍ່ເຖິງວ່າການປິດບາງລາຍການຈະລົ້ມເຫຼວ (ບັນທຶກ error)
7. ສົ່ງຈຳນວນການປິດທີ່ສຳເລັດທັງໝົດກັບ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Internal close: `src/pymt5/mt5_sugar.py:1141`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `close_all_positions()` ເມື່ອ:**

- ເມື່ອສິ້ນສຸດມື້ ຫຼື session ເທຣດ ແລະຕ້ອງການປິດລ້າງ position
- ຕ້ອງການອອກຈາກ position ທັງໝົດໃນກໍລະນີສຸກເສີນ
- ເມື່ອ reset ຫຼືເລີ່ມ strategy ໃໝ່
- ຈັດການຄວາມສ່ຽງຂອງທັງບັນຊີ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການປິດ position ສະເພາະລາຍການ (ໃຊ້ `close_position()`)
- ຕ້ອງການປິດ position ບາງສ່ວນ (ໃຊ້ `close_position_partial()`)
- ຕ້ອງການປ່ອຍ position ບາງລາຍການໃຫ້ເປີດຢູ່

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ປິດ position ທັງໝົດ (ບໍ່ກັ່ນຕອງ)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ position ຫຼາຍລາຍການ
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"ເປີດ position ແລ້ວ: #{ticket1}, #{ticket2}, #{ticket3}")

    # ປິດ position ທັງໝົດ
    closed_count = await sugar.close_all_positions()

    print(f"ປິດ position ແລ້ວ {closed_count} ລາຍການ")

# ຜົນລັບ:
# ເປີດ position ແລ້ວ: #123456, #123457, #123458
# ປິດ position ແລ້ວ 3 ລາຍການ
```

### ຕົວຢ່າງ 2: ປິດ position ຂອງ symbol ທີ່ລະບຸ

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ position ໃນຫຼາຍ symbol
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # ປິດສະເພາະ position ຂອງ EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"ປິດ position EURUSD ແລ້ວ {eurusd_closed} ລາຍການ")
    print("position GBPUSD ຍັງເປີດຢູ່")

# ຜົນລັບ:
# ປິດ position EURUSD ແລ້ວ 2 ລາຍການ
# position GBPUSD ຍັງເປີດຢູ່
```

### ຕົວຢ່າງ 3: ປິດທ້າຍມື້

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ດຳເນີນຕາມກົດການເທຣດລະຫວ່າງມື້...
    # (ເປີດ position, ຕິດຕາມສະຖານະ ແລະອື່ນໆ)

    # ເມື່ອຮອດ 17:00 ໃຫ້ປິດ position ທັງໝົດ
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("ສິ້ນມື້ແລ້ວ - ກຳລັງປິດ position ທັງໝົດ")

            closed_count = await sugar.close_all_positions()
            print(f"ປິດ position ແລ້ວ {closed_count} ລາຍການ")

            # ສະແດງຍອດເງິນຄົງເຫຼືອສຸດທ້າຍ
            balance = await sugar.get_balance()
            print(f"ຍອດເງິນຄົງເຫຼືອສຸດທ້າຍ: ${balance}")

            break

        await asyncio.sleep(60)  # Check every minute
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ຄາດວ່າ position ທຸກອັນຈະປິດສຳເລັດ**
```python
# position ບາງລາຍການອາດປິດບໍ່ສຳເລັດ
closed = await sugar.close_all_positions()

# ຖ້າມີ 5 position ອາດປິດສຳເລັດພຽງ 4 ຫຼື 3 ລາຍການ
# (ບາງລາຍການອາດປິດບໍ່ໄດ້ຍ້ອນສະພາບຕະຫຼາດ ແລະສາເຫດອື່ນໆ)
```

**ວິທີແກ້:** ກວດຄ່າທີ່ສົ່ງກັບ ແລະກວດຢືນຢັນຜົນ
```python
# ກວດຈຳນວນກ່ອນປິດ
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# ປິດທັງໝົດ
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"ຄຳເຕືອນ: ປິດສຳເລັດພຽງ {closed_count}/{initial_count} ລາຍການ")
    # ລອງອີກຄັ້ງ ຫຼືກວດຫາສາເຫດ
```

**ຂໍ້ຜິດພາດ 2: ປິດ position ພ້ອມກັບ pending order**
```python
# close_all_positions() ປິດສະເພາະ POSITION ເທົ່ານັ້ນ, ບໍ່ປິດ PENDING ORDER
await sugar.buy_limit(price=1.0840)  # Pending order
await sugar.buy_market()              # ເປີດ position

closed = await sugar.close_all_positions()  # Only closes position
# Pending order ຍັງເຮັດວຽກຢູ່!
```

**ວິທີແກ້:** ຍົກເລີກ pending order ແຍກຕ່າງຫາກ
```python
# ປິດ position
await sugar.close_all_positions()

# ໝາຍເຫດ: close_all_positions() ປິດສະເພາະ position ທີ່ເປີດຢູ່; pending order
# ຈະບໍ່ຖືກປ່ຽນແປງ ແລະຕ້ອງຍົກເລີກຜ່ານຊັ້ນ service/account.
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ຈັດການກໍລະນີທີ່ປິດບາງສ່ວນບໍ່ສຳເລັດ**
```python
# ຖ້າມີ 1 ລາຍການຈາກ 5 ປິດບໍ່ສຳເລັດ ທ່ານອາດບໍ່ທັນສັງເກດ
closed = await sugar.close_all_positions()
# ຟັງຊັນຈະດຳເນີນຕໍ່ໂດຍບໍ່ແຈ້ງ ແລະສົ່ງຄ່າກັບ 4 ແທນ 5
```

**ວິທີແກ້:** ບັນທຶກແລະກວດສອບ
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"ປິດ position ບໍ່ສຳເລັດ {initial - closed} ລາຍການ")

    # ກວດວ່າຍັງເຫຼືອ position ໃດເປີດຢູ່
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"position #{pos.ticket} ຍັງເປີດຢູ່")
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ກວດກຳໄລລວມກ່ອນປິດ**
```python
# ກວດກຳໄລ/ຂາດທຶນລວມກ່ອນປິດທັງໝົດ
total_profit = await sugar.get_floating_profit()

print(f"P&L ລວມ: ${total_profit:.2f}")

# ປິດ position ທັງໝົດ
closed = await sugar.close_all_positions()

print(f"ປິດ position ແລ້ວ {closed} ລາຍການ, P&L ເທົ່າກັບ ${total_profit:.2f}")
```

**ເຄັດລັບ 2: ປິດແຍກຕາມ symbol ຕາມລຳດັບ**
```python
# ປິດ position ແຍກຕາມ symbol ເພື່ອຄວບຄຸມໄດ້ງ່າຍຂຶ້ນ
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: ປິດແລ້ວ {count} position")
    total_closed += count

print(f"ຈຳນວນທີ່ປິດທັງໝົດ: {total_closed}")
```

**ເຄັດລັບ 3: ລອງອີກຄັ້ງ ຖ້າປິດບໍ່ສຳເລັດບາງສ່ວນ**
```python
# ລອງປິດ position ທີ່ເຫຼືອອີກຄັ້ງ
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("ປິດ position ທັງໝົດແລ້ວ")
        break

    print(f"ຄັ້ງທີ {attempt + 1}: ກຳລັງປິດ {remaining} position")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("ປິດ position ທັງໝົດແລ້ວ")
        break

    await asyncio.sleep(2)  # Wait before retry
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [close_position](close_position.md) — ປິດ position ສະເພາະດ້ວຍ ticket
- [close_position_partial](close_position_partial.md) — ປິດ position ບາງສ່ວນ
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — ດຶງກຳໄລ/ຂາດທຶນລວມທີ່ຍັງບໍ່ຮັບຮູ້
