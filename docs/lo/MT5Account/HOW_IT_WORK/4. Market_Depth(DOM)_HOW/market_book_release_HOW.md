## market_book_release — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

method `market_book_release()` ໃຊ້ເພື່ອ **ຢຸດການໃຊ້ Depth of Market (DOM) ຂອງ symbol ຢ່າງຈະແຈ້ງ**.

ຈຸດປະສົງຂອງມັນບໍ່ແມ່ນອ່ານຂໍ້ມູນ ຫຼືວິເຄາະຕະຫຼາດ, ແຕ່ເປັນ **ການຈັດການວົງຈອນການໃຊ້ DOM ໃຫ້ຖືກຕ້ອງ**.

ຕ້ອງເອີ້ນ method ນີ້ **ທຸກຄັ້ງເມື່ອໃຊ້ order book ສຳເລັດແລ້ວ**.

---

## ເຫດຜົນທີ່ມີ market_book_release

DOM **ບໍ່ແມ່ນ request ທີ່ເຮັດຄັ້ງດຽວແລ້ວຈົບ**, ແຕ່ເປັນ resource ທີ່ຍັງເຮັດວຽກຢູ່:

* ເປີດຂຶ້ນເມື່ອເອີ້ນ `market_book_add()`
* server ແລະ terminal ຮັກສາສະຖານະຂອງມັນໄວ້
* ໃຊ້ resource
* ຍັງຄົງຢູ່ໃນໄລຍະເວລາໜຶ່ງ

ຕ້ອງໃຊ້ `market_book_release()` ເພື່ອ **ແຈ້ງລະບົບໃຫ້ຮູ້ຢ່າງຈະແຈ້ງ** ວ່າ:

> "ບໍ່ຕ້ອງໃຊ້ order book ນີ້ແລ້ວ, ສາມາດຄືນ resource ໄດ້"

ຖ້າບໍ່ເອີ້ນ method ນີ້ DOM ຈະຍັງຖືກຖືວ່າເປີດໃຊ້ຢູ່.

---

## ຊິກເນເຈີຂອງ method

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous
* ໃຊ້ງານຜ່ານ connection ທີ່ສ້າງໄວ້ແລ້ວ
* ບໍ່ຄືນຂໍ້ມູນຕະຫຼາດ
* ບໍ່ປິດ connection ກັບ server

---

## 🧩 ຕົວຢ່າງ code — ຮັບປະກັນການຍົກເລີກ subscription ດ້ວຍ context manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"ສະໝັກຕິດຕາມ DOM ຂອງ {symbol} ບໍ່ສຳເລັດ")

        print(f"[SUBSCRIBED] ສະໝັກຕິດຕາມ DOM ຂອງ {symbol} ແລ້ວ")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] ປິດ DOM ຂອງ {symbol} ແລະຄືນ resource ແລ້ວ")
```

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ `market_book_release()` ໃຫ້ຖືກຕ້ອງ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ເປີດ DOM

```python
await account.market_book_add(symbol)
```

DOM ຈະປ່ຽນເປັນ state ທີ່ເປີດໃຊ້ຢູ່:

* terminal ເລີ່ມຮັກສາ order book
* ສາມາດອ່ານຂໍ້ມູນຜ່ານ `market_book_get()` ໄດ້

---

### 2️⃣ ໃຊ້ order book ພາຍໃນ context

```python
yield
```

ພາຍໃນ block ນີ້:

* DOM ຖືກຮັບປະກັນວ່າເປີດຢູ່
* ສາມາດຂໍສະຖານະຂອງມັນໄດ້ຢ່າງປອດໄພ
* code ຂອງຜູ້ໃຊ້ສາມາດຈົບການເຮັດວຽກໄດ້ທຸກຮູບແບບ

---

### 3️⃣ ຍົກເລີກ subscription ອັດຕະໂນມັດ

```python
await account.market_book_release(symbol)
```

code ສ່ວນນີ້ຈະເຮັດວຽກ **ທຸກກໍລະນີ**:

* ເມື່ອຈົບຕາມປົກກະຕິ
* ເມື່ອໃຊ້ `return`
* ເມື່ອເກີດ exception

ສິ່ງນີ້ຮັບປະກັນການຄືນ resource ໃຫ້ຖືກຕ້ອງ.

---

## market_book_release ເຮັດຫຍັງ ແລະບໍ່ເຮັດຫຍັງ

**ເຮັດ:**

* ປິດ DOM ຂອງ symbol
* ຄືນ resource ໃຫ້ terminal ແລະ server
* ຢຸດ subscription ຂອງ order book

**ບໍ່ເຮັດ:**

* ບໍ່ປິດ connection
* ບໍ່ຈົບ session ຊື້ຂາຍ
* ບໍ່ມີຜົນຕໍ່ symbol ອື່ນ
* ບໍ່ຄືນຂໍ້ມູນ

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`market_book_release()`**:

* ຈັດການວົງຈອນການໃຊ້ DOM
* ຢຸດການໃຊ້ resource

**code ຂອງຜູ້ໃຊ້**:

* ຕັດສິນໃຈວ່າເມື່ອໃດບໍ່ຕ້ອງໃຊ້ DOM ແລ້ວ
* ຮັບປະກັນວ່າມີການເອີ້ນ method ເພື່ອຄືນ resource
* ກຳນົດໂຄງສ້າງການໃຊ້ງານ (try/finally, context manager ແລະອື່ນໆ)

---

## ສະຫຼຸບ

ສ້າງ method `market_book_release()` ຂຶ້ນມາເພື່ອຈຸດປະສົງດຽວ:

> **ຢຸດການໃຊ້ order book ຢ່າງຈະແຈ້ງ ແລະປອດໄພ**

ການເອີ້ນ method ນີ້ບໍ່ແມ່ນທາງເລືອກ ແລະຄວນຖືເປັນ **ຂັ້ນຕອນທີ່ຕ້ອງເຮັດ** ເມື່ອໃຊ້ DOM.

ຮູບແບບການໃຊ້ທີ່ຖືກຕ້ອງ:

> **ເປີດ DOM → ໃຊ້ງານ → ຄືນ resource ທຸກຄັ້ງ**
