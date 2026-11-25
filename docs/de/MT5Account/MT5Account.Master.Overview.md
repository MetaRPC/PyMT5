# MT5Account - Master-Übersicht

> Eine Seite, um sich **schnell zu orientieren**: was wo liegt, wie man die richtige API auswählt, und Sprunglinks zu jeder **Übersicht** und **Methodenspezifikation** in diesem Dokumentationsset.

---

## 🚦 Starten Sie hier - Abschnittsübersichten

* **[1. Account Information - Übersicht](./1.%20Account_Information/Account_Information.Overview.md)**
  Kontostand/Equity/Margin/Hebel des Kontos, vollständige Momentaufnahme oder einzelne Eigenschaften.

* **[2. Symbol Information - Übersicht](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Kurse, Symboleigenschaften, Handelsregeln, Verwaltung der Market Watch.

* **[3. Positions & Orders - Übersicht](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Offene Positionen, Pending-Orders, historische Deals, Order-Historie.

* **[4. Market Depth (DOM) - Übersicht](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level-II-Kurse, Orderbuchdaten, Abonnement der Markttiefe.

* **[5. Trading Operations - Übersicht](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Orderausführung, Positionsverwaltung, Margin-Berechnungen, Validierung von Handelsanfragen.

* **[6. Streaming Methods - Übersicht](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Echtzeit-Ströme: Ticks, Deals, Gewinnaktualisierungen, Transaktionsprotokoll.

---

## 🧭 Wie man eine API auswählt

| Wenn Sie ... benötigen           | Gehen Sie zu ...              | Typische Methoden                                                            |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Momentaufnahme des Kontos        | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Kurse und Symboleigenschaften    | Symbol Information            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Aktuelle Positionen und Orders   | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Historische Deals                | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| Tick-Werte zur G/V-Berechnung    | Positions & Orders            | `tick_value_with_size()`                                                     |
| Level II / Orderbuch             | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Handelsoperationen               | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| Vor-Handels-Berechnungen         | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| Echtzeit-Aktualisierungen        | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Verwendungsmuster (Python async/await)

Jede Methode folgt dem asynchronen Muster mit gRPC „unter der Haube":

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # MT5Account-Instanz über create() erstellen - EMPFOHLEN
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Mit dem MT5-Terminal verbinden
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Asynchrone Methode aufrufen - account_summary() verwenden (EMPFOHLEN)
        summary = await account.account_summary()
        print(f"Kontostand: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Verbindung immer schließen
        await account.channel.close()

asyncio.run(main())
```

---

Jede Methode hat dieselbe Struktur:

* **Async/Await:** „Anfrage-Antwort"-Methoden sind `async` — rufen Sie sie mit `await` auf. Streaming-Methoden geben asynchrone Generatoren zurück und werden mit `async for` (nicht `await`) konsumiert
* **Automatisches Wiederverbinden:** Gewöhnliche RPC-Aufrufe verwenden den Wrapper `execute_with_reconnect`; Streaming-Methoden verwenden `execute_stream_with_reconnect`
* **Protobuf-Nachrichten:** Anfrage/Antwort verwenden protobuf-Strukturen „unter der Haube"
* **Rückgabecodes:** Handelsoperationen geben Statuscodes zurück (10009 = Erfolg)
* **Streaming-Methoden:** Verwenden Sie `async for`, um Echtzeit-Datenströme zu empfangen

**Zeitstempel:** Unix-Zeitstempel (Sekunden seit der Epoche) oder `datetime`-Objekte.

**Streaming-Methoden:** Geben asynchrone Generatoren zurück - verwenden Sie die `async for`-Schleife, um Aktualisierungen zu empfangen.

---

# 📚 Vollständiger Index - Alle Methodenspezifikationen

---

## 📄 1. Account Information

* **Übersicht:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Vollständige Momentaufnahme

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Alle Kontoinformationen auf einmal (Kontostand, Equity, Margin usw.)

### Einzelne Eigenschaften

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Einzelner double-Wert (Kontostand, Equity, Margin, Gewinn usw.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Einzelner Ganzzahlwert (Login, Hebel, Order-Limit usw.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Einzelner Zeichenkettenwert (Name, Server, Währung, Firma)

---

## 📊 2. Symbol Information

* **Übersicht:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Symbolverwaltung

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Anzahl der verfügbaren Symbole
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Prüfung, ob ein Symbol auf der Plattform existiert
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Abrufen des Symbolnamens anhand der Indexposition
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Hinzufügen/Entfernen eines Symbols aus der Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Prüfung, ob die Symboldaten synchronisiert sind

### Symboleigenschaften

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Einzelne double-Eigenschaft (BID, ASK, POINT usw.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Einzelne Ganzzahl-Eigenschaft (DIGITS, SPREAD usw.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Einzelne Zeichenketten-Eigenschaft (DESCRIPTION, CURRENCY_BASE usw.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Aktuelle Tick-Daten (BID, ASK, Volumen, Zeit)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Alle Symbolparameter auf einmal (EMPFOHLEN)

### Handelsbedingungen

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Margin-Sätze für Symbol und Order-Typ
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Zeiten der Kurssitzungen für den Wochentag
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Zeiten der Handelssitzungen für den Wochentag

---

## 📦 3. Positions & Orders

* **Übersicht:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Aktuelle Positionen und Orders

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Anzahl offener Positionen (leichtgewichtiger Aufruf)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Vollständige Angaben zu allen offenen Orders/Positionen
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Nur Ticket-IDs (leichtere Antwort)

### Historische Daten

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Historische Orders/Deals innerhalb eines Zeitbereichs
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Historische geschlossene Positionen

### Berechnungen

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Tick-Werte und Kontraktgrößen zur G/V-Berechnung

---

## 📈 4. Market Depth (DOM)

* **Übersicht:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level-II-Kurse

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Abonnement der Markttiefe für ein Symbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Abrufen der aktuellen Orderbuchdaten
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Abbestellen der Markttiefe

---

## 🛠 5. Trading Operations

* **Übersicht:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Orderausführung und -verwaltung

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Platzieren von Market- oder Pending-Orders
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Ändern von SL/TP oder Order-Parametern
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Schließen von Positionen (vollständig oder teilweise)

### Vor-Handels-Berechnungen

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Berechnung der für einen Trade erforderlichen Margin
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Validierung einer Handelsanfrage vor der Ausführung

---

## 📡 6. Streaming Methods

* **Übersicht:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Echtzeit-Kursaktualisierungen

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Echtzeit-Tick-Strom für Symbole

### Handelsereignisse

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Positions-/Order-Änderungen (eröffnet, geschlossen, geändert)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Detailliertes Transaktionsprotokoll (vollständiger Audit-Trail)

### Positionsüberwachung

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Periodische Gewinn-/Verlustaktualisierungen
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Periodische Ticket-Listen (leichtgewichtig)

---

## 🎯 Schnellnavigation nach Anwendungsfall

| Ich möchte ...                        | Diese Methode verwenden                                                      |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **KONTOINFORMATIONEN**                |                                                                              |
| Vollständige Momentaufnahme des Kontos abrufen | [account_summary](./1.%20Account_Information/account_summary.md)    |
| Kontostand abrufen                    | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Equity des Kontos abrufen             | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Hebel des Kontos abrufen              | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Währung des Kontos abrufen            | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONEN & ORDERS**               |                                                                              |
| Anzahl offener Positionen abrufen     | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Alle offenen Orders/Positionen abrufen | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                   |
| Nur Ticket-IDs abrufen                | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Order-Historie abrufen                | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Historie geschlossener Positionen abrufen | [positions_history](./3.%20Positions_Orders/positions_history.md)        |
| Tick-Werte zur G/V-Berechnung abrufen | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKTTIEFE**                        |                                                                              |
| Level-II-Kurse abonnieren             | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Orderbuchdaten abrufen                | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Level II abbestellen                  | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **HANDELSOPERATIONEN**                |                                                                              |
| Market-Position BUY eröffnen          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Market-Position SELL eröffnen         | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Order BUY LIMIT platzieren            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Order SELL LIMIT platzieren           | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Order BUY STOP platzieren             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Order SELL STOP platzieren            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| SL/TP einer Position ändern           | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Eine Position schließen               | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Margin vor dem Trade berechnen        | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Trade vor der Ausführung validieren   | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **ECHTZEIT-ABONNEMENTS**              |                                                                              |
| Live-Kurse streamen                   | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Handelsereignisse überwachen          | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Gewinnänderungen verfolgen            | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Ticket-Änderungen überwachen          | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Detailliertes Transaktionsprotokoll   | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Schlüsselkonzepte

### Rückgabecodes (Handelsoperationen)

* **10009** = Erfolg / DONE
* **10004** = Requote
* **10006** = Anfrage abgelehnt
* **10013** = Ungültige Anfrage
* **10014** = Ungültiges Volumen
* **10015** = Ungültiger Kurs
* **10016** = Ungültige Stops
* **10018** = Markt geschlossen
* **10019** = Nicht genug Geld
* **10031** = Keine Verbindung zum Handelsserver

Prüfen Sie immer das Feld `returned_code` in den Ergebnissen der Handelsoperation.

---

## Wichtige Hinweise

* **Prüfen Sie die Rückgabecodes:** Jede Handelsoperation gibt einen Statuscode zurück (10009 = Erfolg)
* **Validieren Sie die Parameter:** Verwenden Sie `order_check()` vor `order_send()`
* **Behandeln Sie Ausnahmen:** Netzwerk-/Protokollfehler können auftreten
* **Asynchroner Kontext:** Alle Methoden müssen in einem asynchronen Kontext aufgerufen werden
* **Bereinigung der Ströme:** Brechen Sie Ströme korrekt mit `cancellation_event` ab
* **Zeitstempel:** Nicht alle Zeiten sind in UTC. Die Felder `*_utc` (z. B. `time_utc`, `time_msc_utc`) sind in UTC; die Felder `time`/`time_msc` verwenden die Zeitzone des Broker-Servers, und die Zeiten der Handelssitzungen sind pro Sitzung. Prüfen Sie den Typ jedes Feldes.
* **Broker-Einschränkungen:** Nicht alle Broker unterstützen alle Funktionen (DOM, Hedging usw.)
* **Automatisches Wiederverbinden:** Alle Methoden verfügen über eine eingebaute Wiederverbindungslogik

---

„Handeln Sie sicher, schreiben Sie sauberen Code, und mögen Ihre asynchronen Ströme stets geschmeidig fließen."
