## account_summary — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີອ່ານ **ສະຫຼຸບຂໍ້ມູນບັນຊີຊື້ຂາຍ** ໂດຍໃຊ້ low-level asynchronous method `account_summary()`.

`account_info_*` method ຄືນຄ່າສະເພາະໜຶ່ງຄ່າ. ສ່ວນ `account_summary()` ໃຊ້ເມື່ອຕ້ອງການ **ອ່ານພາຣາມິເຕີຫຼາຍຄ່າທີ່ກ່ຽວຂ້ອງກັນພ້ອມກັນ**.

method ນີ້ເຮັດ **request ໜຶ່ງຄັ້ງ** ແລະຄືນ object ທີ່ລວບລວມຂໍ້ມູນ state ຂອງບັນຊີໄວ້ແລ້ວ.

---

## ຊິກເນເຈີຂອງ method

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະຕ້ອງເອີ້ນດ້ວຍ `await`
* ພາຣາມິເຕີ `deadline` ແລະ `cancellation_event` ໃຊ້ຄວບຄຸມເວລາເຮັດວຽກ
* method ບໍ່ຮັບ `property_id` ເພາະມັນຄືນ **ຊຸດຄ່າຫຼາຍລາຍການ**, ບໍ່ແມ່ນ field ດຽວ

---

## 🧩 ຕົວຢ່າງ code — ປະເມີນຄວາມສ່ຽງການຊື້ຂາຍ

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # ຄຳນວນປັດໄຈຄວາມສ່ຽງ
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # ລະດັບຄວາມສ່ຽງ
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # ກວດກາການຂາດທຶນປັດຈຸບັນ
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"ການປະເມີນຄວາມສ່ຽງ: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  ຍອດ balance: ${balance:.2f}")
    print(f"  equity: ${equity:.2f}")

    return risk
```

ໃນຕົວຢ່າງນີ້ ໃຊ້ `account_summary()` ເພື່ອອ່ານ state ປັດຈຸບັນຂອງບັນຊີ ແລ້ວນຳໄປປະເມີນລະດັບຄວາມສ່ຽງການຊື້ຂາຍ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ອ່ານຂໍ້ມູນສະຫຼຸບບັນຊີ

```python
summary = await account.account_summary()
```

ໃນຂັ້ນນີ້ ເຮັດ asynchronous call ໜຶ່ງຄັ້ງ.

* method request state ຂອງບັນຊີທັງໝົດ
* ຜົນທີ່ຄືນມາແມ່ນ object `summary`
* ບໍ່ຕ້ອງເອີ້ນ API ຊ້ຳເພື່ອອ່ານແຕ່ລະ field

ຫຼັງຈາກແຖວນີ້ ຂໍ້ມູນທີ່ຕ້ອງໃຊ້ກໍມີຢູ່ໃນເຄື່ອງແລ້ວ.

---

### 2️⃣ ດຶງຄ່າຈາກ summary

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

ຂັ້ນຕອນນີ້ບໍ່ໄດ້ຕິດຕໍ່ກັບ server.

* `summary` ແມ່ນ Python object ທົ່ວໄປ
* ອ່ານຄ່າໄດ້ຜ່ານ attribute
* ການອ່ານ field ເຮັດໃນເຄື່ອງ

ແຕ່ລະແຖວພຽງແຕ່ດຶງພາຣາມິເຕີທີ່ຕ້ອງການອອກຈາກ snapshot state ບັນຊີທີ່ອ່ານມາແລ້ວ.

---

### 3️⃣ ປະເມີນຄວາມສ່ຽງເບື້ອງຕົ້ນຈາກ Leverage

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

ໃນຈຸດນີ້ logic ຂອງແອັບສຳລັບປະເມີນຄວາມສ່ຽງເລີ່ມເຮັດວຽກ.

* ໃຊ້ສະເພາະຄ່າ leverage
* ກຳນົດຄ່າຂີດຈຳກັດ
* ເລືອກລະດັບຄວາມສ່ຽງພື້ນຖານ

ຂີດຈຳກັດເຫຼົ່ານີ້ເປັນສ່ວນໜຶ່ງຂອງ logic ທີ່ຜູ້ໃຊ້ຂຽນ ແລະບໍ່ກ່ຽວກັບການເຮັດວຽກຂອງ API.

---

### 4️⃣ ກວດກາການຂາດທຶນປັດຈຸບັນເພີ່ມເຕີມ

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

ການກວດຄັ້ງທີສອງນີ້ຊ່ວຍເພີ່ມຂໍ້ມູນໃຫ້ການປະເມີນເບື້ອງຕົ້ນ.

* ປຽບທຽບ equity ປັດຈຸບັນກັບ balance
* ຖ້າການຂາດທຶນເກີນຂີດຈຳກັດທີ່ກຳນົດ ຈະປັບລະດັບຄວາມສ່ຽງໃຫ້ສູງຂຶ້ນ

ຂັ້ນນີ້ໃຊ້ພຽງການປຽບທຽບຄ່າເລກຕາມປົກກະຕິ.

---

### 5️⃣ ສະແດງ ແລະຄືນຜົນ

```python
print(f"ການປະເມີນຄວາມສ່ຽງ: {risk}")
...
return risk
```

ເມື່ອຮອດທ້າຍ function:

* ສະແດງຜົນປະເມີນຄວາມສ່ຽງສຸດທ້າຍ
* ຄືນ string ທີ່ບອກລະດັບຄວາມສ່ຽງ

code ທີ່ເອີ້ນ function ເປັນຜູ້ກຳນົດວ່າຈະນຳຜົນນີ້ໄປເຮັດຫຍັງຕໍ່.

---

## ສະຫຼຸບ

ໃນຕົວຢ່າງນີ້ ໃຊ້ `account_summary()` ເປັນແຫຼ່ງຂໍ້ມູນ **snapshot state ຂອງບັນຊີ**.

API call ຄັ້ງດຽວຄືນພາຣາມິເຕີທີ່ກ່ຽວຂ້ອງກັນມາເປັນຊຸດ. ຫຼັງຈາກນັ້ນການວິເຄາະ ແລະ logic ຕັດສິນໃຈທັງໝົດເຮັດໃນເຄື່ອງ ໂດຍບໍ່ຕ້ອງ request ຂໍ້ມູນຈາກ server ເພີ່ມ.
