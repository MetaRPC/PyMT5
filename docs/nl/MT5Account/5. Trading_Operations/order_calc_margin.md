# Vereiste marge berekenen

> **Verzoek:** de marge berekenen die voor een geplande handelsoperatie nodig is.

**API-informatie:**

* **Python API:** `MT5Account.order_calc_margin(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.TradeFunctions`
* **Proto-definitie:** `OrderCalcMargin` (gedefinieerd in `mt5-term-api-trade-functions.proto`)
* **Enums in deze methode:** 1 enum met 9 constanten (1 invoer)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Methode:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Low-level client (gegenereerd):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Alleen het essentiële

* **Wat het is.** Berekent de vereiste marge voor een trade zonder deze uit te voeren.
* **Waarom je het nodig hebt.** Positiegrootte plannen en risicobeheer.
* **Accountvaluta.** Geeft de marge terug in jouw accountvaluta (USD, EUR, enz.).

---

## 🎯 Doel

Gebruik het om:

* Margevereisten te berekenen vóór het handelen
* De maximale positiegrootte voor de beschikbare marge te bepalen
* Meerdere posities te plannen
* Berekeningen voor risicobeheer uit te voeren
* De marge van de portefeuille te analyseren
* Margevereisten tussen symbolen te vergelijken

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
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
        Berekent de marge die voor een geplande handelsoperatie nodig is.

        Returns:
            OrderCalcMarginData: de vereiste marge in de accountvaluta.
        """
```

**Verzoekbericht:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Verzoek tot margeberekening                   |
| `deadline`           | `Optional[datetime]`           | Deadline voor de operatie (optioneel)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om het verzoek te annuleren (optioneel) |

**OrderCalcMarginRequest-velden:**

| Veld         | Type                    | Beschrijving                         |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Symboolnaam (bijv. "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Ordertype (enum)                     |
| `volume`     | `double`                | Handelsvolume in lots                |
| `open_price` | `double`                | Openingsprijs van de order           |

---

## ⬆️ Uitvoer

Geeft een `OrderCalcMarginData`-object terug met de margeberekening.

**OrderCalcMarginData-velden:**

| Veld     | Type     | Beschrijving                         |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Vereiste marge in de accountvaluta   |

---

## 🧱 Gerelateerde enums (uit proto)

### `ENUM_ORDER_TYPE_TF`

Wordt in `OrderCalcMarginRequest` gebruikt om het ordertype voor de margeberekening op te geven.

| Naam constante                | Waarde | Beschrijving                         |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Market buy-order                     |
| `ORDER_TYPE_TF_SELL`          | 1     | Market sell-order                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Buy limit pending order              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Sell limit pending order             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Buy stop pending order               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Sell stop pending order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Buy stop limit pending order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Sell stop limit pending order        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Sluiten met een tegenovergestelde positie |

**Gebruik:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# De enum-waarden opvragen
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Geen uitvoering:** deze methode berekent alleen de marge, voert GEEN orders uit.
* **Zelfde verzoek:** gebruikt dezelfde verzoekstructuur als `order_send`.
* **Invloed van de hefboom:** het resultaat hangt af van de hefboom van het symbool en de accountinstellingen.
* **Realtime berekening:** gebruikt de huidige marktprijzen voor de berekening.
* **Verschilt van order_check:** dit geeft alleen de marge terug, `order_check` valideert de volledige order.

---

## 🔗 Gebruiksvoorbeelden

### 1) De marge voor één trade berekenen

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
        # De marge voor 0.10 lots EURUSD berekenen
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Margeberekening:")
        print(f"  Symbool: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  Vereiste marge: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) De marge tussen symbolen vergelijken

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
        print(f"Margevereisten voor {volume} lots:\n")
        print(f"{'Symbool':<10} {'Marge':<15}")
        print("-" * 30)

        for symbol in symbols:
            # De marge hangt af van de reële prijs en de symboolspecificatie:
            # gebruik de huidige koers, geen vaste prijs.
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

### 3) De maximale positiegrootte berekenen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """De maximale positiegrootte berekenen met X% van de vrije marge"""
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
        # De beschikbare marge ophalen
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Maximale positie voor {symbol} berekenen:")
        print(f"  Vrije marge: ${summary.account_margin_free:,.2f}")
        print(f"  Gebruik {margin_percent}% = ${available_margin:,.2f}\n")

        # De marge hangt af van de reële prijs van het symbool; gebruik de huidige koers.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binaire zoekactie naar het maximale volume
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

        print(f"[RESULT] Maximale positiegrootte: {best_volume:.2f} lots")

        # De uiteindelijke berekening verifiëren
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Vereiste marge: ${final_result.margin:,.2f}")
        print(f"  Margegebruik: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Margeberekening voor de portefeuille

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

    # Geplande portefeuille
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # De huidige accountstatus ophalen
        summary = await account.account_summary()

        print(f"Marge-analyse van de portefeuille\n")
        print(f"Huidige status:")
        print(f"  Saldo: ${summary.account_balance:,.2f}")
        print(f"  Vrije marge: ${summary.account_margin_free:,.2f}\n")

        print(f"Geplande trades:")
        print(f"{'Symbool':<10} {'Volume':<10} {'Marge':<15}")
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
        print(f"{'TOTAAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Controleren of de portefeuille past
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Portefeuille past!")
            print(f"  Margegebruik: {usage_percent:.1f}%")
            print(f"  Resterende vrije marge: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Onvoldoende marge!")
            print(f"  Vereist: ${total_margin:,.2f}")
            print(f"  Beschikbaar: ${summary.account_margin_free:,.2f}")
            print(f"  Tekort: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Positiegrootte op basis van margegebruik

> **Opmerking:** de vereiste marge is **niet** het maximale verlies van de trade. Dit voorbeeld limiteert het **margegebruik** als percentage van het saldo; om op basis van het reële risico te dimensioneren (potentieel verlies tot aan de Stop Loss) gebruik je `order_calc_profit` met je SL-prijs.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """De positie dimensioneren door het margegebruik tot X% van het saldo te beperken"""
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
        # Het accountsaldo ophalen
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # De marge hangt af van de reële prijs van het symbool; gebruik de huidige koers.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Positiegrootte op basis van margegebruik voor {symbol}:")
        print(f"  Accountsaldo: ${summary.account_balance:,.2f}")
        print(f"  Maximaal margegebruik: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Verschillende volumes testen
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Marge':<15} {'% van saldo':<15}")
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

### 6) Helperklasse voor margeberekening

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Berekeningen cachen

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """De marge ophalen met caching"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # De marge hangt af van de reële prijs van het symbool; gebruik de huidige koers.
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
        """De effectieve hefboom voor het symbool berekenen.

        contract_size is de contractgrootte van het symbool (100000 alleen voor
        standaard FX-paren); voor andere instrumenten geef je de reële contractgrootte van het symbool door.
        """
        # Huidige prijs (symbol_info_tick geeft de tick direct terug)
        tick = await self.account.symbol_info_tick(symbol)

        # De marge voor het opgegeven volume berekenen
        margin = await self.get_margin(symbol, volume)

        # Contractwaarde = prijs * contract_size * volume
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
        # De marge berekenen
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Marge voor 0.10 lots EURUSD: ${margin:,.2f}")

        # De hefboom berekenen
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Effectieve hefboom: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Zie ook

* [OrderCheck](./order_check.md) - Volledige ordervalidatie (inclusief marge)
* [OrderCalcProfit](./order_calc_profit.md) - Potentiële winst/verlies berekenen
* [OrderSend](./order_send.md) - Orders uitvoeren
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Accountmarge-informatie ophalen
