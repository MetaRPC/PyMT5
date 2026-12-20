# Kalkulahin ang Kinakailangang Margin

> **Request:** Kalkulahin ang margin na kailangan para sa planadong trade operation.

**Impormasyon sa API:**

* **Python API:** `MT5Account.order_calc_margin(...)` (tinukoy sa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.TradeFunctions`
* **Definisyon ng Proto:** `OrderCalcMargin` (tinukoy sa `mt5-term-api-trade-functions.proto`)
* **Mga enum sa method na ito:** 1 enum na may 9 constants (1 input)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Low-level client (generated):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Ang mahalaga lang

* **Ano ito.** Kinakalkula ang kinakailangang margin ng trade nang hindi ito ine-execute.
* **Bakit mo kailangan ito.** Pagplano ng position sizing at risk management.
* **Currency ng account.** Ibinabalik ang margin sa currency ng account (USD, EUR, atbp.).

---

## 🎯 Layunin

Gamitin para:

* Kalkulahin ang margin bago mag-trade
* Tukuyin ang maximum na laki ng posisyon para sa available na margin
* Magplano ng maraming posisyon
* Kalkulasyon para sa risk management
* Pagsusuri ng margin ng portfolio
* Ihambing ang margin sa iba't ibang simbolo

---

## 📚 Tutorial

Para sa detalyadong paliwanag nang linya-linya kasama ang mga halimbawa, tingnan:
**[OrderCalcMargin - Paano ito gumagana](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**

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
        Kinakalkula ang margin na kailangan para sa planadong trade operation.

        Returns:
            OrderCalcMarginData: Kinakailangang margin sa currency ng account.
        """
```

**Request message:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Pangalan ng symbol
  ENUM_ORDER_TYPE_TF order_type = 2;  // Uri ng order
  double volume = 3;            // Volume ng trade sa lot
  double open_price = 4;        // Presyo ng pagbukas ng order
}
```

---

## 🔽 Input

| Parameter            | Uri                            | Paglalarawan                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Request para sa kalkulasyon ng margin         |
| `deadline`           | `Optional[datetime]`           | Deadline ng operasyon (opsyonal)              |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event para kanselahin ang request (opsyonal)  |

**Mga field ng OrderCalcMarginRequest:**

| Field        | Uri                     | Paglalarawan                         |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Pangalan ng symbol (hal., "EURUSD")  |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Uri ng order (enum)                  |
| `volume`     | `double`                | Volume ng trade sa lot               |
| `open_price` | `double`                | Presyo ng pagbukas ng order          |

---

## ⬆️ Output

Nagbabalik ng object na `OrderCalcMarginData` na may kalkuladong margin.

**Mga field ng OrderCalcMarginData:**

| Field    | Uri      | Paglalarawan                                  |
| -------- | -------- | --------------------------------------------- |
| `margin` | `double` | Kinakailangang margin sa currency ng account  |

---

## 🧱 Mga kaugnay na enum (mula sa proto)

### `ENUM_ORDER_TYPE_TF`

Ginagamit sa `OrderCalcMarginRequest` para tukuyin ang uri ng order sa kalkulasyon ng margin.

| Constant Name                 | Value | Description                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Order market buy                     |
| `ORDER_TYPE_TF_SELL`          | 1     | Order market sell                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Pending buy limit order              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Pending sell limit order             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Pending buy stop order               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Pending sell stop order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Pending buy stop limit order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Pending sell stop limit order        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Isara gamit ang kabaligtarang posisyon |

**Paggamit:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Mga Tala at Tip

* **Awtomatikong reconnect:** Lahat ng method ng `MT5Account` ay may built-in na proteksyon laban sa pansamantalang gRPC error at awtomatikong reconnect via `execute_with_reconnect`.
* **Walang execution:** Kinakalkula lang ng method na ito ang margin; HINDI nito ine-execute ang mga order.
* **Parehong request:** Gumagamit ng parehong istraktura ng request tulad ng `order_send`.
* **Epekto ng leverage:** Nakadepende ang resulta sa leverage ng simbolo at sa setting ng account.
* **Real-time na kalkulasyon:** Gumagamit ng kasalukuyang presyo sa market para sa kalkulasyon.
* **Iba sa order_check:** Margin lang ang ibinabalik nito; ang `order_check` ay nagva-validate ng buong order.

---

## 🔗 Mga Halimbawa ng Paggamit

### 1) Kalkulahin ang margin para sa isang trade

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
        # Kalkulahin ang margin para sa 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Kalkulasi margin:")
        print(f"  Symbol: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  Kinakailangang margin: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Ihambing ang margin sa iba't ibang simbolo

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
        print(f"Mga requirement ng margin para sa {volume} lots:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Nakadepende ang margin sa aktwal na presyo at spec ng simbolo:
            # gamitin ang kasalukuyang quote, hindi fixed na presyo.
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

### 3) Kalkulahin ang maximum na laki ng posisyon

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Kalkulahin ang max na laki ng posisyon gamit ang X% ng free margin"""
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
        # Kunin ang available na margin
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Kinakalkula ang max na posisyon para sa {symbol}:")
        print(f"  Free margin: ${summary.account_margin_free:,.2f}")
        print(f"  Gumagamit ng {margin_percent}% = ${available_margin:,.2f}\n")

        # Nakadepende ang margin sa aktwal na presyo ng simbolo; gamitin ang kasalukuyang quote.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binary search para sa max na volume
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

        print(f"[RESULT] Maximum na laki ng posisyon: {best_volume:.2f} lots")

        # I-verify ang huling kalkulasyon
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Kinakailangang margin: ${final_result.margin:,.2f}")
        print(f"  Paggamit ng margin: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Kalkulasyon ng margin ng portfolio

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

    # Planadong portfolio
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Kunin ang kasalukuyang estado ng account
        summary = await account.account_summary()

        print(f"Pagsusuri ng Margin ng Portfolio\n")
        print(f"Kasalukuyang estado:")
        print(f"  Saldo: ${summary.account_balance:,.2f}")
        print(f"  Free margin: ${summary.account_margin_free:,.2f}\n")

        print(f"Planadong trade:")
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

        # Suriin kung kasya ang portfolio
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Kasya ang portfolio!")
            print(f"  Paggamit ng margin: {usage_percent:.1f}%")
            print(f"  Natitirang free margin: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Kulang ang margin!")
            print(f"  Kailangan: ${total_margin:,.2f}")
            print(f"  Tersedia: ${summary.account_margin_free:,.2f}")
            print(f"  Kulang: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Position sizing ayon sa paggamit ng margin

> **Tandaan:** ang kinakailangang margin ay **hindi** ang maximum na lugi ng trade. Nililimitahan ng halimbawang ito ang **paggamit ng margin** bilang porsyento ng saldo; para tukuyin ang laki batay sa tunay na panganib (potensyal na lugi hanggang Stop Loss), gamitin ang `order_calc_profit` kasama ang presyo ng SL mo.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Tukuyin ang laki ng posisyon sa pamamagitan ng paglimita sa paggamit ng margin sa X% mula sa saldo"""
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
        # Kunin ang balance ng account
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Nakadepende ang margin sa aktwal na presyo ng simbolo; gamitin ang kasalukuyang quote.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Position sizing batay sa paggamit ng margin para sa {symbol}:")
        print(f"  Balance ng account: ${summary.account_balance:,.2f}")
        print(f"  Max na paggamit ng margin: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Subukan ang iba't ibang volume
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

### 6) Helper class para sa margin calculator

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache ng mga kalkulasyon

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Kunin ang margin na may caching"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Nakadepende ang margin sa aktwal na presyo ng simbolo; gamitin ang kasalukuyang quote.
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
        """Kalkulahin ang epektibong leverage para sa symbol.

        ang contract_size ay contract size symbol (100000 para lang sa pares
        FX standar); para sa ibang instrumento, ibigay ang tunay na contract size ng symbol.
        """
        # Kasalukuyang presyo (direktang ibinabalik ng symbol_info_tick ang tick)
        tick = await self.account.symbol_info_tick(symbol)

        # Kalkulahin ang margin para sa ibinigay na volume
        margin = await self.get_margin(symbol, volume)

        # Halaga ng kontrata = price * contract_size * volume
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
        # Kalkulahin ang margin
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Margin para sa 0.10 lots EURUSD: ${margin:,.2f}")

        # Kalkulahin ang leverage
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Epektibong leverage: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Tingnan din

* [OrderCheck](./order_check.md) - Buong pag-validate ng order (kasama ang margin)
* [OrderCalcProfit](./order_calc_profit.md) - Kalkulahin ang potensyal na tubo/lugi
* [OrderSend](./order_send.md) - I-execute ang mga order
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Kunin ang info ng margin ng account