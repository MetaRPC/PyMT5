# Position oder Order schließen

> **Anfrage:** Eine Market-Position schließen oder eine Pending-Order löschen.

**API-Informationen:**

* **Python API:** `MT5Account.order_close(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.TradingHelper`
* **Proto-Definition:** `OrderClose` (definiert in `mt5-term-api-trading-helper.proto`)
* **Enums in dieser Methode:** 1 Enum mit 3 Konstanten (1 Ausgabe)

### RPC

* **Dienst:** `mt5_term_api.TradingHelper`
* **Methode:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Low-Level-Client (generiert):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Nur das Wesentliche

* **Was es ist.** Schließt Market-Positionen oder löscht Pending-Orders.
* **Warum du es brauchst.** Positionen schließen oder Pending-Orders stornieren.
* **Teilweises Schließen.** Setze volume < Positionsvolumen für ein teilweises Schließen, oder 0, um alles zu schließen.

---

## 🎯 Zweck

Verwende es, um:

* Market-Positionen vollständig oder teilweise zu schließen
* Pending-Orders zu löschen
* Schnell aus verlustreichen Positionen auszusteigen
* Gewinne bei gewinnbringenden Positionen mitzunehmen
* Nicht ausgeführte Pending-Orders zu stornieren


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Closes a market or pending order asynchronously.

        Returns:
            OrderCloseData: The close result and return codes.
        """
```

**Anfragenachricht:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Zu schließendes Order-/Positions-Ticket
  double volume = 2;      // Zu schließendes Volumen (0 = alles schließen)
  int32 slippage = 5;     // Max. Slippage in Punkten
}
```

---

## 🔽 Eingabe

| Parameter            | Type                           | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Schließungsanfrage (siehe Felder oben)        |
| `deadline`           | `Optional[datetime]`           | Frist für die Operation (optional)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event zum Abbrechen der Anfrage (optional)    |

---

## ⬆️ Ausgabe

Gibt ein `OrderCloseData`-Objekt zurück.

**OrderCloseData-Felder:**

| Field                         | Type      | Beschreibung                         |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Rückgabecode (10009 = Erfolg)        |
| `returned_string_code`        | `string`  | String-Rückgabecode                  |
| `returned_code_description`   | `string`  | Beschreibung des Rückgabecodes       |
| `close_mode`                  | `int32`   | Verwendeter Schließungsmodus         |

---

## 🧱 Zugehörige Enums (aus proto)

### `MRPC_ORDER_CLOSE_MODE`

Wird in `OrderCloseData` verwendet, um den Schließungsmodus anzugeben.

| Constant Name                      | Value | Beschreibung                         |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Vollständiges Schließen der Position |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Teilweises Schließen der Position    |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Entfernen einer Pending-Order        |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Zugriff auf Enum-Werte
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Anleitung

Eine ausführliche Zeile-für-Zeile-Erklärung mit Beispielen findest du hier:
**[OrderClose - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Rückgabecode:** Prüfe immer `returned_code == 10009`, um den Erfolg zu bestätigen.
* **Alles schließen:** Setze `volume = 0`, um die gesamte Position zu schließen.
* **Teilweises Schließen:** Setze `volume` auf einen bestimmten Betrag, um teilweise zu schließen.
* **Slippage:** Setze eine passende Slippage für Market-Positionen, um Preisbewegungen zuzulassen.
* **Pending-Orders:** Slippage wird beim Schließen von Pending-Orders ignoriert.
* **Ticketnummer:** Um eine **Position** zu schließen, verwende das Positions-Ticket (`opened_orders().position_infos`); um eine **Pending-Order** zu löschen, das Order-Ticket (`opened_orders().opened_orders`). Es ist nicht das `deal` aus `order_send`.
  
---

## 🔗 Anwendungsbeispiele

### 1) Gesamte Position schließen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Position mit Ticket 123456 schließen
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = alles schließen
            slippage=20  # 20 Punkte max. Slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Position geschlossen!")
            print(f"  Modus: {result.close_mode}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  Beschreibung: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Alle offenen Positionen schließen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Alle offenen Positionen abrufen
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Jede Position schließen
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Alles schließen
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Position #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Position #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Geschlossen: {closed_count}, Fehlgeschlagen: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Teilweises Schließen einer Position

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Hälfte einer Position von 0.10 Lot schließen
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # 0.05 Lot schließen
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Teilschließung ausgeführt!")
            print(f"  Geschlossenes Volumen: 0.05 lots")
            print(f"  Verbleibend: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Pending-Order löschen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Pending-Order löschen
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage wird für Pending-Orders nicht verwendet
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Ausstehende Order gelöscht!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Positionen nach Symbol schließen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Alle offenen Positionen abrufen
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Positionen für ein bestimmtes Symbol schließen
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] {symbol} Position #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Geschlossen: {len(closed)}, Fehlgeschlagen: {len(failed)}")

    finally:
        await account.channel.close()

# Alle EURUSD-Positionen schließen
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Schließen mit Wiederholungen und Fehlerbehandlung

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # Vor dem (erneuten) Senden des Schließens bestätigen, dass die Position noch offen ist
            # (schützt vor einem bereits geschlossenen oder veralteten Ticket).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Position #{ticket} ist nicht mehr offen; nichts zu schließen.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Höhere Slippage bei Wiederholungen zulassen
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Position bei Versuch {attempt} geschlossen!")
                    return True
                else:
                    print(f"[FAILED] Code: {result.returned_code}")
                    print(f"  Beschreibung: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Erneuter Versuch in 1 Sekunde...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Schließen der Position nach {max_retries} Versuchen fehlgeschlagen")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Siehe auch

* [OrderSend](./order_send.md) - Positionen öffnen
* [OrderModify](./order_modify.md) - Positionen/Orders ändern
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Offene Positionen abrufen
