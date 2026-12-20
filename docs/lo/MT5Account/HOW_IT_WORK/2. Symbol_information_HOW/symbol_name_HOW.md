## symbol_name — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີອ່ານ **ຊື່ symbol ຊື້ຂາຍຕາມ index** ໂດຍໃຊ້ asynchronous method ລະດັບຕ່ຳ `symbol_name()` ແລະວິທີສ້າງລາຍການ symbol ພ້ອມຈັດການ error ຢ່າງປອດໄພ.

method `symbol_name()` ເຮັດວຽກງ່າຍໆ — ຄືນຊື່ symbol ຕາມ index ທີ່ລະບຸ. ແຕ່ໃນການໃຊ້ງານຈິງ ມັນເກືອບຈະຖືກໃຊ້ **ຄູ່ກັບ `symbols_total()`** ແລະຢູ່ພາຍໃນ loop.

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* `index` — index ຂອງ symbol (ເລີ່ມນັບຈາກ `0`)
* `selected` ລະບຸວ່າຈະເອົາລາຍຊື່ symbol ຈາກໃສ:

  * `True` — ສະເພາະ symbol ໃນ Market Watch
  * `False` — symbol ທັງໝົດທີ່ມີໃຫ້ໃຊ້
* method ຄືນ object ທີ່ມີຊື່ symbol

---

## 🧩 ຕົວຢ່າງ code — ອ່ານລາຍຊື່ symbol ຢ່າງປອດໄພ

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"ອ່ານ symbol ທີ່ index {i} ບໍ່ສຳເລັດ: {e}")
                continue

        print(f"ອ່ານ symbol ສຳເລັດ {len(symbols)} ຈາກທັງໝົດ {total} ລາຍການ")

    except Exception as e:
        print(f"ອ່ານຈຳນວນ symbol ບໍ່ສຳເລັດ: {e}")

    return symbols
```

ຕົວຢ່າງນີ້ສາທິດວິທີວົນຜ່ານລາຍຊື່ symbol ໂດຍໃຫ້ທົນຕໍ່ error ໄດ້.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ອ່ານຈຳນວນ symbol

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

ໃນຂັ້ນນີ້:

* ຈະເອີ້ນ low-level method ແຍກອີກຄັ້ງໜຶ່ງ
* server ຄືນຈຳນວນ symbol ທັງໝົດ
* ນຳຄ່ານີ້ໄປໃຊ້ກຳນົດຂອບເຂດຂອງ loop

ຖ້າບໍ່ມີຂັ້ນຕອນນີ້ ຈະໃຊ້ `symbol_name()` ໃຫ້ຖືກຕ້ອງບໍ່ໄດ້.

---

### 2️⃣ ວົນຜ່ານ index ຕ່າງໆ

```python
for i in range(total):
```

code ຈະວົນຜ່ານ index ທີ່ເປັນໄປໄດ້ທັງໝົດ:

* ແຕ່ລະ index ກົງກັບ symbol ໜຶ່ງລາຍການ
* ລຳດັບຂອງລາຍການກຳນົດໂດຍ server

index ບໍ່ແມ່ນຕົວລະບຸ symbol ທີ່ຄົງທີ່.

---

### 3️⃣ ອ່ານຊື່ symbol ຕາມ index

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

ໃນຂັ້ນນີ້:

* ຈະເອີ້ນ asynchronous method ໜຶ່ງຄັ້ງ
* server ຄືນຊື່ symbol ຕາມ index ທີ່ລະບຸ
* ອ່ານຊື່ໄດ້ຈາກ field `symbol_data.name`

method ນີ້ບໍ່ຄືນຂໍ້ມູນອື່ນເພີ່ມກ່ຽວກັບ symbol.

---

### 4️⃣ ຈັດການ error ພາຍໃນເຄື່ອງ

```python
except Exception as e:
    print(f"ອ່ານ symbol ທີ່ index {i} ບໍ່ສຳເລັດ: {e}")
    continue
```

ສ່ວນນີ້ມີ logic ປ້ອງກັນທີ່ສຳຄັນ:

* error ໃນການອ່ານ symbol ໜຶ່ງລາຍການຈະບໍ່ຢຸດຂັ້ນຕອນທັງໝົດ
* ຈະຂ້າມ index ທີ່ມີບັນຫາ
* loop ຈະເຮັດວຽກຕໍ່

ວິທີນີ້ສຳຄັນເປັນພິເສດເມື່ອຈັດການລາຍຊື່ symbol ຈຳນວນຫຼາຍ.

---

### 5️⃣ ຈັດການ error ໃນການອ່ານຈຳນວນ symbol

```python
except Exception as e:
    print(f"ອ່ານຈຳນວນ symbol ບໍ່ສຳເລັດ: {e}")
```

ຖ້າອ່ານຈຳນວນ symbol ທັງໝົດບໍ່ໄດ້:

* ຈະວົນຜ່ານລາຍຊື່ຕໍ່ບໍ່ໄດ້
* function ຈະຄືນລາຍຊື່ວ່າງເປົ່າ

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`symbol_name()`**:

* ຄືນຊື່ symbol ຕາມ index
* ບໍ່ຮູ້ຈຳນວນ symbol ທັງໝົດ
* ບໍ່ຈັດການການວົນຜ່ານລາຍຊື່
* ບໍ່ຈັດການ error ໃນລະຫວ່າງວົນຜ່ານ

**`get_symbols_safe()`**:

* ອ່ານຈຳນວນ symbol
* ຈັດການ loop
* ຈັດການ error
* ສ້າງລາຍຊື່ຜົນລັບ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບມາດຕະຖານສຳລັບໃຊ້ low-level method ທີ່ອ້າງອີງຕາມ index:

> **ອ່ານຈຳນວນ → ວົນຜ່ານ → ຈັດການ error → ເກັບຜົນລັບ**

method `symbol_name()` ໃຫ້ສິດເຂົ້າເຖິງຂໍ້ມູນຂັ້ນພື້ນຖານເທົ່ານັ້ນ. ສ່ວນການວົນຜ່ານ ແລະ logic ເພື່ອໃຫ້ຂັ້ນຕອນທົນຕໍ່ error ແມ່ນເຮັດໃນ code ຂອງຜູ້ໃຊ້.
