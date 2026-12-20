# ກວດສະຖານະການເຊື່ອມຕໍ່ (`is_connected`)

> **Sugar method:** ກວດວ່າການເຊື່ອມຕໍ່ gRPC ກັບ server MT5 ຍັງເຮັດວຽກຢູ່ຫຼືບໍ່.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.is_connected()`
* **ຄ່າທີ່ສົ່ງກັບ:** `True` ຖ້າເຊື່ອມຕໍ່ຢູ່, ນອກນັ້ນແມ່ນ `False`
* **ຊັ້ນ:** HIGH (MT5Sugar)
* **ປະເພດ:** method ແບບ synchronous (ບໍ່ໃຊ້ async/await)

---

## ຮູບແບບ method

```python
def is_connected(self) -> bool
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

ບໍ່ມີ

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `bool` | `True` ຖ້າ gRPC channel ຢູ່ສະຖານະ READY ຫຼື IDLE, ນອກນັ້ນແມ່ນ `False` |

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ກວດສະຖານະການເຊື່ອມຕໍ່ຂອງ gRPC channel
- ສົ່ງກັບ True ເມື່ອສະຖານະເປັນ READY ຫຼື IDLE
- ສົ່ງກັບ False ຖ້າ channel ໃຊ້ບໍ່ໄດ້ ຫຼືຢູ່ໃນສະຖານະ error
- ບໍ່ພະຍາຍາມເຊື່ອມຕໍ່ (ກວດໂດຍບໍ່ລໍຖ້າ)

**ພຶດຕິກຳຫຼັກ:**

- method ແບບ synchronous (ບໍ່ຕ້ອງໃຊ້ await)
- ເອີ້ນໃຊ້ເວລາໃດກໍໄດ້ຢ່າງປອດໄພ (ຈັບ exception)
- ບໍ່ປ່ຽນສະຖານະການເຊື່ອມຕໍ່
- ຖ້າເກີດ exception ໃດໆ ຈະສົ່ງກັບ False

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.is_connected()
    ↓ accesses
MT5Service.get_account()
    ↓ checks channel state
grpc.Channel.get_state(try_to_connect=False)
    ↓ returns
enum ChannelConnectivity (READY/IDLE/...)
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເຂົ້າເຖິງ MT5Account ທີ່ຢູ່ພາຍໃນ service
2. ກວດວ່າ account ມີ attribute channel ຫຼືບໍ່
3. ເອີ້ນ channel.get_state() ໂດຍກຳນົດ try_to_connect=False
4. ປຽບທຽບສະຖານະກັບ READY ຫຼື IDLE
5. ຖ້າເຊື່ອມຕໍ່ຢູ່ ຈະສົ່ງກັບ True, ນອກນັ້ນແມ່ນ False
6. ຈັບ exception ທັງໝົດ ແລະສົ່ງກັບ False

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `is_connected()` ເມື່ອ:**

- ກວດການເຊື່ອມຕໍ່ກ່ອນດຳເນີນການ
- ສ້າງການຕິດຕາມສະພາບການເຊື່ອມຕໍ່
- ກວດສະຖານະກ່ອນດຳເນີນການສຳຄັນ
- ສ້າງ logic ສຳລັບລອງເຊື່ອມຕໍ່ຄືນ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການ ping server (ໃຫ້ໃຊ້ `ping()`)
- ຕ້ອງການທົດສອບວ່າ server ຕອບສະໜອງຈິງຫຼືບໍ່
- ຕ້ອງການເລີ່ມການເຊື່ອມຕໍ່ (ໃຫ້ໃຊ້ quick_connect())

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ກວດການເຊື່ອມຕໍ່ພື້ນຖານ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# ສ້າງ instance MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# ກວດການເຊື່ອມຕໍ່ (ບໍ່ຕ້ອງໃຊ້ await — synchronous)
if sugar.is_connected():
    print("ເຊື່ອມຕໍ່ກັບ server MT5 ແລ້ວ")
else:
    print("ຍັງບໍ່ໄດ້ເຊື່ອມຕໍ່")

