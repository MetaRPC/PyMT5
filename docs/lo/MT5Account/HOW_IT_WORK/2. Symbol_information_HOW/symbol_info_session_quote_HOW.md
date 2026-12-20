## symbol_info_session_quote — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີອ່ານ **ຊ່ວງເວລາສົ່ງລາຄາ (quote sessions)** ສຳລັບ symbol ຊື້ຂາຍ ໂດຍໃຊ້ asynchronous method ລະດັບຕ່ຳ `symbol_info_session_quote()`.

ໃຊ້ method ນີ້ເພື່ອກວດວ່າ **terminal ສົ່ງລາຄາຂອງ symbol ໜຶ່ງໃນມື້ໃດ ແລະເວລາໃດ**.

ຄວນຮູ້ໄວ້ວ່າ:

* ຂໍ້ມູນນີ້ກ່ຽວກັບ *ລາຄາທີ່ສົ່ງມາ* ເທົ່ານັ້ນ ບໍ່ແມ່ນເວລາທີ່ສາມາດສົ່ງຄຳສັ່ງຊື້ຂາຍໄດ້
* ເວລາຂອງ session ອາດຕ່າງກັນໄປແຕ່ລະມື້
* ໃນມື້ດຽວອາດມີຫຼາຍ session

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະຕ້ອງເອີ້ນດ້ວຍ `await`
* `symbol` — ຊື່ symbol ຊື້ຂາຍ (ຕົວຢ່າງ `"EURUSD"`)
* `day_of_week` — ມື້ໃນອາທິດທີ່ຕ້ອງການກວດ
* `session_index` — ລຳດັບ session ພາຍໃນມື້ນັ້ນ (ເລີ່ມນັບຈາກ `0`)
* method ຄືນ object ທີ່ລະບຸເວລາເລີ່ມ ແລະສິ້ນສຸດຂອງ session

---

## 🧩 ຕົວຢ່າງ code — ອ່ານ quote session ຂອງທຸກມື້ໃນອາທິດ

```python
days = {
    market_info_pb2.SUNDAY: "ວັນອາທິດ",
    market_info_pb2.MONDAY: "ວັນຈັນ",
    market_info_pb2.TUESDAY: "ວັນອັງຄານ",
    market_info_pb2.WEDNESDAY: "ວັນພຸດ",
    market_info_pb2.THURSDAY: "ວັນພະຫັດ",
    market_info_pb2.FRIDAY: "ວັນສຸກ",
    market_info_pb2.SATURDAY: "ວັນເສົາ"
}

print("ຊ່ວງເວລາ quote ຂອງ EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} ບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ")
```

ໃນຕົວຢ່າງນີ້ ຈະຂໍ **quote session ລຳດັບທຳອິດ (`session_index = 0`)** ຂອງແຕ່ລະມື້ໃນອາທິດ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ວົນກວດແຕ່ລະມື້ໃນອາທິດ

```python
for day_enum, day_name in days.items():
```

code ວົນຜ່ານທຸກມື້ໃນອາທິດຕາມລຳດັບ.

* `day_enum` ໃຊ້ຕອນເອີ້ນ API
* `day_name` ໃຊ້ສະເພາະສຳລັບສະແດງຜົນຕາມຮູບແບບ

ແຕ່ລະມື້ຈະຖືກປະມວນຜົນແຍກຈາກກັນ.

---

### 2️⃣ ຂໍຂໍ້ມູນ quote session

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

ໃນຂັ້ນນີ້ code ຈະເອີ້ນ asynchronous method ໜຶ່ງຄັ້ງ.

method ນີ້ໃຊ້ຕອບຄຳຖາມວ່າ:

> *ໃນມື້ນີ້ symbol ນີ້ມີ quote session ລຳດັບ 0 ຫຼືບໍ່?*

ຖ້າມີ session:

* method ຈະຄືນ object ທີ່ລະບຸເວລາເລີ່ມ ແລະສິ້ນສຸດ

ຖ້າບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ:

* server ຈະຄືນ error
* ການເຮັດວຽກຈະໄປຕໍ່ທີ່ `except`

---

### 3️⃣ ຮູບແບບເວລາຂອງ session

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

ເວລາເລີ່ມ ແລະສິ້ນສຸດຂອງ session ຖືກຄືນມາເປັນ **ຈຳນວນວິນາທີນັບຈາກຕົ້ນມື້**.

code ຂອງຜູ້ໃຊ້ເປັນຜູ້ແປງເວລາໃຫ້ເປັນຮູບແບບ `HH:MM`.

API ຄືນມາສະເພາະຄ່າເວລາດິບເທົ່ານັ້ນ.

---

### 4️⃣ ສະແດງຂໍ້ມູນ session

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

ຖ້າມີ session:

* ຈະສະແດງມື້ໃນອາທິດ
* ຈະສະແດງຊ່ວງເວລາທີ່ມີ quote

ສ່ວນນີ້ເປັນພຽງການຈັດຮູບແບບຂໍ້ມູນໃຫ້ອ່ານງ່າຍ.

---

### 5️⃣ ຈັດການກໍລະນີທີ່ບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ

```python
except Exception:
    print(f"  {day_name:10s} ບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ")
```

ຖ້າບໍ່ມີ quote session ລຳດັບ `0` ໃນມື້ທີ່ລະບຸ:

* code ຈະຈັບ exception ໄວ້
* ຈະສະແດງຂໍ້ຄວາມ `ບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ`

ການບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ ຖືເປັນສະຖານະການປົກກະຕິ.

---

## ສະຫຼຸບ

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_info_session_quote()` ເພື່ອອ່ານຂໍ້ມູນ quote session ຂອງ symbol ຊື້ຂາຍ.

method ຄືນເວລາເລີ່ມ ແລະສິ້ນສຸດຂອງ session ໜຶ່ງຕາມມື້ ແລະລຳດັບທີ່ລະບຸ. ສ່ວນການວົນຜ່ານມື້, ຈັດຮູບແບບເວລາ ແລະຈັດການກໍລະນີທີ່ບໍ່ມີຊ່ວງເວລາຊື້ຂາຍ ແມ່ນເຮັດໃນ code ຂອງຜູ້ໃຊ້.
