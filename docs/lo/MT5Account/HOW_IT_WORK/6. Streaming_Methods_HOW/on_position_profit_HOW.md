## on_position_profit — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ ສະຕຣີມ method ລະດັບຕ່ຳ `on_position_profit()` ເພື່ອ **ຕອບສະໜອງຕໍ່ການປ່ຽນແປງກຳໄລຂອງ position ທີ່ເປີດຢູ່ແບບ real-time** ແລະດຳເນີນການຊື້ຂາຍອັດຕະໂນມັດເມື່ອຕົງຕາມເງື່ອນໄຂທີ່ກຳນົດ.

ໃນກໍລະນີນີ້ ຈະສ້າງ take-profit ຕາມ logic ຂອງແອັບ:

> ຖ້າກຳໄລຂອງ position ເຖິງຄ່າທີ່ກຳນົດ — ຈະປິດ position ອັດຕະໂນມັດ.

ສຳຄັນ: ນີ້ **ບໍ່ແມ່ນ TP ທີ່ຕັ້ງໄວ້ຝັ່ງ server**, ແຕ່ເປັນ logic ຂອງຜູ້ໃຊ້ທີ່ສ້າງຂຶ້ນໂດຍອາໄສ update ສະຕຣີມ.

---

## ຊິກເນເຈີຂອງ method

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະຮັບຂໍ້ມູນຜ່ານ ສະຕຣີມ (`async for`)
* ເຮັດວຽກຕໍ່ເນື່ອງໄປຕາມເວລາ ບໍ່ແມ່ນ call ຄັ້ງດຽວ
* ຄືນ **ຂໍ້ມູນ update** ບໍ່ແມ່ນພາບລວມ state ທັງໝົດ
* ບໍ່ຕັດສິນໃຈຊື້ຂາຍໃຫ້

---

## 🧩 ຕົວຢ່າງ code — ປິດ position ອັດຕະໂນມັດເມື່ອກຳໄລເຖິງເປົ້າໝາຍ

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="TP ອັດຕະໂນມັດ"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] ປິດ position #{pos.ticket} ແລ້ວ")
            else:
                print(f"[FAILED] ລະຫັດ: {result.returned_code}")
                print(f"ລາຍລະອຽດ: {result.returned_code_description}")
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ສະໝັກຮັບ update ສະຕຣີມ ກຳໄລ

```python
async for update in account.on_position_profit(...):
```

ໃນຂັ້ນນີ້:

* ສ້າງການສະໝັກຮັບເພື່ອຮັບ update ກຳໄລ
* server ສົ່ງຂໍ້ມູນໃຫ້ເປັນໄລຍະ
* loop ເຮັດວຽກຕໍ່ໄປຈົນກວ່າຈະຢຸດຢ່າງຊັດເຈນ

ນີ້ແມ່ນ **ສະຕຣີມ** ບໍ່ແມ່ນ request ທົ່ວໄປ.

---

### 2️⃣ ໄລຍະຫ່າງລະຫວ່າງ update

```python
interval_ms=500
```

ພາຣາມິເຕີນີ້ກຳນົດ:

* ຄວາມຖີ່ທີ່ server ກວດຂໍ້ມູນ
* ຄວາມສົມດຸນລະຫວ່າງຄວາມໃໝ່ຂອງຂໍ້ມູນກັບພາລະຂອງລະບົບ

method ນີ້ບໍ່ໄດ້ເຮັດວຽກຕາມ "ເຫດການຕະຫຼາດ" ໂດຍກົງ, ແຕ່ເຮັດວຽກຕາມໄລຍະເວລາທີ່ກຳນົດ.

---

### 3️⃣ ຂ້າມ update ທີ່ວ່າງເປົ່າ

```python
ignore_empty=True
```

ເມື່ອເປີດໃຊ້ຄ່ານີ້:

* ຈະຂ້າມ frame ທີ່ບໍ່ມີການປ່ຽນແປງ
* code ຂອງຜູ້ໃຊ້ຈະໄດ້ຮັບສະເພາະເຫດການທີ່ມີຄວາມໝາຍ