# ຜົນທີ່ສະແດງ:
# ເຊື່ອມຕໍ່ກັບ server MT5 ແລ້ວ
```

### ຕົວຢ່າງ 2: ດຳເນີນການຕາມເງື່ອນໄຂ

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # ເຊື່ອມຕໍ່ກ່ອນ
    await sugar.quick_connect("FxPro-MT5 Demo")

    # ກວດກ່ອນດຳເນີນການ
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"ຍອດເງິນ: ${balance}")
    else:
        print("ດຶງ balance ບໍ່ໄດ້ — ຍັງບໍ່ໄດ້ເຊື່ອມຕໍ່")
```

### ຕົວຢ່າງ 3: ວົງຈອນຕິດຕາມການເຊື່ອມຕໍ່

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ຕິດຕາມການເຊື່ອມຕໍ່ທຸກ 10 ວິນາທີ
    while True:
        if sugar.is_connected():
            print("ການເຊື່ອມຕໍ່ປົກກະຕິ")
        else:
            print("ຂາດການເຊື່ອມຕໍ່ — ກຳລັງເຊື່ອມຕໍ່ຄືນ...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ສັບສົນກັບ ping**
```python
# is_connected() ກວດພຽງສະຖານະ channel, ບໍ່ໄດ້ກວດສຸຂະພາບ server
if sugar.is_connected():
    # channel ເປີດຢູ່ ແຕ່ server ອາດບໍ່ຕອບສະໜອງ
    pass
```

**ວິທີແກ້:** ໃຊ້ ping() ເພື່ອກວດສຸຂະພາບ server ຈິງ
```python
# ກວດສະຖານະ channel
channel_ok = sugar.is_connected()

# ກວດການຕອບສະໜອງຂອງ server
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("ເຊື່ອມຕໍ່ສຳເລັດ ແລະຕອບສະໜອງປົກກະຕິ")
```

**ຂໍ້ຜິດພາດ 2: ໃຊ້ await (method ນີ້ເປັນ synchronous)**
```python
# ERROR: is_connected() ບໍ່ແມ່ນ async
connected = await sugar.is_connected()  # SyntaxError
```

**Solution:** Call without await
```python
# ຖືກຕ້ອງ: ເອີ້ນແບບ synchronous
connected = sugar.is_connected()
```

**ຂໍ້ຜິດພາດ 3: ຄິດວ່າ False ໝາຍເຖິງເສຍການເຊື່ອມຕໍ່ຖາວອນ**
```python
if not sugar.is_connected():
    print("ສູນເສຍການເຊື່ອມຕໍ່ຖາວອນ")
    # ອາດບໍ່ແມ່ນແນວນັ້ນ — ອາດຍັງກຳລັງເລີ່ມຕົ້ນຢູ່
```

**ວິທີແກ້:** ໃຊ້ຮ່ວມກັບ logic ສຳລັບລອງຄືນ
```python
if not sugar.is_connected():
    print("ຍັງບໍ່ໄດ້ເຊື່ອມຕໍ່ — ກຳລັງພະຍາຍາມເຊື່ອມຕໍ່")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ກວດກ່ອນເລີ່ມດຳເນີນການ**
```python
# ກວດກ່ອນດຳເນີນການສຳຄັນ
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# ດຳເນີນການຕໍ່
balance = await sugar.get_balance()
```

**ເຄັດລັບ 2: ໃຊ້ assertion ເພື່ອຊ່ວຍ debug**
```python
# ຢືນຢັນການເຊື່ອມຕໍ່ກ່ອນທົດສອບ
assert sugar.is_connected(), "Must be connected before test"

# ດຳເນີນການທົດສອບ
await sugar.buy_market(volume=0.01)
```

**ເຄັດລັບ 3: ບັນທຶກເມື່ອສະຖານະການເຊື່ອມຕໍ່ປ່ຽນ**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("ການເຊື່ອມຕໍ່ກັບຄືນມາແລ້ວ")
        else:
            print("ຂາດການເຊື່ອມຕໍ່ແລ້ວ")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [ping](ping.md) — ທົດສອບການຕອບສະໜອງຂອງ server
- [quick_connect](quick_connect.md) — ເຊື່ອມຕໍ່ກັບ MT5 cluster
