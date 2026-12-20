## symbols_total — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `symbols_total()` ເພື່ອອ່ານ **ຈຳນວນ symbol ຊື້ຂາຍ** ແລະນຳຄ່ານັ້ນໄປຄຳນວນການໃຊ້ງານ Market Watch.

method `symbols_total()` ຄືນຄ່າຕົວເລກຢ່າງດຽວ — ຈຳນວນ symbol ທັງໝົດ. ການວິເຄາະ ແລະແປຜົນທັງໝົດເຮັດຢູ່ໃນ code ຂອງຜູ້ໃຊ້.

---

## ຊິກເນເຈີຂອງ method

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* `selected_only=True` — ນັບສະເພາະ symbol ໃນ Market Watch
* `selected_only=False` — ນັບ symbol ທັງໝົດທີ່ມີຢູ່ໃນ server
* method ຄືນ object ທີ່ມີຄ່າຕົວເລກໃນ `total`

---

## 🧩 ຕົວຢ່າງ code — ຄຳນວນການໃຊ້ງານ Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"ການໃຊ້ງານ Market Watch:")
    print(f"  ກຳລັງໃຊ້ {used} ຈາກ {total} symbol ({usage_pct:.1f}%)")

    return result
```

ໃນຕົວຢ່າງນີ້ ເອີ້ນ method ສອງຄັ້ງໂດຍໃຊ້ຄ່າພາຣາມິເຕີຕ່າງກັນ ເພື່ອປຽບທຽບຈຳນວນ symbol ທັງໝົດກັບຈຳນວນ symbol ທີ່ເພີ່ມໄວ້ໃນ Market Watch.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ອ່ານຈຳນວນ symbol ທັງໝົດ

```python
all_data = await account.symbols_total(selected_only=False)
```

ໃນຂັ້ນນີ້:

* ຈະເອີ້ນ asynchronous method ໜຶ່ງຄັ້ງ
* server ຄືນຈຳນວນ symbol ທັງໝົດທີ່ມີໃຫ້ໃຊ້ໃນ platform
* ອ່ານຄ່າໄດ້ຈາກ field `all_data.total`

---

### 2️⃣ ອ່ານຈຳນວນ symbol ໃນ Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

ໃນຂັ້ນນີ້ຈະໃຊ້ method ອີກຄັ້ງ ແຕ່ເລືອກອ່ານຂໍ້ມູນອີກຊຸດໜຶ່ງ:

* ນັບສະເພາະ symbol ທີ່ເພີ່ມໄວ້ໃນ Market Watch
* ຜົນລັບຈະຢູ່ໃນ field `mw_data.total`

---

### 3️⃣ ດຶງຄ່າຕົວເລກອອກມາ

```python
total = all_data.total
used = mw_data.total
```

ໃນຂັ້ນນີ້:

* ບໍ່ໄດ້ໃຊ້ API ແລ້ວ
* ເປັນການຈັດການຄ່າຕົວເລກທົ່ວໄປໃນ Python

---

### 4️⃣ ຄຳນວນເປີເຊັນການໃຊ້ງານ

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

code ຂອງຜູ້ໃຊ້ຈະ:

* ປ້ອງກັນການຫານດ້ວຍສູນ
* ຄຳນວນເປີເຊັນຂອງ symbol ທີ່ເພີ່ມໄວ້ໃນ Market Watch

---

### 5️⃣ ສ້າງຜົນລັບ

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

method `symbols_total()` ຄືນພຽງຄ່າຕົວເລກ. ສ່ວນໂຄງສ້າງຜົນລັບນີ້ສ້າງຂຶ້ນທັງໝົດໃນ code ຂອງຜູ້ໃຊ້.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`symbols_total()`**:

* ຄືນຈຳນວນ symbol
* ບໍ່ປຽບທຽບຄ່າ
* ບໍ່ຄຳນວນເປີເຊັນ
* ບໍ່ສະຫຼຸບຜົນ

**`calculate_mw_usage()`**:

* ເອີ້ນ method ດ້ວຍຄ່າພາຣາມິເຕີຕ່າງກັນ
* ປຽບທຽບຜົນລັບ
* ຄຳນວນຄ່າ
* ສ້າງສະຖິຕິ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບງ່າຍໆ ແຕ່ສຳຄັນຂອງການໃຊ້ API ລະດັບຕ່ຳ:

> **ອ່ານຄ່າຕົວເລກ → ຄຳນວນ → ແປຜົນ**

method `symbols_total()` ສະໜອງຂໍ້ມູນພື້ນຖານ. ສ່ວນການວິເຄາະ ແລະສະຫຼຸບຜົນທັງໝົດແມ່ນເຮັດໃນ code ຂອງຜູ້ໃຊ້.
