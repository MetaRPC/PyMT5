# Order-Gültigkeit prüfen

> **Anfrage:** Validieren, ob eine Trade-Anfrage unter den aktuellen Marktbedingungen ausgeführt werden kann.

**API-Informationen:**

* **Python API:** `MT5Account.order_check(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.TradeFunctions`
* **Proto-Definition:** `OrderCheck` (definiert in `mt5-term-api-trade-functions.proto`)
* **Enums in dieser Methode:** 4 Enums mit 23 Konstanten (4 Eingaben)

### RPC

* **Dienst:** `mt5_term_api.TradeFunctions`
* **Methode:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Low-Level-Client (generiert):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Nur das Wesentliche

* **Was es ist.** Validiert Trade-Anfragen vor der Ausführung.
* **Warum du es brauchst.** Prüfen, ob das Konto ausreichend Margin hat, und die Order-Parameter validieren.
* **Vor dem Senden verwenden.** Prüfe Orders immer vor dem Senden, um Ablehnungen zu vermeiden.

---

## 🎯 Zweck

Verwende es, um:

* Vor dem Öffnen von Positionen ausreichende Margin zu überprüfen
* Order-Parameter zu validieren (Preis, Volumen, SL/TP)
* Broker-Beschränkungen zu prüfen
* Margin-Anforderungen zu berechnen
* Änderungen von Kontostand/Equity abzuschätzen
* Abgelehnte Orders zu verhindern


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Checks whether a trade request can be successfully executed.

        Returns:
            OrderCheckData: Result of the trade request check.
        """
```

**Anfragenachricht:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Zu validierende Trade-Anfrage
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Typ der Handelsoperation
  uint64 expert_advisor_magic_number = 2;      // Expert-Advisor-ID
  uint64 order = 3;                            // Order-Ticket
  string symbol = 4;                           // Symbolname
  double volume = 5;                           // Volumen in Lot
  double price = 6;                            // Preis
  double stop_limit = 7;                       // Stop-Limit-Preis
  double stop_loss = 8;                        // Stop-Loss-Preis
  double take_profit = 9;                      // Take-Profit-Preis
  uint64 deviation = 10;                       // Maximale Abweichung vom Preis
  ENUM_ORDER_TYPE_TF order_type = 11;          // Ordertyp
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Ausführungsmodus
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Lebensdauer der Order
  google.protobuf.Timestamp expiration = 14;   // Verfallszeit
  string comment = 15;                         // Kommentar
  uint64 position = 16;                        // Positions-Ticket
  uint64 position_by = 17;                     // Ticket der Gegenposition
  google.protobuf.Timestamp expiration_utc = 18;  // Verfallszeit (UTC)
}
```

---

## 🔽 Eingabe

| Parameter            | Type                           | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Zu validierende Trade-Anfrage                 |
| `deadline`           | `Optional[datetime]`           | Frist für die Operation (optional)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event zum Abbrechen der Anfrage (optional)    |

---

## ⬆️ Ausgabe

Gibt ein `OrderCheckData`-Objekt mit den Validierungsergebnissen zurück.

**OrderCheckData-Felder:**

| Field                    | Type                          | Beschreibung                         |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Struktur des Validierungsergebnisses |

**MrpcMqlTradeCheckResult-Felder:**

| Field                | Type      | Beschreibung                         |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Rückgabecode (0 = Erfolg)            |
| `balance_after_deal` | `double`  | Kontostand nach Order-Ausführung     |
| `equity_after_deal`  | `double`  | Equity nach Order-Ausführung         |
| `profit`             | `double`  | Geschätzter Gewinn/Verlust           |
| `margin`             | `double`  | Erforderliche Margin                 |
| `free_margin`        | `double`  | Freie Margin nach der Order          |
| `margin_level`       | `double`  | Margin-Level in Prozent              |
| `comment`            | `string`  | Kommentar oder Fehlerbeschreibung    |

---

## 🧱 Zugehörige Enums (aus proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Wird in `MrpcMqlTradeRequest` verwendet, um den Typ der Handelsoperation anzugeben.

| Constant Name           | Value | Beschreibung                         |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Market-Order platzieren              |
| `TRADE_ACTION_PENDING`  | 1     | Pending-Order platzieren             |
| `TRADE_ACTION_SLTP`     | 2     | SL/TP ändern                         |
| `TRADE_ACTION_MODIFY`   | 3     | Order ändern                         |
| `TRADE_ACTION_REMOVE`   | 4     | Order entfernen                      |
| `TRADE_ACTION_CLOSE_BY` | 5     | Schließen durch Gegenposition        |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Zugriff auf Enum-Werte
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Wird in `MrpcMqlTradeRequest` verwendet, um den Ordertyp anzugeben.

| Constant Name                  | Value | Beschreibung                         |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Market-Kauforder                     |
| `ORDER_TYPE_TF_SELL`           | 1     | Market-Verkaufsorder                 |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Buy-Limit-Pending-Order              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Sell-Limit-Pending-Order             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Buy-Stop-Pending-Order               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Sell-Stop-Pending-Order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Buy-Stop-Limit-Pending-Order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Sell-Stop-Limit-Pending-Order        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Schließen durch Gegenposition        |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Zugriff auf Enum-Werte
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Wird in `MrpcMqlTradeRequest` verwendet, um den Ausführungsmodus der Order anzugeben.

| Constant Name           | Value | Beschreibung                         |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Verfügbares Volumen ausführen, den Rest im System belassen                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Zugriff auf Enum-Werte
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Wird in `MrpcMqlTradeRequest` verwendet, um die Lebensdauer der Order anzugeben.

| Constant Name              | Value | Beschreibung                         |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Gültig bis zur Stornierung           |
| `ORDER_TIME_DAY`           | 1     | Gültig bis zum Ende des aktuellen Handelstags |
| `ORDER_TIME_SPECIFIED`     | 2     | Gültig bis zu angegebenem Datum und Uhrzeit             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Gültig bis zum angegebenen Tag       |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Zugriff auf Enum-Werte
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Anleitung

Eine ausführliche Zeile-für-Zeile-Erklärung mit Beispielen findest du hier:
**[OrderCheck - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Keine Ausführung:** Diese Methode führt die Order NICHT aus, sie validiert sie nur.
* **Verschachtelte Struktur:** Die Anfrage verwendet `OrderCheckRequest`, das `MrpcMqlTradeRequest` enthält.
* **Margin-Prüfung:** Gibt die erforderliche Margin und die freie Margin nach der Order zurück.
* **Rückgabecode:** Prüfe das Feld `returned_code` (0 = Erfolg).
* **Best Practice:** Prüfe immer vor dem Senden, besonders bei großen Volumina.
* **Keine Garantie für die Ausführung:** Eine erfolgreiche Prüfung garantiert nicht die Ausführung; die Marktbedingungen (Preis, Spread, Margin) können sich vor `order_send` ändern.

---

## 🔗 Anwendungsbeispiele

### 1) Einfache Order-Validierung

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Order-Check-Anfrage erstellen
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # Order-Gültigkeit prüfen
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = gültig
            print(f"[VALID] Order kann ausgeführt werden!")
            print(f"  Erforderliche Margin: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Freie Margin danach: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Kontostand danach: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Order kann nicht ausgeführt werden!")
            print(f"  Code: {result.mql_trade_check_result.returned_code}")
            print(f"  Kommentar: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Muster "prüfen und senden"

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Order-Check-Anfrage erstellen
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # Zuerst die Order prüfen
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] Order ist gültig")
            print(f"  Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Jetzt die Order als Market-Order senden.
            # OrderSendRequest ist flach (kein mql_trade_request) und liegt in trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Order ausgeführt!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Preis: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] Order kann nicht gesendet werden")
            print(f"  Grund: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Mehrere Volumina prüfen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Prüfe Volumina für EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Frei: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Maximales Volumen finden

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Binäre Suche nach dem maximalen Volumen
        current = 0.01

        while current <= 10.0:  # Maximal bis zu 10 Lot prüfen
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] Maximales Volumen: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Margin-Nutzungsrechner

> **Hinweis:** Die erforderliche Margin ist nicht der maximale Verlust des Trades. Dies misst die **Margin-Nutzung**, nicht das Risiko; für das reale Risiko (Verlust bis zum SL) verwende `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Aktuellen Kontostand abrufen
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Order prüfen
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  Volumen: {volume:.2f} lots")
            print(f"  Aktueller Kontostand: ${current_balance:,.2f}")
            print(f"  Erforderliche Margin: ${margin_required:,.2f}")
            print(f"  Margin-Auslastung: {margin_use_percent:.2f}% des Kontostands")
            print(f"  Freie Margin danach: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Order vor dem automatisierten Handel validieren

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Validate order before execution"""

        # Order prüfen
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Schwelle der freien Margin prüfen (z. B. mindestens 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # Order ausführen. OrderSendRequest ist flach (kein mql_trade_request) und liegt
        # in trading_helper; übertrage die validierten Felder (die Ordertypen TF und TMT5
        # haben dieselben numerischen Werte, daher ist order_type -> operation sicher).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    validator = OrderValidator(account)

    try:
        # Trade-Anfrage erstellen
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal: #{result['deal']}, Preis: {result['price']}")
        else:
            print(f"[FAILED] Phase: {result['stage']}, Fehler: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Siehe auch

* [OrderSend](./order_send.md) - Orders nach der Validierung senden
* [OrderCalcMargin](./order_calc_margin.md) - Nur Margin berechnen
* [OrderCalcProfit](./order_calc_profit.md) - Potenziellen Gewinn/Verlust berechnen
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Kontostand/Margin des Kontos abrufen