ວິທີນີ້ຊ່ວຍໃຫ້ປະມວນຜົນງ່າຍຂຶ້ນ ແລະຫຼຸດຂໍ້ມູນລົບກວນ.

---

### 4️⃣ ເຮັດວຽກສະເພາະກັບ position ທີ່ປ່ຽນແປງ

```python
for pos in update.updated_positions:
```

ສຳຄັນ:

* ບໍ່ໄດ້ສົ່ງ position ທຸກລາຍການມາໃນແຕ່ລະ update
* ມີສະເພາະ position ທີ່ກຳໄລປ່ຽນແປງ
* ນີ້ແມ່ນຮູບແບບ event-driven ທົ່ວໄປ

---

### 5️⃣ ກວດເງື່ອນໄຂຂອງຜູ້ໃຊ້

```python
if pos.profit >= target_profit:
```

ຢູ່ບ່ອນນີ້ຈະເຮັດ **logic ທາງທຸລະກິດຂອງຜູ້ໃຊ້**:

* API ບໍ່ຮູ້ວ່າ target profit ແມ່ນຫຍັງ
* API ບໍ່ປຽບທຽບຄ່າໃຫ້
* API ພຽງແຕ່ລາຍງານຂໍ້ເທັດຈິງ

---

### 6️⃣ ເລີ່ມດຳເນີນການຊື້ຂາຍ

```python
result = await account.order_close(close_req)
```

ເມື່ອຕົງຕາມເງື່ອນໄຂ:

* ສົ່ງຄຳສັ່ງປິດ position
* state ຂອງບັນຊີອາດປ່ຽນແປງ
* ມີການດຳເນີນການຊື້ຂາຍຈິງ

---

### 7️⃣ ກວດຜົນການປິດ position

```python
if result.returned_code == 10009:
```

ເຖິງຈະເປັນການປິດອັດຕະໂນມັດກໍຕາມ:

* ຢ່າຖືວ່າສຳເລັດໂດຍອັດຕະໂນມັດ
* ຕ້ອງກວດຜົນ (code 10009 = ດຳເນີນການສຳເລັດ)
* server ອາດປະຕິເສດຄຳສັ່ງ

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`on_position_profit()`**:

* ສົ່ງ update ສະຕຣີມ ຂອງກຳໄລ
* ບໍ່ຕັດສິນໃຈໃຫ້
* ບໍ່ປິດ position

**`order_close()`**:

* ດຳເນີນການຊື້ຂາຍ
* ພະຍາຍາມປິດ position
* ຄືນຜົນລັບ

**code ຂອງຜູ້ໃຊ້**:

* ກຳນົດ target profit
* ຕັດສິນໃຈວ່າຈະປິດ position ຫຼືບໍ່
* ເຊື່ອມເຫດການກັບການດຳເນີນການ

---

## ຮູບແບບທາງສະຖາປັດຕະຍະກຳ

ຕົວຢ່າງນີ້ສາທິດຮູບແບບພື້ນຖານ:

> **ສະຕຣີມ → ເງື່ອນໄຂ → ການດຳເນີນການ**

ຫຼືໃນຮູບແບບຂອງ strategy ຊື້ຂາຍ:

> **ສັງເກດ → ກະຕຸ້ນ → ດຳເນີນການ**

---

## ສະຫຼຸບ

method `on_position_profit()` ອອກແບບມາສຳລັບ **ຄວບຄຸມສະຖານະ position ແບບຕອບສະໜອງຕໍ່ການປ່ຽນແປງ**.

ສາມາດນຳໄປສ້າງ strategy ຈັດການ position ຂອງຕົນເອງ ເຊັ່ນ:

* take-profit
* logic ແບບ trailing
* ປິດ position ຕາມ risk

ໂດຍທີ່ method ຍັງເປັນພຽງແຫຼ່ງຂໍ້ມູນ low-level ແລະບໍ່ໄດ້ຕັດສິນໃຈແທນຜູ້ໃຊ້.
