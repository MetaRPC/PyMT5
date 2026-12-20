## market_book_add / market_book_get / market_book_release — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດ **ຂັ້ນຕອນໃຊ້ Depth of Market (DOM) ແບບຄົບວົງຈອນ**:

1. ສະໝັກຕິດຕາມ DOM ຂອງ symbol
2. ອ່ານສະຖານະ order book ປັດຈຸບັນເປັນໄລຍະ
3. ສະແດງລະດັບລາຄາໃນ order book
4. ປິດ subscription ໃຫ້ຖືກຕ້ອງ

ໃນຕົວຢ່າງນີ້ DOM ໃຊ້ເປັນ **ສະຖານະຕະຫຼາດແບບສົດ** ທີ່ປ່ຽນແປງໄປຕາມເວລາ. ສ່ວນ low-level method ເຮັດໜ້າທີ່ອ່ານຂໍ້ມູນ ແລະຄວບຄຸມການເຮັດວຽກ.

---

## method ທີ່ໃຊ້

ຕົວຢ່າງນີ້ໃຊ້ low-level method ສາມລາຍການ:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

ໜ້າທີ່ຂອງແຕ່ລະ method:

* `market_book_add` — ເປີດ DOM ແລະລົງທະບຽນ subscription
* `market_book_get` — ຄືນພາບລວມ order book ປັດຈຸບັນ
* `market_book_release` — ປິດ DOM ແລະຄືນ resource

---

## 🧩 ຕົວຢ່າງ code — ສະໝັກຕິດຕາມ ແລະກວດເບິ່ງ DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """ສະໝັກຕິດຕາມ DOM ໃນລະຍະເວລາທີ່ລະບຸ"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. ສະໝັກຕິດຕາມ DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] ສະໝັກຕິດຕາມ DOM ຂອງ {symbol} ບໍ່ສຳເລັດ")
            return

        print(f"[SUBSCRIBED] ກຳລັງຕິດຕາມ DOM ຂອງ {symbol} ເປັນເວລາ {duration} ວິນາທີ\n")

        start_time = asyncio.get_event_loop().time()

        # 2. ອ່ານພາບລວມ DOM ເປັນໄລຍະ
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # ລ້າງໜ້າຈໍ

            print(f"=== Depth of Market ຂອງ {symbol} ===")
            print(f"ຈຳນວນລະດັບທັງໝົດ: {len(dom_data.mql_book_infos)}\n")

            print(f"{'ປະເພດ':<10} {'ລາຄາ':<15} {'ປະລິມານ':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. ຍົກເລີກການສະໝັກ DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] ຢຸດຕິດຕາມ DOM ຂອງ {symbol} ແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ສະໝັກຕິດຕາມ DOM

```python
result = await account.market_book_add(symbol)
```

ໃນຂັ້ນນີ້:

* terminal ເປີດ order book ຂອງ symbol
* server ເລີ່ມຮັກສາສະຖານະ DOM
* method ຄືນ flag ທີ່ລະບຸວ່າການເຮັດວຽກສຳເລັດຫຼືບໍ່

ຖ້າບໍ່ມີຂັ້ນຕອນນີ້ `market_book_get` ຈະໃຊ້ງານບໍ່ໄດ້.

---

### 2️⃣ loop ຕິດຕາມ

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

loop ນີ້:

* ເຮັດວຽກຕາມໄລຍະເວລາທີ່ລະບຸ
* ຂໍສະຖານະ DOM ປັດຈຸບັນເປັນໄລຍະ
* ບໍ່ເກັບປະຫວັດ — ອ່ານສະເພາະພາບລວມປັດຈຸບັນ

---

### 3️⃣ ອ່ານສະຖານະ order book ປັດຈຸບັນ

```python
dom_data = await account.market_book_get(symbol)
```

method ຄືນຂໍ້ມູນດັ່ງນີ້:

* ລາຍການລະດັບລາຄາໃນ order book
* ແຕ່ລະລະດັບມີລາຄາ, ປະລິມານ ແລະປະເພດ

ນີ້ແມ່ນ **ພາບລວມສະຖານະຕະຫຼາດໃນຂະນະນັ້ນ**.

---

### 4️⃣ ສະແດງລະດັບລາຄາ

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

code ຂອງຜູ້ໃຊ້:

* ເລືອກຈຳນວນລະດັບທີ່ຈະສະແດງ
* ແປຜົນປະເພດ order (BUY / SELL)
* ຈັດຮູບແບບຜົນທີ່ສະແດງ

API ບໍ່ໄດ້ຈັດການການສະແດງຜົນ.

---

### 5️⃣ ປິດ subscription

```python
await account.market_book_release(symbol)
```

ສຳຄັນ:

* ຕ້ອງປິດ DOM ຢ່າງຈະແຈ້ງ
* ການປິດຈະຄືນ resource ໃຫ້ server ແລະ terminal
* ຖ້າບໍ່ປິດ subscription ຈະຍັງເຮັດວຽກຢູ່

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`market_book_add`**:

* ເປີດ DOM
* ລົງທະບຽນ subscription

**`market_book_get`**:

* ຄືນພາບລວມ order book ປັດຈຸບັນ
* ບໍ່ໄດ້ ສະຕຣີມ ຂໍ້ມູນ

**`market_book_release`**:

* ປິດ DOM
* ຄືນ resource

**code ຂອງຜູ້ໃຊ້**:

* ກຳນົດຄວາມຖີ່ໃນການຂໍຂໍ້ມູນ
* ຈັດຮູບແບບຂໍ້ມູນ
* ກຳນົດໄລຍະເວລາຕິດຕາມຕະຫຼາດ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບມາດຕະຖານສຳລັບໃຊ້ DOM:

> **ສະໝັກຕິດຕາມ → ອ່ານສະຖານະເປັນໄລຍະ → ປະມວນຜົນ → ຍົກເລີກ subscription ໃຫ້ຖືກຕ້ອງ**

low-level method ຄວບຄຸມການເຂົ້າເຖິງ DOM. ສ່ວນ logic ສຳລັບຕິດຕາມ ແລະນຳຂໍ້ມູນໄປໃຊ້ແມ່ນເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້.
