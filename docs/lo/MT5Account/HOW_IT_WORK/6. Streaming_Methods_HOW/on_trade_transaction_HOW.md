## on_trade_transaction — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

`on_trade_transaction()` ແມ່ນ low-level method ແບບ ສະຕຣີມ ສຳລັບຮັບ **transaction ການຊື້ຂາຍແຕ່ລະລາຍການ** ແບບ real-time.

ແຕ່ລະ transaction ສະທ້ອນ **ການດຳເນີນການ ຫຼືການປ່ຽນສະຖານະຊື້ຂາຍໜຶ່ງຢ່າງທີ່ເຈາະຈົງ**, ຕົວຢ່າງ:

* order ປາກົດຂຶ້ນ
* state ຂອງ order ປ່ຽນແປງ
* ການ execute
* ການປິດ

ຕ່າງຈາກ ສະຕຣີມ ການຊື້ຂາຍແບບລວມ method ນີ້ອອກແບບມາສຳລັບ **ການກວດສອບຍ້ອນຫຼັງ, debugging ແລະສ້າງປະຫວັດເຫດການຄືນໃຫ້ຄົບຖ້ວນ**.

ໃນຕົວຢ່າງນີ້ ໃຊ້ `on_trade_transaction()` ເພື່ອ **ຕິດຕາມວົງຈອນຂອງ order** ໂດຍບັນທຶກ state ທຸກຂັ້ນຕາມ `order_ticket`.

---

## ຊິກເນເຈີຂອງ method

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

ຈຸດເດັ່ນ:

* ເປັນ asynchronous ສະຕຣີມ (`async for`)
* ຄືນ transaction ການຊື້ຂາຍແຕ່ລະລາຍການ
* ບໍ່ລວມເຫດການເຂົ້າດ້ວຍກັນ
* ບໍ່ເກັບປະຫວັດ
* ອອກແບບມາສຳລັບວິເຄາະຂັ້ນຕອນການຊື້ຂາຍຢ່າງລະອຽດ

---

## 🧩 ຕົວຢ່າງ code — ຕິດຕາມວົງຈອນຂອງ order

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> ລາຍການ state

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. state: {state['state']}, "
                          f"ປະເພດ: {state['type']}, "
                          f"ລາຄາ: {state['price']}")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດຕົວຕິດຕາມວົງຈອນ...")
        print(f"\nຕິດຕາມ order ແລ້ວ {len(order_states)} ລາຍການ")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ສະໝັກຮັບ ສະຕຣີມ ຂອງ transaction ຊື້ຂາຍ

```python
async for tx_data in account.on_trade_transaction():
```

ຈະສ້າງການສະໝັກຮັບເພື່ອຮັບ low-level ສະຕຣີມ ການຊື້ຂາຍ:

* server ສົ່ງ transaction ແຕ່ລະລາຍການ
* ເຫດການຈະມາຮອດເມື່ອເກີດຂຶ້ນ
* ສະຕຣີມ ບໍ່ລວມ ຫຼືກັ່ນຕອງຂໍ້ມູນ

ການວົນ loop ແຕ່ລະຮອບແມ່ນ **ເຫດການດຽວທີ່ແຍກອອກຈາກກັນ**.

---

### 2️⃣ ດຶງ transaction ອອກມາ

```python
tx = tx_data.trade_transaction
```

`trade_transaction` ອະທິບາຍການດຳເນີນການຊື້ຂາຍລາຍການດຽວ ແລະມີຂໍ້ມູນ:

* ລະຫັດອ້າງອີງຂອງ order (`order_ticket`)
* state ຂອງ order ປັດຈຸບັນ (`order_state`)
* ປະເພດການດຳເນີນການ
* ລາຄາ ແລະຂະໜາດຊື້ຂາຍ

ນີ້ແມ່ນຫົວໜ່ວຍຂໍ້ມູນຂັ້ນຕ່ຳສຸດຂອງປະຫວັດການຊື້ຂາຍ.

---

### 3️⃣ ກັ່ນຕອງ transaction ຂອງ order

```python
if tx.order_ticket > 0:
```

transaction ການຊື້ຂາຍບໍ່ໄດ້ກ່ຽວກັບ order ທຸກລາຍການ.

ການກັ່ນຕອງຊ່ວຍໃຫ້:

* ຕັດເຫດການລະບົບ ແລະເຫດການທີ່ບໍ່ກ່ຽວຂ້ອງອອກ
* ເນັ້ນຕິດຕາມວົງຈອນຂອງ order
* ບໍ່ປົນຂໍ້ມູນຂອງລາຍການຊື້ຂາຍຄົນລະປະເພດເຂົ້າດ້ວຍກັນ

