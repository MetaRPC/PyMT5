# Avslutte abonnement på markedsdybde

> **Forespørsel:** Avslutt abonnementet på Depth of Market (ordrebok)-oppdateringer for et symbol.

**API-informasjon:**

* **Python-API:** `MT5Account.market_book_release(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `MarketBookRelease` (definert i `mt5-term-api-market-info.proto`)
* **Enum i denne metoden:** 0 enum (enkelt boolsk resultat)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Lavnivåklient (generert):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        Lukker Depth of Market (DOM) for et symbol og avslutter abonnementet på oppdateringer.

        Returnerer:
            MarketBookReleaseData: Resultat av avslutningen.
        """
```

**Forespørselsmelding:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbolnavn
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symbolnavn (f.eks. "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Deadline for operasjonen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte forespørselen (valgfri)|

---

## ⬆️ Utdata

Returnerer et `MarketBookReleaseData`-objekt.

**Felt i MarketBookReleaseData:**

| Felt                   | Type   | Beskrivelse                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True hvis avslutningen lyktes        |

---

## 💬 Det viktigste

* **Hva det er.** Avslutter abonnementet på Level 2-markedsdata (ordrebok) for et symbol.
* **Hvorfor du trenger det.** Rydd opp ressurser og slutt å motta DOM-oppdateringer når de ikke lenger trengs.
* **Beste praksis.** Kall alltid når du er ferdig med å overvåke DOM for å frigjøre ressurser.

---

## 🎯 Formål

Bruk den til å:

* Avslutte abonnementet på DOM-oppdateringer
* Frigjøre systemressurser
* Rydde opp etter DOM-analyse
* Stoppe overvåking av markedsdybde
* Administrere abonnementets livssyklus
* Redusere båndbreddebruk

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**[MarketBookRelease - Slik virker det](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_release_HOW.md)**

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Ressursopprydding:** Kall alltid denne når du er ferdig med DOM-overvåking.
* **Ingen feil hvis du ikke er abonnert:** Trygt å kalle selv om du ikke er abonnert akkurat nå.
* **Per symbol:** Hvert symbol må frigis separat.
* **Paret med add:** Hver `market_book_add` bør ha en tilsvarende `market_book_release`.
* **Øktopprydding:** Abonnementer varer til de eksplisitt frigis eller økten avsluttes.
* **Sjekk suksess:** Verifiser alltid `closed_successfully == True`.

---

## 🔗 Brukseksempler

### 1) Grunnleggende avslutning av abonnement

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

        # Abonner på DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # Gjør litt analyse...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM-nivåer")

        # Avslutt abonnementet når du er ferdig
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM frigitt")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Kontekstbehandler-mønster

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Kontekstbehandler for automatisk opprydding av DOM-abonnement"""
    try:
        # Abonner
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Kunne ikke abonnere på {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # Frigi alltid ved utgang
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
            # DOM er aktiv her
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM-nivåer")
        # DOM frigis automatisk her

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Frigi flere symboler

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
        # Abonner på flere symboler
        print("[SUBSCRIBING] På flere symboler...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} abonnert")

        # Gjør analyse...
        await asyncio.sleep(5)

        # Frigi alle symboler
        print("\n[RELEASING] Alle abonnementer...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} frigitt")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Feilhåndtering og opprydding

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
        # Abonner
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Kunne ikke abonnere på {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # Utfør analyse
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} nivåer")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Uventet feil: {e}")

    finally:
        # Rydd alltid opp hvis du er abonnert
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM frigitt")
                else:
                    print(f"[WARNING] Kunne ikke frigi {symbol} DOM")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Klasse for abonnementsstyring

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Abonner på DOM med sporing"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Totalt: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Kunne ikke abonnere på {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Avslutt DOM-abonnement"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} er ikke blant aktive abonnementer")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Gjenstår: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Kunne ikke avslutte abonnementet på {symbol}")
            return False

    async def release_all(self):
        """Frigi alle aktive abonnementer"""
        print(f"[RELEASING] Alle {len(self.active_subscriptions)} abonnementer...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Alle abonnementer frigitt")

    def list_active(self):
        """List alle aktive abonnementer"""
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
        # Abonner på flere symboler
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Abonnementer: {manager.list_active()}")

        # Gjør analyse...
        await asyncio.sleep(5)

        # Frigi et bestemt symbol
        await manager.unsubscribe("GBPUSD")

        # Frigi alle gjenværende
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Hjelpefunksjon for midlertidig DOM-øyeblikksbilde

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Hjelpefunksjon for å hente et raskt DOM-øyeblikksbilde med automatisk opprydding.
    Abonner -> Hent data -> Frigi
    """
    try:
        # Abonner
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Kunne ikke abonnere på {symbol}")
            return None

        # Hent DOM-data
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Frigi alltid
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Oppryddingsfeil: {e}")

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
            print(f"\n[SNAPSHOT] Henter {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Nivåer: {len(dom_data.mql_book_infos)}")
                print(f"  BUY-volum: {buy_volume:.2f} lot")
                print(f"  SELL-volum: {sell_volume:.2f} lot")

            await asyncio.sleep(1)  # Kort pause mellom øyeblikksbilder

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se også

* [MarketBookAdd](./market_book_add.md) - Abonner på DOM-oppdateringer
* [MarketBookGet](./market_book_get.md) - Hent DOM-data
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Administrer Market Watch-symboler
