## opened_orders — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `opened_orders()` ເພື່ອອ່ານ **ພາບລວມສະຖານະບັນຊີຊື້ຂາຍໃນຂະນະນັ້ນ**:

* ລາຍການ pending order
* ລາຍການ position ທີ່ເປີດຢູ່

ໃຊ້ method ນີ້ເພື່ອຕິດຕາມບັນຊີ, ສະແດງສະຖານະການຊື້ຂາຍ ແລະນຳຂໍ້ມູນໄປປະກອບການຕັດສິນໃຈຕໍ່ໄປ.

---

## ຊິກເນເຈີຂອງ method

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* `sort_mode` ມີຜົນຕໍ່ **ລຳດັບຂອງ pending order ເທົ່ານັ້ນ**
* position ທີ່ຄືນມາບໍ່ໄດ້ຈັດລຳດັບ
* method ຄືນ object ທີ່ລວມສະຖານະເຂົ້າດ້ວຍກັນໜຶ່ງລາຍການ

---

## 🧩 ຕົວຢ່າງ code — ອ່ານ order ແລະ position ທີ່ເປີດຢູ່

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"ຄຳສັ່ງລໍຖ້າ: {len(data.opened_orders)} ລາຍການ")
print(f"position ທີ່ເປີດຢູ່: {len(data.position_infos)} ລາຍການ")

# ສະແດງ position
for pos in data.position_infos:
    print(
        f"position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# ສະແດງ order
for order in data.opened_orders:
    print(
        f"order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

ຕົວຢ່າງນີ້ສາທິດການນຳຜົນລັບໄປໃຊ້ໂດຍບໍ່ກັ່ນຕອງ ຫຼືປ່ຽນຮູບແບບເພີ່ມເຕີມ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ເອີ້ນ method opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

ໃນຂັ້ນນີ້:

* ຈະສົ່ງ asynchronous request ໜຶ່ງຄັ້ງ
* server ສ້າງພາບລວມສະຖານະການຊື້ຂາຍປັດຈຸບັນຂອງບັນຊີ
* ຄືນຂໍ້ມູນມາເປັນ object ດຽວ

object ນີ້ສະແດງ **ພາບລວມຂອງ state ໃນຊ່ວງເວລາທີ່ເຈາະຈົງ**.

---

### 2️⃣ ໂຄງສ້າງຂອງຜົນລັບ

response ມີສອງລາຍການແຍກຈາກກັນ:

```python
data.opened_orders     # pending order
data.position_infos    # position ທີ່ເປີດຢູ່
```

ສອງຢ່າງນີ້ແມ່ນຂໍ້ມູນຄົນລະປະເພດ:

* position — ການຊື້ຂາຍທີ່ເປີດແລ້ວ
* order — ຄຳສັ່ງທີ່ລໍຖ້າການດຳເນີນການ

ມັນຖືກຄືນມາພ້ອມກັນ ເພາະທັງສອງລາຍການສະແດງ state ດຽວກັນຂອງບັນຊີ.

---

### 3️⃣ ນັບ order ແລະ position

```python
len(data.opened_orders)
len(data.position_infos)
```

ໃນຂັ້ນນີ້:

* server ຈັດລາຍການໄວ້ໃຫ້ແລ້ວ
* client ພຽງແຕ່ນັບຈຳນວນລາຍການ

method ນີ້ບໍ່ກັ່ນຕອງ ຫຼືຊ່ອນຂໍ້ມູນ.

---

### 4️⃣ ວົນຜ່ານ position ທີ່ເປີດຢູ່

```python
for pos in data.position_infos:
```

ແຕ່ລະລາຍການໃນລາຍຊື່ position ມີ field ຫຼາຍຢ່າງ ເຊັ່ນ:

* `ticket` — ລະຫັດປະຈຳ position
* `symbol` — instrument ທີ່ຊື້ຂາຍ
* `volume` — ຂະໜາດຂອງ position
* `price_open` — ລາຄາຕອນເປີດ
* `profit` — ກຳໄລ ຫຼືຂາດທຶນໃນຂະນະນັ້ນ

code ຂອງຜູ້ໃຊ້ຈະ:

* ເລືອກ field ທີ່ຕ້ອງການ
* ຈັດຮູບແບບຜົນທີ່ສະແດງ
* ຕັດສິນວ່າຂໍ້ມູນໃດສຳຄັນ

---

### 5️⃣ ວົນຜ່ານ pending order

```python
for order in data.opened_orders:
```

pending order:

* ບໍ່ມີກຳໄລປັດຈຸບັນ
* ໃຊ້ `volume_initial` ແທນ `volume`
* ແຍກຈາກ position ຕ່າງຫາກ

ຈຸດນີ້ຊີ້ໃຫ້ເຫັນວ່າເປັນຫຍັງ method ຈຶ່ງຄືນສອງລາຍການທີ່ຕ່າງກັນ.

---

### 6️⃣ ໜ້າທີ່ຂອງພາຣາມິເຕີ sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

ສຳຄັນ:

* ການຈັດລຳດັບມີຜົນ **ສະເພາະ pending order**
* position ບໍ່ໄດ້ຈັດລຳດັບ
* server ເປັນຜູ້ຈັດລຳດັບ

client ຈະໄດ້ຮັບລາຍຊື່ order ທີ່ຈັດລຳດັບໄວ້ແລ້ວ.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`opened_orders()`**:

* ຄືນ state ປັດຈຸບັນຂອງ order ແລະ position
* ລວມຂໍ້ມູນຢູ່ຝັ່ງ server
* ບໍ່ກັ່ນຕອງ ຫຼືວິເຄາະຂໍ້ມູນ
* ບໍ່ຕັດສິນໃຈຊື້ຂາຍ

**code ຂອງຜູ້ໃຊ້**:

* ເລືອກ field ທີ່ຈະໃຊ້
* ກຳນົດວິທີສະແດງຂໍ້ມູນ
* ຕັດສິນໃຈວ່າຈະເຮັດຫຍັງຕໍ່

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບພື້ນຖານໃນການໃຊ້ low-level method ທີ່ລວມຂໍ້ມູນ:

> **ອ່ານພາບລວມ state → ແຍກຂໍ້ມູນ → ຕັດສິນໃຈ**

method `opened_orders()` ສະໜອງ state ການຊື້ຂາຍປັດຈຸບັນ. ສ່ວນ logic ວິເຄາະ ແລະຂັ້ນຕອນຕໍ່ໄປແມ່ນເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້.
