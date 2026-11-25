# Erforderliche Margin berechnen

> **Anfrage:** Die für eine geplante Handelsoperation erforderliche Margin berechnen.

**API-Informationen:**

* **Python API:** `MT5Account.order_calc_margin(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.TradeFunctions`
* **Proto-Definition:** `OrderCalcMargin` (definiert in `mt5-term-api-trade-functions.proto`)
* **Enums in dieser Methode:** 1 Enum mit 9 Konstanten (1 Eingabe)

### RPC

* **Dienst:** `mt5_term_api.TradeFunctions`
* **Methode:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Low-Level-Client (generiert):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Nur das Wesentliche

* **Was es ist.** Berechnet die erforderliche Margin für einen Trade, ohne ihn auszuführen.
* **Warum du es brauchst.** Positionsgröße planen und Risikomanagement.
* **Kontowährung.** Gibt die Margin in deiner Kontowährung zurück (USD, EUR usw.).

---

## 🎯 Zweck

Verwende es, um:

* Margin-Anforderungen vor dem Handel zu berechnen
* Die maximale Positionsgröße für die verfügbare Margin zu bestimmen
* Mehrere Positionen zu planen
* Berechnungen für das Risikomanagement durchzuführen
* Die Portfolio-Margin zu analysieren
* Margin-Anforderungen über verschiedene Symbole hinweg zu vergleichen

---

## 📚 Anleitung

