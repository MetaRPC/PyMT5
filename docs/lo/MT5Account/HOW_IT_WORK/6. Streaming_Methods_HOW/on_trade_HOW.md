## on_trade — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

`on_trade()` ແມ່ນ low-level method ແບບ ສະຕຣີມ ສຳລັບສະໝັກຮັບ **ເຫດການຊື້ຂາຍທັງໝົດຂອງບັນຊີແບບ real-time**.

method ນີ້ສົ່ງ ສະຕຣີມ ລວມຂອງການປ່ຽນແປງທີ່ກ່ຽວກັບ:

* position
* order
* deal

method ບໍ່ແຍກເຫດການເປັນ ສະຕຣີມ ຕ່າງຫາກ ແລະບໍ່ໃສ່ business logic ໃຫ້. ມັນພຽງແຕ່ **ລາຍງານວ່າສະຖານະການຊື້ຂາຍປ່ຽນແປງ** ໂດຍປ່ອຍໃຫ້ຜູ້ໃຊ້ເປັນຜູ້ແປຜົນ ແລະຕອບສະໜອງເອງ.

ໃນຕົວຢ່າງນີ້ ໃຊ້ `on_trade()` ເປັນ **ຕົວບັນທຶກການຊື້ຂາຍແບບຄອບຄຸມທຸກປະເພດ** ເພື່ອຕິດຕາມ ແລະສະແດງເຫດການຊື້ຂາຍທຸກຮູບແບບ.

---

## ຊິກເນເຈີຂອງ method

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

ຈຸດເດັ່ນ:

* ເປັນ asynchronous ສະຕຣີມ method (`async for`)
* ຄືນ ສະຕຣີມ ຂອງເຫດການຊື້ຂາຍໃນບັນຊີ
* ລວມ position, order ແລະ deal ເຂົ້າດ້ວຍກັນ
* ບໍ່ມີ timeout ຢູ່ໃນຕົວ
* ຢຸດໄດ້ດ້ວຍ `cancellation_event` ຫຼືການຂັດຈັງຫວະຈາກພາຍນອກ

---

## 🧩 ຕົວຢ່າງ code — ບັນທຶກເຫດການຊື້ຂາຍ

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] ເປີດ position ໃໝ່ | ດັດຊະນີ: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] ປິດ position | ດັດຊະນີ: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] ປັບປຸງ position | ດັດຊະນີ: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] ສ້າງ order ໃໝ່ | ດັດຊະນີ: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ປ່ຽນ state ຂອງ order | ດັດຊະນີ: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] deal ໃໝ່ | ດັດຊະນີ: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- ຈຳນວນເຫດການທີ່ບັນທຶກໄດ້ທັງໝົດ: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nຢຸດຕົວບັນທຶກ. ຈຳນວນເຫດການທັງໝົດ: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ສະໝັກຮັບເຫດການຊື້ຂາຍ

```python
async for trade_data in account.on_trade():
```

ຈະສ້າງການສະໝັກຮັບເພື່ອຮັບ ສະຕຣີມ ການປ່ຽນແປງການຊື້ຂາຍ:

* server ສົ່ງ update ເມື່ອມີເຫດການຊື້ຂາຍໃດໆ
* ສະຕຣີມ ເຮັດວຽກຕໍ່ເນື່ອງ
* ການວົນແຕ່ລະຮອບແມ່ນ **ກຸ່ມການປ່ຽນແປງ** ບໍ່ແມ່ນເຫດການດຽວ

---

### 2️⃣ container ເຫດການ `event_data`

```python
event = trade_data.event_data
```

`event_data` ມີລາຍຊື່ການປ່ຽນແປງທີ່ແຍກຕາມປະເພດ:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

ແຕ່ລະລາຍຊື່ອາດວ່າງເປົ່າ ຫຼືມີຫຼາຍລາຍການ.

---

### 3️⃣ ປະມວນຜົນເຫດການເປັນລາຍການ

```python
for pos in event.new_positions:
```

ໃນ update ການຊື້ຂາຍຄັ້ງດຽວ ອາດມີ **ເຫດການປະເພດດຽວກັນຫຼາຍລາຍການ**.

ດັ່ງນັ້ນ:

