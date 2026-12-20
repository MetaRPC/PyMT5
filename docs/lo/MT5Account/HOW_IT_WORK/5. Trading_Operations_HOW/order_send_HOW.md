## order_send — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ low-level method `order_send()` ເພື່ອ **ສົ່ງ order ຊື້ຂາຍໄປຫາ server ຈິງ** ພ້ອມຈັດການຜົນລັບ ແລະ logic ສົ່ງຊ້ຳ.

method `order_send()` ເປັນຈຸດສຳຄັນຂອງຂັ້ນຕອນຊື້ຂາຍທັງໝົດ:

* ຄຳນວນ ແລະກວດສອບກ່ອນເອີ້ນ method ນີ້
* state ຂອງບັນຊີອາດປ່ຽນຫຼັງຈາກເອີ້ນ

ຂັ້ນຕອນນີ້ເຮັດໃຫ້ການຕັດສິນໃຈຊື້ຂາຍກາຍເປັນການດຳເນີນການຈິງ.

---

## ຊິກເນເຈີຂອງ method

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous
* ດຳເນີນການຊື້ຂາຍຈິງ
* ສົ່ງ order ໄປຫາ server
* ຄືນຜົນການດຳເນີນການ

---

## 🧩 ຕົວຢ່າງ code — ສົ່ງ order ຊ້ຳເມື່ອຈຳເປັນ

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order ທີ່ສົ່ງຊ້ຳ",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] ດຳເນີນການ order ສຳເລັດໃນຄັ້ງທີ {attempt}")
        print(f"deal: #{result.deal}, ລາຄາ: {result.price}")
        break
    else:
        print(f"[FAILED] ລະຫັດ: {result.returned_code}")
        print(f"ສາເຫດ: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ສ້າງ trade request

```python
request = OrderSendRequest(...)
```

ໃນຂັ້ນນີ້:

* ສ້າງ order ຊື້ຂາຍທີ່ມີຂໍ້ມູນຄົບຖ້ວນ
* ລະບຸພາຣາມິເຕີທີ່ຈຳເປັນທັງໝົດ
* request ອະທິບາຍລາຍການຊື້ຂາຍທີ່ຈະດຳເນີນການໄດ້ຄົບຖ້ວນ

ນີ້ແມ່ນ object ດຽວກັບທີ່ໃຊ້ໃນການຊື້ຂາຍຈິງ.

---

### 2️⃣ ສົ່ງ order ໄປຫາ server

```python
result = await account.order_send(request)
```

ໃນແຕ່ລະ call:

* ສົ່ງ request ໄປຫາ server ຊື້ຂາຍ
* server ພະຍາຍາມດຳເນີນການຕາມ order
* ຄືນຜົນການດຳເນີນການ

ສຳຄັນ: ການທີ່ບໍ່ເກີດ exception **ບໍ່ໄດ້ໝາຍຄວາມວ່າດຳເນີນການສຳເລັດ**.

---

### 3️⃣ ກວດຜົນການດຳເນີນການ

```python
result.returned_code
```

return code ລະບຸຜົນຂອງການດຳເນີນການ:

* `10009` — ດຳເນີນການ order ສຳເລັດ
* ຄ່າອື່ນ — ຄຳສັ່ງຖືກປະຕິເສດ

server ຍັງຄືນຂໍ້ມູນຕໍ່ໄປນີ້:

* ເລກ deal (`deal`)
* ລາຄາທີ່ execute (`price`)
* ຄຳອະທິບາຍເຫດຜົນທີ່ຖືກປະຕິເສດ

---

### 4️⃣ logic ສຳລັບສົ່ງຊ້ຳ

```python
for attempt in range(...)
```

logic ສຳລັບສົ່ງຊ້ຳຖືກຂຽນ **ທັງໝົດໃນ code ຂອງຜູ້ໃຊ້**:

* API ບໍ່ສົ່ງ order ຊ້ຳໃຫ້ອັດຕະໂນມັດ
* ຜູ້ໃຊ້ກຳນົດເອງວ່າຈະລອງຈັກຄັ້ງ
* ມີໄລຍະພັກລະຫວ່າງການລອງແຕ່ລະຄັ້ງ

ວິທີນີ້ຊ່ວຍປັບການເຮັດວຽກໃຫ້ເໝາະກັບສະພາບຕະຫຼາດທີ່ປ່ຽນແປງ.

---

### 5️⃣ ຈົບ loop

loop ຈະຢຸດ:

* ເມື່ອດຳເນີນການ order ສຳເລັດ
* ຫຼືເມື່ອລອງຄົບທຸກຄັ້ງແລ້ວ

ທັງສອງກໍລະນີ code ຂອງຜູ້ໃຊ້ຈະຮູ້ຜົນຂອງການດຳເນີນການຢ່າງຊັດເຈນ.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`order_send()`**:

* ສົ່ງ order ຊື້ຂາຍ
* ພະຍາຍາມ execute order ຢູ່ຝັ່ງ server
* ຄືນຜົນທາງເຕັກນິກ
* ບໍ່ຮັບປະກັນວ່າຈະສຳເລັດ
* ບໍ່ສົ່ງຊ້ຳໃຫ້

**code ຂອງຜູ້ໃຊ້**:

* ກຳນົດການຕັດສິນໃຈຊື້ຂາຍ
* ວາງແຜນການສົ່ງຊ້ຳ
* ວິເຄາະຜົນລັບ
* ຈັດການ risk ຈາກການສົ່ງ request ຊ້ຳ

---

## ສະຫຼຸບ

method `order_send()` ເປັນຂັ້ນຕອນສຸດທ້າຍຂອງການຊື້ຂາຍ:

> **ຄຳນວນ → ກວດສອບ → ສົ່ງ → ຮັບຜົນ**

ການໃຊ້ງານຢ່າງຖືກຕ້ອງຄວນລວມເຖິງ:

* ກວດ `returned_code`
* ຈັດການກໍລະນີທີ່ຖືກປະຕິເສດ
* ຄວບຄຸມຈຳນວນຄັ້ງທີ່ສົ່ງຊ້ຳຢ່າງຮອບຄອບ

ວິທີນີ້ຊ່ວຍໃຫ້ລະບົບຊື້ຂາຍທົນທານ ແລະຄາດເດົາຜົນໄດ້ໃນສະພາບຕະຫຼາດຈິງ.
