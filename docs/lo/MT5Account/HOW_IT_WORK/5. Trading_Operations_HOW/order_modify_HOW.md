## order_modify — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ low-level method `order_modify()` ເພື່ອ **ແກ້ໄຂພາຣາມິເຕີຂອງ order ທີ່ມີຢູ່ແລ້ວ**, ໂດຍສະເພາະ — **ປ່ຽນລາຄາເຂົ້າຂອງ pending order**.

ຄວນເຂົ້າໃຈວ່າ:

* order **ຖືກສ້າງໄວ້ແລ້ວ**
* ມີ `ticket` ຂອງມັນແລ້ວ
* method ນີ້ **ບໍ່ສ້າງ order ໃໝ່**
* method ນີ້ **ບໍ່ເປີດ position**

ໃຊ້ method ນີ້ເມື່ອຕ້ອງການປັບ order ທີ່ສົ່ງໄວ້ກ່ອນແລ້ວໃຫ້ເໝາະກັບສະພາບຕະຫຼາດປັດຈຸບັນ.

---

## ຊິກເນເຈີຂອງ method

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous
* ດຳເນີນການຊື້ຂາຍຈິງ
* ແກ້ໄຂ order ທີ່ມີຢູ່ແລ້ວໂດຍອ້າງອີງ `ticket`
* ປ່ຽນ **ສະເພາະພາຣາມິເຕີທີ່ລະບຸໄວ້ຢ່າງຊັດເຈນ**

---

## 🧩 ຕົວຢ່າງ code — ປ່ຽນລາຄາຂອງ pending order

```python
# ອ່ານລາຄາປັດຈຸບັນຂອງ instrument
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# ຄຳນວນລາຄາໃໝ່ (ຕ່ຳກວ່າຕະຫຼາດ 15 pip)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# ສ້າງ request ສຳລັບແກ້ໄຂ order
request = OrderModifyRequest(
    ticket=789012,      # ticket ຂອງ pending order ທີ່ມີຢູ່ແລ້ວ
    stop_loss=0,        # ບໍ່ປ່ຽນ SL
    take_profit=0,      # ບໍ່ປ່ຽນ TP
    price=new_price     # ລາຄາເຂົ້າໃໝ່
)

result = await account.order_modify(request)
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ອ່ານລາຄາຕະຫຼາດປັດຈຸບັນ

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

ໃນຂັ້ນນີ້:

* ຂໍ tick ລ່າສຸດຂອງ symbol
* ໃຊ້ລາຄາ Bid ປັດຈຸບັນ
* API ຄືນສະເພາະຂໍ້ມູນຕະຫຼາດ ໂດຍບໍ່ໃຫ້ logic ການຊື້ຂາຍ

ນຳລາຄານີ້ໄປໃຊ້ເປັນຖານສຳລັບຄຳນວນລາຄາ order ໃໝ່.

---

### 2️⃣ ຄຳນວນລາຄາໃໝ່ສຳລັບ pending order

```python
new_price = current_bid - (15 * pip_size)
```

ນີ້ແມ່ນ logic ການຊື້ຂາຍຂອງຜູ້ໃຊ້:

* ປັບລາຄາ order ໃຫ້ຕ່ຳກວ່າລາຄາປັດຈຸບັນ
* ເປັນຮູບແບບທົ່ວໄປສຳລັບ BUY LIMIT
* strategy ເປັນຜູ້ກຳນົດໄລຍະຫ່າງ (15 pip)

API ບໍ່ໄດ້ເຂົ້າມາຈັດການຂັ້ນຕອນນີ້.

---

### 3️⃣ ສ້າງ OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

ຂໍ້ຄວນຮູ້:

* `ticket` — ລະຫັດອ້າງອີງຂອງ order ທີ່ຈະແກ້ໄຂ
* **ປ່ຽນສະເພາະພາຣາມິເຕີ `price`**
* ລະບຸຊັດເຈນວ່າບໍ່ປ່ຽນຄ່າ SL ແລະ TP

method `order_modify()` ບໍ່ໄດ້ຄາດເດົາ ຫຼືປ່ຽນພາຣາມິເຕີທີ່ບໍ່ໄດ້ສົ່ງມາ.

---

### 4️⃣ ສົ່ງຄຳສັ່ງແກ້ໄຂ

```python
result = await account.order_modify(request)
```

ໃນຂັ້ນນີ້:

* ສົ່ງຄຳສັ່ງຊື້ຂາຍໄປຫາ server
* server ກວດວ່າລາຄາໃໝ່ຖືກຕ້ອງຫຼືບໍ່
* ຄຳນຶງເຖິງຂໍ້ຈຳກັດຂອງ broker ແລະກົດການຊື້ຂາຍ

order ຈະຖືກແກ້ໄຂ ຫຼືຄຳສັ່ງຈະຖືກປະຕິເສດ.

---

### 5️⃣ ຜົນການດຳເນີນການ

response ມີ:

* code ຜົນການດຳເນີນການ
* ຄຳອະທິບາຍຜົນລັບ
* ຂໍ້ມູນ order ທີ່ອັບເດດແລ້ວ

code ຂອງຜູ້ໃຊ້ **ຕ້ອງກວດຜົນລັບ**.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`order_modify()`**:

* ຮັບ request ສຳລັບແກ້ໄຂ order
* ພະຍາຍາມນຳການປ່ຽນແປງໄປໃຊ້ຢູ່ຝັ່ງ server
* ຄືນຜົນທາງເຕັກນິກ
* ບໍ່ຄຳນວນ logic ການຊື້ຂາຍ

**code ຂອງຜູ້ໃຊ້**:

* ຕັດສິນວ່າຈະປ່ຽນ order ເມື່ອໃດ ແລະຍ້ອນຫຍັງ
* ຄຳນວນລາຄາໃໝ່
* ເລືອກພາຣາມິເຕີທີ່ຈະແກ້ໄຂ
* ວິເຄາະຜົນການດຳເນີນການ

---

## ສະຫຼຸບ

ໃຊ້ method `order_modify()` ສຳລັບ **ແກ້ໄຂພາຣາມິເຕີຂອງ order ທີ່ມີຢູ່ແລ້ວຢ່າງເຈາະຈົງ**.

ຮູບແບບການໃຊ້ທີ່ຖືກຕ້ອງ:

> **ອ່ານຂໍ້ມູນຕະຫຼາດ → ຄຳນວນພາຣາມິເຕີໃໝ່ → ສົ່ງຄຳສັ່ງແກ້ໄຂ → ກວດຜົນ**

method ນີ້ເປັນເຄື່ອງມືສຳຄັນສຳລັບຈັດການ pending order ແບບ dynamic ໃນ strategy ຊື້ຂາຍອັດຕະໂນມັດ.
