## positions_total — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `positions_total()` ເພື່ອອ່ານ **ຈຳນວນ position ທີ່ເປີດຢູ່ໃນບັນຊີປັດຈຸບັນ** ແລະປຽບທຽບກັບຄ່າເປົ້າໝາຍທີ່ລະບຸ.

ວິທີນີ້ມັກໃຊ້ກັບການຈັດການ risk ແລະຄວບຄຸມສະຖານະການຊື້ຂາຍ ເຊັ່ນ:

* ຈຳກັດຈຳນວນ position ສູງສຸດ
* ຮັກສາຈຳນວນການຊື້ຂາຍໃຫ້ຕາມຄ່າທີ່ກຳນົດ
* ຄວບຄຸມບໍ່ໃຫ້ບັນຊີຮັບພາລະຫຼາຍເກີນໄປ

method ນີ້ໃຊ້ສະເພາະເປັນແຫຼ່ງອ່ານສະຖານະຈິງເທົ່ານັ້ນ.

---

## ຊິກເນເຈີຂອງ method

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* ບໍ່ຮັບ filter ຫຼືພາຣາມິເຕີອື່ນ
* ຄືນ **ສະເພາະຈຳນວນ position ທີ່ເປີດຢູ່**
* ບໍ່ກວດ ຫຼືປຽບທຽບຄ່າໃຫ້

---

## 🧩 ຕົວຢ່າງ code — ປຽບທຽບຈຳນວນ position ກັບຄ່າເປົ້າໝາຍ

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] ຈຳນວນກົງກັບເປົ້າໝາຍພໍດີ: {current} position")
    elif difference > 0:
        print(f"[INFO] ເກີນເປົ້າໝາຍ {abs(difference)} position ({current}/{target_positions})")
    else:
        print(f"[INFO] ຂາດຈາກເປົ້າໝາຍ {abs(difference)} position ({current}/{target_positions})")

    return result
```

ຕົວຢ່າງນີ້ສາທິດການກວດສະຖານະຊື້ຂາຍຕາມຂີດຈຳກັດທີ່ກຳນົດໄວ້.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ອ່ານຈຳນວນ position ປັດຈຸບັນ

```python
data = await account.positions_total()
current = data.total_positions
```

ໃນຂັ້ນນີ້:

* ຈະສົ່ງ asynchronous request ໜຶ່ງຄັ້ງ
* server ຄືນຈຳນວນ position ທີ່ **ເປີດຢູ່**
* ບໍ່ໄດ້ສົ່ງຂໍ້ມູນອື່ນເພີ່ມເຕີມ

method ຄືນສະຖານະປັດຈຸບັນ ບໍ່ແມ່ນປະຫວັດ.

---

### 2️⃣ ປຽບທຽບກັບຄ່າເປົ້າໝາຍ

```python
difference = current - target_positions
```

logic ຂອງຜູ້ໃຊ້ເລີ່ມເຮັດວຽກຈາກຈຸດນີ້:

* ຄຳນວນຄ່າທີ່ຕ່າງຈາກເປົ້າໝາຍ
* ຄ່າບວກໝາຍເຖິງວ່າເກີນຂີດຈຳກັດ
* ຄ່າລົບໝາຍເຖິງວ່າຈຳນວນ position ຍັງບໍ່ພໍ

---

### 3️⃣ ກຳນົດ status

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

ຜູ້ໃຊ້ເປັນຜູ້ກຳນົດ status ທັງໝົດ:

* `exact` — ຈຳນວນປັດຈຸບັນກົງກັບເປົ້າໝາຍ
* `above` — ມີ position ຫຼາຍກວ່າທີ່ຕ້ອງການ
* `below` — ມີ position ໜ້ອຍກວ່າທີ່ກຳນົດ

API ບໍ່ໄດ້ແປຜົນໃຫ້.

---

### 4️⃣ ຕອບສະໜອງຕໍ່ຜົນລັບ

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

ໃນຂັ້ນນີ້:

* ຕັດສິນໃຈວ່າຈະເຮັດຫຍັງ
* ບັນທຶກ log
* ຖ້າຈຳເປັນ ສາມາດໃສ່ logic ຊື້ຂາຍໄວ້ບ່ອນນີ້ (ປິດ/ເປີດ position)

---

### 5️⃣ ຄືນຜົນລັບທີ່ລວມແລ້ວ

```python
return result
```

function ຄືນໂຄງສ້າງຂໍ້ມູນທີ່ມີສະຖານະພ້ອມຄຳອະທິບາຍແລ້ວ.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`positions_total()`**:

* ຄືນສະເພາະຈຳນວນ position ທີ່ເປີດຢູ່
* ບໍ່ຮູ້ວ່າ "ເປົ້າໝາຍ" ຫຼື "ຂີດຈຳກັດ" ໝາຍເຖິງຫຍັງ
* ບໍ່ຕັດສິນໃຈໃຫ້

**code ຂອງຜູ້ໃຊ້**:

* ກຳນົດຄ່າເປົ້າໝາຍ
* ປຽບທຽບສະຖານະປັດຈຸບັນກັບເປົ້າໝາຍ
* ແປຜົນທີ່ໄດ້
* ດຳເນີນການຕໍ່ໄປ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບງ່າຍໆ ແຕ່ສຳຄັນສຳລັບຄວບຄຸມ state:

> **ອ່ານຄ່າປັດຈຸບັນ → ປຽບທຽບກັບເປົ້າໝາຍ → ຕັດສິນໃຈ**

method `positions_total()` ສະໜອງສະຖານະຈິງຂອງບັນຊີ. ສ່ວນ logic ສຳລັບຄວບຄຸມ ແລະຈັດການແມ່ນເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້.
