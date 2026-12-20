## symbol_info_margin_rate — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີອ່ານ **ຂໍ້ກຳນົດ margin ຂອງ symbol ຊື້ຂາຍ** ໂດຍຂຶ້ນກັບທິດທາງການຊື້ຂາຍ ດ້ວຍ low-level asynchronous method `symbol_info_margin_rate()`.

ພາຣາມິເຕີຂອງ symbol ບາງຢ່າງບໍ່ຂຶ້ນກັບທິດທາງ (ຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ, Spread, swap ແລະອື່ນໆ), ແຕ່ຂໍ້ກຳນົດ margin ອາດ **ຕ່າງກັນລະຫວ່າງ BUY ແລະ SELL**.

ໃຊ້ method ນີ້ເມື່ອຕ້ອງການຮູ້ວ່າ:

* ຕ້ອງໃຊ້ margin ເທົ່າໃດເພື່ອເປີດ position
* ເງື່ອນໄຂການຊື້ ແລະຂາຍຄືກັນຫຼືບໍ່
* ປະເພດບັນຊີ ຫຼືສິນຊັບມີຜົນຕໍ່ການຄຳນວນ margin ແນວໃດ

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະຕ້ອງເອີ້ນດ້ວຍ `await`
* `symbol` — ຊື່ symbol ຊື້ຂາຍ (ຕົວຢ່າງ `"XAUUSD"`)
* `order_type` ລະບຸທິດທາງການຊື້ຂາຍ (`BUY`, `SELL` ແລະອື່ນໆ)
* `deadline` ແລະ `cancellation_event` ໃຊ້ຄວບຄຸມເວລາເຮັດວຽກ
* method ຄືນ object ທີ່ມີຄ່າຕົວຄູນ margin

---

## 🧩 ຕົວຢ່າງ code — ປຽບທຽບ margin ສຳລັບ BUY ແລະ SELL

```python
# ອ່ານອັດຕາ margin ສຳລັບ BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# ອ່ານອັດຕາ margin ສຳລັບ SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"ອັດຕາ margin ຂອງ XAUUSD:")
print(f"  BUY  - ເບື້ອງຕົ້ນ: {buy_rates.initial_margin_rate}, ຮັກສາລະດັບ: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - ເບື້ອງຕົ້ນ: {sell_rates.initial_margin_rate}, ຮັກສາລະດັບ: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  ອັດຕາ margin ຄືກັນທັງສອງທິດທາງ (ບັນຊີແບບ hedge)")
else:
    print("  ອັດຕາ margin ຕ່າງກັນ (ກວດປະເພດບັນຊີ)")
```

ໃນຕົວຢ່າງນີ້ ເອີ້ນ method ສອງຄັ້ງສຳລັບ symbol ເດີມ ແຕ່ໃຊ້ທິດທາງການຊື້ຂາຍຕ່າງກັນ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ request ພາຣາມິເຕີ margin ສຳລັບ BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

ໃນຂັ້ນນີ້:

* ເຮັດ asynchronous call ໜຶ່ງຄັ້ງ
* ສົ່ງຊື່ symbol ແລະ order type BUY ໄປຫາ terminal
* ຄືນ object ທີ່ມີພາຣາມິເຕີ margin ສຳລັບການຊື້

object ທີ່ຄືນມາມີຄ່າຕົວຄູນທີ່ terminal ໃຊ້ຄຳນວນ margin ສຳລັບ position BUY.

---

### 2️⃣ request ພາຣາມິເຕີ margin ສຳລັບ SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

ເອີ້ນ method ອີກຄັ້ງ:

* symbol ເດີມ
* method ເດີມ
* ທິດທາງການຊື້ຂາຍຕ່າງກັນ

ຜົນທີ່ໄດ້ແມ່ນ object ທີສອງທີ່ມີພາຣາມິເຕີ margin ສຳລັບ position SELL.

ແຕ່ລະ call:

* ເຮັດວຽກແຍກຈາກກັນ
* ໃຊ້ request ຄົນລະຄັ້ງ
* ຄືນຂໍ້ມູນສະເພາະທິດທາງທີ່ລະບຸ

---

### 3️⃣ ນຳຂໍ້ມູນທີ່ອ່ານມາໄປໃຊ້

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

object ທັງສອງ (`buy_rates` ແລະ `sell_rates`) ມີ field ຄືກັນ:

* `initial_margin_rate` — ຄ່າຕົວຄູນ margin ເບື້ອງຕົ້ນ
* `maintenance_margin_rate` — ຄ່າຕົວຄູນ margin ສຳລັບຮັກສາລະດັບ

ຄ່າເຫຼົ່ານີ້ເປັນຕົວເລກ ເຊິ່ງສາມາດ:

* ນຳມາປຽບທຽບ
* ບັນທຶກເປັນ log
* ນຳໄປໃຊ້ຄຳນວນຂອງທ່ານເອງ

---

### 4️⃣ ປຽບທຽບຂໍ້ກຳນົດ margin

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

ໃນຂັ້ນນີ້ logic ຂອງແອັບເລີ່ມເຮັດວຽກ.

ໃນຕົວຢ່າງນີ້ ປຽບທຽບ **margin ເບື້ອງຕົ້ນ** ຂອງ BUY ແລະ SELL:

* ຖ້າຄ່າເທົ່າກັນ — ເງື່ອນໄຂ margin ສອງທິດທາງຄືກັນ
* ຖ້າຄ່າຕ່າງກັນ — ຂໍ້ກຳນົດຂຶ້ນກັບທິດທາງການຊື້ຂາຍ

ການປຽບທຽບນີ້ບໍ່ແມ່ນໜ້າທີ່ຂອງ API. ເປັນການຕັດສິນໃຈໃນ code ຂອງຜູ້ໃຊ້.

---

### 5️⃣ ຕີຄວາມໝາຍຜົນທີ່ໄດ້

```python
print("ອັດຕາ margin ຄືກັນທັງສອງທິດທາງ (ບັນຊີ hedge)")
```

ຖ້າຄ່າກົງກັນ ໂດຍທົ່ວໄປອາດສະຫຼຸບໄດ້ວ່າ:

* ບັນຊີເຮັດວຽກໃນ hedge mode
* ຂໍ້ກຳນົດ margin ຂອງ BUY ແລະ SELL ຄືກັນ

---

```python
print("ອັດຕາ margin ຕ່າງກັນ (ກວດປະເພດບັນຊີ)")
```

ຖ້າຄ່າຕ່າງກັນ:

* margin ຂຶ້ນກັບທິດທາງຂອງ position
* ອາດກ່ຽວກັບປະເພດບັນຊີ ຫຼືສິນຊັບ

code ບໍ່ສົມມຸດເຫດຜົນໃດໆ, ພຽງແຕ່ບັນທຶກວ່າຄ່າຕ່າງກັນ.

---

## ສະຫຼຸບ

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_info_margin_rate()` ເພື່ອອ່ານ ແລະປຽບທຽບຂໍ້ກຳນົດ margin ຂອງ symbol ໜຶ່ງລາຍການ ສຳລັບທິດທາງການຊື້ຂາຍທີ່ຕ່າງກັນ.

method ຄືນຄ່າຕົວຄູນ margin ສຳລັບ symbol ແລະ order type ທີ່ລະບຸ. ສ່ວນ logic ວິເຄາະ ແລະຕີຄວາມໝາຍຈະຢູ່ໃນ code ທີ່ເອີ້ນ method.
