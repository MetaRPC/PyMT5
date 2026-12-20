## symbol_info_integer — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີອ່ານ **property integer ຂອງ symbol ຊື້ຂາຍ** ໂດຍໃຊ້ low-level asynchronous method `symbol_info_integer()`.

ໃຊ້ method ນີ້ເພື່ອອ່ານພາຣາມິເຕີຂອງ symbol ທີ່ MetaTrader ເກັບເປັນ integer: ຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ, Spread, ໂໝດຊື້ຂາຍ ແລະຄຸນລັກສະນະຕົວເລກອື່ນໆ.

ແຕ່ລະຄັ້ງທີ່ເອີ້ນ method ຈະ request **property integer ສະເພາະໜຶ່ງຄ່າຂອງ symbol ໜຶ່ງລາຍການ**.

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະຕ້ອງເອີ້ນດ້ວຍ `await`
* `symbol` — ຊື່ symbol ຊື້ຂາຍ (ຕົວຢ່າງ `"EURUSD"`)
* `property` ລະບຸວ່າຈະອ່ານ **property integer ລາຍການໃດຂອງ symbol**
* `deadline` ແລະ `cancellation_event` ໃຊ້ຄວບຄຸມເວລາເຮັດວຽກ
* method ຄືນ object ທີ່ມີຄ່າ property integer

---

## 🧩 ຕົວຢ່າງ code — ອ່ານຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ ແລະ Spread

```python
# ອ່ານຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"ຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ: {result.value}")

# ອ່ານ Spread ເປັນ point
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} point")
```

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_info_integer()` ເພື່ອອ່ານພາຣາມິເຕີທີ່ມີຜົນໂດຍກົງຕໍ່ການຄຳນວນລາຄາ ແລະເງື່ອນໄຂການຊື້ຂາຍຂອງ symbol.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ request ຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

ໃນຂັ້ນນີ້ ເຮັດ asynchronous call ໜຶ່ງຄັ້ງ.

* ສົ່ງຊື່ symbol ເຂົ້າ method
* argument ທີສອງລະບຸປະເພດ property integer (`SYMBOL_DIGITS`)
* terminal ຄືນ response object ທີ່ມີຜົນການອ່ານ

ຄ່າຕົວເລກຢູ່ໃນ field `result.value`.

---

### 2️⃣ ນຳຄ່າທີ່ອ່ານມາໄປໃຊ້

```python
print(f"ຈຳນວນຫຼັກທົດສະນິຍົມ: {result.value}")
```

* `result.value` — ຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ
* ປະເພດຄ່າ — `int`
* ນຳຄ່ານີ້ໄປໃຊ້ຄຳນວນລາຄາໄດ້ໂດຍກົງ

ຂັ້ນນີ້ບໍ່ມີການເອີ້ນ API ເພີ່ມ.

---

### 3️⃣ request ຄ່າ Spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

ເອີ້ນ method ອີກຄັ້ງສຳລັບ symbol ເດີມ ແຕ່ໃຊ້ property ອື່ນ.

ຂໍ້ຄວນຈື່:

* ແຕ່ລະ call ອ່ານ **property ພຽງໜຶ່ງຄ່າ**
* ຄ່າບໍ່ໄດ້ຖືກ cache ໄວ້ອັດຕະໂນມັດ
* ແຕ່ລະ property ຕ້ອງໃຊ້ call ແຍກກັນ

---

### 4️⃣ ນຳຄ່າ Spread ໄປໃຊ້

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — Spread ເປັນ point
* ຄ່ານີ້ເປັນ integer
* ນຳໄປໃຊ້ໂດຍກົງ ໂດຍບໍ່ຕ້ອງແປງຄ່າ

---

## ສະຫຼຸບ

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_info_integer()` ເປັນແຫຼ່ງອ່ານພາຣາມິເຕີ integer ຂອງ symbol ຊື້ຂາຍ.

ເອີ້ນ method ແຍກສຳລັບແຕ່ລະ property ທີ່ຕ້ອງການອ່ານ. logic ສຳລັບນຳຄ່າເຫຼົ່ານັ້ນໄປໃຊ້ຢູ່ໃນ code ທີ່ເອີ້ນ method.
