# Перевірка валідності ордера

> **Запит:** Перевірити, чи може торговий запит бути виконаний за поточних ринкових умов.

**Інформація про API:**

* **Python API:** `MT5Account.order_check(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.TradeFunctions`
* **Proto-визначення:** `OrderCheck` (визначено у `mt5-term-api-trade-functions.proto`)
* **Enums у цьому методі:** 4 enums з 23 константами (4 вхідних)

### RPC

* **Сервіс:** `mt5_term_api.TradeFunctions`
* **Метод:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Низькорівневий клієнт (згенерований):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Лише найважливіше

* **Що це.** Перевіряє торгові запити перед виконанням.
* **Навіщо це потрібно.** Перевірити, чи має рахунок достатню маржу, і перевірити параметри ордера.
* **Використовуйте перед надсиланням.** Завжди перевіряйте ордери перед надсиланням, щоб уникнути відхилень.

---

## 🎯 Призначення

Використовуйте це, щоб:

* Перевіряти достатність маржі перед відкриттям позицій
* Перевіряти параметри ордера (ціна, обсяг, SL/TP)
* Перевіряти обмеження брокера
* Обчислювати вимоги до маржі
* Оцінювати зміни балансу/equity
* Запобігати відхиленню ордерів


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Перевіряє, чи може торговий запит бути успішно виконаний.

        Returns:
            OrderCheckData: Результат перевірки торгового запиту.
        """
```

**Повідомлення запиту:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Торговий запит для перевірки
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Тип торгової операції
  uint64 expert_advisor_magic_number = 2;      // ID Expert Advisor
  uint64 order = 3;                            // Тикет ордера
  string symbol = 4;                           // Назва символу
  double volume = 5;                           // Обсяг у lots
  double price = 6;                            // Ціна
  double stop_limit = 7;                       // Ціна Stop Limit
  double stop_loss = 8;                        // Ціна Stop Loss
  double take_profit = 9;                      // Ціна Take Profit
  uint64 deviation = 10;                       // Максимальне відхилення від ціни
  ENUM_ORDER_TYPE_TF order_type = 11;          // Тип ордера
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Режим виконання
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Час життя ордера
  google.protobuf.Timestamp expiration = 14;   // Час закінчення терміну дії
  string comment = 15;                         // Коментар
  uint64 position = 16;                        // Тикет позиції
  uint64 position_by = 17;                     // Тикет протилежної позиції
  google.protobuf.Timestamp expiration_utc = 18;  // Час закінчення терміну дії (UTC)
}
```

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Торговий запит для перевірки                  |
| `deadline`           | `Optional[datetime]`           | Крайній термін для операції (необов'язково)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування запиту (необов'язково)   |

---

## ⬆️ Вихідні дані

Повертає об'єкт `OrderCheckData` з результатами перевірки.

**Поля `OrderCheckData`:**

| Field                    | Type                          | Description                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Структура результату перевірки       |

**Поля `MrpcMqlTradeCheckResult`:**

| Field                | Type      | Description                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Код повернення (0 = успіх)           |
| `balance_after_deal` | `double`  | Баланс після виконання ордера        |
| `equity_after_deal`  | `double`  | Equity після виконання ордера        |
| `profit`             | `double`  | Оцінений прибуток/збиток             |
| `margin`             | `double`  | Необхідна маржа                      |
| `free_margin`        | `double`  | Вільна маржа після ордера            |
| `margin_level`       | `double`  | Рівень маржі у відсотках             |
| `comment`            | `string`  | Коментар або опис помилки            |

---

## 🧱 Пов'язані enums (з proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Використовується у `MrpcMqlTradeRequest` для визначення типу торгової операції.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Розмістити ринковий ордер            |
| `TRADE_ACTION_PENDING`  | 1     | Розмістити відкладений ордер         |
| `TRADE_ACTION_SLTP`     | 2     | Змінити SL/TP                        |
| `TRADE_ACTION_MODIFY`   | 3     | Змінити ордер                        |
| `TRADE_ACTION_REMOVE`   | 4     | Видалити ордер                       |
| `TRADE_ACTION_CLOSE_BY` | 5     | Закриття зустрічною позицією          |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Доступ до значень enum
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Використовується у `MrpcMqlTradeRequest` для визначення типу ордера.

| Constant Name                  | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Ринковий ордер на купівлю            |
| `ORDER_TYPE_TF_SELL`           | 1     | Ринковий ордер на продаж             |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Відкладений ордер Buy Limit          |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Відкладений ордер Sell Limit         |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Відкладений ордер Buy Stop           |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Відкладений ордер Sell Stop          |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Відкладений ордер Buy Stop Limit     |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Відкладений ордер Sell Stop Limit    |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Закриття зустрічною позицією          |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Доступ до значень enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Використовується у `MrpcMqlTradeRequest` для визначення режиму виконання ордера.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Виконати доступний обсяг, залишок залишити в системі                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Доступ до значень enum
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Використовується у `MrpcMqlTradeRequest` для визначення часу життя ордера.

| Constant Name              | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Дійсний до скасування                |
| `ORDER_TIME_DAY`           | 1     | Дійсний до кінця поточного торгового дня |
| `ORDER_TIME_SPECIFIED`     | 2     | Дійсний до вказаної дати й часу               |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Дійсний до вказаного дня             |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Доступ до значень enum
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OrderCheck - Як це працює](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_with_reconnect`.
* **Без виконання:** Цей метод НЕ виконує ордер, лише перевіряє його.
* **Вкладена структура:** Запит використовує `OrderCheckRequest`, який містить `MrpcMqlTradeRequest`.
* **Перевірка маржі:** Повертає необхідну маржу та вільну маржу після ордера.
* **Код повернення:** Перевіряйте поле `returned_code` (0 = успіх).
* **Найкраща практика:** Завжди перевіряйте перед надсиланням, особливо для великих обсягів.
* **Не гарантує виконання:** успішна перевірка не гарантує виконання; ринкові умови (ціна, spread, маржа) можуть змінитися до `order_send`.

---

## 🔗 Приклади використання

### 1) Базова перевірка ордера

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Створити запит на перевірку ордера
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Перевірити ордер"

        # Перевірити валідність ордера
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = дійсна
            print(f"[VALID] Ордер можна виконати!")
            print(f"  Необхідна маржа: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Вільна маржа після: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Баланс після: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Ордер не можна виконати!")
            print(f"  Код: {result.mql_trade_check_result.returned_code}")
            print(f"  Коментар: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Патерн перевірки та надсилання

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Створити запит на перевірку ордера
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Перевірений ордер"

        # Спочатку перевірити ордер
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[ПЕРЕВІРКА ПРОЙДЕНА] Ордер дійсний")
            print(f"  Маржа: ${check_result.mql_trade_check_result.margin:.2f}")

            # Тепер надіслати ордер як ринковий.
            # OrderSendRequest є плоскою структурою (без mql_trade_request) і знаходиться у trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Перевірений ордер",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Ордер виконано!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Ціна: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[ПЕРЕВІРКА НЕ ПРОЙДЕНА] Неможливо надіслати ордер")
            print(f"  Причина: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Перевірка кількох обсягів

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Перевірка обсягів для EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Маржа: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Вільна: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Пошук максимального обсягу

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Двійковий пошук максимального обсягу
        current = 0.01

        while current <= 10.0:  # Перевірка максимум до 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] Максимальний обсяг: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Калькулятор використання маржі

> **Примітка:** необхідна маржа не є максимальним збитком угоди. Це вимірює **використання маржі**, а не ризик; для реального ризику (збиток до SL) використовуйте `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Отримати поточний баланс
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Перевірити ордер
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[ВИКОРИСТАННЯ МАРЖІ]")
            print(f"  Обсяг: {volume:.2f} lots")
            print(f"  Поточний баланс: ${current_balance:,.2f}")
            print(f"  Необхідна маржа: ${margin_required:,.2f}")
            print(f"  Використання маржі: {margin_use_percent:.2f}% від балансу")
            print(f"  Вільна маржа після: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Перевірка ордера перед автоматизованою торгівлею

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Перевірити ордер перед виконанням"""

        # Перевірити ордер
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Перевірити поріг вільної маржі (наприклад, мінімум 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Недостатньо вільної маржі (< 30%)'
            }

        # Виконати ордер. OrderSendRequest є плоскою структурою (без mql_trade_request) і знаходиться
        # у trading_helper; перенесіть перевірені поля (типи ордерів TF та TMT5
        # мають однакові числові значення, тож order_type -> operation безпечний).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # Створити торговий запит
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal: #{result['deal']}, Ціна: {result['price']}")
        else:
            print(f"[FAILED] Етап: {result['stage']}, Помилка: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Див. також

* [OrderSend](./order_send.md) - Надіслати ордери після перевірки
* [OrderCalcMargin](./order_calc_margin.md) - Обчислити лише маржу
* [OrderCalcProfit](./order_calc_profit.md) - Обчислити потенційний прибуток/збиток
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Отримати баланс/маржу рахунку
