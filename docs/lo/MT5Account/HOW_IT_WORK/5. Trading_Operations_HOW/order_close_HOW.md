## order_close — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ low-level method `order_close()` ເພື່ອ **ປິດ position ທີ່ເປີດຢູ່ຈິງ**.

ຕ່າງຈາກ method ສຳລັບຄຳນວນ ແລະກວດສອບ, `order_close()` ເລີ່ມ **ດຳເນີນການຊື້ຂາຍຈິງ** ເຊິ່ງ:

* ປ່ຽນ state ຂອງບັນຊີ
* ປິດ position
* ບັນທຶກຜົນທາງການເງິນ

ໃຊ້ method ນີ້ເມື່ອມີ position ເປີດຢູ່ແລ້ວ ແລະຮູ້ `ticket` ຂອງມັນ.

---

## ຊິກເນເຈີຂອງ method

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous
* ດຳເນີນການຊື້ຂາຍຈິງ
* ເຮັດວຽກກັບ ticket ທີ່ລະບຸເຈາະຈົງ
* ຄືນຜົນການດຳເນີນການ

---

## 🧩 ຕົວຢ່າງ code — ປິດ position ທັງໝົດ

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = ປິດ position ທັງໝົດ
    slippage=20      # slippage ສູງສຸດທີ່ຍອມຮັບໄດ້
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] ປິດ position ແລ້ວ")
else:
    print(f"[FAILED] ລະຫັດ: {result.returned_code}")
    print(f"ລາຍລະອຽດ: {result.returned_code_description}")
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ລະບຸ ticket ຂອງ position

```python
ticket=123456
```

ticket ໃຊ້ລະບຸ position ແຕ່ລະລາຍການແບບບໍ່ຊ້ຳກັນ:

* method ບໍ່ຄົ້ນຫາ position ໃຫ້ອັດຕະໂນມັດ
* ບໍ່ກວດກ່ອນວ່າ position ນັ້ນມີຢູ່ຫຼືບໍ່
* ຜູ້ໃຊ້ຕ້ອງຮັບຜິດຊອບກວດວ່າ ticket ຖືກຕ້ອງ

ຖ້າ ticket ບໍ່ຖືກຕ້ອງ server ຈະຄືນ error.

---

### 2️⃣ ປິດ position ທັງໝົດດ້ວຍ `volume = 0`

```python
volume=0
```

ຄວາມໝາຍຂອງພາຣາມິເຕີ:

* `0` ໝາຍເຖິງ **ປິດ position ທັງໝົດ**
* server ກວດຫາຂະໜາດ position ປັດຈຸບັນເອງ
* ບໍ່ຈຳເປັນຕ້ອງຮູ້ຂະໜາດຈິງກ່ອນ

ຖ້າລະບຸ `volume > 0` ຈະປິດ position ພຽງບາງສ່ວນ.

---

### 3️⃣ ຄວບຄຸມ slippage

```python
slippage=20
```

ພາຣາມິເຕີນີ້ກຳນົດ:

* ຄ່າເບັ່ງເບນຂອງລາຄາສູງສຸດທີ່ຍອມຮັບໄດ້
* ການປ້ອງກັນການ execute ໃນລາຄາທີ່ບໍ່ເໝາະສົມ
* ຂໍ້ຈຳກັດການຊື້ຂາຍ ບໍ່ແມ່ນ logic ຂອງ API

ຖ້າລາຄາເຄື່ອນເກີນຂອບເຂດທີ່ຍອມຮັບ ຄຳສັ່ງປິດ position ອາດຖືກປະຕິເສດ.

---

### 4️⃣ ດຳເນີນການຊື້ຂາຍ

```python
result = await account.order_close(request)
```

ໃນຂັ້ນນີ້:

* ສົ່ງຄຳສັ່ງຊື້ຂາຍໄປຫາ server
* ພະຍາຍາມປິດ position ໃນລາຄາຕະຫຼາດ
* state ຂອງບັນຊີອາດປ່ຽນແປງ

ນີ້ແມ່ນ **ການດຳເນີນການທີ່ມີຜົນຕໍ່ການຊື້ຂາຍ**.

---

### 5️⃣ ກວດຜົນການດຳເນີນການ

```python
result.returned_code
```

return code ລະບຸຜົນຂອງການດຳເນີນການ:

* `10009` — ດຳເນີນການສຳເລັດ
* ຄ່າອື່ນ — ຄຳສັ່ງຖືກປະຕິເສດ

ນອກຈາກນີ້ຍັງຄືນຄຳອະທິບາຍເປັນຂໍ້ຄວາມກ່ຽວກັບສາເຫດທີ່ຖືກປະຕິເສດ.

ການກວດຜົນເປັນສ່ວນຈຳເປັນຂອງການໃຊ້ method ນີ້ໃຫ້ຖືກຕ້ອງ.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`order_close()`**:

* ສົ່ງຄຳສັ່ງປິດ position
* ພະຍາຍາມດຳເນີນການຢູ່ຝັ່ງ server
* ຄືນຜົນທາງເຕັກນິກ

**code ຂອງຜູ້ໃຊ້**:

* ເລືອກ position ທີ່ຈະປິດ
* ກຳນົດຂະໜາດທີ່ຈະປິດ
* ກຳນົດ slippage ທີ່ຍອມຮັບໄດ້
* ວິເຄາະຜົນລັບ
* ຕັດສິນໃຈຂັ້ນຕໍ່ໄປ

---

## ສະຫຼຸບ

ໃຊ້ method `order_close()` ສຳລັບ **ປິດ position ຢ່າງຈະແຈ້ງ ແລະຄວບຄຸມໄດ້**.

ຮູບແບບການໃຊ້ທີ່ຖືກຕ້ອງ:

> **ສ້າງ request → ສົ່ງ → ກວດຜົນ → ດຳເນີນການຕໍ່**

ນີ້ແມ່ນອົງປະກອບພື້ນຖານສຳລັບລະບົບຊື້ຂາຍອັດຕະໂນມັດ, ການຈັດການ risk ແລະກົນລະຍຸດອອກຈາກຕະຫຼາດ.
