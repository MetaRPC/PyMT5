# Abonnér på Market Depth (DOM)

> **Anmodning:** Abonnér på opdateringer af Depth of Market (ordrebogen) for et symbol.

**API-information:**

* **Python API:** `MT5Account.market_book_add(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `MarketBookAdd` (defineret i `mt5-term-api-market-info.proto`)
* **Enums i denne metode:** 0 enums (simpelt boolesk resultat)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Lav-niveau-klient (genereret):** `MarketInfoStub.MarketBookAdd(request, metadata)`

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
        Åbner Depth of Market (DOM) for et symbol og abonnerer på opdateringer.

        Returns:
            MarketBookAddData: Abonnementsresultat.
        """
```

**Anmodningsbesked:**

```protobuf
MarketBookAddRequest {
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

Returnerer et `MarketBookAddData`-objekt.

**MarketBookAddData-felter:**

| Felt                   | Type   | Beskrivelse                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True, hvis abonnementet lykkedes     |

---

## 💬 Kun det væsentlige

* **Hvad det er.** Abonnerer på Level 2-markedsdata (ordrebogen) for et symbol.
* **Hvorfor du har brug for det.** Påkrævet, før du kan kalde `market_book_get` for at hente DOM-data.
* **Engangsabonnement.** Kald én gang per symbol, og brug derefter `market_book_get` til at hente data.

---

## 🎯 Formål

Brug den til at:

* Abonnere på opdateringer af markedsdybde (DOM)
* Aktivere adgang til Level 2-data for et symbol
* Forberede analyse af ordrebogen
* Overvåge bid/ask-likviditetsniveauer
* Analysere markedets mikrostruktur

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[market_book_add - Sådan virker det](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Abonnement påkrævet:** Du skal kalde denne før `market_book_get`.
* **Symbolet skal være valgt:** Sørg for, at symbolet er i Market Watch, før du abonnerer.
* **Broker-understøttelse:** Ikke alle brokere leverer DOM-data.
* **Oprydning af ressourcer:** Kald `market_book_release`, når du er færdig, for at afmelde abonnementet.
* **Ét abonnement:** Du behøver kun at abonnere én gang per symbol.
* **Tjek succes:** Verificér altid `opened_successfully == True`.

---

## 🔗 Eksempler på brug

### 1) Abonnér på DOM for EURUSD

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
        # Abonnér på DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCES] Abonnerede på EURUSD DOM")
        else:
            print(f"[MISLYKKEDES] Kunne ikke abonnere på DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Abonnér og verificér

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

        # Sørg først for, at symbolet er valgt i Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbol {symbol} valgt i Market Watch")

        # Abonnér nu på DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Abonnerede korrekt på {symbol} DOM")

            # Verificér ved at hente DOM-data
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM har {len(dom_data.mql_book_infos)} niveauer")
        else:
            print(f"[2] Kunne ikke abonnere på DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Abonnér på flere symboler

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
                print(f"[OK] {symbol} - DOM abonneret")
            else:
                print(f"[FEJL] {symbol} - Kunne ikke abonnere")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Abonnér med fejlhåndtering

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
        # Abonnér på DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCES] Abonnerede på {symbol} DOM")
            return True
        else:
            print(f"[ADVARSEL] Abonnementet returnerede false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API-FEJL] {e}")
        return False

    except Exception as e:
        print(f"[FEJL] Uventet fejl: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Tjek brokerens DOM-understøttelse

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
        print("Tjekker DOM-understøttelse for symboler:\n")
        print(f"{'Symbol':<10} {'DOM-understøttelse':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Prøv at hente DOM-data
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'JA ('+str(len(dom_data.mql_book_infos))+' niveauer)':<15}")
                    else:
                        print(f"{symbol:<10} {'INGEN DATA':<15}")

                    # Ryd op
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'IKKE UNDERSTØTTET':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'FEJL':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Abonnér og overvåg DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Abonnér og overvåg DOM i den angivne varighed"""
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
        # Abonnér på DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[MISLYKKEDES] Kunne ikke abonnere på {symbol} DOM")
            return

        print(f"[ABONNERET] Overvåger {symbol} DOM i {duration} sekunder\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Hent aktuel DOM-tilstand
            dom_data = await account.market_book_get(symbol)

            # Ryd skærmen
            print("\033[2J\033[H")

            print(f"=== {symbol} Market Depth ===")
            print(f"Antal niveauer i alt: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Pris':<15} {'Volumen':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Vis de første 10 niveauer
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Opdatér hvert sekund

        # Afmeld, når du er færdig
        await account.market_book_release(symbol)
        print(f"\n[AFMELDT] Stoppede overvågning af {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Se også

* [MarketBookGet](./market_book_get.md) - Hent aktuelle DOM-data
* [MarketBookRelease](./market_book_release.md) - Afmeld abonnement på DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Tilføj symbol til Market Watch
