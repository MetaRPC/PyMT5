## on_symbol_tick — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

`on_symbol_tick()` ແມ່ນ low-level method ແບບ ສະຕຣີມ ທີ່ອອກແບບມາເພື່ອຮັບ **ຂໍ້ມູນ tick ດິບແບບ real-time** ຂອງ symbol ໜຶ່ງລາຍການ ຫຼືຫຼາຍລາຍການ.

method ນີ້ເປີດໃຫ້ອ່ານ tick ຕະຫຼາດແຕ່ລະຄັ້ງ (Bid / Ask), ແຕ່ **ບໍ່ຄຳນວນຄ່າໃດໆ ແລະບໍ່ເກັບ state**. ຄ່າທີ່ຄຳນວນຕໍ່, ການວິເຄາະ ແລະ logic ການຊື້ຂາຍເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້ທັງໝົດ.

ໃນຕົວຢ່າງນີ້ ນຳ tick ສະຕຣີມ ໄປໃຊ້ **ເກັບສະຖິຕິ Spread ລະຫວ່າງ Bid ແລະ Ask** ໃນຊ່ວງເວລາທີ່ກຳນົດ.

---

## ຊິກເນເຈີຂອງ method

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

ຈຸດເດັ່ນ:

* ເປັນ asynchronous ສະຕຣີມ method (`async for`)
* ຄືນ update ຂອງ tick ເປັນ ສະຕຣີມ
* ບໍ່ມີກົນໄກຢຸດຢູ່ໃນຕົວ
* ຜູ້ໃຊ້ເປັນຜູ້ຄວບຄຸມໄລຍະເວລາເຮັດວຽກທັງໝົດ

---

