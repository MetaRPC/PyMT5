## on_positions_and_pending_orders_tickets — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດ **ວິທີໃຊ້ງານຄົບຂັ້ນຕອນ** ຂອງ low-level ສະຕຣີມ method `on_positions_and_pending_orders_tickets()` ເພື່ອຕິດຕາມການປ່ຽນແປງສະຖານະຊື້ຂາຍໃນບັນຊີ ແລະແປງການປ່ຽນແປງນັ້ນເປັນເຫດການຕາມທີ່ຜູ້ໃຊ້ກຳນົດ.

ແນວຄິດຫຼັກຂອງຕົວຢ່າງ:

> server **ບໍ່ໄດ້ລາຍງານວ່າເກີດຫຍັງຂຶ້ນໂດຍກົງ** — ມັນພຽງແຕ່ຄືນສະຖານະປັດຈຸບັນ.
> ການແປຜົນທັງໝົດເຮັດຢູ່ຝັ່ງ client.

---

## ຊິກເນເຈີຂອງ method

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 ຕົວຢ່າງ code — ບັນທຶກການປ່ຽນແປງ ticket ລົງໄຟລ໌

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("ເວລາ,ເຫດການ,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 ຄຳອະທິບາຍແບບລະອຽດຕາມລຳດັບ

---

### 1️⃣ ເລີ່ມກຳນົດ state ຂອງຜູ້ໃຊ້

```python
prev_positions = set()
prev_orders = set()
```

code ຂອງຜູ້ໃຊ້ສ້າງ **state ພາຍໃນເຄື່ອງ** ໄວ້ກ່ອນ ເພື່ອນຳໄປໃຊ້ປຽບທຽບ.

method ຂອງ API **ບໍ່ເກັບປະຫວັດ** ແລະບໍ່ຮູ້ຂໍ້ມູນຈາກ call ກ່ອນໜ້າ.

---

### 2️⃣ ເປີດໄຟລ໌ log

```python
with open('ticket_changes.log', 'w') as logfile:
```

ສ່ວນນີ້ເປັນໜ້າທີ່ຂອງຜູ້ໃຊ້ທັງໝົດ:

* ຮູບແບບໄຟລ໌
* ວິທີເກັບຂໍ້ມູນ
* ກົດການຂຽນຂໍ້ມູນ

API ບໍ່ໄດ້ຈັດການສ່ວນນີ້.

---

### 3️⃣ ສະໝັກຮັບ update ແບບ ສະຕຣີມ

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

ໃນຂັ້ນນີ້:

* ສ້າງ ສະຕຣີມ ທີ່ເຮັດວຽກຕໍ່ເນື່ອງ
* server ສົ່ງ **ພາບລວມສະຖານະທັງໝົດ** ໃຫ້ເປັນໄລຍະ
* loop ເຮັດວຽກຕໍ່ຈົນກວ່າຈະຍົກເລີກ

---

### 4️⃣ ຮັບພາບລວມປັດຈຸບັນ

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

ແຕ່ລະ update ມີ:

* ລາຍຊື່ ticket ID ຂອງ position ທັງໝົດ
* ລາຍຊື່ ticket ID ຂອງ pending order ທັງໝົດ

ນີ້ແມ່ນ **state** ບໍ່ແມ່ນເຫດການ.

---

### 5️⃣ logic ປຽບທຽບຄວາມຕ່າງຂອງຂໍ້ມູນຝັ່ງຜູ້ໃຊ້

```python
current_positions - prev_positions
prev_positions - current_positions
```

ວຽກສຳຄັນຂອງຜູ້ໃຊ້ເຮັດຢູ່ບ່ອນນີ້:

* ກວດວ່າມີຫຍັງເພີ່ມເຂົ້າມາ
* ກວດວ່າມີຫຍັງຫາຍໄປ

API **ຕັ້ງໃຈບໍ່ປຽບທຽບໃຫ້ແທນຜູ້ໃຊ້**.

---

### 6️⃣ ແປຄວາມຕ່າງເປັນເຫດການ

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

ໃນຂັ້ນນີ້ຜູ້ໃຊ້ຈະ:

* ກຳນົດຄວາມໝາຍໃຫ້ກັບການປ່ຽນແປງ
* ສ້າງປະເພດເຫດການຂອງຕົນເອງ
* ຕັດສິນວ່າການປ່ຽນແປງໃດສຳຄັນ

---

### 7️⃣ ບັນທຶກຜົນ

```python
logfile.write(...)
logfile.flush()
```

ຜົນການປະມວນຜົນ:

* ຖືກບັນທຶກໄວ້
* ສາມາດສົ່ງຕໍ່ໄປປະມວນຜົນໄດ້
* ສາມາດນຳໄປໃຊ້ກວດສອບຍ້ອນຫຼັງ

---

### 8️⃣ ອັບເດດ state ຕົ້ນຖານ

```python
prev_positions = current_positions
prev_orders = current_orders
```

ຂັ້ນຕອນນີ້ປິດຮອບການປະມວນຜົນປັດຈຸບັນ ແລະກຽມ code ໃຫ້ພ້ອມຮັບພາບລວມຄັ້ງຕໍ່ໄປ.

---

## ໜ້າທີ່ຂອງ low-level method

**`on_positions_and_pending_orders_tickets()`**:

* ຄືນ state ປັດຈຸບັນຂອງ ticket ID
* ບໍ່ວິເຄາະການປ່ຽນແປງ
* ບໍ່ຈັດປະເພດເຫດການ

**logic ຂອງຜູ້ໃຊ້**:

* ເກັບ state
* ຄຳນວນຄວາມຕ່າງ
* ແປຄວາມໝາຍເຫດການ
* ຕັດສິນໃຈວ່າຈະຈັດການກັບເຫດການນັ້ນແນວໃດ

---

## ສະຫຼຸບ

method ນີ້ເປັນພື້ນຖານສຳລັບສ້າງ **logic ທີ່ອີງໃສ່ state** ເຊັ່ນ:

* ຕົວບັນທຶກ
* ການກວດສອບຍ້ອນຫຼັງ
* ການແຈ້ງເຕືອນ
* ການ synchronize ກັບລະບົບພາຍນອກ

ມັນຖືກອອກແບບໃຫ້ເປັນ low-level method ໂດຍຕັ້ງໃຈ ແລະມອບການກຳນົດຄວາມໝາຍທັງໝົດໃຫ້ຜູ້ໃຊ້.
