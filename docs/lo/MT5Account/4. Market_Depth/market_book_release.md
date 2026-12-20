# ຍົກເລີກການສະໝັກ Market Depth

> **Request:** ຍົກເລີກການສະໝັກຮັບການອັບເດດ Depth of Market (order book) ຂອງ symbol.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.market_book_release(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `MarketBookRelease` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)
* **Enum ໃນ method ນີ້:** 0 enum (ຜົນລັບ boolean ແບບງ່າຍ)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        ປິດ Depth of Market (DOM) ຂອງ symbol ແລະຍົກເລີກການສະໝັກຮັບການອັບເດດ.

        ຄ່າທີ່ຄືນກັບ:
            MarketBookReleaseData: ຜົນການຍົກເລີກການສະໝັກ.
        """
```

**message ຂອງ request:**

```protobuf
MarketBookReleaseRequest {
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

ຄືນຄ່າເປັນອັອບເຈັກ `MarketBookReleaseData`.

**field ຂອງ MarketBookReleaseData:**

| ຟິວ | ປະເພດ | ຄຳອະທິບາຍ |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True ຖ້າຍົກເລີກການສະໝັກສຳເລັດແລ້ວ|

---

## 💬 ສະຫຼຸບສັ້ນໆ

* **ມັນເຮັດຫຍັງ.** ຍົກເລີກການສະໝັກຮັບຂໍ້ມູນຕະຫຼາດ Level 2 (order book) ຂອງ symbol.
* **ໃຊ້ເພື່ອຫຍັງ.** ລ້າງຊັບພະຍາກອນ ແລະຢຸດຮັບການອັບເດດ DOM ເມື່ອບໍ່ຕ້ອງການແລ້ວ.
* **ແນວປະຕິບັດທີ່ດີ.** ເມື່ອຕິດຕາມ DOM ສຳເລັດ ໃຫ້ເອີ້ນ method ນີ້ທຸກຄັ້ງເພື່ອຄືນຊັບພະຍາກອນ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ຍົກເລີກການສະໝັກຮັບການອັບເດດ DOM
* ຄືນຊັບພະຍາກອນຂອງລະບົບ
* ລ້າງຂໍ້ມູນຫຼັງວິເຄາະ DOM
* ຢຸດຕິດຕາມ market depth
* ຈັດການວົງຈອນການສະໝັກຮັບຂໍ້ມູນ
* ຫຼຸດການໃຊ້ bandwidth

---

## 📚 ບົດສອນ

ຄຳອະທິບາຍແບບລະອຽດທີລະບັນທັດພ້ອມຕົວຢ່າງ ອ່ານໄດ້ທີ່:
**[MarketBookRelease - ວິທີເຮັດວຽກ](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method `MT5Account` ທຸກອັນມີການປ້ອງກັນໃນຕົວຈາກ gRPC error ຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **ລ້າງຊັບພະຍາກອນ:** ເມື່ອຕິດຕາມ DOM ສຳເລັດ ໃຫ້ເອີ້ນ method ນີ້ທຸກຄັ້ງ.
* **ບໍ່ມີ error ຖ້າບໍ່ໄດ້ສະໝັກ:** ເອີ້ນໄດ້ຢ່າງປອດໄພ ເຖິງວ່າຕອນນັ້ນຈະບໍ່ໄດ້ສະໝັກຮັບຢູ່ກໍຕາມ.
* **ແຍກຕາມ symbol:** ຕ້ອງຍົກເລີກການສະໝັກແຕ່ລະ symbol ແຍກກັນ.
* **ໃຊ້ຄູ່ກັບ add:** `market_book_add` ແຕ່ລະຄັ້ງຄວນມີ `market_book_release` ທີ່ຄູ່ກັນ.
* **ລ້າງການສະໝັກເມື່ອຈົບ session:** ການສະໝັກຈະຍັງຄົງຢູ່ ຈົນກວ່າຈະຍົກເລີກເອງ ຫຼື session ສິ້ນສຸດ.
* **ກວດຜົນສຳເລັດ:** ກວດຄ່າ `closed_successfully == True` ທຸກຄັ້ງ.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ຍົກເລີກການສະໝັກແບບພື້ນຖານ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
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

        # ສະໝັກຮັບ DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] ສະໝັກຮັບ DOM ຂອງ {symbol} ແລ້ວ")

        # ວິເຄາະຂໍ້ມູນ...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] ມີ {len(dom_data.mql_book_infos)} ລະດັບ DOM")

        # ຍົກເລີກການສະໝັກເມື່ອເຮັດວຽກສຳເລັດ
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] ຍົກເລີກການສະໝັກ DOM ຂອງ {symbol} ແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) ຮູບແບບ context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager ສຳລັບລ້າງການສະໝັກ DOM ອັດຕະໂນມັດ"""
    try:
        # ສະໝັກຮັບ
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"ສະໝັກຮັບ DOM ຂອງ {symbol} ບໍ່ສຳເລັດ")

        print(f"[SUBSCRIBED] ສະໝັກຮັບ DOM ຂອງ {symbol} ແລ້ວ")
        yield
    finally:
        # ຍົກເລີກການສະໝັກທຸກຄັ້ງກ່ອນອອກ
        await account.market_book_release(symbol)
        print(f"[RELEASED] ຍົກເລີກ DOM ຂອງ {symbol} ແລ້ວ")

