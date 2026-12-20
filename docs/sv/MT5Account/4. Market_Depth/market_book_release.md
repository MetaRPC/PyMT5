# Avsluta prenumerationen på marknadsdjup

> **Begäran:** avsluta prenumerationen på uppdateringar av marknadsdjup (orderbok) för en symbol.

**API-information:**

* **Python-API:** `MT5Account.market_book_release(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `MarketBookRelease` (definierad i `mt5-term-api-market-info.proto`)
* **Enums i denna metod:** 0 enums (enkelt booleskt resultat)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Klient på låg nivå (genererad):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        Stänger marknadsdjupet (DOM) för en symbol och avslutar prenumerationen på uppdateringar.

        Returns:
            MarketBookReleaseData: resultat av avslutad prenumeration.
        """
```

**Begäranmeddelande:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symbolnamn (t.ex. "EURUSD")                   |
| `deadline`           | `Optional[datetime]`           | Tidsgräns för operationen (valfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta begäran (valfri)     |

---

## ⬆️ Utdata

Returnerar ett `MarketBookReleaseData`-objekt.

**MarketBookReleaseData-fält:**

| Fält                   | Typ    | Beskrivning                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True om prenumerationen avslutades framgångsrikt |

---

## 💬 Bara det väsentliga

* **Vad det är.** Avslutar prenumerationen på Level 2-marknadsdata (orderbok) för en symbol.
* **Varför du behöver det.** Rensa upp resurser och sluta ta emot DOM-uppdateringar när de inte längre behövs.
* **Bästa praxis.** Anropa alltid när du är klar med DOM-övervakning för att frigöra resurser.

---

## 🎯 Syfte

Använd det för att:

* Avsluta prenumerationen på DOM-uppdateringar
* Frigöra systemresurser
* Rensa upp efter DOM-analys
* Stoppa övervakning av marknadsdjup
* Hantera prenumerationens livscykel
* Minska bandbreddsanvändning

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[MarketBookRelease - Hur det fungerar](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Resursrensning:** anropa alltid detta när du är klar med DOM-övervakning.
* **Inget fel om inte prenumererad:** säker att anropa även om du inte är prenumererad för närvarande.
* **Per symbol:** varje symbol måste frigöras separat.
* **Parad med add:** varje `market_book_add` bör ha en motsvarande `market_book_release`.
* **Sessionsrensning:** prenumerationer kvarstår tills de uttryckligen frigörs eller sessionen avslutas.
* **Kontrollera resultatet:** verifiera alltid att `closed_successfully == True`.

---

## 🔗 Användningsexempel

### 1) Grundläggande avslutande av prenumeration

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

        # Prenumerera på DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # Utför viss analys...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM-nivåer")

        # Avsluta prenumerationen när det är klart
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM frigjord")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Mönster med context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager för automatisk rensning av DOM-prenumeration"""
    try:
        # Prenumerera
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Kunde inte prenumerera på {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # Frigör alltid vid avslut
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
            # DOM är aktiv här
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM-nivåer")
        # DOM frigörs automatiskt här

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Frigör flera symboler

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
        # Prenumerera på flera symboler
        print("[SUBSCRIBING] På flera symboler...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} prenumererad")

        # Utför analys...
        await asyncio.sleep(5)

        # Frigör alla symboler
        print("\n[RELEASING] Alla prenumerationer...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} frigjord")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Felhantering och rensning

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
        # Prenumerera
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Kunde inte prenumerera på {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # Utför analys
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} nivåer")

    except ApiExceptionMT5 as e:
        print(f"[API-FEL] {e}")

    except Exception as e:
        print(f"[ERROR] Oväntat fel: {e}")

    finally:
        # Rensa alltid upp om prenumererad
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM frigjord framgångsrikt")
                else:
                    print(f"[WARNING] Kunde inte frigöra {symbol} DOM")
            except Exception as e:
                print(f"[RENSNINGSFEL] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Klass för prenumerationshantering

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Prenumerera på DOM med spårning"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Totalt: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Kunde inte prenumerera på {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Avsluta prenumerationen på DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} finns inte bland aktiva prenumerationer")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Återstående: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Kunde inte avsluta prenumerationen på {symbol}")
            return False

    async def release_all(self):
        """Frigör alla aktiva prenumerationer"""
        print(f"[RELEASING] Alla {len(self.active_subscriptions)} prenumerationer...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Alla prenumerationer frigjorda")

    def list_active(self):
        """Lista alla aktiva prenumerationer"""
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
        # Prenumerera på flera symboler
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Prenumerationer: {manager.list_active()}")

        # Utför analys...
        await asyncio.sleep(5)

        # Frigör specifik symbol
        await manager.unsubscribe("GBPUSD")

        # Frigör alla återstående
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Hjälpfunktion för tillfällig DOM-ögonblicksbild

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Hjälpfunktion för att snabbt hämta en DOM-ögonblicksbild med automatisk rensning.
    Prenumerera -> Hämta data -> Frigör
    """
    try:
        # Prenumerera
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Kunde inte prenumerera på {symbol}")
            return None

        # Hämta DOM-data
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Frigör alltid
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Rensningsfel: {e}")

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
            print(f"\n[SNAPSHOT] Hämtar {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Nivåer: {len(dom_data.mql_book_infos)}")
                print(f"  BUY-volym: {buy_volume:.2f} lots")
                print(f"  SELL-volym: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Kort paus mellan ögonblicksbilder

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se även

* [MarketBookAdd](./market_book_add.md) - Prenumerera på DOM-uppdateringar
* [MarketBookGet](./market_book_get.md) - Hämta DOM-data
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Hantera Market Watch-symboler
