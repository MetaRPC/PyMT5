# Leiratkozás piaci mélységről (DOM)

> **Kérés:** Depth of Market (order book) frissítésekről leiratkozás egy szimbólumhoz.

**API információk:**

* **Python API:** `MT5Account.market_book_release(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `MarketBookRelease` (definiálva: `mt5-term-api-market-info.proto`)
* **Enumok ebben a metódusban:** 0 (egyszerű logikai eredmény)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        Bezárja a Depth of Market (DOM) ablakot egy szimbólumhoz és leiratkozik a frissítésekről.

        Returns:
            MarketBookReleaseData: Leiratkozás eredménye.
        """
```

**Kérés üzenet:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Bemenet

| Paraméter            | Típus                           | Leírás                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Szimbólumnév (pl. „EURUSD”)                  |
| `deadline`           | `Optional[datetime]`           | Művelet határideje (opcionális)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Kérés megszakítása (opcionális)        |

---

## ⬆️ Kimenet

`MarketBookReleaseData` objektum.

**MarketBookReleaseData mezők:**

| Mező                  | Típus   | Leírás                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True, ha a leiratkozás sikeres|

---

## 💬 Lényeg röviden

* **Mi ez.** Level 2 piaci adat (order book) lemondása egy szimbólumhoz.
* **Miért kell.** Erőforrások felszabadítása, ha már nincs szükség DOM frissítésekre.
* **Ajánlott.** DOM monitorozás után mindig hívd meg az erőforrások felszabadításához.

---

## 🎯 Cél

* Leiratkozás DOM frissítésekről
* Rendszererőforrások felszabadítása
* Takarítás DOM elemzés után
* Piaci mélység monitorozás leállítása
* Feliratkozás életciklus kezelése
* Sávszélesség csökkentése

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**[market_book_release – hogyan működik](../HOW_IT_WORK/4.%20Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** `execute_with_reconnect` átmeneti gRPC hibákra.
* **Erőforrás takarítás:** DOM monitorozás végén mindig hívd meg.
* **Nincs hiba, ha nincs feliratkozás:** Biztonságos hívni feliratkozás nélkül is.
* **Szimbólumonként:** Minden szimbólum külön release.
* **Párban az add-del:** Minden `market_book_add`-hez tartozzon `market_book_release`.
* **Munkamenet:** Feliratkozások addig élnek, amíg explicit release vagy session vége.
* **Siker ellenőrzése:** `closed_successfully == True`.

---

## 🔗 Használati példák

### 1) Alap leiratkozás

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

        # Feliratkozás DOM-ra
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # Elemzés...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM levels")

        # Leiratkozás kész után
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM released")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Context manager minta

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager automatikus DOM feliratkozás takarításhoz"""
    try:
        # Feliratkozás
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # Kilépéskor mindig release
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")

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
            # DOM aktív
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM levels")
        # DOM automatikusan released

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Több szimbólum release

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
        # Feliratkozás több szimbólumra
        print("[SUBSCRIBING] To multiple symbols...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} subscribed")

        # Elemzés...
        await asyncio.sleep(5)

        # Minden szimbólum release
        print("\n[RELEASING] All subscriptions...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} released")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Hibakezelés és takarítás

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
        # Feliratkozás
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Failed to subscribe to {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # Elemzés végrehajtása
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} levels")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Unexpected error: {e}")

    finally:
        # Feliratkozás esetén mindig takarítás
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM released successfully")
                else:
                    print(f"[WARNING] Failed to release {symbol} DOM")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Feliratkozás-kezelő osztály

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """DOM feliratkozás nyilvántartással"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Total: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Could not subscribe to {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Leiratkozás DOM-ról"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} not in active subscriptions")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Remaining: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Could not unsubscribe from {symbol}")
            return False

    async def release_all(self):
        """Minden aktív feliratkozás release"""
        print(f"[RELEASING] All {len(self.active_subscriptions)} subscriptions...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] All subscriptions released")

    def list_active(self):
        """Aktív feliratkozások listája"""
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
        # Több szimbólum feliratkozása
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Subscriptions: {manager.list_active()}")

        # Elemzés...
        await asyncio.sleep(5)

        # Egy szimbólum release
        await manager.unsubscribe("GBPUSD")

        # A maradék release
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Ideiglenes DOM pillanatkép segéd

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Gyors DOM pillanatkép automatikus takarítással.
    Feliratkozás -> Adat -> Release
    """
    try:
        # Feliratkozás
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Failed to subscribe to {symbol}")
            return None

        # DOM adat
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Mindig release
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Cleanup error: {e}")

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
            print(f"\n[SNAPSHOT] Getting {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Levels: {len(dom_data.mql_book_infos)}")
                print(f"  BUY volume: {buy_volume:.2f} lots")
                print(f"  SELL volume: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Rövid szünet pillanatképek között

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lásd még

* [market_book_add](./market_book_add.md) – feliratkozás DOM frissítésekre
* [market_book_get](./market_book_get.md) – DOM adat lekérése
* [symbol_select](../2.%20Symbol_Information/symbol_select.md) – Piacfigyelő szimbólumok
