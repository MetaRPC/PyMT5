# Markttiefe (DOM) abonnieren

> **Anfrage:** Abonnieren Sie Updates der Markttiefe (Order-Buch) für ein Symbol.

**API-Informationen:**

* **Python API:** `MT5Account.market_book_add(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `MarketBookAdd` (definiert in `mt5-term-api-market-info.proto`)
* **Enums in dieser Methode:** 0 Enums (einfaches boolesches Ergebnis)

### RPC

* **Dienst:** `mt5_term_api.MarketInfo`
* **Methode:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.MarketBookAdd(request, metadata)`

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
        Öffnet die Markttiefe (DOM) für ein Symbol und abonniert Updates.

        Returns:
            MarketBookAddData: Abonnementergebnis.
        """
```

**Anfragenachricht:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbolname
}
```

---

## 🔽 Eingabe

| Parameter            | Typ                            | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symbolname (z. B. "EURUSD")                   |
| `deadline`           | `Optional[datetime]`           | Frist für die Operation (optional)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Ereignis zum Abbrechen der Anfrage (optional) |

---

## ⬆️ Ausgabe

Gibt ein `MarketBookAddData`-Objekt zurück.

**MarketBookAddData-Felder:**

| Feld                   | Typ    | Beschreibung                         |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True, wenn das Abonnement erfolgreich war |

---

## 💬 Nur das Wesentliche

* **Was es ist.** Abonniert Level-2-Marktdaten (Order-Buch) für ein Symbol.
* **Warum Sie es brauchen.** Erforderlich, bevor Sie `market_book_get` aufrufen können, um DOM-Daten abzurufen.
* **Einmaliges Abonnement.** Einmal je Symbol aufrufen, dann `market_book_get` zum Abrufen von Daten verwenden.

---

## 🎯 Zweck

Verwenden Sie es, um:

* Updates der Markttiefe (DOM) zu abonnieren
* Zugriff auf Level-2-Daten für ein Symbol zu aktivieren
* Sich auf die Analyse des Order-Buchs vorzubereiten
* Bid/Ask-Liquiditätsniveaus zu überwachen
* Die Marktmikrostruktur zu analysieren

---

## 📚 Anleitung

Eine ausführliche zeilenweise Erklärung mit Beispielen finden Sie hier:
**[market_book_add - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Abonnement erforderlich:** Dies muss vor `market_book_get` aufgerufen werden.
* **Symbol muss ausgewählt sein:** Stellen Sie sicher, dass das Symbol vor dem Abonnieren in Market Watch ist.
* **Broker-Unterstützung:** Nicht alle Broker stellen DOM-Daten bereit.
* **Ressourcenfreigabe:** Rufen Sie `market_book_release` auf, wenn Sie fertig sind, um abzubestellen.
* **Ein Abonnement:** Für jedes Symbol müssen Sie nur einmal abonnieren.
* **Erfolg prüfen:** Prüfen Sie stets `opened_successfully == True`.

---

## 🔗 Anwendungsbeispiele

### 1) DOM für EURUSD abonnieren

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
        # DOM abonnieren
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD DOM abonniert")
        else:
            print(f"[FAILED] DOM konnte nicht abonniert werden")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Abonnieren und überprüfen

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

        # Zuerst sicherstellen, dass das Symbol in Market Watch ausgewählt ist
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbol {symbol} in Market Watch ausgewählt")

        # Jetzt DOM abonnieren
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] {symbol} DOM erfolgreich abonniert")

            # Durch Abrufen der DOM-Daten überprüfen
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM hat {len(dom_data.mql_book_infos)} Level")
        else:
            print(f"[2] Abonnieren von DOM fehlgeschlagen")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Mehrere Symbole abonnieren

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
                print(f"[OK] {symbol} - DOM abonniert")
            else:
                print(f"[FAIL] {symbol} - Konnte nicht abonniert werden")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Abonnieren mit Fehlerbehandlung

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
        # DOM abonnieren
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] {symbol} DOM abonniert")
            return True
        else:
            print(f"[WARNING] Abonnement ergab false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Unerwarteter Fehler: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) DOM-Unterstützung des Brokers prüfen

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
        print("Prüfe DOM-Unterstützung für Symbole:\n")
        print(f"{'Symbol':<10} {'DOM Support':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Versuchen, DOM-Daten abzurufen
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'YES ('+str(len(dom_data.mql_book_infos))+' levels)':<15}")
                    else:
                        print(f"{symbol:<10} {'NO DATA':<15}")

                    # Aufräumen
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NOT SUPPORTED':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) DOM abonnieren und überwachen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """DOM für die angegebene Dauer abonnieren und überwachen"""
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
        # DOM abonnieren
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} DOM konnte nicht abonniert werden")
            return

        print(f"[SUBSCRIBED] Überwache {symbol} DOM für {duration} Sekunden\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Aktuellen DOM-Zustand abrufen
            dom_data = await account.market_book_get(symbol)

            # Bildschirm leeren
            print("\033[2J\033[H")

            print(f"=== {symbol} Markttiefe ===")
            print(f"Level gesamt: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Erste 10 Niveaus anzeigen
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Jede Sekunde aktualisieren

        # Abbestellen, wenn fertig
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Überwachung von {symbol} DOM beendet")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Siehe auch

* [MarketBookGet](./market_book_get.md) - Aktuelle DOM-Daten abrufen
* [MarketBookRelease](./market_book_release.md) - DOM abbestellen
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Symbol zu Market Watch hinzufügen
