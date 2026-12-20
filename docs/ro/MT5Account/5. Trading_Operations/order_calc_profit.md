# Calculul profitului sau al pierderii potențiale

> Estimează profitul sau pierderea pentru o tranzacție planificată.

**Date despre API:**

* **API Python:** `MT5Account.order_calc_profit(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.TradeFunctions`
* **Definiție Protobuf:** `OrderCalcProfit` (definit în `mt5-term-api-trade-functions.proto`)
* **Enumerări:** Cererea folosește o enumerare cu nouă constante.

### RPC

* **Serviciu:** `mt5_term_api.TradeFunctions`
* **Metodă:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Client generat de nivel jos:** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Pe scurt

* **Ce face.** Calculează rezultatul potențial al unei tranzacții fără a o executa.
* **De ce e utilă.** Poți planifica tranzacția, evalua raportul dintre risc și câștig și alege volumul.
* **Moneda rezultatului.** Suma este exprimată în moneda contului, de exemplu USD sau EUR.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* estima profitul sau pierderea înainte de a deschide o poziție;
* calcula raportul dintre risc și câștig;
* planifica ieșirea din poziție;
* compara profitabilitatea mai multor instrumente;
* calcula valoarea unui pip pentru volume diferite;
* estima rezultatul pentru un portofoliu.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OrderCalcProfit— cum funcționează](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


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
        Estimează profitul sau pierderea unei tranzacții planificate.

        Rezultat:
            OrderCalcProfitData: Rezultatul potențial, exprimat în moneda contului.
        """
```

**Mesajul cererii:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Tipul ordinului
  string symbol = 2;                  // Numele instrumentului
  double volume = 3;                  // Volumul tranzacției, în loturi
  double open_price = 4;              // Prețul de intrare
  double close_price = 5;             // Prețul de ieșire
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request` | `OrderCalcProfitRequest` | Cererea de calcul al rezultatului |
| `deadline`           | `Optional[datetime]`           | Termenul-limită al operațiunii (opțional)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de anulare a cererii (opțional)        |

**Câmpurile cererii OrderCalcProfitRequest:**

| Câmp          | Tip                  | Descriere                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type` | `ENUM_ORDER_TYPE_TF` | Tipul ordinului (enumerare) |
| `symbol` | `string` | Numele instrumentului, de exemplu EURUSD |
| `volume` | `double` | Volumul tranzacției, în loturi |
| `open_price` | `double` | Prețul de intrare |
| `close_price` | `double` | Prețul de ieșire |

---

## ⬆️ Rezultat

Metoda returnează un obiect `OrderCalcProfitData`.

**Câmpurile obiectului OrderCalcProfitData:**

| Câmp     | Tip      | Descriere                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Profitul sau pierderea în moneda contului (o valoare negativă indică o pierdere) |

---

## 🧱 Enumerări din definițiile Protobuf

### `ENUM_ORDER_TYPE_TF`

Enumerarea stabilește tipul ordinului în `OrderCalcProfitRequest`.

| Constantă            | Value | Descriere                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY` | 0 | Ordin de cumpărare la piață |
| `ORDER_TYPE_TF_SELL` | 1 | Ordin de vânzare la piață |
| `ORDER_TYPE_TF_BUY_LIMIT` | 2 | Ordin în așteptare Buy Limit |
| `ORDER_TYPE_TF_SELL_LIMIT` | 3 | Ordin în așteptare Sell Limit |
| `ORDER_TYPE_TF_BUY_STOP` | 4 | Ordin în așteptare Buy Stop |
| `ORDER_TYPE_TF_SELL_STOP` | 5 | Ordin în așteptare Sell Stop |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6 | Ordin în așteptare Buy Stop Limit |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Ordin în așteptare Sell Stop Limit |
| `ORDER_TYPE_TF_CLOSE_BY` | 8 | Închidere prin poziție opusă |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Accesează valorile enumerării
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare.
* **Coduri de rezultat:** Codul de succes pentru validare este 0. Codul 10009 se folosește pentru operațiuni de tranzacționare finalizate.
* **Semnul rezultatului:** O valoare pozitivă indică profit, iar una negativă indică pierdere.
* **Moneda:** Rezultatul este exprimat în moneda contului, de exemplu USD sau EUR.
* **Estimare:** Calculul folosește prețurile transmise. Rezultatul efectiv poate diferi din cauza spread-ului și a comisioanelor.
* **Planificare:** Poți compara pierderea estimată cu profitul estimat înainte de a deschide poziția.
* **Valoarea unui pip:** Poți calcula cât valorează un pip pentru volumul ales.

---

## 🔗 Exemple de utilizare

### 1) Calculează profitul unei poziții BUY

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
        # Estimează profitul pentru o cumpărare de 0,10 loturi EURUSD
        # Intrare la 1,10000, ieșire la 1,10100 (câștig de 10 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[CALCULUL PROFITULUI]")
        print(f"  Intrare: 1,10000")
        print(f"  Ieșire: 1,10100")
        print(f"  Volum: 0,10 loturi")
        print(f"  Profit: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Calculează pierderea unei poziții SELL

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
        # Estimează pierderea pentru o vânzare de 0,01 loturi EURUSD
        # Intrare la 1,10000, ieșire la 1,10050 (pierdere de 5 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Prețul a evoluat împotriva poziției
        )

        result = await account.order_calc_profit(request)

        print(f"[CALCULUL PIERDERII]")
        print(f"  Intrare: 1,10000")
        print(f"  Ieșire: 1,10050")
        print(f"  Volum: 0,01 loturi")
        print(f"  Pierdere: ${result.profit:.2f}")  # Valoarea va fi negativă

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Calculează raportul dintre risc și câștig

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
        stop_loss = 1.09950  # SL la 5 pips
        take_profit = 1.10100  # TP la 10 pips

        # Calculează pierderea potențială la atingerea SL
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calculează profitul potențial la atingerea TP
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
            print("[ATENȚIE] Riscul calculat este zero. Raportul dintre risc și câștig nu poate fi calculat.")
            return

        rr_ratio = reward / risk

        print(f"[ANALIZA RISCULUI ȘI A CÂȘTIGULUI]")
        print(f"  Intrare: {entry}")
        print(f"  SL: {stop_loss} (risc: ${risk:.2f})")
        print(f"  TP: {take_profit} (câștig: ${reward:.2f})")
        print(f"  Raport risc–câștig: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Calculează valoarea unui pip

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
        # Calculează valoarea unui pip pentru 0,10 loturi EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Variație de un pip
        )

        result = await account.order_calc_profit(request)

        print(f"[VALOAREA UNUI PIP]")
        print(f"  Instrument: EURUSD")
        print(f"  Volum: 0,10 loturi")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Compară profitul estimat al mai multor instrumente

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
        print("[COMPARAȚIA PROFITULUI]")
        print("Aceeași variație de 10 pips și același volum de 0,10 loturi")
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

### 6) Alege volumul în funcție de risc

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
        max_risk = 100.00  # Risc maxim de 100 USD
        entry = 1.10000
        stop_loss = 1.09950  # SL la 5 pips

        # Încearcă mai multe volume pentru a-l găsi pe cel potrivit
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

            print(f"Volum: {volume} loturi → risc: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[ATENȚIE] Chiar și volumul minim depășește riscul maxim de ${max_risk}")
        else:
            print(f"\n[RECOMANDARE] Folosește {recommended_size} loturi pentru un risc maxim de ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Vezi și

* [OrderCalcMargin](./order_calc_margin.md) — calculează marja necesară.
* [OrderCheck](./order_check.md) — verifică ordinul înainte de trimitere.
* [OrderSend](./order_send.md) — trimite ordine la piață sau în așteptare.
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) — citește prețurile curente.
