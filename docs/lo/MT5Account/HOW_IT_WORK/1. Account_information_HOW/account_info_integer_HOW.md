## account_info_integer — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີອ່ານ **property ປະເພດ integer ຂອງບັນຊີ** ໂດຍໃຊ້ low-level asynchronous method `account_info_integer()`.

ໃຊ້ method ນີ້ເພື່ອ request ຄ່າທີ່ MetaTrader ເກັບເປັນ integer: ການອະນຸຍາດຊື້ຂາຍ, ຂະໜາດ leverage, login ບັນຊີ, trade mode ແລະ flag ຫຼືພາຣາມິເຕີອື່ນໆ.

ຕ່າງຈາກ `account_info_double()`, method ນີ້ຄືນຄ່າເປັນ **integer (`int`)** ສະເໝີ.

---

## ຊິກເນເຈີຂອງ method

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**ຂໍ້ຄວນຮູ້:**

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`.
* `property_id` ລະບຸວ່າຈະ request **property integer ໃດຂອງບັນຊີ**.
* `deadline` ແລະ `cancellation_event` ໃຊ້ຄວບຄຸມເວລາເຮັດວຽກຂອງ call.
* ຜົນທີ່ຄືນມາແມ່ນ Python `int` ທົ່ວໄປ.

---

## 🧩 ຕົວຢ່າງ code — ກວດບັນຊີກ່ອນເລີ່ມຊື້ຂາຍ

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # ກວດວ່າບັນຊີອະນຸຍາດໃຫ້ຊື້ຂາຍຫຼືບໍ່
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] ບັນຊີນີ້ປິດການຊື້ຂາຍ")
        return False

    # ກວດວ່າຕັ້ງຄ່າ leverage ຖືກຕ້ອງຫຼືບໍ່
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] ຕັ້ງຄ່າ leverage ບໍ່ຖືກຕ້ອງ")
        return False

    print(f"[OK] ບັນຊີພ້ອມຊື້ຂາຍ (Leverage: 1:{leverage})")
    return True
```

ໃນຕົວຢ່າງນີ້ ໃຊ້ `account_info_integer()` ເປັນແຫຼ່ງຂໍ້ມູນ **flag ແລະພາຣາມິເຕີ** ສຳລັບກວດພື້ນຖານວ່າບັນຊີພ້ອມຊື້ຂາຍຫຼືບໍ່.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ກວດກາການອະນຸຍາດຊື້ຂາຍ

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

ຈຸດນີ້ສົ່ງ request ເພື່ອອ່ານ property integer ໜຶ່ງຄ່າຈາກບັນຊີ. ຄ່ານີ້ເປັນ flag ທີ່ບອກວ່າອະນຸຍາດໃຫ້ຊື້ຂາຍຫຼືບໍ່.

* method ເຮັດ call ແບບ asynchronous
* ຄ່າທີ່ຄືນມາເປັນ integer (`int`)

ໃນການໃຊ້ງານຈິງ ນຳຄ່ານີ້ໄປໃຊ້ເປັນ boolean flag:

* `0` — ປິດການຊື້ຂາຍ
* ຄ່າທີ່ບໍ່ແມ່ນສູນ — ອະນຸຍາດໃຫ້ຊື້ຂາຍ

method ເອງ **ບໍ່ຕີຄວາມໝາຍ** ຄ່ານີ້. ມັນພຽງແຕ່ຄືນຕົວເລກກັບມາ.

---

### 2️⃣ ໃຊ້ຄ່ານີ້ໃນ logic ຂອງແອັບ

```python
if not trade_allowed:
    print("[ERROR] ບັນຊີນີ້ປິດການຊື້ຂາຍ")
    return False
```

ໃນຂັ້ນນີ້ logic ຂອງແອັບເລີ່ມເຮັດວຽກ:

* ນຳຄ່າຈາກ `account_info_integer()` ໄປກວດໃນເງື່ອນໄຂ
* ຖ້າປິດການຊື້ຂາຍ function ຈະຢຸດເຮັດວຽກ

ການຕັດສິນໃຈນີ້ **ຢູ່ນອກໜ້າທີ່ຂອງ low-level API ທັງໝົດ**.

---

### 3️⃣ ກວດຄ່າ Leverage

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

ຈຸດນີ້ເອີ້ນ method ເດີມເປັນຄັ້ງທີສອງ ແຕ່ປ່ຽນ `property_id`.

ຂໍ້ຄວນຈື່:

* ແຕ່ລະ call request **property ພຽງໜຶ່ງຄ່າ**
* method ບໍ່ cache ຄ່າໄວ້
* ອ່ານແຕ່ລະຄ່າແຍກຈາກກັນ

---

### 4️⃣ ກວດຄ່າ Leverage

```python
if leverage < 1:
    print("[ERROR] ຕັ້ງຄ່າ leverage ບໍ່ຖືກຕ້ອງ")
    return False
```

ນຳຄ່າທີ່ໄດ້ຮັບມາກວດໂດຍກົງ:

* ປຽບທຽບກັບຂີດຈຳກັດທີ່ຄາດໄວ້
* ຖ້າຄ່າບໍ່ຖືກຕ້ອງ ຈະຢຸດການເຮັດວຽກ

ເຊັ່ນດຽວກັບກໍລະນີກ່ອນ:

* method ບໍ່ຮູ້ວ່າ leverage ລະດັບໃດຈຶ່ງຖືວ່າຍອມຮັບໄດ້
* code ທີ່ເອີ້ນ method ເປັນຜູ້ຮັບຜິດຊອບຕີຄວາມໝາຍຄ່າ

---

## ສະຫຼຸບ

ໃນຕົວຢ່າງນີ້ ໃຊ້ `account_info_integer()` ເປັນແຫຼ່ງອ່ານພາຣາມິເຕີ integer ຂອງບັນຊີ.

ເອີ້ນ method ຫຼາຍຄັ້ງໂດຍໃຊ້ `property_id` ຕ່າງກັນ ແລ້ວຂຽນ logic ຕັດສິນໃຈໂດຍອີງໃສ່ຄ່າທີ່ຄືນມາ.

ວິທີນີ້ຊ່ວຍໃຫ້:

* ແຍກການອ່ານຂໍ້ມູນອອກຈາກການຕີຄວາມໝາຍ
* ນຳ low-level API ໄປໃຊ້ຊ້ຳໃນ strategy ຕ່າງໆ
* ຄວບຄຸມວິທີເຮັດວຽກຂອງ logic ການຊື້ຂາຍໄດ້ຢ່າງຊັດເຈນ
