# Order oder Position ändern

> **Anfrage:** Stop Loss, Take Profit, Preis oder Verfall einer Order/Position ändern.

**API-Informationen:**

* **Python API:** `MT5Account.order_modify(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.TradingHelper`
* **Proto-Definition:** `OrderModify` (definiert in `mt5-term-api-trading-helper.proto`)
* **Enums in dieser Methode:** 1 Enum mit 4 Konstanten (1 Eingabe)

### RPC

* **Dienst:** `mt5_term_api.TradingHelper`
* **Methode:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Low-Level-Client (generiert):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Nur das Wesentliche

* **Was es ist.** Ändert SL/TP, Preis oder Verfall bestehender Orders/Positionen.
* **Wozu man es braucht.** Anpassung von Risikomanagement-Niveaus oder Parametern von Pending-Orders.
* **Auf null setzen.** Verwenden Sie 0, um SL oder TP zu entfernen.

---

## 🎯 Zweck

Verwenden Sie es, um:

* Stop-Loss-Niveaus hinzuzufügen oder zu ändern
* Take-Profit-Niveaus hinzuzufügen oder zu ändern
* Preise von Pending-Orders zu ändern
* Verfallszeiten von Orders zu aktualisieren
* Trailing-Stops anzupassen
* SL/TP zu entfernen (auf 0 setzen)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Modifies an existing order or position asynchronously.

        Returns:
            OrderModifyData: Response containing updated order/deal info.
        """
```

**Anfragenachricht:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Ticket der zu ändernden Order/Position
  double stop_loss = 2;                          // Neuer Stop-Loss-Preis (0 = entfernen)
  double take_profit = 3;                        // Neuer Take-Profit-Preis (0 = entfernen)
  double price = 4;                              // Neuer Preis (für Pending-Orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // Neuer Verfallstyp
  google.protobuf.Timestamp expiration_time = 6;       // Neue Verfallszeit
  double stop_limit = 8;                         // Neuer Stop-Limit-Preis
}
```

---

## 🔽 Eingabe

| Parameter            | Typ                            | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Änderungsanfrage (siehe Felder oben)          |
| `deadline`           | `Optional[datetime]`           | Frist für die Operation (optional)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Ereignis zum Abbrechen der Anfrage (optional) |

---

## ⬆️ Ausgabe

Gibt ein `OrderModifyData`-Objekt zurück.

**Felder von OrderModifyData:**

| Feld                          | Typ       | Beschreibung                         |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Rückgabecode (10009 = Erfolg)        |
| `returned_string_code`        | `string`  | Rückgabecode als String              |
| `returned_code_description`   | `string`  | Beschreibung des Rückgabecodes       |
| `deal`                        | `uint64`  | Deal-Ticket (falls ausgeführt)       |
| `order`                       | `uint64`  | Order-Ticket                         |
| `volume`                      | `double`  | Volumen                              |
| `price`                       | `double`  | Ausführungspreis                     |
| `bid`                         | `double`  | Aktueller Bid-Preis                  |
| `ask`                         | `double`  | Aktueller Ask-Preis                  |
| `comment`                     | `string`  | Broker-Kommentar                     |
| `request_id`                  | `uint64`  | Anfrage-ID                           |
| `ret_code_external`           | `uint32`  | Externer Rückgabecode                |

---

## 🧱 Zugehörige Enums (aus proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Wird in `OrderModifyRequest` verwendet, um den Verfallszeittyp anzugeben.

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


## 📚 Anleitung

Eine ausführliche zeilenweise Erklärung mit Beispielen finden Sie hier:
**[OrderModify - Wie es funktioniert](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Null zum Entfernen:** Setzen Sie `stop_loss=0` oder `take_profit=0`, um sie zu entfernen.
* **Ein Niveau behalten:** Da 0 das Niveau entfernt, senden Sie zum Ändern des einen und Behalten des anderen den aktuellen Wert des zu behaltenden erneut (lesen Sie ihn aus `opened_orders().position_infos`).
* **Tickets:** Verwenden Sie für eine Position das Positions-Ticket; für eine Pending-Order das Order-Ticket. Das `deal` aus `order_send` ist für sich genommen kein Positions-Ticket.
* **Pending-Orders:** Preis und Verfall von Pending-Orders können geändert werden.
* **Market-Positionen:** Für Market-Positionen können nur SL/TP geändert werden.
* **Mindestabstand:** Der Broker erzwingt einen Mindestabstand vom aktuellen Preis für SL/TP.
* **Freeze-Level (freeze level):** Orders zu nah am Marktpreis können nicht geändert werden (Broker-Einstellung).

---

## 🔗 Anwendungsbeispiele

### 1) Stop Loss zu Position hinzufügen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # SL 50 Pips unter dem aktuellen Preis setzen
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Position ändern, um SL hinzuzufügen
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 entfernt den TP (zum Behalten den aktuellen Wert übergeben)
            price=0         # Wird für Market-Positionen nicht verwendet
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss hinzugefügt bei {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) SL und TP gleichzeitig ändern

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL 30 Pips
        new_tp = current_bid + (60 * pip_size)  # TP 60 Pips (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP geändert!")
        print(f"  Neuer SL: {new_sl:.5f}")
        print(f"  Neuer TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Stop Loss entfernen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # SL auf 0 setzen, um ihn zu entfernen
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # SL entfernen
            take_profit=0,   # 0 entfernt den TP (zum Behalten den aktuellen Wert übergeben)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss entfernt!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Preis einer Pending-Order ändern

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # Neuer BUY-LIMIT-Preis (15 Pips unter dem aktuellen)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket der Pending-Order
            stop_loss=0,
            take_profit=0,
            price=new_price  # Neuer Einstiegspreis
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Preis der ausstehenden Order aktualisiert auf {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Trailing-Stop-Implementierung

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Aktuellen Preis abrufen
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Neuen SL berechnen
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Nur aktualisieren, wenn der neue SL höher ist (für BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL aktualisiert auf {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Jede Sekunde prüfen

    except KeyboardInterrupt:
        print("\nTrailing-Stop gestoppt")

    finally:
        await account.channel.close()

# Trailing-Stop 30 Pips hinter dem Preis
asyncio.run(trailing_stop(123456, 30))
```

### 6) Break-even-Stop-Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Positionsdetails abrufen
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Position #{ticket} nicht gefunden")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Gewinn in Pips hängt von der Richtung der Position ab
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # SL in den Break-even verschieben
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # SL auf den Einstiegspreis setzen
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL auf Einstiegspreis {entry_price:.5f} verschoben")
            print(f"  Aktueller Gewinn: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Gewinn {profit_pips:.1f} pips < Auslöser {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# In den Break-even verschieben, wenn der Gewinn 20 Pips erreicht
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Siehe auch

* [OrderSend](./order_send.md) - Positionen eröffnen
* [OrderClose](./order_close.md) - Positionen schließen
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Positionsdetails abrufen
