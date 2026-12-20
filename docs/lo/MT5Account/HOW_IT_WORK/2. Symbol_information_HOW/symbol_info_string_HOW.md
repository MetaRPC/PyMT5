## symbol_info_string — ວິທີເຮັດວຽກ (SYMBOL_PATH)

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `symbol_info_string()` ເພື່ອອ່ານ property ປະເພດ string ຂອງ symbol ແລະແຍກວິເຄາະຄ່ານັ້ນໃນ code ຂອງແອັບ.

ຕົວຢ່າງນີ້ໃຊ້ property `SYMBOL_PATH` ເຊິ່ງລະບຸຕຳແໜ່ງຂອງ symbol ໃນລຳດັບຊັ້ນ Market Watch ຂອງ terminal MetaTrader.

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* `symbol` — ຊື່ symbol ຊື້ຂາຍ
* `property` ລະບຸວ່າຈະອ່ານ string property ໃດຂອງ symbol
* method ຄືນ object ທີ່ມີຄ່າຂອງ string property

---

## 🧩 ຕົວຢ່າງ code — ອ່ານ ແລະແຍກ symbol path

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"ເສັ້ນທາງຂອງ symbol: {path}")
print(f"ລຳດັບກຸ່ມ: {' > '.join(folders)}")
```

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_info_string()` ເພື່ອອ່ານ symbol path ແລ້ວແຍກ string ອອກເປັນແຕ່ລະລະດັບ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ຂໍ string property ຂອງ symbol

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

ໃນຂັ້ນນີ້:

* ຈະເອີ້ນ asynchronous method ໜຶ່ງຄັ້ງ
* ສົ່ງຊື່ symbol ແລະປະເພດ string property ໄປຫາ terminal
* ໄດ້ຮັບ object ທີ່ມີ response ກັບຄືນມາ

method ນີ້ບໍ່ວິເຄາະຄ່າເອງ — ມັນພຽງແຕ່ຄືນ string ທີ່ກ່ຽວກັບ symbol ນັ້ນ.

---

### 2️⃣ ດຶງຄ່າອອກມາ

```python
path = result.value
```

ຄ່າທີ່ໄດ້ແມ່ນ:

* `result.value` — string ທົ່ວໄປຂອງ Python
* ຕົວຢ່າງຄ່າ:

```
Forex\\Majors\\EURUSD
```

ຫຼັງຈາກບັນທັດນີ້ ວຽກຂອງ API ສຳເລັດແລ້ວ ແລະຫຼັງຈາກນັ້ນຈະໃຊ້ສະເພາະຄ່າພາຍໃນເຄື່ອງ.

---

### 3️⃣ ແຍກ string ອອກເປັນລະດັບ

```python
folders = path.split("\\")
```

ຕົວຄັ່ນລະຫວ່າງລະດັບແມ່ນອັກສອນ `\\`.

ຜົນທີ່ໄດ້ແມ່ນລາຍການ string:

```python
["Forex", "Majors", "EURUSD"]
```

ການແຍກ string ທັງໝົດເຮັດຢູ່ໃນ code ຂອງຜູ້ໃຊ້.

---

### 4️⃣ ສະແດງຜົນໃຫ້ອ່ານງ່າຍ

```python
print(f"ລຳດັບກຸ່ມ: {' > '.join(folders)}")
```

ຂັ້ນຕອນນີ້ບໍ່ກ່ຽວກັບ API.

ມີໄວ້ສຳລັບ:

* ສະແດງລຳດັບຊັ້ນໃຫ້ເຫັນງ່າຍ
* debugging
* ສະແດງຜົນໃນ interface

---

## SYMBOL_PATH ໝາຍເຖິງຫຍັງ

`SYMBOL_PATH` ແມ່ນ string ທີ່ອະທິບາຍວ່າ **symbol ຢູ່ບ່ອນໃດໃນລຳດັບຊັ້ນ Market Watch** ຂອງ terminal MetaTrader.

ສ່ວນສຸດທ້າຍຂອງ path ແມ່ນຊື່ symbol ເອງສະເໝີ. ສ່ວນທີ່ຢູ່ກ່ອນໜ້າແມ່ນກຸ່ມທີ່ symbol ນັ້ນສະແດງຢູ່.

ຕົວຢ່າງ:

```
Forex\\Majors\\EURUSD
```

ໝາຍຄວາມວ່າ:

> symbol `EURUSD` ຢູ່ໃນກຸ່ມ `Majors` ເຊິ່ງຢູ່ໃນກຸ່ມ `Forex`

---

## ໝາຍເຫດສຳຄັນ

ໂຄງສ້າງຂອງ `SYMBOL_PATH`:

* ບໍ່ໄດ້ກຳນົດໃຫ້ເປັນມາດຕະຖານດຽວກັນ
* ອາດຕ່າງກັນໄປແຕ່ລະ broker
* ອາດມີຈຳນວນລະດັບບໍ່ເທົ່າກັນ

ດັ່ງນັ້ນ ຄວນໃຊ້ path ເປັນ **ຂໍ້ມູນປະກອບຄຳອະທິບາຍ** ແລະບໍ່ຄວນຖືເປັນຮູບແບບຕາຍຕົວ.

---

## ສະຫຼຸບ

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_info_string()` ເພື່ອອ່ານ string property ຂອງ symbol ແລະແຍກຄ່ານັ້ນໃນ code ຂອງແອັບ.

method ຄືນ string ໂດຍບໍ່ຕີຄວາມໝາຍໃຫ້. ສ່ວນ logic ສຳລັບວິເຄາະ ແລະນຳຄ່າໄປໃຊ້ແມ່ນຢູ່ຝັ່ງຜູ້ໃຊ້ທັງໝົດ.
