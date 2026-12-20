# ເຊື່ອມຕໍ່ກັບ MT5 cluster ຢ່າງໄວ (`quick_connect`)

> **Sugar method:** ວິທີທີ່ງ່າຍທີ່ສຸດໃນການເຊື່ອມຕໍ່ກັບ MT5 server ໂດຍລະບຸຊື່ cluster.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **ຄ່າທີ່ສົ່ງກັບ:** None (ຖ້າລົ້ມເຫຼວ ຈະເກີດ exception)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | ແມ່ນ | - | ຕົວລະບຸ MT5 cluster (ເຊັ່ນ "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | ບໍ່ | `30` | ຈຳນວນວິນາທີທີ່ລໍຖ້າໃຫ້ terminal ພ້ອມໃຊ້ງານ |
| `**kwargs` | - | ບໍ່ | - | ສຳຮອງໄວ້ສຳລັບຕົວເລືອກການເຊື່ອມຕໍ່ໃນລຸ້ນຕໍ່ໄປ |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `None` | ບໍ່ສົ່ງຄ່າກັບເມື່ອສຳເລັດ; ຖ້າລົ້ມເຫຼວຈະເກີດ exception |

**Exception ທີ່ອາດເກີດ:**

- `RuntimeError` ຖ້າບໍ່ສາມາດເຂົ້າເຖິງຂໍ້ມູນຢືນຢັນຕົວຕົນໃນ MT5Account
- `Exception` ຖ້າເຊື່ອມຕໍ່ກັບ cluster ບໍ່ສຳເລັດ

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ເຊື່ອມຕໍ່ກັບ MT5 server ໂດຍໃຊ້ຊື່ cluster
- ໃຊ້ຂໍ້ມູນຢືນຢັນຕົວຕົນຈາກ MT5Account
- ກວດສອບການເຊື່ອມຕໍ່ກັບ terminal
- ລໍຖ້າໃຫ້ terminal ພ້ອມໃຊ້ງານສູງສຸດ 30 ວິນາທີ
- ອັບເດດ session GUID ຈາກ server

**ພຶດຕິກຳຫຼັກ:**

- ເປັນວິທີເຊື່ອມຕໍ່ທີ່ງ່າຍທີ່ສຸດ (ລະບຸພຽງຊື່ cluster)
- ພາຍໃນເອີ້ນໃຊ້ connect_by_server_name
- ລໍຖ້າຈົນກວ່າ terminal ຈະພ້ອມ ຫຼືໝົດເວລາລໍຖ້າ
- ເໝາະສຳລັບການເຊື່ອມຕໍ່ຄືນ ຫຼືປ່ຽນບັນຊີ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.quick_connect()
    ↓ ກວດສອບຂໍ້ມູນຢືນຢັນຕົວຕົນ
    ↓ ເອີ້ນໃຊ້
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ ລໍຖ້າໃຫ້ terminal ພ້ອມ (timeout 30 ວິນາທີ)
    ↓ ອັບເດດ session GUID
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເຂົ້າເຖິງ MT5Account ທີ່ຢູ່ພາຍໃນ
2. ກວດວ່າມີ attribute user ແລະ password
3. ເອີ້ນ Account.connect_by_server_name() ໂດຍສົ່ງຊື່ cluster ໃຫ້
4. Account ສົ່ງ gRPC request ConnectEx ໄປຫາ terminal
5. Terminal ກວດສອບຂໍ້ມູນຢືນຢັນຕົວຕົນ ແລະເຊື່ອມຕໍ່
6. ລໍຖ້າ terminal_is_alive ໂດຍກຳນົດ timeout 30 ວິນາທີ
7. ອັບເດດ session GUID ຈາກ response ຂອງ server
8. ສົ່ງການຄວບຄຸມກັບເມື່ອສຳເລັດ ຫຼືເກີດ exception ຖ້າລົ້ມເຫຼວ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `quick_connect()` ເມື່ອ:**

- ເຊື່ອມຕໍ່ກັບ MT5 server ຄັ້ງທຳອິດ
- ເຊື່ອມຕໍ່ຄືນຫຼັງຈາກຂາດການເຊື່ອມຕໍ່
- ສະຫຼັບລະຫວ່າງ demo ແລະ live cluster
- ຕ້ອງການເຊື່ອມຕໍ່ແບບງ່າຍໆ ໂດຍບໍ່ຕ້ອງຕັ້ງຄ່າຊັບຊ້ອນ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການກຳນົດພາຣາມິເຕີການເຊື່ອມຕໍ່ເອງ
- ບໍ່ຮູ້ຊື່ cluster
- ຕ້ອງການເຊື່ອມຕໍ່ໂດຍບໍ່ລໍຖ້າໃຫ້ສຳເລັດ

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ເຊື່ອມຕໍ່ພື້ນຖານ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # ສ້າງບັນຊີພ້ອມຂໍ້ມູນຢືນຢັນຕົວຕົນ
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # ເຊື່ອມຕໍ່ກັບ FxPro demo cluster
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("ເຊື່ອມຕໍ່ສຳເລັດ")

    # ກວດການເຊື່ອມຕໍ່
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"ຍອດເງິນ: ${balance}")
```

### ຕົວຢ່າງ 2: ເຊື່ອມຕໍ່ໂດຍກຳນົດ timeout ເອງ

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # ລໍຖ້າໃຫ້ terminal ພ້ອມໃຊ້ງານໄດ້ສູງສຸດ 60 ວິນາທີ
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("ເຊື່ອມຕໍ່ແລ້ວ")
```

