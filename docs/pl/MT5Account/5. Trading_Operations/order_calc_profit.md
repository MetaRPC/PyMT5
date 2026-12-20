# Obliczanie potencjalnego zysku/straty

> **Żądanie:** oblicz potencjalny zysk lub stratę dla planowanej operacji handlowej.

**Informacje o API:**

* **API Python:** `MT5Account.order_calc_profit(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.TradeFunctions`
* **Definicja proto:** `OrderCalcProfit` (zdefiniowana w `mt5-term-api-trade-functions.proto`)
* **Enumy w tej metodzie:** 1 enum z 9 stałymi (1 wejściowy)

### RPC

* **Usługa:** `mt5_term_api.TradeFunctions`
* **Metoda:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Klient niskiego poziomu (generowany):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Tylko najważniejsze

* **Co to jest.** Oblicza potencjalny zysk/stratę dla transakcji bez jej wykonywania.
* **Dlaczego jest potrzebne.** Planuj transakcje, obliczaj wskaźniki ryzyka/zysku, ustalaj wielkość pozycji.
* **Waluta konta.** Zwraca zysk/stratę w walucie Twojego konta (USD, EUR itp.).

---

## 🎯 Cel

Użyj tego, aby:

* Obliczyć zysk/stratę przed otwarciem transakcji
* Określić wskaźnik ryzyka/zysku
* Zaplanować strategie wyjścia
* Porównać rentowność między symbolami
* Obliczyć wartość pip dla różnych rozmiarów lota
* Prognozować zysk/stratę portfela

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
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
        Oblicza potencjalny zysk/stratę dla planowanej operacji handlowej.

        Returns:
            OrderCalcProfitData: Potencjalny zysk/strata w walucie konta.
        """
```

**Wiadomość żądania:**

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

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Żądanie obliczenia zysku                       |
| `deadline`           | `Optional[datetime]`           | Termin dla operacji (opcjonalnie)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące żądanie (opcjonalnie)     |

**Pola OrderCalcProfitRequest:**

| Field         | Type                 | Description                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Typ zlecenia (enum)                  |
| `symbol`      | `string`             | Nazwa symbolu (np. "EURUSD")         |
| `volume`      | `double`             | Wolumen transakcji w lotach          |
| `open_price`  | `double`             | Cena wejścia                         |
| `close_price` | `double`             | Cena wyjścia                         |

---

## ⬆️ Dane wyjściowe

Zwraca obiekt `OrderCalcProfitData`.

**Pola OrderCalcProfitData:**

| Field    | Type     | Description                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Zysk/strata w walucie konta (wartość ujemna = strata) |

---

## 🧱 Powiązane enumy (z proto)

### `ENUM_ORDER_TYPE_TF`

Używane w `OrderCalcProfitRequest` do określenia typu zlecenia.

| Constant Name            | Value | Description                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Zlecenie Market Buy                  |
| `ORDER_TYPE_TF_SELL`        | 1     | Zlecenie Market Sell                 |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Zlecenie oczekujące Buy Limit        |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Zlecenie oczekujące Sell Limit       |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Zlecenie oczekujące Buy Stop         |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Zlecenie oczekujące Sell Stop        |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Zlecenie oczekujące Buy Stop Limit   |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Zlecenie oczekujące Sell Stop Limit  |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Zamknięcie przez przeciwną pozycję   |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Kod zwrotny:** sprawdzaj `returned_code == 0` dla powodzenia (metody walidacji używają 0, a nie 10009).
* **Dodatni/Ujemny:** dodatni zysk = zysk, ujemny zysk = strata.
* **Waluta konta:** wynik jest zawsze w walucie konta (USD, EUR itp.).
* **Spread nie jest uwzględniony:** to oblicza teoretyczny zysk - rzeczywisty zysk może się różnić z powodu spreadu i prowizji.
* **Używaj do planowania:** świetne do obliczania ryzyka/zysku przed zawarciem transakcji.
* **Wartość pip:** użyj, aby obliczyć, ile wart jest 1 pip dla Twojego rozmiaru lota.

---

## 🔗 Przykłady użycia

### 1) Oblicz zysk dla transakcji BUY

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
        # Oblicz zysk dla BUY 0.10 lots EURUSD
        # Wejście: 1.10000, Wyjście: 1.10100 (zysk 10 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[OBLICZENIE ZYSKU]")
        print(f"  Wejście: 1.10000")
        print(f"  Wyjście: 1.10100")
        print(f"  Wolumen: 0.10 lots")
        print(f"  Zysk: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Oblicz stratę dla transakcji SELL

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
        # Oblicz stratę dla SELL 0.01 lots EURUSD
        # Wejście: 1.10000, Wyjście: 1.10050 (strata 5 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Cena poszła przeciwko nam
        )

        result = await account.order_calc_profit(request)

        print(f"[OBLICZENIE STRATY]")
        print(f"  Wejście: 1.10000")
        print(f"  Wyjście: 1.10050")
        print(f"  Wolumen: 0.01 lots")
        print(f"  Strata: ${result.profit:.2f}")  # Będzie ujemna

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Oblicz wskaźnik ryzyka/zysku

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
        stop_loss = 1.09950  # SL 5 pips
        take_profit = 1.10100  # TP 10 pips

        # Oblicz potencjalną stratę (trafienie SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Oblicz potencjalny zysk (trafienie TP)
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
            print("[WARNING] Obliczone ryzyko wynosi 0; nie można obliczyć wskaźnika R:R.")
            return

        rr_ratio = reward / risk

        print(f"[ANALIZA RYZYKA/ZYSKU]")
        print(f"  Wejście: {entry}")
        print(f"  SL: {stop_loss} (Ryzyko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Zysk: ${reward:.2f})")
        print(f"  Wskaźnik R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Oblicz wartość pip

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
        # Oblicz wartość 1 pip dla 0.10 lots EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Ruch o 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[OBLICZENIE WARTOŚCI PIP]")
        print(f"  Symbol: EURUSD")
        print(f"  Wolumen: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Porównaj rentowność między symbolami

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
        print("[PORÓWNANIE RENTOWNOŚCI]")
        print("Ten sam ruch w pipach (10 pips), ten sam rozmiar lota (0.10)")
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

### 6) Ustalanie wielkości pozycji na podstawie ryzyka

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
        max_risk = 100.00  # Maksymalne ryzyko $100
        entry = 1.10000
        stop_loss = 1.09950  # SL 5 pips

        # Przetestuj różne rozmiary lota, aby znaleźć odpowiedni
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

            print(f"Wolumen: {volume} lots -> Ryzyko: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Nawet minimalny wolumen przekracza maksymalne ryzyko ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Użyj {recommended_size} lots dla maksymalnego ryzyka ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Zobacz także

* [OrderCalcMargin](./order_calc_margin.md) - Oblicz wymagany depozyt
* [OrderCheck](./order_check.md) - Zweryfikuj zlecenie przed wysłaniem
* [OrderSend](./order_send.md) - Wysyłaj zlecenia rynkowe lub oczekujące
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Pobierz bieżące ceny
