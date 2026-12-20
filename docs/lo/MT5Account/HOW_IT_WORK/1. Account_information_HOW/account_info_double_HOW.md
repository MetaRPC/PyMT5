## account_info_double — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີອ່ານ **ຄ່າຕົວເລກສະເພາະຂອງບັນຊີ** ໂດຍໃຊ້ low-level asynchronous method `account_info_double()`.

method ນີ້ຮັບ request ເພື່ອອ່ານ **ຄ່າບັນຊີພຽງໜຶ່ງຄ່າ** ຊຶ່ງເກັບເປັນຕົວເລກ floating-point (ເຊັ່ນ balance, equity ຫຼື margin level).

method ນີ້ເຮັດ **request ໜຶ່ງຄັ້ງ** ແລະຄືນຄ່າ **ໜຶ່ງຄ່າປະເພດ `float`**.

method ນີ້ບໍ່ລວມຄ່າ, ກວດສອບຄ່າ ຫຼືດຳເນີນ logic ການຊື້ຂາຍ.

ເວົ້າໃຫ້ງ່າຍກໍຄື:

> method ນີ້ພຽງແຕ່ request ວ່າ *"ຂໍຄ່າຕົວເລກນີ້ຂອງບັນຊີ"*
> ແລ້ວຄືນຜົນກັບເປັນ Python `float` ທົ່ວໄປ.

---

## ຊິກເນເຈີຂອງ method

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**ຂໍ້ຄວນຮູ້:**

* method ນີ້ເປັນ **asynchronous** ແລະຕ້ອງເອີ້ນດ້ວຍ `await`.
* `property_id` ລະບຸວ່າຈະ request **property ໃດຂອງບັນຊີ**.
* `deadline` ແລະ `cancellation_event` ໃຊ້ຄວບຄຸມ **ເວລາທີ່ call ເຮັດວຽກ**.
* ຄ່າທີ່ຄືນກັບແມ່ນ Python `float` ທົ່ວໄປ.

---

## 🧩 ຕົວຢ່າງ code — ກວດລະດັບ margin ກ່ອນຊື້ຂາຍ

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"ລະດັບ margin: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"ລະດັບ margin {margin_level:.2f}% ຕ່ຳກວ່າຄ່າຕ່ຳສຸດ {min_level:.2f}%"
        )

    return True
```

ໃນຕົວຢ່າງນີ້ ໃຊ້ `account_info_double()` ເປັນ **ອົງປະກອບພື້ນຖານ** ສຳລັບກວດຄວາມປອດໄພງ່າຍໆກ່ອນເປີດການຊື້ຂາຍ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ການເອີ້ນ method

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

ແຖວນີ້ສົ່ງ **request ໜຶ່ງຄັ້ງ** ເພື່ອອ່ານ property ຕົວເລກຂອງບັນຊີໜຶ່ງຄ່າ.

* `ACCOUNT_MARGIN_LEVEL` ລະບຸ **ຄ່າທີ່ຈະອ່ານ**
* method ລໍຖ້າ response ຈາກ terminal ແບບ asynchronous
* ຖ້າເຮັດວຽກສຳເລັດ ຈະຄືນຄ່າ `float`

ໃນຂັ້ນຕອນນີ້:

* ບໍ່ມີການກວດສອບຄ່າ
* ບໍ່ມີການຕີຄວາມໝາຍຄ່າ
* ຄືນຕົວເລກຕາມທີ່ terminal ສົ່ງມາທຸກປະການ

---

### 2️⃣ ນຳຄ່າທີ່ຄືນມາໄປໃຊ້

```python
print(f"ລະດັບ margin: {margin_level:.2f}%")
```

ຄ່າທີ່ຄືນມາແມ່ນ **ຕົວເລກ Python ທົ່ວໄປ**.

* ບໍ່ແມ່ນ protobuf object
* ບໍ່ມີໂຄງສ້າງຊ້ອນກັນ
* ບໍ່ຕ້ອງແຍກວິເຄາະຂໍ້ມູນເພີ່ມເຕີມ

ສາມາດນຳຄ່ານີ້ໄປໃຊ້ຄຳນວນ, ບັນທຶກ log ຫຼືກວດເງື່ອນໄຂໄດ້ທັນທີ.

---

### 3️⃣ ນຳ logic ຂອງແອັບມາໃຊ້

```python
if margin_level < min_level:
    raise ValueError(...)
```

ຫຼັງຈາກໄດ້ຮັບຄ່າຕົວເລກແລ້ວ ຈຶ່ງເລີ່ມໃຊ້ **logic ປົກກະຕິຂອງແອັບທີ່ຜູ້ໃຊ້ຂຽນ**.

ໃນຕົວຢ່າງນີ້:

* `margin_level` ແມ່ນຄ່າທີ່ `account_info_double()` ຄືນມາ
* `min_level` ແມ່ນຂີດຈຳກັດທີ່ກຳນົດໂດຍ logic ຂອງ strategy ຫຼືການຈັດການຄວາມສ່ຽງ

code ພຽງແຕ່ປຽບທຽບຕົວເລກສອງຄ່າ ແລ້ວຕັດສິນໃຈ:

* ຖ້າລະດັບ margin ຕ່ຳກວ່າຄ່າທີ່ຍອມຮັບ — ຈະຢຸດການເຮັດວຽກ
* ຖ້າຜ່ານເງື່ອນໄຂ — function ຈະເຮັດວຽກສຳເລັດ

ຄວນເຂົ້າໃຈຂອບເຂດໜ້າທີ່ຂອງ method ນີ້:

* `account_info_double()` **ຄືນຄ່າຕົວເລກເທົ່ານັ້ນ**
* ການປຽບທຽບ, ຕີຄວາມໝາຍ ແລະຕອບສະໜອງຕໍ່ຄ່ານັ້ນ **ບໍ່ແມ່ນໜ້າທີ່ຂອງ API**

ນີ້ແມ່ນວິທີໃຊ້ low-level method ຕາມຈຸດປະສົງ: ໃຊ້ເປັນແຫຼ່ງຂໍ້ມູນ ແລ້ວສ້າງ logic ຂອງ strategy ຂອງທ່ານເອງຕໍ່ຈາກນັ້ນ.

---

## method ນີ້ເຮັດຫຍັງ

* request **property ຕົວເລກໜຶ່ງຄ່າຂອງບັນຊີ**
* ເຮັດ **call asynchronous ໜຶ່ງຄັ້ງ**
* ຄືນ **ຄ່າປະເພດ `float` ໜຶ່ງຄ່າ**

ຕົວຢ່າງການນຳໃຊ້:

* ກວດຍອດ balance
* ຕິດຕາມ equity
* ຄວບຄຸມ margin ແລະ free margin
* ກວດເງື່ອນໄຂການຈັດການຄວາມສ່ຽງ


---

## ສະຫຼຸບ

* `account_info_double()` ແມ່ນ **getter ລະດັບຕ່ຳ** ສຳລັບອ່ານ property ຕົວເລກຂອງບັນຊີ.
* ແຕ່ລະ call ອ່ານ **property ພຽງໜຶ່ງຄ່າ**.
* method ຄືນຄ່າ Python `float` ທີ່ນຳໄປໃຊ້ຕໍ່ໄດ້ທັນທີ.
* logic ສຳລັບຕັດສິນໃຈທັງໝົດຢູ່ໃນ code ທີ່ເອີ້ນ method ນີ້.