async def main():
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
        async with dom_subscription(account, "EURUSD"):
            # DOM ເປີດໃຊ້ຢູ່ໃນຈຸດນີ້
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] ມີ {len(dom_data.mql_book_infos)} ລະດັບ DOM")
        # ລະບົບຈະຍົກເລີກ DOM ອັດຕະໂນມັດຢູ່ຈຸດນີ້

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) ຍົກເລີກຫຼາຍ symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # ສະໝັກຮັບຫຼາຍ symbol
        print("[SUBSCRIBING] ກຳລັງສະໝັກຮັບຫຼາຍ symbol...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] ສະໝັກຮັບ {symbol} ແລ້ວ")

        # ວິເຄາະຂໍ້ມູນ...
        await asyncio.sleep(5)

        # ຍົກເລີກການສະໝັກຂອງທຸກ symbol
        print("\n[RELEASING] ກຳລັງຍົກເລີກທຸກການສະໝັກ...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] ຍົກເລີກ {symbol} ແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) ຈັດການ error ແລະລ້າງຊັບພະຍາກອນ

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # ສະໝັກຮັບ
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] ສະໝັກຮັບ {symbol} ບໍ່ສຳເລັດ")
            return

        subscribed = True
        print(f"[SUBSCRIBED] ສະໝັກຮັບ DOM ຂອງ {symbol} ແລ້ວ")

        # ວິເຄາະຂໍ້ມູນ
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] ມີ {len(dom_data.mql_book_infos)} ລະດັບ")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] ເກີດ error ທີ່ບໍ່ຄາດໄວ້: {e}")

    finally:
        # ລ້າງຊັບພະຍາກອນທຸກຄັ້ງ ຖ້າໄດ້ສະໝັກຮັບແລ້ວ
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] ຍົກເລີກ DOM ຂອງ {symbol} ສຳເລັດແລ້ວ")
                else:
                    print(f"[WARNING] ຍົກເລີກ DOM ຂອງ {symbol} ບໍ່ສຳເລັດ")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) class ຈັດການການສະໝັກຮັບ

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """ສະໝັກຮັບ DOM ພ້ອມຕິດຕາມສະຖານະ"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (ທັງໝົດ: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] ສະໝັກຮັບ {symbol} ບໍ່ສຳເລັດ")
            return False

    async def unsubscribe(self, symbol: str):
        """ຍົກເລີກການສະໝັກ DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] ບໍ່ພົບ {symbol} ໃນລາຍການສະໝັກທີ່ໃຊ້ຢູ່")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] ຍົກເລີກ {symbol} ແລ້ວ (ຍັງເຫຼືອ: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] ຍົກເລີກການສະໝັກ {symbol} ບໍ່ສຳເລັດ")
            return False

    async def release_all(self):
        """ຍົກເລີກການສະໝັກທີ່ເປີດຢູ່ທັງໝົດ"""
        print(f"[RELEASING] ກຳລັງຍົກເລີກ {len(self.active_subscriptions)} ລາຍການ...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] ຍົກເລີກທຸກການສະໝັກແລ້ວ")

    def list_active(self):
        """ສະແດງລາຍການສະໝັກທີ່ເປີດຢູ່ທັງໝົດ"""
        return list(self.active_subscriptions)

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    manager = DOMSubscriptionManager(account)

    try:
        # ສະໝັກຮັບຫຼາຍ symbol
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] ລາຍການສະໝັກທີ່ເປີດຢູ່: {manager.list_active()}")

        # ວິເຄາະຂໍ້ມູນ...
        await asyncio.sleep(5)

        # ຍົກເລີກ symbol ສະເພາະ
        await manager.unsubscribe("GBPUSD")

        # ຍົກເລີກລາຍການທີ່ເຫຼືອທັງໝົດ
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) function ຊ່ວຍດຶງພາບລວມ DOM ຊົ່ວຄາວ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    function ຊ່ວຍດຶງພາບລວມ DOM ແບບໄວ ພ້ອມລ້າງຊັບພະຍາກອນອັດຕະໂນມັດ.
    ສະໝັກຮັບ -> ດຶງຂໍ້ມູນ -> ຍົກເລີກການສະໝັກ
    """
    try:
        # ສະໝັກຮັບ
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] ສະໝັກຮັບ {symbol} ບໍ່ສຳເລັດ")
            return None

        # ດຶງຂໍ້ມູນ DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # ຍົກເລີກການສະໝັກທຸກຄັ້ງ
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] ເກີດ error ໃນຂັ້ນຕອນລ້າງຊັບພະຍາກອນ: {e}")

async def main():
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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] ກຳລັງດຶງ DOM ຂອງ {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  ຈຳນວນລະດັບ: {len(dom_data.mql_book_infos)}")
                print(f"  ປະລິມານ BUY: {buy_volume:.2f} lot")
                print(f"  ປະລິມານ SELL: {sell_volume:.2f} lot")

            await asyncio.sleep(1)  # ພັກສັ້ນໆລະຫວ່າງການດຶງພາບລວມແຕ່ລະຄັ້ງ

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [MarketBookAdd](./market_book_add.md) - ສະໝັກຮັບການອັບເດດ DOM
* [MarketBookGet](./market_book_get.md) - ດຶງຂໍ້ມູນ DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - ຈັດການ symbol ໃນ Market Watch
