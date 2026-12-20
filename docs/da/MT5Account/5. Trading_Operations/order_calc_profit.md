# Beregn potentiel fortjeneste/tab

> **Anmodning:** Beregn den potentielle fortjeneste eller det potentielle tab for en planlagt handelsoperation.

**API-information:**

* **Python API:** `MT5Account.order_calc_profit(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradeFunctions`
* **Proto-definition:** `OrderCalcProfit` (defineret i `mt5-term-api-trade-functions.proto`)
* **Enums i denne metode:** 1 enum med 9 konstanter (1 input)

### RPC

* **Tjeneste:** `mt5_term_api.TradeFunctions`
* **Metode:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Lav-niveau-klient (genereret):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Kun det væsentlige

* **Hvad det er.** Beregner potentiel fortjeneste/tab for en handel uden at udføre den.
* **Hvorfor du har brug for det.** Planlæg handler, beregn risiko/reward-forhold, positionsstørrelse.
* **Kontovaluta.** Returnerer fortjeneste/tab i din kontovaluta (USD, EUR osv.).

---

## 🎯 Formål

Brug det til at:

* Beregne fortjeneste/tab før åbning af en handel
* Fastslå risiko/reward-forhold
* Planlægge exit-strategier
* Sammenligne rentabilitet på tværs af symboler
* Beregne pip-værdi for forskellige lot-størrelser
* Fremskrive porteføljens fortjeneste/tab

---

## 📚 Vejledning

For en detaljeret linje-for-linje-forklaring med eksempler, se:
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

**Anmodningsbesked:**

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

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Anmodning om fortjenesteberegning             |
| `deadline`           | `Optional[datetime]`           | Deadline for operationen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere anmodningen (valgfri)  |

**OrderCalcProfitRequest-felter:**

| Felt          | Type                 | Beskrivelse                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Ordretype (enum)                     |
| `symbol`      | `string`             | Symbolnavn (f.eks. "EURUSD")         |
| `volume`      | `double`             | Handelsvolumen i lots                |
| `open_price`  | `double`             | Entry-pris                           |
| `close_price` | `double`             | Exit-pris                            |

---

## ⬆️ Output

Returnerer et `OrderCalcProfitData`-objekt.

**OrderCalcProfitData-felter:**

| Felt     | Type     | Beskrivelse                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Fortjeneste/tab i kontovaluta (negativ = tab) |

---

## 🧱 Relaterede enums (fra proto)

### `ENUM_ORDER_TYPE_TF`

Bruges i `OrderCalcProfitRequest` til at angive ordretype.

| Konstantnavn             | Værdi | Beskrivelse                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Markeds-BUY-ordre                    |
| `ORDER_TYPE_TF_SELL`        | 1     | Markeds-SELL-ordre                   |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Afventende BUY LIMIT-ordre           |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Afventende SELL LIMIT-ordre          |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Afventende BUY STOP-ordre            |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Afventende SELL STOP-ordre           |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Afventende BUY STOP LIMIT-ordre      |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Afventende SELL STOP LIMIT-ordre     |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Luk med modsat position              |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Tilgå enum-værdier
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Noter og tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Returkode:** Tjek `returned_code == 0` for succes (valideringsmetoder bruger 0, ikke 10009).
* **Positiv/negativ:** Positiv profit = gevinst, negativ profit = tab.
* **Kontovaluta:** Resultatet er altid i kontovaluta (USD, EUR osv.).
* **Spread ikke medregnet:** Dette beregner teoretisk fortjeneste - den faktiske fortjeneste kan afvige på grund af spread og kommissioner.
* **Brug til planlægning:** Fremragende til at beregne risiko/reward før indgang i handler.
* **Pip-værdi:** Brug det til at beregne, hvad 1 pip er værd for din lot-størrelse.

---

## 🔗 Brugseksempler

### 1) Beregn fortjeneste for en BUY-handel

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
        # Beregn fortjeneste for BUY 0.10 lots EURUSD
        # Entry: 1.10000, Exit: 1.10100 (10 pips fortjeneste)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[FORTJENESTEBEREGNING]")
        print(f"  Entry: 1.10000")
        print(f"  Exit: 1.10100")
        print(f"  Volumen: 0.10 lots")
        print(f"  Fortjeneste: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Beregn tab for en SELL-handel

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
        # Beregn tab for SELL 0.01 lots EURUSD
        # Entry: 1.10000, Exit: 1.10050 (5 pips tab)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Prisen gik imod os
        )

        result = await account.order_calc_profit(request)

        print(f"[TABSBEREGNING]")
        print(f"  Entry: 1.10000")
        print(f"  Exit: 1.10050")
        print(f"  Volumen: 0.01 lots")
        print(f"  Tab: ${result.profit:.2f}")  # Vil være negativ

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Beregn risiko/reward-forhold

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

        # Beregn potentielt tab (hvis SL rammes)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Beregn potentiel fortjeneste (hvis TP rammes)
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
            print("[ADVARSEL] Den beregnede risiko er 0; kan ikke beregne R:R-forholdet.")
            return

        rr_ratio = reward / risk

        print(f"[RISIKO/REWARD-ANALYSE]")
        print(f"  Entry: {entry}")
        print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R-forhold: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Beregn pip-værdi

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
        # Beregn værdien af 1 pip for 0.10 lots EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pips bevægelse
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP-VÆRDIBEREGNING]")
        print(f"  Symbol: EURUSD")
        print(f"  Volumen: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Sammenlign rentabilitet på tværs af symboler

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
        print("[RENTABILITETSSAMMENLIGNING]")
        print("Samme pip-bevægelse (10 pips), samme lot-størrelse (0.10)")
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

### 6) Positionsstørrelse baseret på risiko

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
        max_risk = 100.00  # Maksimalt $100 i risiko
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL

        # Test forskellige lot-størrelser for at finde en passende størrelse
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
            print(f"[ADVARSEL] Selv minimumsvolumen overstiger den maksimale risiko på ${max_risk}")
        else:
            print(f"\n[ANBEFALING] Brug {recommended_size} lots for maks. ${max_risk} i risiko")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Se også

* [OrderCalcMargin](./order_calc_margin.md) - Beregn påkrævet margin
* [OrderCheck](./order_check.md) - Valider ordre før afsendelse
* [OrderSend](./order_send.md) - Send markeds- eller afventende ordrer
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hent aktuelle priser
