# Market- oder Pending-Order senden

> **Anfrage:** Eine Market- oder Pending-Order an den Handelsserver senden.

**API-Informationen:**

* **Python API:** `MT5Account.order_send(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.TradingHelper`
* **Proto-Definition:** `OrderSend` (definiert in `mt5-term-api-trading-helper.proto`)
* **Enums in dieser Methode:** 2 Enums mit 13 Konstanten (2 Eingaben)

### RPC

* **Dienst:** `mt5_term_api.TradingHelper`
* **Methode:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Low-Level-Client (generiert):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Nur das Wesentliche

* **Was es ist.** Sendet Market- oder Pending-Orders an den MT5-Handelsserver.
* **Wozu man es braucht.** Hauptmethode zum Eröffnen von Positionen und Platzieren von Pending-Orders.
* **Erfolgscode.** Rückgabecode 10009 bedeutet Erfolg.

---

## 🎯 Zweck

Verwenden Sie es, um:

* Market-Positionen zu eröffnen (BUY oder SELL)
* Pending-Orders zu platzieren (LIMIT, STOP, STOP_LIMIT)
* Stop-Loss- und Take-Profit-Niveaus zu setzen
* Den Verfall der Order anzugeben
* Kommentare und Magic-Nummern zu Orders hinzuzufügen

---

## 📚 Anleitung

