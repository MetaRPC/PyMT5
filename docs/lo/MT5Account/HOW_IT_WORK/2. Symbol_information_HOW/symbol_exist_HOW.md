## symbol_exist — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີກວດວ່າ **ມີ symbol ຊື້ຂາຍຢູ່ໃນ terminal ຫຼືບໍ່** ໂດຍໃຊ້ low-level asynchronous method `symbol_exist()`.

ໃຊ້ method ນີ້ເພື່ອກວດຂໍ້ມູນຂາເຂົ້າຂັ້ນພື້ນຖານ: ກ່ອນສະໝັກຮັບຂໍ້ມູນ, ກ່ອນຊື້ຂາຍ ຫຼືກ່ອນອ່ານພາຣາມິເຕີຂອງ symbol.

method ນີ້ຕອບພຽງຄຳຖາມດຽວ:

> *terminal ຮູ້ຈັກ symbol ຊື່ນີ້ຫຼືບໍ່?*

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະຕ້ອງເອີ້ນດ້ວຍ `await`
* `symbol` — ຊື່ symbol ໃນຮູບແບບ string (ຕົວຢ່າງ `"EURUSD"`)
* `deadline` ແລະ `cancellation_event` ໃຊ້ຄວບຄຸມເວລາເຮັດວຽກ
* method ຄືນ object ທີ່ບອກວ່າມີ symbol ນັ້ນຫຼືບໍ່

---

## 🧩 ຕົວຢ່າງ code — ກວດຫຼາຍ symbol

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'ມີ symbol' if exists else 'ບໍ່ພົບ'}")

    return results
```

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_exist()` ເພື່ອກວດ symbol ໃນລາຍການຕາມລຳດັບ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ໄລ່ກວດລາຍການ symbol

```python
for symbol in symbols:
```

function ວົນຜ່ານລາຍການ string ເຊິ່ງແຕ່ລະຄ່າແມ່ນຊື່ symbol ຊື້ຂາຍ.

ການກວດເຮັດແບບ **ຕາມລຳດັບ**, ແຍກກວດເທື່ອລະ symbol.

---

### 2️⃣ ກວດວ່າມີ symbol ຫຼືບໍ່

```python
data = await account.symbol_exist(symbol=symbol)
```

ໃນຂັ້ນນີ້ ເຮັດ asynchronous call ໜຶ່ງຄັ້ງ.

* ສົ່ງຊື່ symbol ເຂົ້າ method
* terminal ກວດວ່າຮູ້ຈັກ symbol ນັ້ນຫຼືບໍ່
* ຄືນຜົນກັບເປັນ response object

ຖ້າບໍ່ພົບ symbol method ຈະບໍ່ throw error. ຂໍ້ມູນນີ້ຈະຢູ່ໃນ response ທີ່ຄືນມາ.

---

### 3️⃣ ອ່ານຜົນການກວດ

```python
results[symbol] = data.exists
```

response object ມີ field `exists`.

* `True` — ມີ symbol
* `False` — ບໍ່ພົບ symbol

ບັນທຶກພຽງຜົນນີ້ລົງໃນ dictionary, ໂດຍບໍ່ເກັບຂໍ້ມູນອື່ນຂອງ symbol.

---

### 4️⃣ ປະມວນຜົນຜົນການກວດ

```python
for symbol, exists in results.items():
```

ເມື່ອກວດຄົບທຸກລາຍການແລ້ວ ຈຶ່ງປະມວນຜົນທີ່ໄດ້ແຍກຕ່າງຫາກ.

ວິທີນີ້ຊ່ວຍໃຫ້:

* ເກັບຂໍ້ມູນໃຫ້ຄົບກ່ອນ
* ແລ້ວຈຶ່ງຕັດສິນໃຈ ຫຼືສະແດງຂໍ້ມູນ

---

### 5️⃣ ສະແດງຂໍ້ມູນ

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'ມີຢູ່' if exists else 'ບໍ່ພົບ'}")
```

ຂັ້ນນີ້ໃຊ້ logic ປົກກະຕິຂອງແອັບ:

* ສ້າງ status ທີ່ຄົນອ່ານເຂົ້າໃຈງ່າຍ
* ສະແດງຊື່ symbol ແລະຜົນການກວດ

code ສ່ວນນີ້ບໍ່ປ່ຽນຜົນການກວດ, ແຕ່ຊ່ວຍໃຫ້ເບິ່ງຜົນໄດ້ສະດວກຂຶ້ນ.

---

## ສະຫຼຸບ

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_exist()` ເປັນວິທີງ່າຍໆໃນການກວດຄວາມຖືກຕ້ອງຂອງຊື່ symbol.

ເອີ້ນ method ແຍກສຳລັບແຕ່ລະ symbol. method ຄືນຂໍ້ມູນວ່າມີ symbol ນັ້ນຫຼືບໍ່, ສ່ວນ logic ປະມວນຜົນທັງໝົດຢູ່ໃນ code ທີ່ເອີ້ນ method.