## 🧩 ຕົວຢ່າງ code — ຕິດຕາມສະຖິຕິ Spread ລະຫວ່າງ Bid ແລະ Ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== ສະຖິຕິ Spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  ຈຳນວນ Tick ທີ່ຮັບໄດ້: {len(values)}")
            print(f"  Spread ສະເລ່ຍ: {avg_spread * 10000:.1f} pips")
            print(f"  Spread ຕ່ຳສຸດ: {min(values) * 10000:.1f} pips")
            print(f"  Spread ສູງສຸດ: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ກຽມບ່ອນເກັບຂໍ້ມູນ

```python
spreads = defaultdict(list)
```

ສ້າງໂຄງສ້າງໄວ້ສະສົມຂໍ້ມູນຂອງຜູ້ໃຊ້:

* key — ຊື່ symbol ຊື້ຂາຍ
* value — ລາຍການຄ່າ Spread ທີ່ບັນທຶກໄວ້

method `on_symbol_tick()` **ບໍ່ໄດ້ລວມຂໍ້ມູນ ຫຼືເກັບປະຫວັດ**. ດັ່ງນັ້ນຈຶ່ງຕ້ອງເກັບສະຖິຕິເອງ.

---

### 2️⃣ ຈັດການໄລຍະເວລາຂອງ ສະຕຣີມ

```python
cancel_event = asyncio.Event()
```

ສະຕຣີມ ບໍ່ມີກົນໄກຢຸດຢູ່ໃນຕົວ.

ຜູ້ໃຊ້ເປັນຜູ້ຄວບຄຸມໄລຍະເວລາຂອງ ສະຕຣີມ ຜ່ານ `cancellation_event`.

---

### 3️⃣ ຢຸດຕາມເວລາດ້ວຍ asynchronous timer

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

helper coroutine ນີ້:

* ເຮັດວຽກຂະໜານກັບການປະມວນຜົນ tick
* ລໍຖ້າຕາມໄລຍະເວລາທີ່ລະບຸ
* ຢຸດ ສະຕຣີມ ໃຫ້ຖືກຕ້ອງ ໂດຍບໍ່ເກີດ exception

---

### 4️⃣ ສະໝັກຮັບ tick ສະຕຣີມ

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

ໃນຂັ້ນນີ້:

* ສ້າງ subscription ສຳລັບ symbol ທີ່ລະບຸ
* server ເລີ່ມສົ່ງ update ຂອງ tick
* ການວົນແຕ່ລະຮອບກົງກັບ tick ຕະຫຼາດໜຶ່ງຄັ້ງ

method ຄືນ **event ສະຕຣີມ** ບໍ່ແມ່ນ state ຂອງຕະຫຼາດ.

---

### 5️⃣ ປະມວນຜົນ tick ຢູ່ຝັ່ງຜູ້ໃຊ້

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

logic ທັງໝົດເຮັດຢູ່ບ່ອນນີ້:

* ຄຳນວນຄ່າທີ່ໄດ້ມາຈາກຂໍ້ມູນດິບ
* ລວບລວມຂໍ້ມູນ
* ກຽມຂໍ້ມູນເພື່ອວິເຄາະ

ໃນຂັ້ນຕອນນີ້ API ເປັນພຽງແຫຼ່ງຂໍ້ມູນ.

---

### 6️⃣ ຢຸດ ສະຕຣີມ ແລະປະມວນຜົນຕໍ່

ຫຼັງຈາກຕັ້ງ `cancel_event` ແລ້ວ:

* ສະຕຣີມ ຂໍ້ມູນຈະຢຸດຢ່າງຖືກຕ້ອງ
* code ຂອງຜູ້ໃຊ້ຈະເລີ່ມວິເຄາະຂໍ້ມູນ
* ສາມາດຄຳນວນຄ່າທີ່ຕ້ອງການຕໍ່ໄດ້

---

### 7️⃣ ປະມວນຜົນຫຼັງຈາກຮັບຂໍ້ມູນ ແລະສະແດງສະຖິຕິ

```python
print("\n=== ສະຖິຕິ Spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  ຈຳນວນ Tick ທີ່ຮັບໄດ້: {len(values)}")
    print(f"  Spread ສະເລ່ຍ: {avg_spread * 10000:.1f} pips")
    print(f"  Spread ຕ່ຳສຸດ: {min(values) * 10000:.1f} pips")
    print(f"  Spread ສູງສຸດ: {max(values) * 10000:.1f} pips")
```

ໃນຂັ້ນນີ້ ສະຕຣີມ ຈົບລົງແລ້ວ ແລະ code ຈະເຮັດວຽກ **ສະເພາະກັບຂໍ້ມູນທີ່ສະສົມໄວ້**.

ຂັ້ນຕອນທີ່ເຮັດຢູ່ບ່ອນນີ້:

* ວົນຜ່ານ symbol ທັງໝົດທີ່ຮັບ tick ໄດ້
* ວິເຄາະຄ່າ Spread ທີ່ເກັບໄວ້
* ຄຳນວນຄ່າລວມຕ່າງໆ

---

#### ຈຳນວນ tick ທີ່ຮັບໄດ້

```python
len(values)
```

ຄ່ານີ້ບອກວ່າ:

* ມີການຮັບເຫດການຕະຫຼາດຈັກຄັ້ງ
* ຄວາມຖີ່ຂອງ ສະຕຣີມ ຕາມການໃຊ້ງານຈິງ
* ໃຊ້ປະເມີນສະພາບຄ່ອງຂອງ symbol ໃນຊ່ວງເວລານັ້ນໄດ້ໂດຍອ້ອມ

---

#### Spread ສະເລ່ຍ

```python
avg_spread = sum(values) / len(values)
```

ຄຳນວນຄ່າສະເລ່ຍ **ຫຼັງຈາກ ສະຕຣີມ ຈົບແລ້ວ**:

* API ບໍ່ໄດ້ສະໜອງຄ່າລວມທີ່ຄຳນວນໄວ້ແລ້ວ
* ຄຳນວນຢູ່ຝັ່ງຜູ້ໃຊ້
* ປັບສູດໄດ້ຕາມຄວາມຕ້ອງການ

ແປງຄ່າເປັນ pips:

```python
avg_spread * 10000
```

— ນີ້ແມ່ນວິທີກຳນົດຂອງຜູ້ໃຊ້ ບໍ່ແມ່ນສ່ວນໜຶ່ງຂອງ API.

---

#### Spread ຕ່ຳສຸດ ແລະສູງສຸດ

```python
min(values)
max(values)
```

ຄ່າເຫຼົ່ານີ້ຊ່ວຍໃຫ້:

* ປະເມີນຊ່ວງການແກວ່ງຂອງ Spread
* ຊອກຫາຄ່າທີ່ສູງ ຫຼືຕ່ຳຜິດປົກກະຕິ
* ປຽບທຽບພຶດຕິກຳຂອງ symbol ຕ່າງໆ

---

## ການແບ່ງໜ້າທີ່ສຸດທ້າຍ

**`on_symbol_tick()`**:

* ສົ່ງເຫດການຕະຫຼາດດິບ
* ບໍ່ແປຜົນຂໍ້ມູນ
* ບໍ່ຈັດການໄລຍະເວລາຂອງ ສະຕຣີມ
* ບໍ່ເກັບປະຫວັດ

**code ຂອງຜູ້ໃຊ້**:

* ຈັດການການສະໝັກຮັບ
* ກຳນົດໄລຍະເວລາປະມວນຜົນ
* ຄຳນວນຄ່າຕ່າງໆ
* ສ້າງການວິເຄາະ ຫຼື strategy

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບການຮັບຂໍ້ມູນດິບຜ່ານ ສະຕຣີມ:

**ສະໝັກຮັບ → ຮັບ tick ດິບ → ສະສົມຂໍ້ມູນ → ຄຳນວນສະຖິຕິ**

ຂໍ້ຄວນຈື່:

* `on_symbol_tick()` ສົ່ງ tick ຕະຫຼາດດິບ (Bid/Ask) ບໍ່ແມ່ນຄ່າທີ່ຄຳນວນຕໍ່ແລ້ວ
* tick ແຕ່ລະຄັ້ງແມ່ນເຫດການຕະຫຼາດໜຶ່ງລາຍການ
* ຜູ້ໃຊ້ຮັບຜິດຊອບ:
  * ເກັບປະຫວັດ tick
  * ຄຳນວນຄ່າທີ່ໄດ້ມາຈາກຂໍ້ມູນ (Spread, ຄ່າສະເລ່ຍ, ຄ່າຕ່ຳສຸດ/ສູງສຸດ)
  * ກຳນົດໄລຍະເວລາຂອງ ສະຕຣີມ
  * ປະມວນຜົນຂໍ້ມູນທີ່ສະສົມໄວ້

API ເປັນພຽງແຫຼ່ງຂໍ້ມູນ. ສ່ວນການວິເຄາະ, ລວບລວມ ແລະແປຜົນແມ່ນເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້ທັງໝົດ.