### ຕົວຢ່າງ 3: ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດເມື່ອລົ້ມເຫຼວ

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"ກຳລັງພະຍາຍາມເຊື່ອມຕໍ່ {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("ເຊື່ອມຕໍ່ສຳເລັດ")
            break

        except Exception as e:
            print(f"ການພະຍາຍາມຄັ້ງທີ {attempt} ລົ້ມເຫຼວ: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 ວິນາທີ
                print(f"ຈະລອງອີກຄັ້ງໃນ {wait_time} ວິນາທີ...")
                await asyncio.sleep(wait_time)
            else:
                print("ການພະຍາຍາມເຊື່ອມຕໍ່ທັງໝົດລົ້ມເຫຼວ")
                raise

    # ກວດສອບການເຊື່ອມຕໍ່
    if await sugar.ping():
        print("Server ຕອບສະໜອງຢູ່")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ລະບຸຊື່ cluster ຜິດ**
```python
# ERROR: ບໍ່ມີຊື່ cluster ນີ້ ຫຼືພິມຜິດ
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # ໃຊ້ຂີດກາງຜິດ
except Exception as e:
    print(e)  # ເຊື່ອມຕໍ່ລົ້ມເຫຼວ
```

**ວິທີແກ້:** ໃຊ້ຊື່ cluster ໃຫ້ກົງຕາມທີ່ broker ລະບຸ
```python
# ກວດເບິ່ງຊື່ cluster ໃນເອກະສານຂອງ broker
await sugar.quick_connect("FxPro-MT5 Demo")  # ຊື່ຖືກຕ້ອງ
```

**ຂໍ້ຜິດພາດ 2: ບໍ່ໄດ້ກຳນົດຂໍ້ມູນຢືນຢັນຕົວຕົນ**
```python
# ERROR: ສ້າງ MT5Account ໂດຍບໍ່ໄດ້ໃຫ້ຂໍ້ມູນຢືນຢັນຕົວຕົນ
account = MT5Account(id_=uuid4())  # ບໍ່ມີ user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**ວິທີແກ້:** ໃຊ້ create() ພ້ອມລະບຸຂໍ້ມູນຢືນຢັນຕົວຕົນທຸກຄັ້ງ
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ຈັດການກໍລະນີເຊື່ອມຕໍ່ລົ້ມເຫຼວ**

```python
# ບໍ່ມີ error-handling
await sugar.quick_connect("FxPro-MT5 Demo")
# ຖ້າລົ້ມເຫຼວ ໂປຣແກຣມຈະຢຸດເຮັດວຽກ
```

**ວິທີແກ້:** ຄອບການເອີ້ນດ້ວຍ try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("ເຊື່ອມຕໍ່ແລ້ວ")
except Exception as e:
    print(f"ເຊື່ອມຕໍ່ລົ້ມເຫຼວ: {e}")
    # ຈັດການຂໍ້ຜິດພາດຢ່າງເໝາະສົມ
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ເກັບຊື່ cluster ໄວ້ໃນ config**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**ເຄັດລັບ 2: ກວດການເຊື່ອມຕໍ່ຫຼັງຈາກເຊື່ອມຕໍ່ແລ້ວ**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# ກວດທັງ channel ແລະ server
assert sugar.is_connected(), "Channel ບໍ່ໄດ້ເຊື່ອມຕໍ່"
assert await sugar.ping(), "Server ບໍ່ຕອບສະໜອງ"

print("ເຊື່ອມຕໍ່ຄົບຖ້ວນ ແລະກວດສອບແລ້ວ")
```

**ເຄັດລັບ 3: ສະຫຼັບລະຫວ່າງ demo ແລະ live**
```python
# ເຊື່ອມຕໍ່ກັບ demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("ກຳລັງເທຣດໃນບັນຊີ DEMO")

# ພາຍຫຼັງ: ສະຫຼັບໄປ live (ຖ້າໃຊ້ບັນຊີອື່ນ)
# ໝາຍເຫດ: ຕ້ອງສ້າງ MT5Account ໃໝ່ພ້ອມຂໍ້ມູນຢືນຢັນຕົວຕົນຂອງ live account
# quick_connect() ໃຊ້ຂໍ້ມູນຢືນຢັນຕົວຕົນທີ່ມີຢູ່ແລ້ວ
```

**ເຄັດລັບ 4: ໃຊ້ context ເພື່ອຈັດການການປິດຊັບພະຍາກອນອັດຕະໂນມັດ**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # ດຳເນີນການເທຣດ
        balance = await sugar.get_balance()
        print(f"ຍອດເງິນ: ${balance}")

    finally:
        # ຈັດການປິດຊັບພະຍາກອນ ຖ້າຈຳເປັນ
        print("Session ສິ້ນສຸດແລ້ວ")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [is_connected](is_connected.md) — ກວດສະຖານະການເຊື່ອມຕໍ່
- [ping](ping.md) — ທົດສອບວ່າ server ຕອບສະໜອງຫຼືບໍ່