Eine ausführliche zeilenweise Erklärung mit Beispielen finden Sie hier:
**[OrderSend - Wie es funktioniert](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Sends a market or pending order to the trading server asynchronously.

        Returns:
            OrderSendData: Response with deal/order confirmation data.
        """
```

**Anfragenachricht:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Handelssymbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order-Typ (BUY, SELL, BUY_LIMIT usw.)
  double volume = 3;                             // Order-Volumen in Lots
  double price = 4;                              // Order-Preis (für Pending-Orders)
  uint64 slippage = 5;                           // Max. Slippage in Punkten
  double stop_loss = 6;                          // Stop-Loss-Preis (optional)
  double take_profit = 7;                        // Take-Profit-Preis (optional)
  string comment = 8;                            // Order-Kommentar
  uint64 expert_id = 9;                          // Expert-Advisor-ID (Magic-Nummer)
  double stop_limit_price = 10;                  // Stop-Limit-Preis (für STOP_LIMIT-Orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Verfallstyp (GTC, DAY usw.)
  google.protobuf.Timestamp expiration_time = 12;       // Verfallszeit
}
```

---

## 🔽 Eingabe

| Parameter            | Typ                            | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Order-Anfrage (siehe Felder oben)             |
| `deadline`           | `Optional[datetime]`           | Frist für die Operation (optional)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Ereignis zum Abbrechen der Anfrage (optional) |

---

## ⬆️ Ausgabe

Gibt ein `OrderSendData`-Objekt zurück.

**Felder von OrderSendData:**

| Feld                          | Typ       | Beschreibung                         |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Rückgabecode (10009 = Erfolg)        |
| `deal`                        | `uint32`  | Deal-Ticket (für Market-Orders)      |
| `order`                       | `uint32`  | Order-Ticket (für Pending-Orders)    |
| `volume`                      | `double`  | Ausgeführtes Volumen                 |
| `price`                       | `double`  | Ausführungspreis                     |
| `bid`                         | `double`  | Aktueller Bid-Preis                  |
| `ask`                         | `double`  | Aktueller Ask-Preis                  |
| `comment`                     | `string`  | Broker-Kommentar                     |
| `request_id`                  | `uint32`  | Anfrage-ID                           |
| `ret_code_external`           | `uint64`  | Externer Rückgabecode                |
| `returned_string_code`        | `string`  | Rückgabecode als String              |
| `returned_code_description`   | `string`  | Beschreibung des Rückgabecodes       |

---

## 🧱 Zugehörige Enums (aus proto)

### `TMT5_ENUM_ORDER_TYPE`

Wird in `OrderSendRequest` verwendet, um den Order-Typ anzugeben.

| Konstantenname                    | Wert  | Beschreibung                         |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Market-Kauforder                     |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Market-Verkaufsorder                 |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Buy-Limit-Pending-Order              |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Sell-Limit-Pending-Order             |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Buy-Stop-Pending-Order               |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Sell-Stop-Pending-Order              |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Buy-Stop-Limit-Pending-Order         |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Sell-Stop-Limit-Pending-Order        |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Schließen durch Gegenposition        |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Zugriff auf Enum-Werte
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Wird in `OrderSendRequest` verwendet, um die Lebensdauer der Order anzugeben.

| Konstantenname                  | Wert  | Beschreibung                         |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Gültig bis Widerruf                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Gültig bis Ende des aktuellen Handelstages |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Gültig bis zum angegebenen Datum     |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Gültig bis zum angegebenen Tag       |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Zugriff auf Enum-Werte
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Rückgabecode:** Prüfen Sie immer `returned_code == 10009`, um den Erfolg zu bestätigen.
* **Market vs. Pending:** Verwenden Sie operation 0 (BUY) oder 1 (SELL) für Market-Orders, andere Codes für Pending-Orders.
* **Slippage:** Legen Sie eine passende Slippage für Market-Orders fest, um Preisbewegungen zuzulassen.
* **Volumen:** Das Volumen wird in Lots angegeben (z. B. 0.01 = 1 Mikro-Lot).
* **SL/TP:** Können beim Platzieren der Order gesetzt oder später geändert werden.
* **Magic-Nummer:** Verwenden Sie `expert_id`, um Orders Ihres EA zu identifizieren.
* **Ergebnis (deal/order):** `order_send` gibt `deal` (Deal-ID) und `order` (Ticket der Pending-Order) zurück. Um die resultierende **Position** zu ändern oder zu schließen, verwenden Sie `deal` nicht als Positions-Ticket: Holen Sie das Ticket aus `opened_orders().position_infos`.
* **Validierung:** Verwenden Sie `order_check` vor dem Senden, um die Order zu validieren.

---

## 🔗 Anwendungsbeispiele

### 1) Market-BUY-Order senden

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Market-BUY-Order-Anfrage erstellen
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 Lot (1 Mikro-Lot)
            price=0,      # 0 für Market-Orders
            slippage=20,  # 20 Punkte max. Slippage
            stop_loss=0,  # Kein SL
            take_profit=0,  # Kein TP
            comment="Market BUY",
            expert_id=12345
        )

        # Order senden
        result = await account.order_send(request)

        # Ergebnis prüfen
        if result.returned_code == 10009:
            print(f"[SUCCESS] Order ausgeführt!")
            print(f"  Deal: #{result.deal}")
            print(f"  Volumen: {result.volume}")
            print(f"  Preis: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  Beschreibung: {result.returned_code_description}")
            print(f"  Kommentar: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Market-Order mit SL/TP senden

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Zuerst den aktuellen Preis abrufen
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # SL/TP-Niveaus berechnen (50 Pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 Pips darunter
        tp_price = current_ask + (50 * pip_size)  # 50 Pips darüber

        # BUY-Order mit SL/TP erstellen
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Order mit SL/TP ausgeführt!")
            print(f"  Einstieg: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Pending-Order BUY LIMIT platzieren

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Aktuellen Preis abrufen
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # BUY LIMIT 20 Pips unter dem aktuellen Preis platzieren
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # BUY-LIMIT-Order erstellen
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Wird für Pending-Orders nicht verwendet
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT Order platziert!")
            print(f"  Order: #{result.order}")
            print(f"  Preis: {limit_price:.5f}")
            print(f"  Aktuell: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) BUY-STOP-Order mit Verfall platzieren

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Aktuellen Preis abrufen
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # BUY STOP 20 Pips über dem aktuellen Preis platzieren
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Verfall auf 1 Stunde ab jetzt setzen
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # BUY-STOP-Order erstellen
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY STOP Order platziert!")
            print(f"  Order: #{result.order}")
            print(f"  Preis: {stop_price:.5f}")
            print(f"  Läuft ab: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Mehrere Orders mit Fehlerbehandlung

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Erfolgreich: {successful}, Fehlgeschlagen: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Order mit Wiederholungslogik

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # Sekunden

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Order bei Versuch {attempt} ausgeführt!")
                print(f"  Deal: #{result.deal}")
                print(f"  Preis: {result.price}")
                break
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"  Beschreibung: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Erneuter Versuch in {retry_delay} Sekunden...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Maximale Anzahl Versuche erreicht. Abbruch.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Siehe auch

* [OrderCheck](./order_check.md) - Order vor dem Senden validieren
* [OrderModify](./order_modify.md) - Bestehende Orders ändern
* [OrderClose](./order_close.md) - Positionen schließen
* [OrderCalcMargin](./order_calc_margin.md) - Erforderliche Margin berechnen
* [OrderCalcProfit](./order_calc_profit.md) - Potenziellen Gewinn/Verlust berechnen
