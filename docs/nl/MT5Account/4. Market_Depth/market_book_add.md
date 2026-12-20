# Abonneren op marktdiepte (DOM)

> **Verzoek:** abonneren op updates van de marktdiepte (orderboek) voor een symbool.

**API-informatie:**

* **Python API:** `MT5Account.market_book_add(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `MarketBookAdd` (gedefinieerd in `mt5-term-api-market-info.proto`)
* **Enums in deze methode:** 0 enums (eenvoudig booleaans resultaat)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.MarketBookAdd(request, metadata)`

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
        Opent de marktdiepte (DOM) voor een symbool en abonneert op updates.

        Returns:
            MarketBookAddData: resultaat van het abonnement.
        """
```

**Verzoekbericht:**

```protobuf
MarketBookAddRequest {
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

Geeft een `MarketBookAddData`-object terug.

**MarketBookAddData-velden:**

| Veld                   | Type   | Beschrijving                         |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True als het abonnement is gelukt    |

---

## 💬 Alleen het essentiële

* **Wat het is.** Abonneert op Level 2-marktgegevens (orderboek) voor een symbool.
* **Waarom je het nodig hebt.** Vereist voordat je `market_book_get` kunt aanroepen om DOM-gegevens op te halen.
* **Eenmalig abonnement.** Roep één keer per symbool aan en gebruik daarna `market_book_get` om gegevens op te halen.

---

## 🎯 Doel

Gebruik het om:

* Te abonneren op marktdiepte-updates (DOM)
* Toegang tot Level 2-gegevens voor een symbool in te schakelen
* Je voor te bereiden op orderboekanalyse
* Bid/ask-liquiditeitsniveaus te monitoren
* De marktmicrostructuur te analyseren

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**[market_book_add - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Abonnement vereist:** je moet dit aanroepen vóór `market_book_get`.
* **Symbool moet geselecteerd zijn:** zorg dat het symbool in Market Watch staat voordat je je abonneert.
* **Broker-ondersteuning:** niet alle brokers leveren DOM-gegevens.
* **Resource-opschoning:** roep `market_book_release` aan wanneer je klaar bent om het abonnement op te zeggen.
* **Eén abonnement:** je hoeft je maar één keer per symbool te abonneren.
* **Resultaat controleren:** verifieer altijd `opened_successfully == True`.

---

## 🔗 Gebruiksvoorbeelden

### 1) Abonneren op het DOM van EURUSD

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
        # Abonneren op het DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Geabonneerd op EURUSD-DOM")
        else:
            print(f"[FAILED] Kon niet abonneren op het DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Abonneren en verifiëren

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

        # Zorg eerst dat het symbool in Market Watch is geselecteerd
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbool {symbol} geselecteerd in Market Watch")

        # Abonneer nu op het DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Succesvol geabonneerd op {symbol}-DOM")

            # Verifiëren door de DOM-gegevens op te halen
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM heeft {len(dom_data.mql_book_infos)} niveaus")
        else:
            print(f"[2] Abonneren op het DOM mislukt")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Abonneren op meerdere symbolen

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
                print(f"[OK] {symbol} - DOM geabonneerd")
            else:
                print(f"[FAIL] {symbol} - Kon niet abonneren")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Abonneren met foutafhandeling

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
        # Abonneren op het DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Geabonneerd op {symbol}-DOM")
            return True
        else:
            print(f"[WARNING] Abonnement gaf false terug")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API-FOUT] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Onverwachte fout: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) DOM-ondersteuning van de broker controleren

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
        print("DOM-ondersteuning voor symbolen controleren:\n")
        print(f"{'Symbool':<10} {'DOM-ondersteuning':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # De DOM-gegevens proberen op te halen
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'JA ('+str(len(dom_data.mql_book_infos))+' niveaus)':<15}")
                    else:
                        print(f"{symbol:<10} {'GEEN DATA':<15}")

                    # Opschonen
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NIET ONDERSTEUND':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Abonneren en het DOM monitoren

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Abonneren en het DOM monitoren gedurende de opgegeven tijd"""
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
        # Abonneren op het DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Kon niet abonneren op {symbol}-DOM")
            return

        print(f"[SUBSCRIBED] {symbol}-DOM {duration} seconden monitoren\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # De huidige DOM-status ophalen
            dom_data = await account.market_book_get(symbol)

            # Scherm wissen
            print("\033[2J\033[H")

            print(f"=== {symbol} Marktdiepte ===")
            print(f"Totaal aantal niveaus: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Prijs':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # De eerste 10 niveaus tonen
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Elke seconde updaten

        # Abonnement opzeggen wanneer klaar
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Monitoren van {symbol}-DOM gestopt")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Zie ook

* [MarketBookGet](./market_book_get.md) - Huidige DOM-gegevens ophalen
* [MarketBookRelease](./market_book_release.md) - Abonnement op DOM opzeggen
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Symbool toevoegen aan Market Watch
