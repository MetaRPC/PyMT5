# Обчислення потенційного прибутку/збитку

> **Запит:** Обчислити потенційний прибуток або збиток для запланованої торгової операції.

**Інформація про API:**

* **Python API:** `MT5Account.order_calc_profit(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.TradeFunctions`
* **Proto-визначення:** `OrderCalcProfit` (визначено у `mt5-term-api-trade-functions.proto`)
* **Enums у цьому методі:** 1 enum з 9 константами (1 вхідний)

### RPC

* **Сервіс:** `mt5_term_api.TradeFunctions`
* **Метод:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Низькорівневий клієнт (згенерований):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Лише найважливіше

* **Що це.** Обчислює потенційний прибуток/збиток для угоди, не виконуючи її.
* **Навіщо це потрібно.** Планування угод, обчислення коефіцієнтів ризик/винагорода, визначення розміру позиції.
* **Валюта рахунку.** Повертає прибуток/збиток у валюті вашого рахунку (USD, EUR тощо).

---

## 🎯 Призначення

Використовуйте це, щоб:

* Обчислювати прибуток/збиток перед відкриттям угоди
* Визначати коефіцієнт ризик/винагорода
* Планувати стратегії виходу
* Порівнювати прибутковість між символами
* Обчислювати вартість pip для різних розмірів лоту
* Прогнозувати прибуток/збиток портфеля

---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OrderCalcProfit - Як це працює](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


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
        Обчислює потенційний прибуток/збиток для запланованої торгової операції.

        Returns:
            OrderCalcProfitData: Потенційний прибуток/збиток у валюті рахунку.
        """
```

**Повідомлення запиту:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Тип ордера
  string symbol = 2;                  // Назва символу
  double volume = 3;                  // Обсяг угоди в lots
  double open_price = 4;              // Ціна входу
  double close_price = 5;             // Ціна виходу
}
```

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Запит на обчислення прибутку                  |
| `deadline`           | `Optional[datetime]`           | Крайній термін для операції (необов'язково)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування запиту (необов'язково)   |

**Поля `OrderCalcProfitRequest`:**

| Field         | Type                 | Description                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Тип ордера (enum)                    |
| `symbol`      | `string`             | Назва символу (наприклад, "EURUSD")  |
| `volume`      | `double`             | Обсяг угоди в lots                   |
| `open_price`  | `double`             | Ціна входу                           |
| `close_price` | `double`             | Ціна виходу                          |

---

## ⬆️ Вихідні дані

Повертає об'єкт `OrderCalcProfitData`.

**Поля `OrderCalcProfitData`:**

| Field    | Type     | Description                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Прибуток/збиток у валюті рахунку (від'ємний = збиток) |

---

## 🧱 Пов'язані enums (з proto)

### `ENUM_ORDER_TYPE_TF`

Використовується у `OrderCalcProfitRequest` для визначення типу ордера.

| Constant Name            | Value | Description                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Ринковий ордер на купівлю            |
| `ORDER_TYPE_TF_SELL`        | 1     | Ринковий ордер на продаж             |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Відкладений ордер Buy Limit          |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Відкладений ордер Sell Limit         |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Відкладений ордер Buy Stop           |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Відкладений ордер Sell Stop          |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Відкладений ордер Buy Stop Limit     |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Відкладений ордер Sell Stop Limit    |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Закриття зустрічною позицією         |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Доступ до значень enum
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_with_reconnect`.
* **Код повернення:** Перевіряйте `returned_code == 0` для успіху (методи перевірки використовують 0, а не 10009).
* **Додатне/від'ємне:** Додатний прибуток = виграш, від'ємний прибуток = збиток.
* **Валюта рахунку:** Результат завжди у валюті рахунку (USD, EUR тощо).
* **Spread не враховано:** Це обчислює теоретичний прибуток - фактичний прибуток може відрізнятися через spread та комісії.
* **Використовуйте для планування:** Чудово підходить для обчислення ризик/винагорода перед входом в угоди.
* **Вартість pip:** Використовуйте, щоб обчислити, скільки коштує 1 pip для вашого розміру лоту.

---

## 🔗 Приклади використання

### 1) Обчислення прибутку для угоди BUY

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
        # Обчислити прибуток для BUY 0.10 lots EURUSD
        # Вхід: 1.10000, Вихід: 1.10100 (прибуток 10 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[ОБЧИСЛЕННЯ ПРИБУТКУ]")
        print(f"  Вхід: 1.10000")
        print(f"  Вихід: 1.10100")
        print(f"  Обсяг: 0.10 lots")
        print(f"  Прибуток: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Обчислення збитку для угоди SELL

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
        # Обчислити збиток для SELL 0.01 lots EURUSD
        # Вхід: 1.10000, Вихід: 1.10050 (збиток 5 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Ціна пішла проти нас
        )

        result = await account.order_calc_profit(request)

        print(f"[ОБЧИСЛЕННЯ ЗБИТКУ]")
        print(f"  Вхід: 1.10000")
        print(f"  Вихід: 1.10050")
        print(f"  Обсяг: 0.01 lots")
        print(f"  Збиток: ${result.profit:.2f}")  # Буде від'ємним

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Обчислення коефіцієнта ризик/винагорода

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

        # Обчислити потенційний збиток (досягнення SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Обчислити потенційний прибуток (досягнення TP)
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
            print("[WARNING] Обчислений ризик дорівнює 0; неможливо обчислити коефіцієнт R:R.")
            return

        rr_ratio = reward / risk

        print(f"[АНАЛІЗ РИЗИК/ВИНАГОРОДА]")
        print(f"  Вхід: {entry}")
        print(f"  SL: {stop_loss} (Ризик: ${risk:.2f})")
        print(f"  TP: {take_profit} (Винагорода: ${reward:.2f})")
        print(f"  Коефіцієнт R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Обчислення вартості pip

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
        # Обчислити вартість 1 pip для 0.10 lots EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Рух на 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[ОБЧИСЛЕННЯ ВАРТОСТІ PIP]")
        print(f"  Символ: EURUSD")
        print(f"  Обсяг: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Порівняння прибутковості між символами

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
        print("[ПОРІВНЯННЯ ПРИБУТКОВОСТІ]")
        print("Однаковий рух ціни (10 pips), однаковий розмір лоту (0.10)")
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

### 6) Визначення розміру позиції на основі ризику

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
        max_risk = 100.00  # Максимальний ризик $100
        entry = 1.10000
        stop_loss = 1.09950  # SL 5 pips

        # Протестувати різні розміри лоту, щоб знайти відповідний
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

            print(f"Обсяг: {volume} lots -> Ризик: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Навіть мінімальний обсяг перевищує максимальний ризик ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Використовуйте {recommended_size} lots для максимального ризику ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Див. також

* [OrderCalcMargin](./order_calc_margin.md) - Обчислити необхідну маржу
* [OrderCheck](./order_check.md) - Перевірити ордер перед надсиланням
* [OrderSend](./order_send.md) - Надіслати ринкові або відкладені ордери
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Отримати поточні ціни
