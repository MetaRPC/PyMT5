## account_info_string — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີອ່ານ **property ປະເພດ string ຂອງບັນຊີຊື້ຂາຍ** ໂດຍໃຊ້ low-level asynchronous method `account_info_string()`.

ໃຊ້ method ນີ້ເພື່ອ request ຄ່າທີ່ MetaTrader ເກັບເປັນ string: ຊື່ server, ຊື່ບັນຊີ, ສະກຸນເງິນຝາກ ແລະພາຣາມິເຕີຂໍ້ຄວາມອື່ນໆ.

method ນີ້ເຮັດ **request ໜຶ່ງຄັ້ງ** ແລະຄືນ **ຄ່າ string ໜຶ່ງຄ່າ (`str`)**.

---

## ຊິກເນເຈີຂອງ method

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະຕ້ອງເອີ້ນດ້ວຍ `await`
* `property_id` ລະບຸວ່າຈະ request **property string ໃດ**
* `deadline` ແລະ `cancellation_event` ໃຊ້ຄວບຄຸມເວລາເຮັດວຽກ
* ຜົນທີ່ຄືນມາແມ່ນ Python string (`str`) ທົ່ວໄປ

---

## 🧩 ຕົວຢ່າງ code — ກວດສອບການເຊື່ອມຕໍ່ server

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] ເຊື່ອມຕໍ່ຢູ່ທີ່ {server}, ແຕ່ຄາດວ່າຈະເປັນ {expected_server}")
        return False

    print(f"[OK] ຢືນຢັນແລ້ວ: ເຊື່ອມຕໍ່ຢູ່ທີ່ {server}")
    return True
```

ໃນຕົວຢ່າງນີ້ ໃຊ້ `account_info_string()` ເພື່ອອ່ານຊື່ server ແລ້ວກວດວ່າບັນຊີເຊື່ອມຕໍ່ກັບສະພາບແວດລ້ອມຊື້ຂາຍທີ່ຄາດໄວ້ຫຼືບໍ່.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ request property string

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

ໃນຂັ້ນນີ້ ສົ່ງ request ເພື່ອອ່ານ property string ໜຶ່ງຄ່າຂອງບັນຊີ.

* `ACCOUNT_SERVER` ລະບຸ **ຄ່າທີ່ຈະອ່ານ**
* method ລໍຖ້າ response ແບບ asynchronous
* ຜົນທີ່ໄດ້ແມ່ນ Python string ທົ່ວໄປ

ສິ່ງທີ່ບໍ່ໄດ້ເຮັດໃນຂັ້ນນີ້:

* ບໍ່ກວດສອບເນື້ອຫາຂອງ string
* ບໍ່ປັບຕົວພິມໃຫ້ເປັນຮູບແບບດຽວກັນ
* ບໍ່ຕີຄວາມໝາຍຄ່າ

method ພຽງແຕ່ຄືນຂໍ້ຄວາມທີ່ໄດ້ຮັບຈາກ terminal.

---

### 2️⃣ ໃຊ້ string ທີ່ອ່ານມາ

```python
if server.lower() != expected_server.lower():
```

ຫຼັງຈາກໄດ້ຮັບຄ່າແລ້ວ ຈຶ່ງເລີ່ມໃຊ້ logic ຂອງແອັບ.

ໃນຕົວຢ່າງນີ້:

* `server` — ຊື່ server ທີ່ໄດ້ຮັບຈາກ terminal
* `expected_server` — ຊື່ server ທີ່ຜູ້ໃຊ້ ຫຼື strategy ຄາດໄວ້

ປ່ຽນທັງສອງຄ່າເປັນຕົວພິມນ້ອຍ ເພື່ອປຽບທຽບໂດຍບໍ່ສົນໃຈຕົວພິມໃຫຍ່ຫຼືນ້ອຍ.

---

### 3️⃣ ຕອບສະໜອງຕໍ່ຜົນການກວດ

```python
print(f"[WARNING] ເຊື່ອມຕໍ່ຢູ່ທີ່ {server}, ແຕ່ຄາດວ່າຈະເປັນ {expected_server}")
return False
```

ຖ້າຊື່ server ບໍ່ກົງກັນ:

* ສະແດງຂໍ້ຄວາມເຕືອນ
* function ຄືນຄ່າ `False`

ນີ້ແມ່ນການຕັດສິນໃຈໂດຍຕັ້ງໃຈໃນ code ຂອງແອັບ. ສ່ວນ method `account_info_string()` ເອງ:

* ບໍ່ຮູ້ວ່າ server ໃດຖືວ່າຖືກຕ້ອງ
* ບໍ່ຕັດສິນວ່າການເຊື່ອມຕໍ່ໃຊ້ໄດ້ຫຼືບໍ່

---

```python
print(f"[OK] ຢືນຢັນແລ້ວ: ເຊື່ອມຕໍ່ຢູ່ທີ່ {server}")
return True
```

ຖ້າຊື່ server ກົງກັນ:

* ສະແດງຂໍ້ຄວາມຢືນຢັນ
* function ຄືນຄ່າ `True`

---

## ສະຫຼຸບ

ໃນຕົວຢ່າງນີ້ ໃຊ້ `account_info_string()` ເປັນແຫຼ່ງອ່ານພາຣາມິເຕີ string ຂອງບັນຊີ.

method ຄືນ string ໜຶ່ງຄ່າ. ສ່ວນ logic ການກວດສອບ ແລະການຕອບສະໜອງຕໍ່ຜົນທີ່ໄດ້ ແມ່ນຢູ່ໃນ code ທີ່ເອີ້ນ method ນີ້ທັງໝົດ.
