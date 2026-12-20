## symbol_select — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `symbol_select()` ເພື່ອ **ຈັດການ symbol ໃນ Market Watch** — ເພີ່ມ ຫຼືເອົາ symbol ອອກ.

ຕົວຢ່າງນີ້ເຮັດວຽກຈິງໂດຍລຶບ symbol ທຸກລາຍການອອກຈາກ Market Watch ຍົກເວັ້ນລາຍຊື່ທີ່ກຳນົດໄວ້.

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* `symbol` — ຊື່ symbol ຊື້ຂາຍ
* `select=True` ເພີ່ມ symbol ເຂົ້າໃນ Market Watch
* `select=False` ເອົາ symbol ອອກຈາກ Market Watch
* method ຄືນຜົນການເຮັດວຽກ

---

## 🧩 ຕົວຢ່າງ code — ຈັດລະບຽບ Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"ເອົາອອກແລ້ວ: {symbol}")

    print(f"ເອົາ symbol {len(removed)} ລາຍການອອກຈາກ Market Watch ແລ້ວ")
    return removed
```

ຕົວຢ່າງນີ້ສາທິດການໃຊ້ `symbol_select()` ເພື່ອຈັດການລາຍຊື່ symbol ທີ່ສະແດງໃນ Market Watch.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ອ່ານຈຳນວນ symbol ທີ່ເລືອກໄວ້

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

ໃນຂັ້ນນີ້:

* ຈະຂໍຈຳນວນ symbol ທີ່ຢູ່ໃນ Market Watch
* ນຳຄ່ານີ້ໄປໃຊ້ກຳນົດຂອບເຂດການວົນຜ່ານ

---

### 2️⃣ ວົນຜ່ານ symbol ຕາມ index

```python
for i in range(total):
```

code ຈະວົນຜ່ານ symbol ທຸກລາຍການທີ່ເພີ່ມໄວ້ໃນ Market Watch ຕາມລຳດັບ.

---

### 3️⃣ ອ່ານຊື່ symbol

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

ໃນຂັ້ນນີ້:

* ອ່ານຊື່ symbol ຕາມ index
* ໃຊ້ຊື່ນັ້ນຕັດສິນວ່າຈະເອົາອອກຫຼືບໍ່

---

### 4️⃣ ເອົາ symbol ອອກຈາກ Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

ຖ້າ symbol ບໍ່ຢູ່ໃນລາຍຊື່ `keep_symbols`:

* ຈະເອີ້ນ `symbol_select()` ໂດຍກຳນົດ `select=False`
* ສົ່ງຄຳສັ່ງໄປຫາ terminal ເພື່ອເອົາ symbol ອອກຈາກ Market Watch

---

### 5️⃣ ກວດຜົນການເຮັດວຽກ

```python
if data.success:
```

method ຄືນ object ທີ່ມີ flag `success`:

* `True` — ເຮັດວຽກສຳເລັດ
* `False` — ເຮັດວຽກບໍ່ສຳເລັດ

code ຂອງຜູ້ໃຊ້ເປັນຜູ້ຕັດສິນວິທີແປຜົນທີ່ໄດ້.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`symbol_select()`**:

* ເພີ່ມ ຫຼືເອົາ symbol ອອກຈາກ Market Watch
* ເຮັດວຽກສະເພາະຄຳສັ່ງໜຶ່ງຢ່າງ
* ຄືນຜົນການເຮັດວຽກ

**`cleanup_market_watch()`**:

* ກຳນົດວ່າຈະເກັບ symbol ໃດໄວ້
* ຈັດການການວົນຜ່ານລາຍຊື່
* ຕັດສິນໃຈວ່າຈະເອົາ symbol ໃດອອກ
* ລວບລວມຜົນການເຮັດວຽກ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບຈັດການ state ຜ່ານ API ລະດັບຕ່ຳ:

> **ອ່ານ state ປັດຈຸບັນ → ຕັດສິນໃຈ → ປ່ຽນ state → ກວດຜົນ**

method `symbol_select()` ເຮັດຄຳສັ່ງເພີ່ມ ຫຼືເອົາ symbol ອອກໜຶ່ງຢ່າງໃນແຕ່ລະຄັ້ງ. ສ່ວນ logic ສຳລັບຈັດການ Market Watch ທັງໝົດແມ່ນເຮັດໃນ code ຂອງຜູ້ໃຊ້.
