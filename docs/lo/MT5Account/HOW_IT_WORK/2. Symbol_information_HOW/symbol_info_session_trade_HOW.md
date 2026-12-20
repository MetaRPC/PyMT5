## symbol_info_session_trade — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີກວດວ່າ **ໃນຂະນະນີ້ສາມາດຊື້ຂາຍ symbol ໄດ້ຫຼືບໍ່** ໂດຍໃຊ້ asynchronous method ລະດັບຕ່ຳ `symbol_info_session_trade()`.

session ຊື້ຂາຍຕ່າງຈາກ quote session ເພາະມັນຕອບຄຳຖາມອີກແບບໜຶ່ງວ່າ:

> *ຕອນນີ້ສາມາດ **ເປີດ ແລະປິດການຊື້ຂາຍ** ສຳລັບ symbol ນີ້ໄດ້ຫຼືບໍ່?*

ການກວດແບບນີ້ເປັນ safety check ທົ່ວໄປທີ່ໃຊ້ກ່ອນສົ່ງຄຳສັ່ງ.

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* `symbol` — ຊື່ symbol ຊື້ຂາຍ
* `day_of_week` — ມື້ໃນອາທິດທີ່ຕ້ອງການກວດ session ຊື້ຂາຍ
* `session_index` — ລຳດັບ session ຊື້ຂາຍພາຍໃນມື້ (ເລີ່ມນັບຈາກ `0`)
* method ຄືນ object ທີ່ລະບຸເວລາເລີ່ມ ແລະສິ້ນສຸດຂອງ session ຊື້ຂາຍ

---

## 🧩 ຕົວຢ່າງ code — ກວດວ່າຕອນນີ້ສາມາດຊື້ຂາຍໄດ້ຫຼືບໍ່

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # ວັນອາທິດ
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

ໃນຕົວຢ່າງນີ້ ໃຊ້ method ເພື່ອກວດ **session ຊື້ຂາຍພຽງໜຶ່ງຊ່ວງ** ວ່າກົງກັບເວລາປັດຈຸບັນຫຼືບໍ່.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ກຳນົດມື້ປັດຈຸບັນໃນອາທິດ

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

ໃນຂັ້ນນີ້ ຈະກຽມຂໍ້ມູນສຳລັບເອີ້ນ API.

* `datetime.weekday()` ຄືນຕົວເລກຈາກ `0` (ວັນຈັນ) ຫາ `6` (ວັນອາທິດ)
* enum `DayOfWeek` ໃນ MT5 ໃຊ້ຄ່າດັ່ງນີ້:

  * `0` — ວັນອາທິດ
  * `1` — ວັນຈັນ
  * …

code ຈະແປງຄ່າໃຫ້ກົງກັບຮູບແບບທີ່ method `symbol_info_session_trade()` ຕ້ອງການ.

---

### 2️⃣ ຂໍຂໍ້ມູນ session ຊື້ຂາຍ

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

ໃນຂັ້ນນີ້ຈະເອີ້ນ asynchronous method ໜຶ່ງຄັ້ງ.

method ນີ້ໃຊ້ຕອບຄຳຖາມວ່າ:

> *ໃນມື້ນີ້ symbol ນີ້ມີ session ຊື້ຂາຍລຳດັບ 0 ຫຼືບໍ່?*

ຖ້າມີ session:

* method ຈະຄືນ object ທີ່ມີເວລາເລີ່ມ ແລະສິ້ນສຸດຂອງການຊື້ຂາຍ

ຖ້າບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ:

* server ຈະຄືນ error
* ການເຮັດວຽກຈະໄປຕໍ່ທີ່ block `except`

---

### 3️⃣ ແປງເວລາປັດຈຸບັນໃຫ້ເປັນຮູບແບບຂອງ API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

ເວລາ session ຊື້ຂາຍຈະຖືກຄືນມາເປັນ **ຈຳນວນວິນາທີນັບຈາກຕົ້ນມື້**.

ເພື່ອປຽບທຽບເວລາປັດຈຸບັນກັບຂອບເຂດຂອງ session ໃຫ້ຖືກຕ້ອງ, ຈະແປງມັນໃຫ້ເປັນຮູບແບບດຽວກັນກ່ອນ.

---

### 4️⃣ ກວດວ່າເວລາຢູ່ໃນຊ່ວງ session ຫຼືບໍ່

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

ນີ້ແມ່ນການກວດສຳຄັນໃນຕົວຢ່າງ.

* ຖ້າເວລາປັດຈຸບັນຢູ່ໃນຊ່ວງ session ຊື້ຂາຍ
* ຈະຖືວ່າສາມາດຊື້ຂາຍໄດ້

ຖ້າເວລາປັດຈຸບັນຢູ່ນອກຊ່ວງນີ້ ຕະຫຼາດຈະປິດຊື້ຂາຍ.

---

### 5️⃣ ຈັດການກໍລະນີທີ່ບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ ຊື້ຂາຍ

```python
except Exception:
    return False
```

ຖ້າເກີດກໍລະນີໃດໜຶ່ງຕໍ່ໄປນີ້:

* ບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ ຊື້ຂາຍ
* ມື້ນັ້ນບໍ່ແມ່ນມື້ຊື້ຂາຍ
* ບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ ຕາມລຳດັບທີ່ລະບຸ

function ຈະຄືນຄ່າ `False`.

ການບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ ຊື້ຂາຍຖືເປັນສະຖານະການປົກກະຕິ.

---

## ສະຫຼຸບ

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_info_session_trade()` ເພື່ອກວດວ່າຕອນນີ້ສາມາດຊື້ຂາຍ symbol ນັ້ນໄດ້ຫຼືບໍ່.

method ຄືນຂອບເຂດເວລາຂອງ session ຊື້ຂາຍໜຶ່ງຊ່ວງ. ສ່ວນການກຳນົດເວລາປັດຈຸບັນ, ການປຽບທຽບ ແລະການແປຜົນຈະເຮັດໃນ code ຂອງຜູ້ໃຊ້.
