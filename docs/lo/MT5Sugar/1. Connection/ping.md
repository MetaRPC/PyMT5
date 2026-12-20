# Ping Server MT5 (`ping`)

> **Sugar method:** ທົດສອບວ່າ server ຕອບສະໜອງຫຼືບໍ່ ດ້ວຍ request ຂະໜາດນ້ອຍ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.ping(timeout: float = 5.0)`
* **ຄ່າທີ່ສົ່ງກັບ:** `True` ຖ້າ server ຕອບສະໜອງ, ນອກນັ້ນແມ່ນ `False`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | ບໍ່ | `5.0` | ເວລາສູງສຸດເປັນວິນາທີສຳລັບ ping |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `bool` | `True` ຖ້າ server ຕອບສະໜອງພາຍໃນເວລາກຳນົດ, ນອກນັ້ນແມ່ນ `False` |

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ສົ່ງ request ຂະໜາດນ້ອຍໄປຫາ server MT5
- ລໍຖ້າ response ພາຍໃນເວລາທີ່ກຳນົດ
- ກວດສຸຂະພາບ server ຈິງ (ບໍ່ແມ່ນກວດພຽງສະຖານະ channel)
- ສົ່ງກັບ False ເມື່ອໝົດເວລາ ຫຼືເກີດ error

**ພຶດຕິກຳຫຼັກ:**

- ໃຊ້ get_symbols_total() ເປັນ request ping
- ຄ່າ timeout ເລີ່ມຕົ້ນ 5 ວິນາທີ
- ຈັບ TimeoutError ແລະ exception ທຸກຊະນິດ
- ບໍ່ປ່ຽນສະຖານະໃດໆ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.ping()
    ↓ wraps with asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ calls
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ຄອບ request ໄວ້ດ້ວຍ asyncio.timeout context
2. ເອີ້ນ Service.get_symbols_total() ໂດຍກຳນົດ selected_only=True
3. Service ສົ່ງຕໍ່ໄປຫາ Account.symbols_total()
4. Account ສົ່ງ gRPC request ໄປຫາ terminal
5. ຖ້າໄດ້ response ກ່ອນໝົດເວລາ, ຈະສົ່ງກັບ True
6. ຖ້າໝົດເວລາ ຫຼືເກີດ exception, ຈະສົ່ງກັບ False

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `ping()` ເມື່ອ:**

- ທົດສອບການຕອບສະໜອງຈິງຂອງ server
- ກວດການເຊື່ອມຕໍ່ຫຼັງ timeout
- ກວດສຸຂະພາບໃນລະບົບຕິດຕາມ
- ກ່ອນດຳເນີນການສຳຄັນ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການພຽງກວດສະຖານະ channel (ໃຊ້ `is_connected()`)
- ກຳລັງດຳເນີນການຈິງ (ບໍ່ຈຳເປັນຕ້ອງ ping ກ່ອນ)
- ກວດເລື້ອຍເກີນໄປ (ເພີ່ມພາລະການເຮັດວຽກຫຼາຍ)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: Ping server ພື້ນຖານ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ທົດສອບການຕອບສະໜອງຂອງ server
    responsive = await sugar.ping()

    if responsive:
        print("Server ຕອບສະໜອງປົກກະຕິ")
    else:
        print("Server ບໍ່ຕອບສະໜອງ")

# ຜົນທີ່ສະແດງ:
# Server ຕອບສະໜອງປົກກະຕິ
```

### ຕົວຢ່າງ 2: Ping ດ້ວຍ timeout ທີ່ກຳນົດເອງ

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping ໄວດ້ວຍ timeout 2 ວິນາທີ
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Server ຕອບກັບພາຍໃນ 2 ວິນາທີ")
    else:
        print("Server ຊ້າ ຫຼືບໍ່ຕອບສະໜອງ")
```

### ຕົວຢ່າງ 3: ຕິດຕາມສະພາບການເຊື່ອມຕໍ່

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # ກວດທັງ channel ແລະ server
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("ສະພາບ: ປົກກະຕິ")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"ສະພາບ: ຂັດຂ້ອງ ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("ກຳລັງເຊື່ອມຕໍ່ຄືນ...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ໃຊ້ກ່ອນທຸກການດຳເນີນການ**
```python
# ບໍ່ຄວນ: ping ກ່ອນທຸກການດຳເນີນການ
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # ເພີ່ມພາລະຫຼາຍເກີນໄປ!
```

**ວິທີແກ້:** ping ເປັນໄລຍະ ບໍ່ແມ່ນກ່ອນທຸກການດຳເນີນການ
```python
# Ping ຄັ້ງດຽວຕອນເລີ່ມ
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# ຈາກນັ້ນດຳເນີນການໂດຍບໍ່ຕ້ອງ ping ຊ້ຳ
for _ in range(100):
    balance = await sugar.get_balance()
```

**ຂໍ້ຜິດພາດ 2: ກຳນົດ timeout ສັ້ນເກີນໄປ**
```python
# ERROR: timeout 0.1 ວິນາທີສັ້ນເກີນໄປ
responsive = await sugar.ping(timeout=0.1)
# ອາດລົ້ມເຫຼວເຖິງແມ່ນການເຊື່ອມຕໍ່ດີຢູ່
```

**ວິທີແກ້:** ໃຊ້ timeout ທີ່ເໝາະສົມ (2–5 ວິນາທີ)
```python
# ເຜື່ອເວລາໃຫ້ພໍສຳລັບການສົ່ງຂໍ້ມູນໄປກັບທາງເຄືອຂ່າຍ
responsive = await sugar.ping(timeout=3.0)
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ຈັດການເມື່ອຜົນເປັນ False**
```python
# ບໍ່ເຮັດຫຍັງເມື່ອ ping ລົ້ມເຫຼວ
if not await sugar.ping():
    pass  # ຈະເຮັດຫຍັງຕໍ່?
```

**ວິທີແກ້:** ຂຽນ logic ສຳລັບກູ້ຄືນ
```python
if not await sugar.ping():
    print("Ping ລົ້ມເຫຼວ — ກຳລັງລອງເຊື່ອມຕໍ່ຄືນ")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"ເຊື່ອມຕໍ່ຄືນບໍ່ສຳເລັດ: {e}")
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ໃຊ້ຮ່ວມກັບ is_connected ເພື່ອກວດໃຫ້ຄົບ**

```python
# ກວດການເຊື່ອມຕໍ່ໃຫ້ຄົບ
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # ກວດ channel ແບບໄວ
    server_ok = await sugar.ping()     # ທົດສອບ server ຈິງ

    return channel_ok and server_ok

# ໃຊ້ກ່ອນດຳເນີນການສຳຄັນ
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**ເຄັດລັບ 2: ເພີ່ມ timeout ເປັນຂັ້ນໆ**
```python
# ລອງ ping ໄວກ່ອນ ແລ້ວຄ່ອຍເພີ່ມເວລາ
async def smart_ping(sugar):
    # ລອງໄວ (1 ວິນາທີ)
    if await sugar.ping(timeout=1.0):
        return True

    # ລອງອີກຄັ້ງດ້ວຍເວລາດົນຂຶ້ນ (5 ວິນາທີ)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**ເຄັດລັບ 3: ບັນທຶກ latency ຂອງ ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"ຄ່າ ping: {latency:.1f}ms")
    else:
        print("Ping: ໝົດເວລາລໍຖ້າ")

    return responsive
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [is_connected](is_connected.md) — ກວດສະຖານະ channel
- [quick_connect](quick_connect.md) — ເຊື່ອມຕໍ່ກັບ MT5 cluster