Eine ausführliche Zeile-für-Zeile-Erklärung mit Beispielen findest du hier:
**[OrderCalcMargin - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        Calculates the margin required for a planned trade operation.

        Returns:
            OrderCalcMarginData: The required margin in account currency.
        """
```

**Anfragenachricht:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbolname
  ENUM_ORDER_TYPE_TF order_type = 2;  // Ordertyp
  double volume = 3;            // Handelsvolumen in Lot
  double open_price = 4;        // Order-Eröffnungspreis
}
```

---

## 🔽 Eingabe

| Parameter            | Type                           | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Anfrage zur Margin-Berechnung                 |
| `deadline`           | `Optional[datetime]`           | Frist für die Operation (optional)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event zum Abbrechen der Anfrage (optional)    |

**OrderCalcMarginRequest-Felder:**

| Field        | Type                    | Beschreibung                         |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Symbolname (z. B. "EURUSD")          |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Ordertyp (Enum)                      |
| `volume`     | `double`                | Handelsvolumen in Lot                |
| `open_price` | `double`                | Order-Eröffnungspreis                |

---

## ⬆️ Ausgabe

Gibt ein `OrderCalcMarginData`-Objekt mit der Margin-Berechnung zurück.

**OrderCalcMarginData-Felder:**

| Field    | Type     | Beschreibung                         |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Erforderliche Margin in Kontowährung |

---

## 🧱 Zugehörige Enums (aus proto)

### `ENUM_ORDER_TYPE_TF`

Wird in `OrderCalcMarginRequest` verwendet, um den Ordertyp für die Margin-Berechnung anzugeben.

| Constant Name                 | Value | Beschreibung                         |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Market-Kauforder                     |
| `ORDER_TYPE_TF_SELL`          | 1     | Market-Verkaufsorder                 |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Buy-Limit-Pending-Order              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Sell-Limit-Pending-Order             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Buy-Stop-Pending-Order               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Sell-Stop-Pending-Order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Buy-Stop-Limit-Pending-Order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Sell-Stop-Limit-Pending-Order        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Schließen durch Gegenposition        |

**Verwendung:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Zugriff auf Enum-Werte
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Keine Ausführung:** Diese Methode berechnet nur die Margin, sie führt KEINE Orders aus.
* **Gleiche Anfrage:** Verwendet die gleiche Anfragestruktur wie `order_send`.
* **Einfluss des Hebels:** Das Ergebnis hängt vom Hebel des Symbols und den Kontoeinstellungen ab.
* **Echtzeit-Berechnung:** Verwendet für die Berechnung aktuelle Marktpreise.
* **Unterschied zu order_check:** Diese Methode gibt nur die Margin zurück, `order_check` validiert die gesamte Order.

---

## 🔗 Anwendungsbeispiele

### 1) Margin für einen einzelnen Trade berechnen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # Margin für 0.10 Lot EURUSD berechnen
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Margin-Berechnung:")
        print(f"  Symbol: EURUSD")
        print(f"  Volumen: 0.10 lots")
        print(f"  Erforderliche Margin: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Margin über Symbole hinweg vergleichen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"Margin-Anforderungen für {volume} lots:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Die Margin hängt vom realen Preis und der Symbolspezifikation ab:
            # verwende den aktuellen Kurs, keinen festen Preis.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) Maximale Positionsgröße berechnen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Calculate max position size using X% of free margin"""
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
        # Verfügbare Margin abrufen
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Berechne maximale Position für {symbol}:")
        print(f"  Freie Margin: ${summary.account_margin_free:,.2f}")
        print(f"  Nutze {margin_percent}% = ${available_margin:,.2f}\n")

        # Die Margin hängt vom realen Preis des Symbols ab; verwende den aktuellen Kurs.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binäre Suche nach dem maximalen Volumen
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] Maximale Positionsgröße: {best_volume:.2f} lots")

        # Endgültige Berechnung überprüfen
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Erforderliche Margin: ${final_result.margin:,.2f}")
        print(f"  Margin-Auslastung: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Portfolio-Margin-Berechnung

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Geplantes Portfolio
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Aktuellen Kontostatus abrufen
        summary = await account.account_summary()

        print(f"Portfolio-Margin-Analyse\n")
        print(f"Aktueller Zustand:")
        print(f"  Kontostand: ${summary.account_balance:,.2f}")
        print(f"  Freie Margin: ${summary.account_margin_free:,.2f}\n")

        print(f"Geplante Trades:")
        print(f"{'Symbol':<10} {'Volume':<10} {'Margin':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Prüfen, ob das Portfolio passt
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Portfolio passt!")
            print(f"  Margin-Auslastung: {usage_percent:.1f}%")
            print(f"  Verbleibende freie Margin: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Unzureichende Margin!")
            print(f"  Erforderlich: ${total_margin:,.2f}")
            print(f"  Verfügbar: ${summary.account_margin_free:,.2f}")
            print(f"  Fehlbetrag: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Positionsgröße nach Margin-Nutzung

> **Hinweis:** Die erforderliche Margin ist **nicht** der maximale Verlust des Trades. Dieses Beispiel begrenzt die **Margin-Nutzung** als Prozentsatz des Kontostands; um nach realem Risiko zu dimensionieren (potenzieller Verlust bis zum Stop Loss), verwende `order_calc_profit` mit deinem SL-Preis.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Size the position by capping margin usage at X% of balance"""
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
        # Kontostand abrufen
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Die Margin hängt vom realen Preis des Symbols ab; verwende den aktuellen Kurs.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Positionsgrößenberechnung nach Margin-Auslastung für {symbol}:")
        print(f"  Kontostand: ${summary.account_balance:,.2f}")
        print(f"  Max. Margin-Auslastung: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Verschiedene Volumina testen
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) Hilfsklasse zur Margin-Berechnung

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Berechnungen cachen

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Get margin with caching"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Die Margin hängt vom realen Preis des Symbols ab; verwende den aktuellen Kurs.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """Calculate effective leverage for symbol.

        contract_size is the symbol's contract size (100000 only for standard
        FX pairs); for other instruments pass the symbol's real contract size.
        """
        # Aktueller Preis (symbol_info_tick gibt den Tick direkt zurück)
        tick = await self.account.symbol_info_tick(symbol)

        # Margin für das angegebene Volumen berechnen
        margin = await self.get_margin(symbol, volume)

        # Kontraktwert = Preis * Kontraktgröße * Volumen
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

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

    calc = MarginCalculator(account)

    try:
        # Margin berechnen
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Margin für 0.10 lots EURUSD: ${margin:,.2f}")

        # Hebel berechnen
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Effektiver Hebel: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Siehe auch

* [OrderCheck](./order_check.md) - Vollständige Order-Validierung (inkl. Margin)
* [OrderCalcProfit](./order_calc_profit.md) - Potenziellen Gewinn/Verlust berechnen
* [OrderSend](./order_send.md) - Orders ausführen
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Margin-Informationen des Kontos abrufen
