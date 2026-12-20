## positions_history — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `positions_history()` ເພື່ອອ່ານ **ປະຫວັດ position ທີ່ປິດແລ້ວໃນຊ່ວງເວລາທີ່ລະບຸ** ແລະນຳຂໍ້ມູນໄປ **ສົ່ງອອກເປັນໄຟລ໌ຮູບແບບອື່ນ (CSV)**.

ໃນຕົວຢ່າງນີ້ method ເຮັດໜ້າທີ່ເປັນແຫຼ່ງຂໍ້ມູນປະຫວັດ. ສ່ວນການຈັດຮູບແບບ, ຄຳນວນ ແລະບັນທຶກຜົນລັບເຮັດໃນ code ຂອງຜູ້ໃຊ້.

---

## ຊິກເນເຈີຂອງ method

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* `open_from` / `open_to` ກຳນົດຊ່ວງເວລາທີ່ເປີດ position
* `size=0` ໝາຍຄວາມວ່າຄືນລາຍການທັງໝົດໃນ response ດຽວ
* method ຄືນສະເພາະຂໍ້ມູນປະຫວັດ ໂດຍບໍ່ລວບລວມຄ່າໃຫ້

---

## 🧩 ຕົວຢ່າງ code — ສົ່ງອອກປະຫວັດ position ເປັນ CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """ສົ່ງອອກ position ທີ່ປິດແລ້ວເປັນ CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'ໝາຍເລກ ticket', 'symbol', 'ເວລາເປີດ', 'ເວລາປິດ',
            'ຂະໜາດ', 'ລາຄາເປີດ', 'ລາຄາປິດ',
            'ກຳໄລ', 'Commission', 'Swap', 'ລວມ'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] ສົ່ງອອກ position {len(data.history_positions)} ລາຍການໄປທີ່ {filename} ແລ້ວ")
```

ຕົວຢ່າງນີ້ສາທິດຂັ້ນຕອນສົ່ງອອກຂໍ້ມູນທີ່ຄົບຖ້ວນຢູ່ຝັ່ງຜູ້ໃຊ້ ໂດຍອີງໃສ່ low-level method.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ເອີ້ນ method positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

ໃນຂັ້ນນີ້:

* ສົ່ງ asynchronous request ໄປຫາ server ໜຶ່ງຄັ້ງ
* server ກັ່ນຕອງ position ໃນປະຫວັດຕາມເວລາເປີດ
* ຄືນຂໍ້ມູນເປັນລາຍຊື່ `history_positions`

method ນີ້ບໍ່ຄຳນວນ ຫຼືປ່ຽນແປງຂໍ້ມູນ.

---

### 2️⃣ ກຽມໄຟລ໌ CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

ທັງໝົດນີ້ແມ່ນ logic ຂອງຜູ້ໃຊ້:

* ເລືອກຮູບແບບໄຟລ໌ (CSV)
* ກຳນົດ encoding
* ກຳນົດວິທີຂຽນຂໍ້ມູນ

API ບໍ່ໄດ້ເຂົ້າມາຈັດການໃນຂັ້ນຕອນນີ້.

---

### 3️⃣ ຂຽນຫົວຕາຕະລາງ

```python
writer.writerow([
    'ໝາຍເລກ ticket', 'symbol', 'ເວລາເປີດ', 'ເວລາປິດ',
    'ຂະໜາດ', 'ລາຄາເປີດ', 'ລາຄາປິດ',
    'ກຳໄລ', 'Commission', 'Swap', 'ລວມ'
])
```

ຫົວຖັນເຫຼົ່ານີ້:

* ຜູ້ໃຊ້ເປັນຜູ້ກຳນົດເອງ
* ສະແດງຊຸດ field ທີ່ເລືອກໃຊ້

---

### 4️⃣ ວົນຜ່ານ position ໃນປະຫວັດ

```python
for pos in data.history_positions:
```

ແຕ່ລະລາຍການ `pos` ແທນ position ໜຶ່ງລາຍການທີ່ປິດແລ້ວ ແລະມີຂໍ້ມູນເຊັ່ນ:

* ລະຫັດອ້າງອີງ
* ລາຄາເປີດ ແລະລາຄາປິດ
* ຄ່າທາງການເງິນ

---

### 5️⃣ ແປງເວລາ

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

ຄ່າເວລາ:

* ຖືກສົ່ງມາໃນຮູບແບບ protobuf
* ຖືກແປງເປັນ `datetime` ເພື່ອຈັດຮູບແບບໄດ້ສະດວກ

---

### 6️⃣ ຄຳນວນໃນ code ຂອງຜູ້ໃຊ້

```python
total = pos.profit - pos.commission + pos.swap
```

ການຄຳນວນຜົນລວມສຸດທ້າຍຂອງ position:

* ເຮັດຢູ່ຝັ່ງ client
* API ບໍ່ໄດ້ຄຳນວນຄ່າລວມໃຫ້

---

### 7️⃣ ຂຽນແຖວລົງໃນ CSV

```python
writer.writerow([...])
```

ໃນຂັ້ນນີ້:

* ເລືອກ field ຂອງ position ທີ່ຕ້ອງການ
* ແປງຂໍ້ມູນເປັນ string
* ສ້າງແຖວໜຶ່ງໃນໄຟລ໌ CSV

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`positions_history()`**:

* ຄືນປະຫວັດ position ຕາມ filter ທີ່ລະບຸ
* ຈັດລຳດັບ ແລະກັ່ນຕອງຕາມເວລາ
* ບໍ່ວິເຄາະ ຫຼືຈັດຮູບແບບຂໍ້ມູນ

**code ຂອງຜູ້ໃຊ້**:

* ກຳນົດຮູບແບບສົ່ງອອກ
* ຄຳນວນຄ່າ
* ຈັດການການສົ່ງອອກຂໍ້ມູນ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບມາດຕະຖານຂອງການໃຊ້ຂໍ້ມູນປະຫວັດ:

> **ອ່ານປະຫວັດ → ປ່ຽນຮູບແບບຂໍ້ມູນ → ບັນທຶກເປັນໄຟລ໌ຮູບແບບອື່ນ**

method `positions_history()` ເປີດໃຫ້ອ່ານ position ໃນປະຫວັດ. ສ່ວນ logic ສຳລັບສົ່ງອອກ ແລະປະມວນຜົນຂໍ້ມູນເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້ທັງໝົດ.