---

### 4️⃣ ເລີ່ມເກັບປະຫວັດ order

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

ເມື່ອ `order_ticket` ປາກົດຄັ້ງທຳອິດ:

* ສ້າງລາຍການໃໝ່
* ເລີ່ມເກັບປະຫວັດ state
* ເພີ່ມເຫດການຕໍ່ໆມາຕາມລຳດັບ

---

### 5️⃣ ບັນທຶກ state ຂອງ order

```python
order_states[tx.order_ticket].append({...})
```

ບັນທຶກແຕ່ລະ transaction ເປັນຂັ້ນຕອນໜຶ່ງໃນວົງຈອນ:

* state ຂອງ order
* ປະເພດການດຳເນີນການ
* ພາຣາມິເຕີຂອງ deal

method `on_trade_transaction()` ບໍ່ເກັບປະຫວັດໃຫ້ — ນີ້ແມ່ນໜ້າທີ່ຂອງຜູ້ໃຊ້.

---

### 6️⃣ ສ້າງວົງຈອນຂອງ order ຄືນຈາກປະຫວັດ

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

ສະແດງປະຫວັດ order ທັງໝົດທຸກຄັ້ງທີ່ມີເຫດການໃໝ່:

* ເຫັນລຳດັບການປ່ຽນ state ໄດ້ຊັດເຈນ
* ສະດວກສຳລັບວິເຄາະພຶດຕິກຳຂອງ order
* ມີປະໂຫຍດຕໍ່ການກວດຫາບັນຫາ ແລະການກວດສອບຍ້ອນຫຼັງ

ນີ້ແມ່ນເຕັກນິກສຳລັບກວດຫາບັນຫາ ບໍ່ແມ່ນຮູບແບບທີ່ຕ້ອງໃຊ້ສະເໝີ.

---

### 7️⃣ ຢຸດ ສະຕຣີມ

ໃນຕົວຢ່າງນີ້ ຖືວ່າ ສະຕຣີມ ເຮັດວຽກບໍ່ມີກຳນົດເວລາຈົບ:

* ຢຸດດ້ວຍຕົນເອງ (`Ctrl+C`)
* ຈັບ `KeyboardInterrupt` ໄວ້
* ປິດ connection ໃຫ້ຖືກຕ້ອງ

---

## ການແບ່ງໜ້າທີ່ສຸດທ້າຍ

**`on_trade_transaction()`**:

* ສົ່ງ transaction ການຊື້ຂາຍແຕ່ລະລາຍການ
* ສະທ້ອນແຕ່ລະຂັ້ນຂອງຂະບວນການຊື້ຂາຍ
* ບໍ່ລວມ ຫຼືແປຜົນເຫດການ
* ບໍ່ເກັບປະຫວັດ

**code ຂອງຜູ້ໃຊ້**:

* ຈັດກຸ່ມ transaction
* ສ້າງວົງຈອນກັບຄືນຈາກປະຫວັດ
* ກວດສອບ ແລະວິເຄາະ
* ສ້າງເຄື່ອງມືກວດຫາບັນຫາ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບ event sourcing ໃນລະດັບ transaction:

**ສະໝັກຮັບ → ຮັບເຫດການແຍກແຕ່ລະລາຍການ → ຈັດກຸ່ມຕາມລາຍການ → ສ້າງວົງຈອນຄືນຈາກປະຫວັດ**

ຂໍ້ຄວນຈື່:

* `on_trade_transaction()` ສົ່ງ event ຊື້ຂາຍແຕ່ລະລາຍການ ບໍ່ແມ່ນ state ແບບລວມ
* ແຕ່ລະ event ແທນຂັ້ນຕອນໜຶ່ງໃນຂະບວນການຊື້ຂາຍ
* ຜູ້ໃຊ້ຮັບຜິດຊອບ:
  * ຈັດກຸ່ມ event (ຕາມ `order_ticket`)
  * ຮັກສາລຳດັບຂອງ event
  * ແປຄວາມໝາຍໃນລະດັບສູງຄືນ (ວົງຈອນຂອງ order)

API ເປັນພຽງແຫຼ່ງຂໍ້ເທັດຈິງ. ສ່ວນການແປຜົນ, ສ້າງປະຫວັດ ແລະວິເຄາະແມ່ນເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້ທັງໝົດ.
