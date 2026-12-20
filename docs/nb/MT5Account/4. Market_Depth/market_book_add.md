# Abonnere på markedsdybde (DOM)

> **Forespørsel:** Abonner på Depth of Market (ordrebok)-oppdateringer for et symbol.

**API-informasjon:**

* **Python-API:** `MT5Account.market_book_add(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `MarketBookAdd` (definert i `mt5-term-api-market-info.proto`)
* **Enum i denne metoden:** 0 enum (enkelt boolsk resultat)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Lavnivåklient (generert):** `MarketInfoStub.MarketBookAdd(request, metadata)`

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
        Åpner Depth of Market (DOM) for et symbol og abonnerer på oppdateringer.

        Returnerer:
            MarketBookAddData: Resultat av abonnementet.
        """
```

**Forespørselsmelding:**

```protobuf
MarketBookAddRequest {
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

Returnerer et `MarketBookAddData`-objekt.

**Felt i MarketBookAddData:**

| Felt                   | Type   | Beskrivelse                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True hvis abonnementet lyktes        |

---

## 💬 Det viktigste

* **Hva det er.** Abonnerer på Level 2-markedsdata (ordrebok) for et symbol.
* **Hvorfor du trenger det.** Kreves før du kan kalle `market_book_get` for å hente DOM-data.
* **Abonnement én gang.** Kall én gang per symbol, og bruk deretter `market_book_get` for å hente data.

---

## 🎯 Formål

Bruk den til å:

* Abonnere på oppdateringer av markedsdybde (DOM)
* Aktivere tilgang til Level 2-data for et symbol
* Forberede analyse av ordreboken
* Overvåke bid/ask-likviditetsnivåer
* Analysere markedsmikrostruktur

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**[market_book_add - Slik virker det](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_add_HOW.md)**

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Abonnement kreves:** Du må kalle denne før `market_book_get`.
* **Symbolet må være valgt:** Sørg for at symbolet er i Market Watch før du abonnerer.
* **Broker-støtte:** Ikke alle brokere leverer DOM-data.
* **Ressursopprydding:** Kall `market_book_release` når du er ferdig for å avslutte abonnementet.
* **Ett abonnement:** Du trenger bare å abonnere én gang per symbol.
* **Sjekk suksess:** Verifiser alltid `opened_successfully == True`.

---

## 🔗 Brukseksempler

### 1) Abonner på DOM for EURUSD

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
        # Abonner på DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Abonnerte på EURUSD DOM")
        else:
            print(f"[FAILED] Kunne ikke abonnere på DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Abonner og verifiser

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

        # Sørg først for at symbolet er valgt i Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbol {symbol} valgt i Market Watch")

        # Abonner deretter på DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Abonnerte på {symbol} DOM")

            # Verifiser ved å hente DOM-data
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM har {len(dom_data.mql_book_infos)} nivåer")
        else:
            print(f"[2] Kunne ikke abonnere på DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Abonner på flere symboler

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
                print(f"[OK] {symbol} - DOM-abonnement")
            else:
                print(f"[FAIL] {symbol} - Kunne ikke abonnere")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Abonner med feilhåndtering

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
        # Abonner på DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Abonnerte på {symbol} DOM")
            return True
        else:
            print(f"[WARNING] Abonnementet returnerte false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Uventet feil: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Sjekk brokerens DOM-støtte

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
        print("Sjekker DOM-støtte for symboler:\n")
        print(f"{'Symbol':<10} {'DOM-støtte':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Prøv å hente DOM-data
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'JA ('+str(len(dom_data.mql_book_infos))+' nivåer)':<15}")
                    else:
                        print(f"{symbol:<10} {'INGEN DATA':<15}")

                    # Rydd opp
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'IKKE STØTTET':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Abonner og overvåk DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Abonner og overvåk DOM i angitt varighet"""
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
        # Abonner på DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Kunne ikke abonnere på {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Overvåker {symbol} DOM i {duration} sekunder\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Hent gjeldende DOM-tilstand
            dom_data = await account.market_book_get(symbol)

            # Tøm skjermen
            print("\033[2J\033[H")

            print(f"=== {symbol} Markedsdybde ===")
            print(f"Totalt antall nivåer: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Pris':<15} {'Volum':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Vis de første 10 nivåene
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Oppdater hvert sekund

        # Avslutt abonnementet når du er ferdig
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Stoppet overvåking av {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Se også

* [MarketBookGet](./market_book_get.md) - Hent gjeldende DOM-data
* [MarketBookRelease](./market_book_release.md) - Avslutt DOM-abonnement
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Legg symbolet til i Market Watch
