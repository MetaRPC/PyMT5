# Prenumerera på marknadsdjup (DOM)

> **Begäran:** prenumerera på uppdateringar av marknadsdjup (orderbok) för en symbol.

**API-information:**

* **Python-API:** `MT5Account.market_book_add(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `MarketBookAdd` (definierad i `mt5-term-api-market-info.proto`)
* **Enums i denna metod:** 0 enums (enkelt booleskt resultat)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Klient på låg nivå (genererad):** `MarketInfoStub.MarketBookAdd(request, metadata)`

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
        Öppnar marknadsdjupet (DOM) för en symbol och prenumererar på uppdateringar.

        Returns:
            MarketBookAddData: resultat av prenumerationen.
        """
```

**Begäranmeddelande:**

```protobuf
MarketBookAddRequest {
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

Returnerar ett `MarketBookAddData`-objekt.

**MarketBookAddData-fält:**

| Fält                   | Typ    | Beskrivning                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True om prenumerationen lyckades     |

---

## 💬 Bara det väsentliga

* **Vad det är.** Prenumererar på Level 2-marknadsdata (orderbok) för en symbol.
* **Varför du behöver det.** Krävs innan du kan anropa `market_book_get` för att hämta DOM-data.
* **Engångsprenumeration.** Anropa en gång per symbol, använd sedan `market_book_get` för att hämta data.

---

## 🎯 Syfte

Använd det för att:

* Prenumerera på uppdateringar av marknadsdjup (DOM)
* Aktivera åtkomst till Level 2-data för en symbol
* Förbereda för analys av orderboken
* Övervaka bid/ask-likviditetsnivåer
* Analysera marknadens mikrostruktur

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[market_book_add - Hur det fungerar](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Prenumeration krävs:** måste anropas innan `market_book_get`.
* **Symbolen måste vara vald:** säkerställ att symbolen finns i Market Watch innan du prenumererar.
* **Broker-stöd:** alla brokrar tillhandahåller inte DOM-data.
* **Resursrensning:** anropa `market_book_release` när du är klar för att avsluta prenumerationen.
* **En prenumeration:** du behöver bara prenumerera en gång per symbol.
* **Kontrollera resultatet:** verifiera alltid att `opened_successfully == True`.

---

## 🔗 Användningsexempel

### 1) Prenumerera på DOM för EURUSD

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
        # Prenumerera på DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Prenumererar på EURUSD DOM")
        else:
            print(f"[FAILED] Kunde inte prenumerera på DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Prenumerera och verifiera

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

        # Säkerställ först att symbolen är vald i Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbolen {symbol} vald i Market Watch")

        # Prenumerera nu på DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Prenumeration på {symbol} DOM lyckades")

            # Verifiera genom att hämta DOM-data
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM har {len(dom_data.mql_book_infos)} nivåer")
        else:
            print(f"[2] Misslyckades att prenumerera på DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Prenumerera på flera symboler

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
                print(f"[OK] {symbol} - DOM prenumererad")
            else:
                print(f"[FAIL] {symbol} - Kunde inte prenumerera")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Prenumerera med felhantering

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
        # Prenumerera på DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Prenumererar på {symbol} DOM")
            return True
        else:
            print(f"[WARNING] Prenumerationen returnerade false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API-FEL] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Oväntat fel: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Kontrollera brokerns DOM-stöd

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
        print("Kontrollerar DOM-stöd för symboler:\n")
        print(f"{'Symbol':<10} {'DOM-stöd':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Försök hämta DOM-data
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'JA ('+str(len(dom_data.mql_book_infos))+' nivåer)':<15}")
                    else:
                        print(f"{symbol:<10} {'INGEN DATA':<15}")

                    # Rensa upp
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'STÖDS EJ':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Prenumerera på och övervaka DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Prenumerera på och övervaka DOM under angiven varaktighet"""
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
        # Prenumerera på DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Kunde inte prenumerera på {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Övervakar {symbol} DOM i {duration} sekunder\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Hämta aktuellt DOM-tillstånd
            dom_data = await account.market_book_get(symbol)

            # Rensa skärmen
            print("\033[2J\033[H")

            print(f"=== {symbol} Marknadsdjup ===")
            print(f"Totalt antal nivåer: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Typ':<10} {'Pris':<15} {'Volym':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Visa de första 10 nivåerna
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Uppdatera varje sekund

        # Avsluta prenumerationen när det är klart
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Slutade övervaka {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Se även

* [MarketBookGet](./market_book_get.md) - Hämta aktuella DOM-data
* [MarketBookRelease](./market_book_release.md) - Avsluta prenumerationen på DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Lägg till en symbol i Market Watch
