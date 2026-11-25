# Potenziellen Gewinn/Verlust berechnen

> **Anfrage:** Den potenziellen Gewinn oder Verlust für eine geplante Handelsoperation berechnen.

**API-Informationen:**

* **Python API:** `MT5Account.order_calc_profit(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.TradeFunctions`
* **Proto-Definition:** `OrderCalcProfit` (definiert in `mt5-term-api-trade-functions.proto`)
* **Enums in dieser Methode:** 1 Enum mit 9 Konstanten (1 Eingabe)

### RPC

* **Dienst:** `mt5_term_api.TradeFunctions`
* **Methode:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Low-Level-Client (generiert):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Nur das Wesentliche

* **Was es ist.** Berechnet den potenziellen Gewinn/Verlust für einen Trade, ohne ihn auszuführen.
* **Warum du es brauchst.** Trades planen, Risiko/Rendite-Verhältnisse berechnen, Positionsgröße bestimmen.
* **Kontowährung.** Gibt Gewinn/Verlust in deiner Kontowährung zurück (USD, EUR usw.).

---

## 🎯 Zweck

Verwende es, um:

* Gewinn/Verlust vor dem Öffnen eines Trades zu berechnen
* Das Risiko/Rendite-Verhältnis zu bestimmen
* Ausstiegsstrategien zu planen
* Die Rentabilität über verschiedene Symbole hinweg zu vergleichen
* Den Pip-Wert für verschiedene Lot-Größen zu berechnen
* Gewinn/Verlust-Prognosen für das Portfolio zu erstellen

---

## 📚 Anleitung

Eine ausführliche Zeile-für-Zeile-Erklärung mit Beispielen findest du hier:
**[OrderCalcProfit - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        Calculates potential profit/loss for a planned trade operation.

        Returns:
            OrderCalcProfitData: The potential profit/loss in account currency.
        """
```

**Anfragenachricht:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Ordertyp
  string symbol = 2;                  // Symbolname
  double volume = 3;                  // Handelsvolumen in Lot
  double open_price = 4;              // Einstiegspreis
  double close_price = 5;             // Ausstiegspreis
}
```

---

## 🔽 Eingabe

| Parameter            | Type                           | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Anfrage zur Gewinnberechnung                  |
| `deadline`           | `Optional[datetime]`           | Frist für die Operation (optional)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event zum Abbrechen der Anfrage (optional)    |

**OrderCalcProfitRequest-Felder:**

| Field         | Type                 | Beschreibung                         |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Ordertyp (Enum)                      |
| `symbol`      | `string`             | Symbolname (z. B. "EURUSD")          |
| `volume`      | `double`             | Handelsvolumen in Lot                |
| `open_price`  | `double`             | Einstiegspreis                       |
| `close_price` | `double`             | Ausstiegspreis                       |

---

## ⬆️ Ausgabe

Gibt ein `OrderCalcProfitData`-Objekt zurück.

**OrderCalcProfitData-Felder:**

| Field    | Type     | Beschreibung                                  |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Gewinn/Verlust in Kontowährung (negativ = Verlust) |

---

## 🧱 Zugehörige Enums (aus proto)

### `ENUM_ORDER_TYPE_TF`

Wird in `OrderCalcProfitRequest` verwendet, um den Ordertyp anzugeben.

| Constant Name            | Value | Beschreibung                         |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Market-Kauforder                     |
| `ORDER_TYPE_TF_SELL`        | 1     | Market-Verkaufsorder                 |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Buy-Limit-Pending-Order              |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Sell-Limit-Pending-Order             |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Buy-Stop-Pending-Order               |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Sell-Stop-Pending-Order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Buy-Stop-Limit-Pending-Order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Sell-Stop-Limit-Pending-Order        |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Schließen durch Gegenposition        |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Zugriff auf Enum-Werte
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Rückgabecode:** Prüfe bei Erfolg `returned_code == 0` (Validierungsmethoden verwenden 0, nicht 10009).
* **Positiv/Negativ:** Positiver Gewinn = Gewinn, negativer Gewinn = Verlust.
* **Kontowährung:** Das Ergebnis ist immer in der Kontowährung (USD, EUR usw.).
* **Spread nicht enthalten:** Dies berechnet den theoretischen Gewinn - der tatsächliche Gewinn kann aufgrund von Spread und Kommissionen abweichen.
* **Zur Planung verwenden:** Hervorragend geeignet, um Risiko/Rendite vor dem Einstieg in Trades zu berechnen.
* **Pip-Wert:** Verwende es, um zu berechnen, wie viel 1 Pip für deine Lot-Größe wert ist.

---

## 🔗 Anwendungsbeispiele

### 1) Gewinn für einen BUY-Trade berechnen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # Gewinn für BUY 0.10 Lot EURUSD berechnen
        # Einstieg: 1.10000, Ausstieg: 1.10100 (10 Pips Gewinn)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  Einstieg: 1.10000")
        print(f"  Ausstieg: 1.10100")
        print(f"  Volumen: 0.10 lots")
        print(f"  Gewinn: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Verlust für einen SELL-Trade berechnen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # Verlust für SELL 0.01 Lot EURUSD berechnen
        # Einstieg: 1.10000, Ausstieg: 1.10050 (5 Pips Verlust)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Preis lief gegen uns
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  Einstieg: 1.10000")
        print(f"  Ausstieg: 1.10050")
        print(f"  Volumen: 0.01 lots")
        print(f"  Verlust: ${result.profit:.2f}")  # Wird negativ sein

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Risiko/Rendite-Verhältnis berechnen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # 5 Pips SL
        take_profit = 1.10100  # 10 Pips TP

        # Potenziellen Verlust berechnen (SL wird erreicht)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Potenziellen Gewinn berechnen (TP wird erreicht)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] Berechnetes Risiko ist 0; R:R-Verhältnis kann nicht berechnet werden.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Einstieg: {entry}")
        print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Gewinnziel: ${reward:.2f})")
        print(f"  R:R-Verhältnis: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Pip-Wert berechnen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # Wert von 1 Pip für 0.10 Lot EURUSD berechnen
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Bewegung um 1 Pip
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  Symbol: EURUSD")
        print(f"  Volumen: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Rentabilität über Symbole hinweg vergleichen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[PROFITABILITY COMPARISON]")
        print("Gleiche pip-Bewegung (10 pips), gleiche Lot-Größe (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) Positionsgröße auf Basis des Risikos

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # Maximales Risiko $100
        entry = 1.10000
        stop_loss = 1.09950  # 5 Pips SL

        # Verschiedene Lot-Größen testen, um die passende Größe zu finden
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"Volumen: {volume} lots -> Risiko: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Selbst das minimale Volumen überschreitet das max. Risiko von ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Nutzen Sie {recommended_size} lots für max. ${max_risk} Risiko")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Siehe auch

* [OrderCalcMargin](./order_calc_margin.md) - Erforderliche Margin berechnen
* [OrderCheck](./order_check.md) - Order vor dem Senden validieren
* [OrderSend](./order_send.md) - Market- oder Pending-Orders senden
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Aktuelle Preise abrufen
