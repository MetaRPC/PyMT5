# ສະໝັກຮັບຂໍ້ມູນ Market Depth (DOM)

> **Request:** ສະໝັກຮັບການອັບເດດ Depth of Market (order book) ຂອງ symbol.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.market_book_add(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `MarketBookAdd` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)
* **Enum ໃນ method ນີ້:** 0 enum (ຜົນລັບ boolean ແບບງ່າຍ)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        ເປີດ Depth of Market (DOM) ຂອງ symbol ແລະສະໝັກຮັບການອັບເດດ.

        ຄ່າທີ່ຄືນກັບ:
            MarketBookAddData: ຜົນການສະໝັກຮັບຂໍ້ມູນ.
        """
```

**message ຂອງ request:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // ຊື່ symbol
}
```

---

## 🔽 ຂໍ້ມູນເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | ຊື່ symbol (ຕົວຢ່າງ "EURUSD")                 |
| `deadline`           | `Optional[datetime]`           | ເວລາສິ້ນສຸດການດຳເນີນງານ (ບໍ່ບັງຄັບ)       |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event ສຳລັບຍົກເລີກ request (ບໍ່ບັງຄັບ)        |

---

## ⬆️ ຜົນລັບ

ຄືນຄ່າເປັນອັອບເຈັກ `MarketBookAddData`.

**field ຂອງ MarketBookAddData:**

| ຟິວ | ປະເພດ | ຄຳອະທິບາຍ |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True ຖ້າສະໝັກຮັບຂໍ້ມູນສຳເລັດ  |

---

## 💬 ສະຫຼຸບສັ້ນໆ

* **ມັນເຮັດຫຍັງ.** ສະໝັກຮັບຂໍ້ມູນຕະຫຼາດ Level 2 (order book) ຂອງ symbol.
* **ໃຊ້ເພື່ອຫຍັງ.** ຕ້ອງເອີ້ນກ່ອນ `market_book_get` ເພື່ອດຶງຂໍ້ມູນ DOM.
* **ສະໝັກຄັ້ງດຽວ.** ເອີ້ນຄັ້ງດຽວຕໍ່ symbol ແລ້ວໃຊ້ `market_book_get` ເພື່ອດຶງຂໍ້ມູນ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ສະໝັກຮັບການອັບເດດ market depth (DOM)
* ເປີດໃຊ້ການເຂົ້າເຖິງຂໍ້ມູນ Level 2 ຂອງ symbol
* ກຽມຂໍ້ມູນສຳລັບວິເຄາະ order book
* ຕິດຕາມລະດັບສະພາບຄ່ອງ Bid/Ask
* ວິເຄາະໂຄງສ້າງລະດັບລະອຽດຂອງຕະຫຼາດ

---

## 📚 ບົດສອນ

ຄຳອະທິບາຍແບບລະອຽດທີລະບັນທັດພ້ອມຕົວຢ່າງ ອ່ານໄດ້ທີ່:
**[market_book_add - ວິທີເຮັດວຽກ](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method `MT5Account` ທຸກອັນມີການປ້ອງກັນໃນຕົວຈາກ gRPC error ຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **ຕ້ອງສະໝັກຮັບກ່ອນ:** ຕ້ອງເອີ້ນ method ນີ້ກ່ອນ `market_book_get`.
* **ຕ້ອງເລືອກ symbol ກ່ອນ:** ກວດໃຫ້ແນ່ໃຈວ່າ symbol ຢູ່ໃນ Market Watch ກ່ອນສະໝັກຮັບ.
* **ການຮອງຮັບຂອງ broker:** broker ບາງລາຍບໍ່ໄດ້ໃຫ້ຂໍ້ມູນ DOM.
* **ລ້າງຊັບພະຍາກອນ:** ເມື່ອໃຊ້ສຳເລັດ ໃຫ້ເອີ້ນ `market_book_release` ເພື່ອຍົກເລີກການສະໝັກ.
* **ສະໝັກຄັ້ງດຽວ:** ສະໝັກຮັບຕໍ່ symbol ພຽງຄັ້ງດຽວກໍພໍ.
* **ກວດຜົນສຳເລັດ:** ກວດຄ່າ `opened_successfully == True` ທຸກຄັ້ງ.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ສະໝັກຮັບ DOM ຂອງ EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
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
        # ສະໝັກຮັບ DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] ສະໝັກຮັບ DOM ຂອງ EURUSD ສຳເລັດແລ້ວ")
        else:
            print(f"[FAILED] ສະໝັກຮັບ DOM ບໍ່ສຳເລັດ")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) ສະໝັກຮັບແລະກວດຢືນຢັນ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # ກ່ອນອື່ນ ກວດໃຫ້ແນ່ໃຈວ່າເລືອກ symbol ໄວ້ໃນ Market Watch ແລ້ວ
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] ເລືອກ symbol {symbol} ໄວ້ໃນ Market Watch ແລ້ວ")

        # ຈາກນັ້ນສະໝັກຮັບ DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] ສະໝັກຮັບ DOM ຂອງ {symbol} ສຳເລັດແລ້ວ")

            # ກວດຢືນຢັນໂດຍດຶງຂໍ້ມູນ DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM ມີ {len(dom_data.mql_book_infos)} ລະດັບ")
        else:
            print(f"[2] ສະໝັກຮັບ DOM ບໍ່ສຳເລັດ")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) ສະໝັກຮັບຫຼາຍ symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - ສະໝັກຮັບ DOM ແລ້ວ")
            else:
                print(f"[FAIL] {symbol} - ສະໝັກຮັບບໍ່ສຳເລັດ")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) ສະໝັກຮັບພ້ອມຈັດການ error

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # ສະໝັກຮັບ DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] ສະໝັກຮັບ DOM ຂອງ {symbol} ສຳເລັດແລ້ວ")
            return True
        else:
            print(f"[WARNING] ຜົນການສະໝັກຮັບເປັນ false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] ເກີດ error ທີ່ບໍ່ຄາດໄວ້: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) ກວດວ່າ broker ຮອງຮັບ DOM ຫຼືບໍ່

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("ກຳລັງກວດການຮອງຮັບ DOM ຂອງ symbol:\n")
        print(f"{'Symbol':<10} {'ຮອງຮັບ DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # ລອງດຶງຂໍ້ມູນ DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'ໄດ້ ('+str(len(dom_data.mql_book_infos))+' ລະດັບ)':<15}")
                    else:
                        print(f"{symbol:<10} {'ບໍ່ມີຂໍ້ມູນ':<15}")

                    # ລ້າງຊັບພະຍາກອນ
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'ບໍ່ຮອງຮັບ':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) ສະໝັກຮັບແລະຕິດຕາມ DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """ສະໝັກຮັບແລະຕິດຕາມ DOM ຕາມໄລຍະເວລາທີ່ກຳນົດ"""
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
        # ສະໝັກຮັບ DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] ສະໝັກຮັບ DOM ຂອງ {symbol} ບໍ່ສຳເລັດ")
            return

        print(f"[SUBSCRIBED] ກຳລັງຕິດຕາມ DOM ຂອງ {symbol} ເປັນເວລາ {duration} ວິນາທີ\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # ດຶງສະຖານະ DOM ປັດຈຸບັນ
            dom_data = await account.market_book_get(symbol)

            # ລ້າງໜ້າຈໍ
            print("\033[2J\033[H")

            print(f"=== Market Depth ຂອງ {symbol} ===")
            print(f"ຈຳນວນລະດັບທັງໝົດ: {len(dom_data.mql_book_infos)}\n")

            print(f"{'ປະເພດ':<10} {'ລາຄາ':<15} {'ປະລິມານ':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # ສະແດງ 10 ລະດັບທຳອິດ
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # ອັບເດດທຸກໆ 1 ວິນາທີ

        # ຍົກເລີກການສະໝັກເມື່ອເຮັດວຽກສຳເລັດ
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] ຢຸດຕິດຕາມ DOM ຂອງ {symbol} ແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [MarketBookGet](./market_book_get.md) - ດຶງຂໍ້ມູນ DOM ປັດຈຸບັນ
* [MarketBookRelease](./market_book_release.md) - ຍົກເລີກການສະໝັກ DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - ເພີ່ມ symbol ໃສ່ Market Watch
