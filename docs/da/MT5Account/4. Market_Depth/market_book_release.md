# Afmeld abonnement på Market Depth

> **Anmodning:** Afmeld abonnementet på opdateringer af Depth of Market (ordrebogen) for et symbol.

**API-information:**

* **Python API:** `MT5Account.market_book_release(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `MarketBookRelease` (defineret i `mt5-term-api-market-info.proto`)
* **Enums i denne metode:** 0 enums (simpelt boolesk resultat)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Lav-niveau-klient (genereret):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        Lukker Depth of Market (DOM) for et symbol og afmelder abonnementet på opdateringer.

        Returns:
            MarketBookReleaseData: Resultat af afmeldingen.
        """
```

**Anmodningsbesked:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symbolnavn (f.eks. "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Deadline for operationen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere anmodningen (valgfri)  |

---

## ⬆️ Output

Returnerer et `MarketBookReleaseData`-objekt.

**MarketBookReleaseData-felter:**

| Felt                   | Type   | Beskrivelse                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True, hvis afmeldingen lykkedes      |

---

## 💬 Kun det væsentlige

* **Hvad det er.** Afmelder abonnementet på Level 2-markedsdata (ordrebogen) for et symbol.
* **Hvorfor du har brug for det.** Ryd op i ressourcer og stop med at modtage DOM-opdateringer, når du ikke længere har brug for dem.
* **Bedste praksis.** Kald altid, når du er færdig med at overvåge DOM, for at frigive ressourcer.

---

## 🎯 Formål

Brug den til at:

* Afmelde abonnementet på DOM-opdateringer
* Frigive systemressourcer
* Rydde op efter DOM-analyse
* Stoppe overvågning af markedsdybde
* Styre abonnementets livscyklus
* Reducere båndbreddeforbrug

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[MarketBookRelease - Sådan virker det](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Oprydning af ressourcer:** Kald altid denne, når du er færdig med DOM-overvågning.
* **Ingen fejl, hvis der ikke er abonneret:** Sikker at kalde, selv hvis der ikke aktuelt er abonneret.
* **Per symbol:** Hvert symbol skal frigives separat.
* **Parret med add:** Hver `market_book_add` bør have et matchende `market_book_release`.
* **Sessionsoprydning:** Abonnementer varer ved, indtil de eksplicit frigives, eller sessionen afsluttes.
* **Tjek succes:** Verificér altid `closed_successfully == True`.

---

## 🔗 Eksempler på brug

### 1) Grundlæggende afmelding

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

        # Abonnér på DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[ABONNERET] {symbol} DOM")

        # Udfør lidt analyse...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSE] {len(dom_data.mql_book_infos)} DOM-niveauer")

        # Afmeld, når du er færdig
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[AFMELDT] {symbol} DOM frigivet")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Context manager-mønster

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager til automatisk oprydning af DOM-abonnement"""
    try:
        # Abonnér
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Kunne ikke abonnere på {symbol} DOM")

        print(f"[ABONNERET] {symbol} DOM")
        yield
    finally:
        # Frigiv altid ved exit
        await account.market_book_release(symbol)
        print(f"[FRIGIVET] {symbol} DOM")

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
            # DOM er aktiv her
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSE] {len(dom_data.mql_book_infos)} DOM-niveauer")
        # DOM frigives automatisk her

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Frigiv flere symboler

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
        # Abonnér på flere symboler
        print("[ABONNERER] På flere symboler...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} abonneret")

        # Udfør analyse...
        await asyncio.sleep(5)

        # Frigiv alle symboler
        print("\n[FRIGIVER] Alle abonnementer...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} frigivet")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Fejlhåndtering og oprydning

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
        # Abonnér
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[FEJL] Kunne ikke abonnere på {symbol}")
            return

        subscribed = True
        print(f"[ABONNERET] {symbol} DOM")

        # Udfør analyse
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSE] {len(dom_data.mql_book_infos)} niveauer")

    except ApiExceptionMT5 as e:
        print(f"[API-FEJL] {e}")

    except Exception as e:
        print(f"[FEJL] Uventet fejl: {e}")

    finally:
        # Ryd altid op, hvis der er abonneret
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[OPRYDNING] {symbol} DOM frigivet korrekt")
                else:
                    print(f"[ADVARSEL] Kunne ikke frigive {symbol} DOM")
            except Exception as e:
                print(f"[OPRYDNINGSFEJL] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Klasse til administration af abonnementer

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Abonnér på DOM med sporing"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[ABONNERET] {symbol} (I alt: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[MISLYKKEDES] Kunne ikke abonnere på {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Afmeld abonnement på DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[ADVARSEL] {symbol} er ikke blandt de aktive abonnementer")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[AFMELDT] {symbol} (Tilbage: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[MISLYKKEDES] Kunne ikke afmelde abonnementet på {symbol}")
            return False

    async def release_all(self):
        """Frigiv alle aktive abonnementer"""
        print(f"[FRIGIVER] Alle {len(self.active_subscriptions)} abonnementer...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[FÆRDIG] Alle abonnementer frigivet")

    def list_active(self):
        """Vis alle aktive abonnementer"""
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
        # Abonnér på flere symboler
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[AKTIVE] Abonnementer: {manager.list_active()}")

        # Udfør analyse...
        await asyncio.sleep(5)

        # Frigiv et bestemt symbol
        await manager.unsubscribe("GBPUSD")

        # Frigiv alle resterende
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Hjælpefunktion til midlertidigt DOM-øjebliksbillede

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Hjælpefunktion til at hente et hurtigt DOM-øjebliksbillede med automatisk oprydning.
    Abonnér -> Hent data -> Frigiv
    """
    try:
        # Abonnér
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[FEJL] Kunne ikke abonnere på {symbol}")
            return None

        # Hent DOM-data
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Frigiv altid
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[ADVARSEL] Oprydningsfejl: {e}")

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
            print(f"\n[ØJEBLIKSBILLEDE] Henter {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Niveauer: {len(dom_data.mql_book_infos)}")
                print(f"  BUY-volumen: {buy_volume:.2f} lots")
                print(f"  SELL-volumen: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Kort pause mellem øjebliksbilleder

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se også

* [MarketBookAdd](./market_book_add.md) - Abonnér på DOM-opdateringer
* [MarketBookGet](./market_book_get.md) - Hent DOM-data
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Administrér Market Watch-symboler
