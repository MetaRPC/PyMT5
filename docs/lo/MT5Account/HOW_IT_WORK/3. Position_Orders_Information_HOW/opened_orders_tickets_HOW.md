## opened_orders_tickets — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `opened_orders_tickets()` ເພື່ອຕິດຕາມ **ການປ່ຽນແປງສະຖານະບັນຊີຊື້ຂາຍຜ່ານລະຫັດອ້າງອີງ (ticket ID)**.

ຕ່າງຈາກ `opened_orders()` ທີ່ຄືນລາຍລະອຽດຂອງຂໍ້ມູນ, method ນີ້ອອກແບບມາເພື່ອ **ຕິດຕາມການປ່ຽນແປງແບບໃຊ້ຊັບພະຍາກອນໜ້ອຍ**:

* ມີ order ຫຼື position ໃໝ່ເກີດຂຶ້ນ
* ມີ order ຫຼື position ເດີມຖືກປິດ

method ນີ້ເໝາະສຳລັບຕິດຕາມຢູ່ເບື້ອງຫຼັງ ແລະໃຊ້ກັບ logic ທີ່ຕອບສະໜອງຕໍ່ເຫດການ.

---

## ຊິກເນເຈີຂອງ method

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* ບໍ່ຮັບພາຣາມິເຕີສຳລັບກັ່ນຕອງ
* ຄືນສະເພາະລະຫັດອ້າງອີງ (ticket)
* ບໍ່ມີລາຍລະອຽດຂອງ order ຫຼື position

---

## 🧩 ຕົວຢ່າງ code — ຕິດຕາມການປ່ຽນແປງດ້ວຍ ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] ມີ ticket ໃໝ່: #{ticket}")
                for ticket in closed:
                    print(f"[-] ປິດ ticket ແລ້ວ: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

ຕົວຢ່າງນີ້ສ້າງ loop ສັງເກດການແບບງ່າຍໆ ເພື່ອຕິດຕາມການປ່ຽນແປງຂອງສະຖານະຊື້ຂາຍ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ເກັບສະຖານະກ່ອນໜ້າໄວ້

```python
previous_tickets = set()
```

* ໃຊ້ `set` ເພື່ອປຽບທຽບໄດ້ໄວ
* ເກັບ ticket ຈາກຮອບກ່ອນໜ້າໄວ້

---

### 2️⃣ ອ່ານລາຍຊື່ ticket ປັດຈຸບັນ

```python
data = await account.opened_orders_tickets()
```

ໃນຂັ້ນນີ້:

* ຈະເອີ້ນ asynchronous method ໜຶ່ງຄັ້ງ
* server ຄືນລາຍຊື່ດັ່ງນີ້:

  * `opened_orders_tickets`
  * `opened_position_tickets`

ທັງສອງແມ່ນລາຍຊື່ລະຫັດຕົວເລກທີ່ແຍກຈາກກັນ.

---

### 3️⃣ ລວມ ticket ຂອງ order ແລະ position

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

ໃນຂັ້ນນີ້:

* ລວມລາຍຊື່ເຂົ້າດ້ວຍກັນ
* ແປງຜົນລວມໃຫ້ເປັນ `set`
* ສ້າງສະຖານະ ticket ປັດຈຸບັນຂອງບັນຊີ

---

### 4️⃣ ປຽບທຽບສະຖານະ

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

ໃຊ້ວິທີປຽບທຽບ `set` ມາດຕະຖານ:

* `new` — ticket ທີ່ເພີ່ມເຂົ້າມານັບຈາກການກວດຄັ້ງກ່ອນ
* `closed` — ticket ທີ່ຫາຍໄປຈາກລາຍຊື່

---

### 5️⃣ ຕອບສະໜອງຕໍ່ການປ່ຽນແປງ

```python
for ticket in new:
    print(f"[+] ມີ ticket ໃໝ່: #{ticket}")
```

code ຂອງຜູ້ໃຊ້:

* ເລືອກວິທີຕອບສະໜອງເອງ
* ສາມາດບັນທຶກ log, ອັບເດດ UI ຫຼືເອີ້ນໃຊ້ logic ອື່ນ

method ຂອງ API ບໍ່ໄດ້ແປຜົນການປ່ຽນແປງໃຫ້.

---

### 6️⃣ ອັບເດດສະຖານະ

```python
previous_tickets = current_tickets
```

ຈະບັນທຶກສະຖານະປັດຈຸບັນໄວ້ ເພື່ອໃຊ້ໃນຮອບຕໍ່ໄປຂອງ loop.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`opened_orders_tickets()`**:

* ຄືນສະເພາະລະຫັດຂອງ order ແລະ position
* ບໍ່ມີລາຄາ, ຂະໜາດຊື້ຂາຍ ຫຼືກຳໄລ
* ບໍ່ໄດ້ຕິດຕາມການປ່ຽນແປງຕາມເວລາ

**`monitor_tickets()`**:

* ຈັດການ loop ສຳລັບກວດຊ້ຳ
* ປຽບທຽບສະຖານະ
* ກວດວ່າລາຍການໃດເພີ່ມເຂົ້າມາ ຫຼືຫາຍໄປ
* ຕັດສິນໃຈວ່າຈະເຮັດຫຍັງ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສາທິດຮູບແບບ **ຕິດຕາມສະຖານະແບບໃຊ້ຊັບພະຍາກອນໜ້ອຍ**:

> **ອ່ານລະຫັດອ້າງອີງ → ປຽບທຽບສະຖານະ → ຕອບສະໜອງຕໍ່ການປ່ຽນແປງ**

method `opened_orders_tickets()` ສະໜອງຂໍ້ມູນຂັ້ນຕ່ຳທີ່ຈຳເປັນສຳລັບຕິດຕາມການປ່ຽນແປງ. ສ່ວນ logic ສຳລັບຕິດຕາມ ແລະແປຜົນແມ່ນເຮັດໃນ code ຂອງຜູ້ໃຊ້.
