## market_book_get — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `market_book_get()` ເພື່ອອ່ານ **ພາບລວມ Depth of Market (DOM) ປັດຈຸບັນ** ແລະຄຳນວນ **ສະພາບຄ່ອງຕາມດ້ານ BUY ແລະ SELL** ຕາມເງື່ອນໄຂຂອງແອັບ.

ໃນຕົວຢ່າງນີ້ DOM ເປັນແຫຼ່ງຂໍ້ມູນສະຖານະຕະຫຼາດໃນຂະນະນັ້ນ. ສ່ວນການວິເຄາະ ແລະການແປຜົນເຮັດຢູ່ຝັ່ງ client.

---

## ຊິກເນເຈີຂອງ method

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* ຄືນ **ພາບລວມ DOM ປັດຈຸບັນ** ບໍ່ແມ່ນ ສະຕຣີມ ຂອງຂໍ້ມູນທີ່ອັບເດດຕໍ່ເນື່ອງ
* ບໍ່ລວບລວມ ຫຼືວິເຄາະຂໍ້ມູນໃຫ້
* ສົມມຸດວ່າເປີດ DOM subscription ໄວ້ແລ້ວ

---

## 🧩 ຕົວຢ່າງ code — ຄຳນວນສະພາບຄ່ອງລວມ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. ເປີດ DOM
        await account.market_book_add(symbol)

        # 2. ອ່ານພາບລວມ DOM ປັດຈຸບັນ
        dom_data = await account.market_book_get(symbol)

        # 3. ຄຳນວນປະລິມານລວມແຍກຕາມດ້ານ
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  ລະດັບ DOM ທັງໝົດ: {len(dom_data.mql_book_infos)}")
        print(f"  ປະລິມານດ້ານ BUY: {buy_volume:.2f} lots")
        print(f"  ປະລິມານດ້ານ SELL: {sell_volume:.2f} lots")
        print(f"  ປະລິມານລວມ: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] ສະພາບຄ່ອງດ້ານ BUY ສູງ")
            elif sell_percent > 60:
                print("  [SIGNAL] ສະພາບຄ່ອງດ້ານ SELL ສູງ")
            else:
                print("  [SIGNAL] ສະພາບຄ່ອງສົມດຸນກັນ")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

ຕົວຢ່າງນີ້ສາທິດການຄຳນວນສະພາບຄ່ອງຢູ່ຝັ່ງຜູ້ໃຊ້ຢ່າງຄົບຖ້ວນ ໂດຍອີງໃສ່ຂໍ້ມູນ DOM.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ເປີດ DOM

```python
await account.market_book_add(symbol)
```

ໃນຂັ້ນນີ້:

* terminal ເລີ່ມຮັກສາ order book ຂອງ symbol
* ຖ້າບໍ່ເອີ້ນ method ນີ້ `market_book_get` ອາດຄືນຂໍ້ມູນວ່າງ

---

### 2️⃣ ອ່ານພາບລວມ DOM

```python
dom_data = await account.market_book_get(symbol)
```

method ຄືນຂໍ້ມູນດັ່ງນີ້:

* ລາຍຊື່ລະດັບລາຄາໃນ order book `mql_book_infos`
* ແຕ່ລະລາຍການແທນລະດັບໜຶ່ງໃນ order book

ນີ້ແມ່ນ **ພາບລວມໃນຂະນະນັ້ນ** ບໍ່ແມ່ນ ສະຕຣີມ.

---

### 3️⃣ ແຍກ order ຕາມດ້ານ

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

ປະເພດ order ໃຊ້ລະບຸດ້ານຂອງຕະຫຼາດ:

* SELL — ມີສິນຊັບສະເໜີຂາຍ
* BUY — ມີຄວາມຕ້ອງການຊື້

ຜູ້ໃຊ້ເປັນຜູ້ແປຄວາມໝາຍຂອງ type ເຫຼົ່ານີ້.

---

### 4️⃣ ລວມປະລິມານ

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

ໃນຂັ້ນນີ້:

* ລວມປະລິມານແຍກຕາມແຕ່ລະດ້ານ
* API ບໍ່ໄດ້ລວມປະລິມານໃຫ້

---

### 5️⃣ ວິເຄາະໃນ code ຂອງຜູ້ໃຊ້

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

ຄ່າເກນ:

* ຜູ້ໃຊ້ເປັນຜູ້ເລືອກ
* API ບໍ່ໄດ້ກຳນົດຄ່າເກນຕາຍຕົວໄວ້

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`market_book_get()`**:

* ຄືນສະຖານະ order book ປັດຈຸບັນ
* ບໍ່ເກັບປະຫວັດ
* ບໍ່ຄຳນວນສະພາບຄ່ອງ
* ບໍ່ສ້າງ signal

**code ຂອງຜູ້ໃຊ້**:

* ລວມປະລິມານ
* ຄຳນວນເປີເຊັນ
* ແປຜົນສະດຸນລະຫວ່າງອຸປະທານ ແລະຄວາມຕ້ອງການ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບວິເຄາະ DOM:

> **ອ່ານພາບລວມ order book → ລວມລະດັບຕ່າງໆ → ປະເມີນສະພາບຄ່ອງ → ສະຫຼຸບຜົນ**

method `market_book_get()` ສະໜອງຂໍ້ມູນ DOM ດິບ. ສ່ວນການວິເຄາະ ແລະສ້າງ signal ເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້ທັງໝົດ.
