# Abonnement op marktdiepte opzeggen

> **Verzoek:** het abonnement op marktdiepte-updates (orderboek) voor een symbool opzeggen.

**API-informatie:**

* **Python API:** `MT5Account.market_book_release(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `MarketBookRelease` (gedefinieerd in `mt5-term-api-market-info.proto`)
* **Enums in deze methode:** 0 enums (eenvoudig booleaans resultaat)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        Sluit de marktdiepte (DOM) voor een symbool en zegt het abonnement op updates op.

        Returns:
            MarketBookReleaseData: resultaat van het opzeggen van het abonnement.
        """
```

**Verzoekbericht:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symboolnaam (bijv. "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Deadline voor de operatie (optioneel)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om het verzoek te annuleren (optioneel) |

---

## ⬆️ Uitvoer

Geeft een `MarketBookReleaseData`-object terug.

**MarketBookReleaseData-velden:**

| Veld                   | Type   | Beschrijving                         |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True als het opzeggen is gelukt      |

---

## 💬 Alleen het essentiële

* **Wat het is.** Zegt het abonnement op Level 2-marktgegevens (orderboek) voor een symbool op.
* **Waarom je het nodig hebt.** Resources opschonen en stoppen met het ontvangen van DOM-updates wanneer die niet langer nodig zijn.
* **Best practice.** Roep altijd aan wanneer je klaar bent met het monitoren van het DOM om resources vrij te geven.

---

## 🎯 Doel

Gebruik het om:

* Het abonnement op DOM-updates op te zeggen
* Systeemresources vrij te geven
* Op te schonen na DOM-analyse
* Het monitoren van de marktdiepte te stoppen
* De levenscyclus van abonnementen te beheren
* Het bandbreedtegebruik te verminderen

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**[MarketBookRelease - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Resource-opschoning:** roep dit altijd aan wanneer je klaar bent met het monitoren van het DOM.
* **Geen fout als er geen abonnement is:** veilig om aan te roepen, ook als er geen actief abonnement is.
* **Per symbool:** elk symbool moet afzonderlijk worden vrijgegeven.
* **Gekoppeld aan add:** elke `market_book_add` moet een bijbehorende `market_book_release` hebben.
* **Sessie-opschoning:** abonnementen blijven bestaan totdat ze expliciet worden vrijgegeven of de sessie eindigt.
* **Resultaat controleren:** verifieer altijd `closed_successfully == True`.

---

## 🔗 Gebruiksvoorbeelden

### 1) Basis-abonnement opzeggen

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

        # Abonneren op het DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # Enige analyse uitvoeren...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM-niveaus")

        # Abonnement opzeggen wanneer klaar
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM vrijgegeven")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Context manager-patroon

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager voor automatische opschoning van het DOM-abonnement"""
    try:
        # Abonneren
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Kon niet abonneren op {symbol}-DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # Altijd vrijgeven bij het afsluiten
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
            # Het DOM is hier actief
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM-niveaus")
        # Het DOM wordt hier automatisch vrijgegeven

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Meerdere symbolen vrijgeven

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
        # Abonneren op meerdere symbolen
        print("[SUBSCRIBING] Op meerdere symbolen...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} geabonneerd")

        # Analyse uitvoeren...
        await asyncio.sleep(5)

        # Alle symbolen vrijgeven
        print("\n[RELEASING] Alle abonnementen...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} vrijgegeven")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Foutafhandeling en opschoning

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
        # Abonneren
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Abonneren op {symbol} mislukt")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # Analyse uitvoeren
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} niveaus")

    except ApiExceptionMT5 as e:
        print(f"[API-FOUT] {e}")

    except Exception as e:
        print(f"[ERROR] Onverwachte fout: {e}")

    finally:
        # Altijd opschonen als er een abonnement is
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM succesvol vrijgegeven")
                else:
                    print(f"[WARNING] {symbol} DOM vrijgeven mislukt")
            except Exception as e:
                print(f"[OPSCHOON-FOUT] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Klasse voor abonnementenbeheer

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Abonneren op het DOM en het abonnement bijhouden"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Totaal: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Kon niet abonneren op {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Het abonnement op het DOM opzeggen"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} staat niet in de actieve abonnementen")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Resterend: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Kon abonnement op {symbol} niet opzeggen")
            return False

    async def release_all(self):
        """Alle actieve abonnementen vrijgeven"""
        print(f"[RELEASING] Alle {len(self.active_subscriptions)} abonnementen...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Alle abonnementen vrijgegeven")

    def list_active(self):
        """Alle actieve abonnementen opsommen"""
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
        # Abonneren op meerdere symbolen
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Abonnementen: {manager.list_active()}")

        # Analyse uitvoeren...
        await asyncio.sleep(5)

        # Een specifiek symbool vrijgeven
        await manager.unsubscribe("GBPUSD")

        # Alle resterende vrijgeven
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Helper voor een tijdelijke DOM-momentopname

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Helperfunctie om snel een DOM-momentopname op te halen met automatische opschoning.
    Abonneren -> Gegevens ophalen -> Vrijgeven
    """
    try:
        # Abonneren
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Abonneren op {symbol} mislukt")
            return None

        # De DOM-gegevens ophalen
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Altijd vrijgeven
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Fout tijdens opschoning: {e}")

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
            print(f"\n[SNAPSHOT] {symbol}-DOM ophalen...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Niveaus: {len(dom_data.mql_book_infos)}")
                print(f"  BUY-volume: {buy_volume:.2f} lots")
                print(f"  SELL-volume: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Korte pauze tussen momentopnames

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Zie ook

* [MarketBookAdd](./market_book_add.md) - Abonneren op DOM-updates
* [MarketBookGet](./market_book_get.md) - DOM-gegevens ophalen
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market Watch-symbolen beheren
