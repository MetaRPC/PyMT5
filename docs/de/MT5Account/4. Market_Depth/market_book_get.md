# Markttiefe-Daten abrufen

> **Anfrage:** Rufen Sie die aktuellen Daten der Markttiefe (Order-Buch) für ein abonniertes Symbol ab.

**API-Informationen:**

* **Python API:** `MT5Account.market_book_get(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `MarketBookGet` (definiert in `mt5-term-api-market-info.proto`)
* **Enums in dieser Methode:** 1 Enum mit 4 Konstanten (1 Ausgabe)

### RPC

* **Dienst:** `mt5_term_api.MarketInfo`
* **Methode:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Ruft die aktuellen Daten der Markttiefe (DOM) für ein Symbol ab.

        Returns:
            MarketBookGetData: Eine Liste von Order-Buch-Einträgen für das DOM des Symbols.
        """
```

**Anfragenachricht:**

```protobuf
MarketBookGetRequest {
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

Gibt ein `MarketBookGetData`-Objekt zurück.

**MarketBookGetData-Felder:**

| Feld                   | Typ                      | Beschreibung                         |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Liste der Order-Buch-Einträge        |

**MrpcMqlBookInfo-Felder:**

| Feld                   | Typ       | Beschreibung                         |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Order-Typ (enum)                    |
| `price`                | `double`  | Kursniveau                           |
| `volume`               | `int64`   | Volumen in Lot (veraltet)            |
| `volume_real`          | `double`  | Reales Volumen in Lot                |

---

## 🧱 Zugehörige Enums (aus proto)

### `BookType`

Wird in `MrpcMqlBookInfo` verwendet, um den Typ eines Order-Buch-Eintrags anzugeben.

| Name der Konstante      | Wert  | Beschreibung                         |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Verkaufsorder                        |
| `BOOK_TYPE_BUY`         | 1     | Kauforder                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | Verkaufsorder zum Marktkurs          |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Kauforder zum Marktkurs              |

**Verwendung:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Zugriff auf Enum-Werte
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Nur das Wesentliche

* **Was es ist.** Ruft die aktuellen Level-2-Marktdaten (Order-Buch) für ein Symbol ab.
* **Warum Sie es brauchen.** Analyse der Markttiefe, der Bid/Ask-Liquidität und des Order-Flusses.
* **Abonnement erforderlich.** `market_book_add` muss zuerst aufgerufen werden.

---

## 🎯 Zweck

Verwenden Sie es, um:

* Die aktuelle DOM-Momentaufnahme abzurufen
* Bid/Ask-Liquiditätsniveaus zu analysieren
* Die Tiefe des Order-Buchs zu überwachen
* Unterstützungs-/Widerstandszonen zu identifizieren
* Das Volumen auf Kursniveaus zu berechnen
* Große Orders zu erkennen (Iceberg-Erkennung)
* Die Marktmikrostruktur zu analysieren

---

## 📚 Anleitung

Eine ausführliche zeilenweise Erklärung mit Beispielen finden Sie hier:
**[MarketBookGet - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Abonnement erforderlich:** `market_book_add` muss vor dieser Methode aufgerufen werden.
* **Leere Daten:** Gibt eine leere Liste zurück, wenn keine DOM-Daten verfügbar sind.
* **Broker-Unterstützung:** Nicht alle Broker stellen DOM-Daten bereit.
* **Echtzeit-Momentaufnahme:** Gibt den aktuellen Zustand zum Zeitpunkt der Anfrage zurück.
* **Volumenfelder:** Verwenden Sie `volume_real` (double) statt `volume` (int64).
* **Kursniveaus:** Sortiert nach Kurs (beste Bid/Ask zuerst).

---

## 🔗 Anwendungsbeispiele

### 1) Aktuelle DOM-Daten abrufen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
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
        # Zuerst DOM abonnieren
        await account.market_book_add("EURUSD")

        # DOM-Daten abrufen
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD Markttiefe:")
        print(f"Level gesamt: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Erste 10 Niveaus anzeigen
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Bid/Ask-Spread analysieren

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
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

        # Abonnieren und DOM abrufen
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Keine DOM-Daten verfügbar für {symbol}")
            return

        # Kauf- und Verkaufsorders trennen
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f} (Volumen: {best_bid.volume_real:.2f})")
            print(f"  Best Ask: {best_ask.price:.5f} (Volumen: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Gesamtliquidität berechnen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Gesamtvolumen je Seite berechnen
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM-Level gesamt: {len(dom_data.mql_book_infos)}")
        print(f"  BUY-seitiges Volumen: {buy_volume:.2f} lots")
        print(f"  SELL-seitiges Volumen: {sell_volume:.2f} lots")
        print(f"  Gesamtvolumen: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Starke BUY-seitige Liquidität")
            elif sell_percent > 60:
                print("  [SIGNAL] Starke SELL-seitige Liquidität")
            else:
                print("  [SIGNAL] Ausgeglichene Liquidität")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Unterstützungs-/Widerstandsniveaus finden

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Top-5-Niveaus nach Volumen finden
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - Höchste Volumenstufen:\n")
        print(f"{'Rank':<6} {'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Große Volumen-Cluster können als Unterstützung/Widerstand wirken")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) DOM-Ungleichgewicht überwachen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """DOM-Ungleichgewicht für die angegebene Dauer überwachen"""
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

        await account.market_book_add(symbol)
        print(f"[MONITORING] {symbol} DOM-Ungleichgewicht für {duration} Sekunden\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Ungleichgewicht berechnen
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Bildschirm leeren
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM-Ungleichgewicht ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nUngleichgewicht: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Starker BUY-Druck")
                elif imbalance < -20:
                    print("\n[SIGNAL] Starker SELL-Druck")
                else:
                    print("\n[SIGNAL] Ausgeglichener Markt")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Überwachung beendet")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Analyse von Volume at Price (VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Volumen nach Kurskörben gruppieren (z. B. Bereiche von 5 Pips)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Kurs auf den nächstgelegenen Korb runden
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Nach Kurs sortieren
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range} pip-Klassen)\n")
        print(f"{'Price Range':<20} {'Volume':<15} {'Bar':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Top-15-Körbe anzeigen
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Siehe auch

* [MarketBookAdd](./market_book_add.md) - DOM-Updates abonnieren
* [MarketBookRelease](./market_book_release.md) - DOM abbestellen
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Aktuelle Tick-Kurse abrufen
