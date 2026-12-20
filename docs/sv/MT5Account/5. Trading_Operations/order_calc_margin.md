# Beräkna nödvändig marginal

> **Begäran:** beräkna marginalen som krävs för en planerad handelsoperation.

**API-information:**

* **Python-API:** `MT5Account.order_calc_margin(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.TradeFunctions`
* **Proto-definition:** `OrderCalcMargin` (definierad i `mt5-term-api-trade-functions.proto`)
* **Enums i denna metod:** 1 enum med 9 konstanter (1 indata)

### RPC

* **Tjänst:** `mt5_term_api.TradeFunctions`
* **Metod:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Klient på låg nivå (genererad):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Bara det väsentliga

* **Vad det är.** Beräknar nödvändig marginal för en affär utan att utföra den.
* **Varför du behöver det.** Planera positionsstorlek och riskhantering.
* **Kontovaluta.** Returnerar marginalen i din kontovaluta (USD, EUR osv.).

---

## 🎯 Syfte

Använd det för att:

* Beräkna marginalkrav före handel
* Bestäm maximal positionsstorlek för tillgänglig marginal
* Planera flera positioner
* Beräkningar för riskhantering
* Analys av portföljmarginal
* Jämför marginalkrav mellan symboler

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OrderCalcMargin - Hur det fungerar](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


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
        Beräknar marginalen som krävs för en planerad handelsoperation.

        Returns:
            OrderCalcMarginData: den nödvändiga marginalen i kontovalutan.
        """
```

**Begäranmeddelande:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Begäran om marginalberäkning                  |
| `deadline`           | `Optional[datetime]`           | Tidsgräns för operationen (valfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta begäran (valfri)     |

**OrderCalcMarginRequest-fält:**

| Fält         | Typ                     | Beskrivning                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Symbolnamn (t.ex. "EURUSD")          |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Ordertyp (enum)                      |
| `volume`     | `double`                | Handelsvolym i lots                  |
| `open_price` | `double`                | Orderns öppningspris                 |

---

## ⬆️ Utdata

Returnerar ett `OrderCalcMarginData`-objekt med marginalberäkningen.

**OrderCalcMarginData-fält:**

| Fält     | Typ      | Beskrivning                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Nödvändig marginal i kontovalutan    |

---

## 🧱 Relaterade enums (från proto)

### `ENUM_ORDER_TYPE_TF`

Används i `OrderCalcMarginRequest` för att ange ordertyp för marginalberäkning.

| Konstantnamn                  | Värde | Beskrivning                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Marknadsorder köp                    |
| `ORDER_TYPE_TF_SELL`          | 1     | Marknadsorder sälj                   |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Väntande Buy Limit-order             |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Väntande Sell Limit-order            |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Väntande Buy Stop-order              |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Väntande Sell Stop-order             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Väntande Buy Stop Limit-order        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Väntande Sell Stop Limit-order       |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Stäng med motsatt position           |

**Användning:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Åtkomst till enum-värden
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Ingen körning:** denna metod beräknar endast marginal, utför INTE ordrar.
* **Samma begäran:** använder samma begäranstruktur som `order_send`.
* **Hävstångspåverkan:** resultatet beror på symbolens hävstång och kontoinställningar.
* **Realtidsberäkning:** använder aktuella marknadspriser för beräkningen.
* **Skiljer sig från order_check:** detta returnerar endast marginal, `order_check` validerar hela ordern.

---

## 🔗 Användningsexempel

### 1) Beräkna marginal för en enskild affär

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
        # Beräkna marginal för 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Marginalberäkning:")
        print(f"  Symbol: EURUSD")
        print(f"  Volym: 0.10 lots")
        print(f"  Nödvändig marginal: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Jämför marginal mellan symboler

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
        print(f"Marginalkrav för {volume} lots:\n")
        print(f"{'Symbol':<10} {'Marginal':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Marginalen beror på det verkliga priset och symbolspecifikationen:
            # använd aktuell notering, inte ett fast pris.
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

### 3) Beräkna maximal positionsstorlek

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Beräkna maximal positionsstorlek med X% av fri marginal"""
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
        # Hämta tillgänglig marginal
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Beräknar maximal position för {symbol}:")
        print(f"  Fri marginal: ${summary.account_margin_free:,.2f}")
        print(f"  Använder {margin_percent}% = ${available_margin:,.2f}\n")

        # Marginalen beror på symbolens verkliga pris; använd aktuell notering.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binärsökning efter maximal volym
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

        print(f"[RESULT] Maximal positionsstorlek: {best_volume:.2f} lots")

        # Verifiera slutlig beräkning
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Nödvändig marginal: ${final_result.margin:,.2f}")
        print(f"  Marginalanvändning: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Beräkning av portföljmarginal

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

    # Planerad portfölj
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Hämta kontots aktuella tillstånd
        summary = await account.account_summary()

        print(f"Analys av portföljmarginal\n")
        print(f"Aktuellt tillstånd:")
        print(f"  Saldo: ${summary.account_balance:,.2f}")
        print(f"  Fri marginal: ${summary.account_margin_free:,.2f}\n")

        print(f"Planerade affärer:")
        print(f"{'Symbol':<10} {'Volym':<10} {'Marginal':<15}")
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

        # Kontrollera om portföljen får plats
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Portföljen får plats!")
            print(f"  Marginalanvändning: {usage_percent:.1f}%")
            print(f"  Återstående fri marginal: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Otillräcklig marginal!")
            print(f"  Krävs: ${total_margin:,.2f}")
            print(f"  Tillgängligt: ${summary.account_margin_free:,.2f}")
            print(f"  Underskott: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Positionsstorlek efter marginalanvändning

> **Obs:** nödvändig marginal är **inte** affärens maximala förlust. Detta exempel begränsar **marginalanvändning** som en procentandel av saldot; för att dimensionera efter verklig risk (potentiell förlust fram till Stop Loss) använd `order_calc_profit` med ditt SL-pris.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Dimensionera positionen genom att begränsa marginalanvändningen till X% av saldot"""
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
        # Hämta kontosaldo
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Marginalen beror på symbolens verkliga pris; använd aktuell notering.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Positionsstorlek efter marginalanvändning för {symbol}:")
        print(f"  Kontosaldo: ${summary.account_balance:,.2f}")
        print(f"  Max marginalanvändning: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Testa olika volymer
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volym':<10} {'Marginal':<15} {'% av saldo':<15}")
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

### 6) Hjälpklass för marginalberäkning

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cacha beräkningar

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Hämta marginal med cachning"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Marginalen beror på symbolens verkliga pris; använd aktuell notering.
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
        """Beräkna effektiv hävstång för symbolen.

        contract_size är symbolens kontraktsstorlek (100000 endast för standard-
        FX-par); för andra instrument, skicka symbolens verkliga kontraktsstorlek.
        """
        # Aktuellt pris (symbol_info_tick returnerar tick direkt)
        tick = await self.account.symbol_info_tick(symbol)

        # Beräkna marginal för den angivna volymen
        margin = await self.get_margin(symbol, volume)

        # Kontraktsvärde = pris * contract_size * volym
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
        # Beräkna marginal
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Marginal för 0.10 lots EURUSD: ${margin:,.2f}")

        # Beräkna hävstång
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Effektiv hävstång: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se även

* [OrderCheck](./order_check.md) - Fullständig ordervalidering (inkluderar marginal)
* [OrderCalcProfit](./order_calc_profit.md) - Beräkna potentiell vinst/förlust
* [OrderSend](./order_send.md) - Utför ordrar
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hämta information om kontots marginal
