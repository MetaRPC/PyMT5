# Beregn potensiell fortjeneste/tap

> **Forespørsel:** Beregn potensiell fortjeneste eller tap for en planlagt handelsoperasjon.

**API-informasjon:**

* **Python-API:** `MT5Account.order_calc_profit(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradeFunctions`
* **Proto-definisjon:** `OrderCalcProfit` (definert i `mt5-term-api-trade-functions.proto`)
* **Enum i denne metoden:** 1 enum med 9 konstanter (1 inndata)

### RPC

* **Tjeneste:** `mt5_term_api.TradeFunctions`
* **Metode:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Lavnivåklient (generert):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Det viktigste

* **Hva det er.** Beregner potensiell fortjeneste/tap for en handel uten å utføre den.
* **Hvorfor du trenger det.** Planlegg handler, beregn risiko/gevinst-forhold, posisjonsstørrelse.
* **Kontovaluta.** Returnerer fortjeneste/tap i kontovalutaen din (USD, EUR osv.).

---

## 🎯 Formål

Bruk den til å:

* Beregne fortjeneste/tap før du åpner en handel
* Finne risiko/gevinst-forhold
* Planlegge exit-strategier
* Sammenligne lønnsomhet på tvers av symboler
* Beregne pip-verdi for ulike lot-størrelser
* Lage anslag for fortjeneste/tap i porteføljen

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**[OrderCalcProfit - Slik virker det](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_profit_HOW.md)**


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
        Beregner potensiell fortjeneste/tap for en planlagt handelsoperasjon.

        Returnerer:
            OrderCalcProfitData: Potensiell fortjeneste/tap i kontovaluta.
        """
```

**Forespørselsmelding:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Ordretype
  string symbol = 2;                  // Symbolnavn
  double volume = 3;                  // Handelsvolum i lot
  double open_price = 4;              // Inngangspris
  double close_price = 5;             // Utgangspris
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Forespørsel om fortjenesteberegning           |
| `deadline`           | `Optional[datetime]`           | Deadline for operasjonen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte forespørselen (valgfri)|

**Felt i OrderCalcProfitRequest:**

| Felt          | Type                 | Beskrivelse                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Ordretype (enum)                     |
| `symbol`      | `string`             | Symbolnavn (f.eks. "EURUSD")         |
| `volume`      | `double`             | Handelsvolum i lot                   |
| `open_price`  | `double`             | Inngangspris                         |
| `close_price` | `double`             | Utgangspris                          |

---

## ⬆️ Utdata

Returnerer et `OrderCalcProfitData`-objekt.

**Felt i OrderCalcProfitData:**

| Felt     | Type     | Beskrivelse                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Fortjeneste/tap i kontovaluta (negativ = tap) |

---

## 🧱 Relaterte enum (fra proto)

### `ENUM_ORDER_TYPE_TF`

Brukes i `OrderCalcProfitRequest` for å angi ordretype.

| Konstantnavn             | Verdi | Beskrivelse                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Markedsordre for kjøp                |
| `ORDER_TYPE_TF_SELL`        | 1     | Markedsordre for salg                |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Ventende Buy Limit-ordre             |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Ventende Sell Limit-ordre            |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Ventende Buy Stop-ordre              |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Ventende Sell Stop-ordre             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Ventende Buy Stop Limit-ordre        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Ventende Sell Stop Limit-ordre       |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Lukk mot motsatt posisjon            |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Få tilgang til enum-verdier
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Returkode:** Sjekk `returned_code == 0` for suksess (valideringsmetoder bruker 0, ikke 10009).
* **Positiv/negativ:** Positiv fortjeneste = gevinst, negativ fortjeneste = tap.
* **Kontovaluta:** Resultatet er alltid i kontovaluta (USD, EUR osv.).
* **Spread er ikke inkludert:** Dette beregner teoretisk fortjeneste - faktisk fortjeneste kan avvike på grunn av spread og provisjoner.
* **Bruk til planlegging:** Godt egnet til å beregne risiko/gevinst før du går inn i handler.
* **Pip-verdi:** Bruk den til å beregne hvor mye 1 pip er verdt for lot-størrelsen din.

---

## 🔗 Brukseksempler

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
        # Beregn fortjeneste for BUY 0.10 lot EURUSD
        # Inngang: 1.10000, Utgang: 1.10100 (10 pip fortjeneste)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  Inngang: 1.10000")
        print(f"  Utgang: 1.10100")
        print(f"  Volum: 0.10 lot")
        print(f"  Fortjeneste: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Beregn tap for en SELL-handel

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
        # Beregn tap for SELL 0.01 lot EURUSD
        # Inngang: 1.10000, Utgang: 1.10050 (5 pip tap)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Prisen gikk mot oss
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  Inngang: 1.10000")
        print(f"  Utgang: 1.10050")
        print(f"  Volum: 0.01 lot")
        print(f"  Tap: ${result.profit:.2f}")  # Blir negativ

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Beregn risiko/gevinst-forhold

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
        stop_loss = 1.09950  # 5 pip SL
        take_profit = 1.10100  # 10 pip TP

        # Beregn potensielt tap (treffer SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Beregn potensiell fortjeneste (treffer TP)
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
            print("[WARNING] Beregnet risiko er 0; kan ikke beregne R:R-forholdet.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Inngang: {entry}")
        print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Gevinst: ${reward:.2f})")
        print(f"  R:R-forhold: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Beregn pip-verdi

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
        # Beregn verdien av 1 pip for 0.10 lot EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip bevegelse
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  Symbol: EURUSD")
        print(f"  Volum: 0.10 lot")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Sammenlign lønnsomhet på tvers av symboler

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
        print("Samme pip-bevegelse (10 pip), samme lot-størrelse (0.10)")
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

### 6) Posisjonsstørrelse basert på risiko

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
        max_risk = 100.00  # Maksimal risiko $100
        entry = 1.10000
        stop_loss = 1.09950  # 5 pip SL

        # Test ulike lot-størrelser for å finne passende størrelse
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

            print(f"Volum: {volume} lot -> Risiko: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Selv minste volum overstiger maks risiko på ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Bruk {recommended_size} lot for maks ${max_risk} risiko")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Se også

* [OrderCalcMargin](./order_calc_margin.md) - Beregn nødvendig margin
* [OrderCheck](./order_check.md) - Valider ordre før sending
* [OrderSend](./order_send.md) - Send markedsordre eller ventende ordre
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hent gjeldende priser
