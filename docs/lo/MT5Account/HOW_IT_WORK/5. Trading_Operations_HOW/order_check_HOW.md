## order_check — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ low-level method `order_check()` ເພື່ອ **ກວດວ່າສາມາດດຳເນີນການຕາມ trade request ໄດ້ຫຼືບໍ່** ກ່ອນສົ່ງ request ໄປຫາ server ຈິງ.

ໃຊ້ method ນີ້ໃນຂັ້ນ *ກວດສອບກ່ອນຊື້ຂາຍ* ເພື່ອຕອບຄຳຖາມສຳຄັນວ່າ:

> "ພາຍໃຕ້ເງື່ອນໄຂປັດຈຸບັນ server ຈະຮັບຄຳສັ່ງຊື້ຂາຍແບບນີ້ຫຼືບໍ່?"

ສຳຄັນ: `order_check()` **ບໍ່ໄດ້ເປີດການຊື້ຂາຍ** ແລະ **ບໍ່ປ່ຽນ state ຂອງບັນຊີ**. ໃຊ້ method ນີ້ສະເພາະກວດສອບເທົ່ານັ້ນ.

---

## ຊິກເນເຈີຂອງ method

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous
* ຮັບ trade request ທີ່ມີພາຣາມິເຕີເກືອບຄົບຖ້ວນ
* ກວດສອບຢູ່ຝັ່ງ server
* ບໍ່ສ້າງ order ແລະບໍ່ຈອງເງິນໄວ້

---

## 🧩 ຕົວຢ່າງ code — ກວດຫຼາຍຂະໜາດຊື້ຂາຍ

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("ກຳລັງກວດຂະໜາດຊື້ຂາຍສຳລັບ EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"ວົງເງິນຄົງເຫຼືອ: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ວົນກວດຂະໜາດຊື້ຂາຍທີ່ເປັນໄປໄດ້

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

ໃນຂັ້ນນີ້ code ຂອງຜູ້ໃຊ້:

* ກຳນົດຂະໜາດ position ທີ່ອາດເປັນໄປໄດ້
* ຍັງບໍ່ຮູ້ລ່ວງໜ້າວ່າຂະໜາດໃດຈະຜ່ານ
* ໃຊ້ `order_check()` ເປັນເຄື່ອງມືກວດ

---

### 2️⃣ ສ້າງ trade request

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

ສິ່ງສຳຄັນ:

* ໂຄງສ້າງ request ຄ້າຍກັບ order ທີ່ຈະສົ່ງຈິງ
* ກຳນົດພາຣາມິເຕີສຳຄັນທັງໝົດ
* ນີ້ແມ່ນລາຍການທີ່ *ວາງແຜນໄວ້* ບໍ່ແມ່ນການຊື້ຂາຍຈິງ

---

### 3️⃣ ກວດ order ຢູ່ຝັ່ງ server

```python
result = await account.order_check(request)
```

ໃນຂັ້ນນີ້ server ຈະກວດສອບ:

* ຄວາມຖືກຕ້ອງຂອງພາຣາມິເຕີ
* ວົງເງິນວ່າພຽງພໍຫຼືບໍ່
* ຂໍ້ຈຳກັດການຊື້ຂາຍຂອງ broker
* ເງື່ອນໄຂຕະຫຼາດປັດຈຸບັນ
* ຄວາມເປັນໄປໄດ້ໃນການ execute (ວິທີ fill ແລະ deviation)

ບໍ່ມີການປ່ຽນ state ຂອງບັນຊີ.

---

### 4️⃣ ວິເຄາະຜົນການກວດ

```python
result.mql_trade_check_result.returned_code
```

ການແປຜົນ:

* `0` — ສາມາດ execute order ໄດ້
* ຄ່າອື່ນທີ່ບໍ່ແມ່ນສູນ — order ຈະຖືກປະຕິເສດ

ຂໍ້ມູນອື່ນທີ່ຄືນມາປະກອບມີ:

* margin ທີ່ຄຳນວນໄດ້
* free margin ຫຼັງຈາກລາຍການຊື້ຂາຍ
* ຂໍ້ຄວາມອະທິບາຍສາເຫດທີ່ຖືກປະຕິເສດ

---

### 5️⃣ ຫາຊ່ວງຂະໜາດຊື້ຂາຍທີ່ຜ່ານ

ເມື່ອວົນກວດຂະໜາດຊື້ຂາຍຫຼາຍຄ່າ code ຂອງຜູ້ໃຊ້ຈະ:

* ຊອກຫາຂະໜາດສູງສຸດທີ່ຜ່ານ
* ເຫັນວ່າເລີ່ມຖືກປະຕິເສດຈາກຈຸດໃດ
* ຮູ້ສາເຫດທີ່ແນ່ນອນຂອງຂໍ້ຈຳກັດ

ນີ້ແມ່ນຂັ້ນສຸດທ້າຍກ່ອນຊື້ຂາຍຈິງ.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`order_check()`**:

* ກວດ trade request ຢູ່ຝັ່ງ server
* ຄືນຜົນການກວດທາງເຕັກນິກ
* ບໍ່ຕັດສິນໃຈຊື້ຂາຍໃຫ້

**code ຂອງຜູ້ໃຊ້**:

* ກຳນົດພາຣາມິເຕີການຊື້ຂາຍ
* ວົນກວດຂະໜາດຊື້ຂາຍ
* ແປຜົນທີ່ໄດ້
* ຕັດສິນໃຈວ່າຈະສົ່ງ order ຫຼືບໍ່

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຂັ້ນຕອນປອດໄພຂັ້ນສຸດທ້າຍກ່ອນຊື້ຂາຍ:

> **ກວດວ່າສາມາດ execute ໄດ້ຫຼືບໍ່ → ວິເຄາະຜົນ → ຕັດສິນໃຈ**

ອອກແບບ `order_check()` ມາເພື່ອກວດສອບກ່ອນຊື້ຂາຍຢ່າງເຂັ້ມງວດ ແລະຄວນໃຊ້ **ກ່ອນ `order_send()`**, ໂດຍສະເພາະເມື່ອເລືອກຂະໜາດ position ແບບ dynamic ແລະໃນການຊື້ຂາຍອັດຕະໂນມັດ.
