## symbol_info_tick — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `symbol_info_tick()` ເພື່ອອ່ານ tick ຫຼ້າສຸດຂອງ symbol ແລະກວດ **ຄວາມຖືກຕ້ອງຂອງຂໍ້ມູນຕະຫຼາດກ່ອນຊື້ຂາຍ** ຕາມເງື່ອນໄຂຂອງແອັບ.

tick ແມ່ນຂໍ້ມູນຕະຫຼາດລ່າສຸດທີ່ມີຢູ່ (Bid, Ask, ເວລາ ແລະອື່ນໆ). ການອ່ານ tick ໄດ້ຢ່າງດຽວບໍ່ໄດ້ຢືນຢັນວ່າຂໍ້ມູນນັ້ນນຳໄປຊື້ຂາຍໄດ້. ຕົວຢ່າງຈຶ່ງສາທິດການກວດຂໍ້ມູນຝັ່ງຜູ້ໃຊ້ທັນທີ.

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* `symbol` — ຊື່ symbol ຊື້ຂາຍ
* method ຄືນ object ທີ່ມີ tick ລ່າສຸດທີ່ຮູ້
* method ບໍ່ໄດ້ກວດວ່າຂໍ້ມູນຖືກຕ້ອງຫຼືບໍ່

---

## 🧩 ຕົວຢ່າງ code — ກວດ tick ກ່ອນຊື້ຂາຍ

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"ລາຄາບໍ່ຖືກຕ້ອງ: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread ບໍ່ຖືກຕ້ອງ: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick ເກົ່າເກີນໄປ: {age} ວິນາທີ")
                return False

        print("ກວດ tick ຜ່ານແລ້ວ")
        return True

    except Exception as e:
        print(f"ການກວດສອບພົບ error: {e}")
        return False
```

ຕົວຢ່າງນີ້ສາທິດ safety check ທົ່ວໄປທີ່ເຮັດ **ກ່ອນສົ່ງຄຳສັ່ງຊື້ຂາຍ**.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ອ່ານ tick ລ່າສຸດ

```python
tick = await account.symbol_info_tick(symbol)
```

ໃນຂັ້ນນີ້:

* ຈະເອີ້ນ asynchronous method ໜຶ່ງຄັ້ງ
* terminal ຄືນ tick ລ່າສຸດທີ່ຮູ້ຂອງ symbol ນັ້ນ
* object `tick` ມີຂໍ້ມູນລາຄາ ແລະເວລາ

method ຄືນຂໍ້ມູນຕາມທີ່ໄດ້ຮັບມາ ໂດຍບໍ່ຕີຄວາມໝາຍໃຫ້.

---

### 2️⃣ ກວດລາຄາ Bid ແລະ Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

ກວດວ່າມີລາຄາທີ່ໃຊ້ໄດ້ຫຼືບໍ່:

* ຄ່າ `<= 0` ໝາຍຄວາມວ່າບໍ່ມີ quote ທີ່ໃຊ້ໄດ້
* ຂໍ້ມູນແບບນີ້ນຳໄປຊື້ຂາຍບໍ່ໄດ້

---

### 3️⃣ ກວດ Spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

ໃນຂັ້ນນີ້ຈະກວດວ່າລາຄາສອດຄ່ອງກັນຫຼືບໍ່:

* Ask ຕ້ອງສູງກວ່າ Bid
* Spread ຕ້ອງເປັນຄ່າບວກ

---

### 4️⃣ ກວດວ່າ tick ໃໝ່ພໍຫຼືບໍ່

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

ຈະນຳເວລາຂອງ tick ມາປຽບທຽບກັບເວລາປັດຈຸບັນ:

* `tick.time_utc` — Unix timestamp
* ຄຳນວນອາຍຸຂອງ tick ເປັນວິນາທີ

---

```python
if age > 10:
```

ຕົວຢ່າງນີ້ໃຊ້ເງື່ອນໄຂທີ່ກຳນົດເອງ:

* ຖ້າ tick ເກົ່າກວ່າ 10 ວິນາທີ ຈະຖືວ່າບໍ່ເໝາະສຳລັບຊື້ຂາຍ

ນີ້ບໍ່ແມ່ນກົດຂອງ API ແຕ່ເປັນການຕັດສິນໃຈໃນ code ຂອງແອັບ.

---

### 5️⃣ ການກວດຜ່ານ

```python
print("ກວດ tick ຜ່ານແລ້ວ")
return True
```

ຖ້າຜ່ານການກວດທຸກຂໍ້ ຈະຖືວ່າ tick ໃຊ້ໄດ້.

---

### 6️⃣ ຈັດການ error

```python
except Exception:
    return False
```

ຖ້າເກີດ error ຕອນອ່ານ ຫຼືກວດ tick ຈະບໍ່ອະນຸຍາດໃຫ້ຊື້ຂາຍ.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`symbol_info_tick()`**:

* ຄືນ tick ລ່າສຸດ
* ບໍ່ກວດວ່າ tick ຖືກຕ້ອງຫຼືບໍ່
* ບໍ່ກວດວ່າຂໍ້ມູນຍັງໃໝ່ຢູ່ຫຼືບໍ່

**`validate_tick()`**:

* ກວດລາຄາ
* ກວດ Spread
* ກວດອາຍຸຂອງ tick
* ຕັດສິນວ່າອະນຸຍາດໃຫ້ຊື້ຂາຍຫຼືບໍ່

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບພື້ນຖານຂອງການໃຊ້ API ລະດັບຕ່ຳ:

> **ຂໍ້ມູນລະດັບຕ່ຳ → ການກວດຕາມເງື່ອນໄຂຂອງແອັບ → ການຕັດສິນໃຈຊື້ຂາຍ**

method `symbol_info_tick()` ສົ່ງຄືນຂໍ້ມູນຕະຫຼາດດິບ. ສ່ວນ logic ສຳລັບຕີຄວາມໝາຍ ແລະກວດຄວາມຖືກຕ້ອງຈະຢູ່ຝັ່ງຜູ້ໃຊ້.