* ຕ້ອງປະມວນຜົນດ້ວຍ loop ສະເໝີ
* ຢ່າສົມມຸດວ່າແຕ່ລະ update ຈະມີ object ດຽວ
* code ສາມາດຮອງຮັບກິດຈະກຳຊື້ຂາຍທີ່ໜາແໜ້ນໄດ້

---

### 4️⃣ ບັນທຶກລາຍລະອຽດເຫດການ

ສຳລັບແຕ່ລະເຫດການທີ່ກວດພົບ:

* ບັນທຶກເວລາຂອງເຄື່ອງ
* ເພີ່ມຕົວນັບເຫດການ
* ສະແດງປະເພດເຫດການ ແລະ index ຂອງມັນ

ຕົວຢ່າງ log:

```
[2026-02-05 12:01:22] NEW_POSITION | ດັດຊະນີ: 123456
```

---

### 5️⃣ ຕົວນັບເຫດການ

```python
event_count += 1
```

ໃຊ້ຕົວນັບເພື່ອ:

* ຕິດຕາມກິດຈະກຳຂອງ ສະຕຣີມ
* ກວດສອບສະຖິຕິໃນຂະນະ debugging
* ສະແດງສະຖານະ ຕົວບັນທຶກເປັນໄລຍະ

```python
if event_count % 10 == 0:
```

ຈະສະແດງສະຫຼຸບລະຫວ່າງທາງທຸກໆ 10 ເຫດການ.

---

### 6️⃣ ຢຸດ ສະຕຣີມ

ໃນຕົວຢ່າງນີ້ ຖືວ່າ ສະຕຣີມ ເຮັດວຽກບໍ່ມີກຳນົດເວລາຈົບ:

* ຢຸດດ້ວຍຕົນເອງ (`Ctrl+C`)
* ຈັບ `KeyboardInterrupt` ໄວ້ຢ່າງຊັດເຈນ
* ປິດ connection ໃຫ້ຖືກຕ້ອງ

---

## ການແບ່ງໜ້າທີ່ສຸດທ້າຍ

**`on_trade()`**:

* ສົ່ງເຫດການຊື້ຂາຍ
* ລວມ position, order ແລະ deal
* ບໍ່ແປຜົນການປ່ຽນແປງ
* ບໍ່ຕັດສິນໃຈຊື້ຂາຍ

**code ຂອງຜູ້ໃຊ້**:

* ເລືອກວ່າຈະປະມວນຜົນເຫດການໃດ
* ສ້າງ logic ຕອບສະໜອງ ຫຼືບັນທຶກ log
* ຈັດການໄລຍະເວລາຂອງ ສະຕຣີມ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສາທິດຮູບແບບ ສະຕຣີມ ສຳລັບເຫດການຊື້ຂາຍແບບລວມ:

**ສະໝັກຮັບ → ຮັບເຫດການຊື້ຂາຍ → ແຍກຕາມປະເພດ → ປະມວນຜົນແຕ່ລະປະເພດ**

ຂໍ້ຄວນຈື່:

* `on_trade()` ສົ່ງ ສະຕຣີມ ລວມຂອງກິດຈະກຳຊື້ຂາຍທັງໝົດ (position, order, deal)
* ແຕ່ລະ update ອາດມີເຫດການຫຼາຍປະເພດພ້ອມກັນ
* ຜູ້ໃຊ້ຮັບຜິດຊອບ:
  * ວົນຜ່ານລາຍຊື່ເຫດການ (`new_positions`, `disappeared_positions` ແລະອື່ນໆ)
  * ຈັດປະເພດເຫດການ
  * ຂຽນ business logic ສຳລັບແຕ່ລະປະເພດເຫດການ
  * ບັນທຶກ log ຫຼືຕອບສະໜອງຕໍ່ການປ່ຽນແປງ

API ເປັນແຫຼ່ງເຫດການຊື້ຂາຍທີ່ຄອບຄຸມ ໂດຍລວມ position, order ແລະ deal ເຂົ້າເປັນ ສະຕຣີມ ດຽວ. ສ່ວນການຈັດການເຫດການ ແລະ business logic ເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້ທັງໝົດ.
