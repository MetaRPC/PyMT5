# Potentiële winst/verlies berekenen

> **Verzoek:** de potentiële winst of het verlies van een geplande handelsoperatie berekenen.

**API-informatie:**

* **Python API:** `MT5Account.order_calc_profit(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.TradeFunctions`
* **Proto-definitie:** `OrderCalcProfit` (gedefinieerd in `mt5-term-api-trade-functions.proto`)
* **Enums in deze methode:** 1 enum met 9 constanten (1 invoer)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Methode:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Low-level client (gegenereerd):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Alleen het essentiële

* **Wat het is.** Berekent de potentiële winst/verlies voor een trade zonder deze uit te voeren.
* **Waarom je het nodig hebt.** Trades plannen, risico-/rendementsverhoudingen berekenen, positiegrootte bepalen.
* **Accountvaluta.** Geeft winst/verlies terug in jouw accountvaluta (USD, EUR, enz.).

---

## 🎯 Doel

Gebruik het om:

* Winst/verlies te berekenen vóór het openen van een trade
* De risico-/rendementsverhouding te bepalen
* Exit-strategieën te plannen
* De winstgevendheid tussen symbolen te vergelijken
* De pip-waarde voor verschillende lotgroottes te berekenen
* Winst-/verliesprognoses voor de portefeuille te maken

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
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
        Berekent de potentiële winst/verlies voor een geplande handelsoperatie.

        Returns:
            OrderCalcProfitData: de potentiële winst/verlies in de accountvaluta.
        """
```

**Verzoekbericht:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Verzoek tot winstberekening                   |
| `deadline`           | `Optional[datetime]`           | Deadline voor de operatie (optioneel)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om het verzoek te annuleren (optioneel) |

**OrderCalcProfitRequest-velden:**

| Veld          | Type                 | Beschrijving                         |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Ordertype (enum)                     |
| `symbol`      | `string`             | Symboolnaam (bijv. "EURUSD")         |
| `volume`      | `double`             | Handelsvolume in lots                |
| `open_price`  | `double`             | Entry-prijs                          |
| `close_price` | `double`             | Exit-prijs                           |

---

## ⬆️ Uitvoer

Geeft een `OrderCalcProfitData`-object terug.

**OrderCalcProfitData-velden:**

| Veld     | Type     | Beschrijving                                  |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Winst/verlies in de accountvaluta (negatief = verlies) |

---

## 🧱 Gerelateerde enums (uit proto)

### `ENUM_ORDER_TYPE_TF`

Wordt in `OrderCalcProfitRequest` gebruikt om het ordertype op te geven.

| Naam constante           | Waarde | Beschrijving                         |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Market buy-order                     |
| `ORDER_TYPE_TF_SELL`        | 1     | Market sell-order                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Buy limit pending order              |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Sell limit pending order             |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Buy stop pending order               |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Sell stop pending order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Buy stop limit pending order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Sell stop limit pending order        |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Sluiten met een tegenovergestelde positie |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# De enum-waarden opvragen
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Returncode:** controleer `returned_code == 0` voor succes (validatiemethoden gebruiken 0, niet 10009).
* **Positief/negatief:** positieve winst = winst, negatieve winst = verlies.
* **Accountvaluta:** het resultaat is altijd in de accountvaluta (USD, EUR, enz.).
* **Spread niet inbegrepen:** dit berekent de theoretische winst - de werkelijke winst kan afwijken door spread en commissies.
* **Gebruik voor planning:** uitstekend om risico/rendement te berekenen voordat je trades aangaat.
* **Pip-waarde:** gebruik het om te berekenen hoeveel 1 pip waard is voor jouw lotgrootte.

---

## 🔗 Gebruiksvoorbeelden

### 1) De winst van een BUY-trade berekenen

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
        # De winst van een BUY van 0.10 lots EURUSD berekenen
        # Entry: 1.10000, Exit: 1.10100 (10 pips winst)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[WINSTBEREKENING]")
        print(f"  Entry: 1.10000")
        print(f"  Exit: 1.10100")
        print(f"  Volume: 0.10 lots")
        print(f"  Winst: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Het verlies van een SELL-trade berekenen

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
        # Het verlies van een SELL van 0.01 lots EURUSD berekenen
        # Entry: 1.10000, Exit: 1.10050 (5 pips verlies)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # De prijs ging tegen ons in
        )

        result = await account.order_calc_profit(request)

        print(f"[VERLIESBEREKENING]")
        print(f"  Entry: 1.10000")
        print(f"  Exit: 1.10050")
        print(f"  Volume: 0.01 lots")
        print(f"  Verlies: ${result.profit:.2f}")  # Zal negatief zijn

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) De risico-/rendementsverhouding berekenen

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
        stop_loss = 1.09950  # 5 pips SL
        take_profit = 1.10100  # 10 pips TP

        # Het potentiële verlies berekenen (bij het raken van de SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # De potentiële winst berekenen (bij het raken van de TP)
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
            print("[WARNING] Het berekende risico is 0; de R:R-verhouding kan niet worden berekend.")
            return

        rr_ratio = reward / risk

        print(f"[RISICO/RENDEMENTSANALYSE]")
        print(f"  Entry: {entry}")
        print(f"  SL: {stop_loss} (Risico: ${risk:.2f})")
        print(f"  TP: {take_profit} (Rendement: ${reward:.2f})")
        print(f"  R:R-verhouding: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) De pip-waarde berekenen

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
        # De waarde van 1 pip voor 0.10 lots EURUSD berekenen
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Beweging van 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP-WAARDEBEREKENING]")
        print(f"  Symbool: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) De winstgevendheid tussen symbolen vergelijken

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
        print("[RENDEMENTSVERGELIJKING]")
        print("Zelfde pip-beweging (10 pips), zelfde lotgrootte (0.10)")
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

### 6) Positiegrootte op basis van risico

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
        max_risk = 100.00  # Maximaal $100 risico
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL

        # Verschillende lotgroottes testen om een passende grootte te vinden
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

            print(f"Volume: {volume} lots -> Risico: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Zelfs het minimale volume overschrijdt het maximale risico van ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Gebruik {recommended_size} lots voor max. ${max_risk} risico")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Zie ook

* [OrderCalcMargin](./order_calc_margin.md) - De vereiste marge berekenen
* [OrderCheck](./order_check.md) - Order valideren vóór het verzenden
* [OrderSend](./order_send.md) - Market- of pending orders verzenden
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Huidige prijzen ophalen
