## symbol_params_many — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `symbol_params_many()` ເພື່ອອ່ານ **ພາຣາມິເຕີຂອງ symbol ທັງໝົດ** ໂດຍດຶງຂໍ້ມູນເປັນໜ້າໆ.

method `symbol_params_many()` ອອກແບບມາເພື່ອອ່ານຂໍ້ມູນຂອງ symbol ຫຼາຍລາຍການໃນແຕ່ລະຄັ້ງ. ເນື່ອງຈາກອາດມີ symbol ຈຳນວນຫຼາຍ API ຈຶ່ງໃຊ້ pagination.

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* ສົ່ງຄ່າສຳລັບ request ຜ່ານ object `SymbolParamsManyRequest`
* ກຳນົດຄ່າ pagination ໄວ້ໃນ request
* ແຕ່ລະ call ຈະຄືນຂໍ້ມູນມາໜຶ່ງໜ້າ

---

## 🧩 ຕົວຢ່າງ code — ວົນອ່ານຂໍ້ມູນທຸກໜ້າ

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"ໜ້າ {page_number}: ອ່ານ symbol ໄດ້ {len(data.symbol_infos)} ລາຍການ")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"ອ່ານ symbol ໄດ້ທັງໝົດ: {len(all_symbols)} ລາຍການ")
    return all_symbols
```

ໃນຕົວຢ່າງນີ້ ເອີ້ນ method `symbol_params_many()` ຊ້ຳໃນ loop ເພື່ອອ່ານຂໍ້ມູນແຕ່ລະໜ້າຕາມລຳດັບ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ກຳນົດຄ່າ pagination ເບື້ອງຕົ້ນ

```python
page_number = 0
items_per_page = 100
```

* `page_number` ລະບຸເລກໜ້າ (ເລີ່ມນັບຈາກ `0`)
* `items_per_page` ກຳນົດຈຳນວນ symbol ສູງສຸດຕໍ່ໜ້າ

ຜູ້ໃຊ້ເປັນຜູ້ເລືອກຂະໜາດໜ້າ ໂດຍຄຳນຶງເຖິງຄວາມໄວ ແລະປະລິມານຂໍ້ມູນ.

---

### 2️⃣ ສ້າງ request

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

ໃນແຕ່ລະຮອບຂອງ loop:

* ຈະສ້າງ request object ໃໝ່
* ກຳນົດຄ່າຂອງໜ້າປັດຈຸບັນໄວ້ໃນ object ນັ້ນ

method ບໍ່ໄດ້ເກັບ state ຂອງ pagination ໄວ້ — code ຂອງຜູ້ໃຊ້ເປັນຜູ້ຈັດການໜ້າທັງໝົດ.

---

### 3️⃣ ອ່ານຂໍ້ມູນໜຶ່ງໜ້າ

```python
data = await account.symbol_params_many(request)
```

ໃນຂັ້ນນີ້:

* ຈະເອີ້ນ asynchronous method ໜຶ່ງຄັ້ງ
* server ຄືນຂໍ້ມູນ symbol ມາໜຶ່ງໜ້າ
* response ປະກອບມີ:

  * ລາຍຊື່ພາຣາມິເຕີຂອງ symbol ໃນໜ້າປັດຈຸບັນ
  * ຈຳນວນ symbol ທັງໝົດ (`symbols_total`)

---

### 4️⃣ ລວບລວມຜົນລັບ

```python
all_symbols.extend(data.symbol_infos)
```

ຈະເພີ່ມຂໍ້ມູນທີ່ອ່ານໄດ້ເຂົ້າໃນລາຍຊື່ລວມ.

API ບໍ່ໄດ້ລວມຂໍ້ມູນຈາກທຸກໜ້າໃຫ້ອັດຕະໂນມັດ — code ຂອງຜູ້ໃຊ້ຕ້ອງເຮັດເອງ.

---

### 5️⃣ ເງື່ອນໄຂຢຸດ loop

```python
if len(all_symbols) >= data.symbols_total:
    break
```

loop ຈະຢຸດເມື່ອ:

* ຈຳນວນ symbol ທີ່ລວບລວມໄດ້ເທົ່າກັບຈຳນວນທັງໝົດ

---

```python
if len(data.symbol_infos) == 0:
    break
```

ນີ້ແມ່ນ safety check ເພີ່ມເຕີມ:

* ຖ້າ server ຄືນໜ້າວ່າງເປົ່າ
* ກໍບໍ່ມີເຫດຜົນທີ່ຈະສົ່ງ request ຕໍ່

---

### 6️⃣ ໄປໜ້າຕໍ່ໄປ

```python
page_number += 1
```

ຫຼັງຈາກປະມວນຜົນໜ້າປັດຈຸບັນແລ້ວ ຈະເພີ່ມເລກໜ້າຂຶ້ນ ແລ້ວວົນຕໍ່.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`symbol_params_many()`**:

* ຄືນພາຣາມິເຕີ symbol ມາໜຶ່ງໜ້າ
* ລາຍງານຈຳນວນ symbol ທັງໝົດ
* ບໍ່ຈັດການ pagination
* ບໍ່ລວບລວມຂໍ້ມູນຈາກຫຼາຍໜ້າ

**`get_all_symbols()`**:

* ຈັດການເລກໜ້າ
* ລວບລວມຜົນລັບ
* ກຳນົດເງື່ອນໄຂຢຸດ
* ສ້າງລາຍຊື່ຜົນລັບສຸດທ້າຍ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສາທິດຮູບແບບມາດຕະຖານຂອງການໃຊ້ method ລະດັບຕ່ຳທີ່ແບ່ງຂໍ້ມູນເປັນໜ້າ:

> **ຂໍໜ້າ → ປະມວນຜົນ → ກວດເງື່ອນໄຂ → ຂໍໜ້າຕໍ່ໄປ**

method `symbol_params_many()` ໃຫ້ເຂົ້າເຖິງຂໍ້ມູນເທື່ອລະໜ້າ. ສ່ວນ logic ສຳລັບວົນຜ່ານ ແລະລວມຜົນລັບແມ່ນເຮັດໃນ code ຂອງຜູ້ໃຊ້.
