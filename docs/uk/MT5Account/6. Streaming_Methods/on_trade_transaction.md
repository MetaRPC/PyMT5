# Стрімінг подій торгових транзакцій

> **Запит:** підписатися на події торгових транзакцій у реальному часі (детальний аудиторський слід).

**Інформація про API:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.SubscriptionService`
* **Proto-визначення:** `OnTradeTransaction` (визначено у `mt5-term-api-subscriptions.proto`)

### RPC

* **Сервіс:** `mt5_term_api.SubscriptionService`
* **Метод:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Низькорівневий клієнт (згенерований):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Підписується на події торгових транзакцій у реальному часі.

        Yields:
            OnTradeTransactionData: Дані торгової транзакції.
        """
```

**Повідомлення запиту:**

```protobuf
message OnTradeTransactionRequest {
  // Без параметрів - підписується на всі торгові транзакції
}
```

## 💬 Лише найважливіше

* **Що це.** Потік детальних подій торгових транзакцій у реальному часі (найповніший).
* **Навіщо це потрібно.** Повний аудиторський слід, детальне журналювання транзакцій, перевірка угод.
* **Керований подіями.** Оновлення спрацьовують негайно на кожну подію транзакції.

---

## 🎯 Призначення

Використовуйте це, щоб:

* Створювати повні журнали аудиту торгівлі
* Відстежувати детальний життєвий цикл транзакцій
* Детально відстежувати зміни стану ордерів
* Перевіряти виконання угод
* Налагоджувати торгові операції
* Реалізувати логіку на основі транзакцій
* Створювати детальні торгові щоденники

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування стрімінгу (необов'язково) |

---

## ⬆️ Вихідні дані - Асинхронний генератор

Повертає асинхронний генератор, що видає об'єкти `OnTradeTransactionData`.

**Поля `OnTradeTransactionData`:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Тип транзакції                       |
| `trade_transaction`           | `MqlTradeTransaction`     | Детальна інформація про транзакцію   |
| `trade_request`               | `MqlTradeRequest`         | Оригінальний торговий запит          |
| `trade_result`                | `MqlTradeResult`          | Результат виконання угоди            |
| `account_info`                | `OnEventAccountInfo`      | Поточний стан рахунку                |
| `terminal_instance_guid_id`   | `str`                     | Ідентифікатор екземпляра термінала   |

**Enum типу ордера (SUB_ENUM_ORDER_TYPE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Ринковий ордер на купівлю            |
| `SUB_ORDER_TYPE_SELL`             | 1     | Ринковий ордер на продаж             |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Відкладений ордер Buy Limit          |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Відкладений ордер Sell Limit         |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Відкладений ордер Buy Stop           |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Відкладений ордер Sell Stop          |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Відкладений ордер Buy Stop Limit     |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Відкладений ордер Sell Stop Limit    |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Закриття зустрічною позицією          |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum стану ордера (SUB_ENUM_ORDER_STATE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Ордер перевірено, але ще не прийнято |
| `SUB_ORDER_STATE_PLACED`          | 1     | Ордер прийнято                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Ордер скасовано клієнтом             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Ордер виконано частково              |
| `SUB_ORDER_STATE_FILLED`          | 4     | Ордер виконано повністю              |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Ордер відхилено                      |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Термін дії ордера закінчився         |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Ордер реєструється                   |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Ордер змінюється                     |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Ордер видаляється                    |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum типу угоди (SUB_ENUM_DEAL_TYPE):**

| Name                                      | Value | Description                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Угода на купівлю                     |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Угода на продаж                      |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Операція з балансом                  |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Кредитна операція                    |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Додаткове нарахування                |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Корекція                             |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Бонус                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Комісія                              |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Щоденна комісія                      |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Щомісячна комісія                    |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Щоденна комісія агента               |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Щомісячна комісія агента             |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Відсоткова ставка                    |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Скасована угода на купівлю            |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Скасована угода на продаж             |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum входу угоди (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Вхід у позицію                       |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Вихід з позиції                      |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Розворот позиції                     |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Закриття зустрічною позицією          |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum причини угоди (SUB_ENUM_DEAL_REASON):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Угода розміщена з настільного термінала|
| `SUB_DEAL_REASON_MOBILE`              | 1     | Угода розміщена з мобільного застосунку|
| `SUB_DEAL_REASON_WEB`                 | 2     | Угода розміщена з веб-термінала      |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Угода розміщена Expert Advisor       |
| `SUB_DEAL_REASON_SL`                  | 4     | Угода через спрацювання Stop Loss    |
| `SUB_DEAL_REASON_TP`                  | 5     | Угода через спрацювання Take Profit  |
| `SUB_DEAL_REASON_SO`                  | 6     | Угода через Stop Out                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Угода через rollover                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Угода через варіаційну маржу         |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Угода через спліт                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Угода через корпоративну дію         |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Enum типу часу ордера (SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Дійсний до скасування                |
| `SUB_ORDER_TIME_DAY`           | 1     | Дійсний до кінця поточного торгового дня        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Дійсний до вказаної дати             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Дійсний до вказаного дня             |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum типу виконання ордера (SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum причини ордера (SUB_ENUM_ORDER_REASON):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Ордер розміщено з настільного термінала|
| `SUB_ORDER_REASON_MOBILE`    | 2     | Ордер розміщено з мобільного застосунку|
| `SUB_ORDER_REASON_WEB`       | 3     | Ордер розміщено з веб-термінала      |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Ордер розміщено Expert Advisor       |
| `SUB_ORDER_REASON_SL`        | 5     | Ордер спрацював за Stop Loss         |
| `SUB_ORDER_REASON_TP`        | 6     | Ордер спрацював за Take Profit       |
| `SUB_ORDER_REASON_SO`        | 7     | Ордер спрацював за Stop Out          |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum типу позиції (SUB_ENUM_POSITION_TYPE):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Позиція на купівлю                   |
| `SUB_POSITION_TYPE_SELL`   | 1     | Позиція на продаж                    |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum причини позиції (SUB_ENUM_POSITION_REASON):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Позиція з настільного термінала      |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Позиція з мобільного застосунку      |
| `SUB_POSITION_REASON_WEB`      | 3     | Позиція з веб-термінала              |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Позиція від Expert Advisor           |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Поля `MqlTradeTransaction` (часткова список):**

| Field                      | Type     | Description                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Номер тикета угоди                       |
| `order_ticket`             | `uint64` | Номер тикета ордера                      |
| `symbol`                   | `string` | Торговий символ                          |
| `type`                     | `enum`   | Тип транзакції                           |
| `order_type`               | `enum`   | Тип ордера (market, limit, stop тощо)    |
| `order_state`              | `enum`   | Стан ордера (started, placed тощо)       |
| `deal_type`                | `enum`   | Тип угоди (buy, sell)                    |
| `order_time_type`          | `enum`   | Тип часу ордера (GTC, DAY тощо)          |
| `price`                    | `double` | Ціна                                     |
| `price_stop_loss`          | `double` | Ціна Stop Loss                           |
| `price_take_profit`        | `double` | Ціна Take Profit                         |
| `volume`                   | `double` | Обсяг                                    |
| `position_ticket`          | `uint64` | Тикет позиції                            |

**Поля `MqlTradeRequest`:**

| Field         | Type     | Description                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Тип торгової операції                    |
| `magic`       | `uint64` | ID Expert Advisor                        |
| `order`       | `uint64` | Тикет ордера                             |
| `symbol`      | `string` | Торговий символ                          |
| `volume`      | `double` | Запитаний обсяг                          |
| `price`       | `double` | Ціна                                     |

**Поля `MqlTradeResult`:**

| Field                          | Type     | Description                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Внутрішній код повернення                |
| `trade_return_code`            | `uint32` | Код повернення операції                  |
| `deal_ticket`                  | `uint64` | Тикет угоди                              |
| `order_ticket`                 | `uint64` | Тикет ордера                             |
| `deal_volume`                  | `double` | Обсяг угоди                              |
| `deal_price`                   | `double` | Ціна угоди                               |
| `current_bid`                  | `double` | Поточна ціна Bid                         |
| `current_ask`                  | `double` | Поточна ціна Ask                         |
| `broker_comment_to_operation`  | `string` | Коментар брокера                         |
| `terminal_dispatch_request_id` | `uint32` | ID запиту термінала                      |
| `return_code_external`         | `int32`  | Зовнішній код повернення (брокера)       |

---


## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OnTradeTransaction - Як це працює](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи стрімінгу `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_stream_with_reconnect`.
* **Асинхронний генератор:** Метод повертає асинхронний генератор - використовуйте `async for` для споживання даних.
* **Найдетальніший:** Це найповніший потік транзакцій - включає повні дані запиту/результату.
* **Без параметрів:** Автоматично підписується на ВСІ торгові транзакції.
* **Керований подіями:** Оновлення надходять негайно, коли відбуваються транзакції (не періодично).
* **Повний життєвий цикл:** Відстежує розміщення, змінення, виконання та скасування ордерів.
* **Включає помилки:** Отримує події як для успішних, так і для невдалих транзакцій.
* **Ресурсомісткий:** Найдетальніший потік - використовуйте `on_trade`, якщо вам не потрібен такий рівень деталізації.

---

## 🔗 Приклади використання

### 1) Базовий монітор транзакцій

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[ПОДІЯ ТРАНЗАКЦІЇ]")
            print(f"   Тип: {tx.type}")
            print(f"   Символ: {tx.symbol}")
            print(f"   Order: #{tx.order_ticket}")
            print(f"   Deal: #{tx.deal_ticket}")
            print(f"   Позиція: #{tx.position_ticket}")
            print(f"   Ціна: {tx.price}")
            print(f"   Обсяг: {tx.volume}")
            print(f"   Стан ордера: {tx.order_state}")

            # Показати запит, якщо доступний
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Запит:")
                print(f"     Символ: {req.symbol}")
                print(f"     Обсяг: {req.volume}")
                print(f"     Ціна: {req.price}")

            # Показати результат, якщо доступний
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Результат:")
                print(f"     Код повернення: {res.trade_return_code}")
                print(f"     Коментар: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nЗупинка монітора транзакцій...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Повний журнал аудиту транзакцій

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Записати в журнал аудиту
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Транзакцію записано: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nЗупинка журналу аудиту...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Трекер життєвого циклу ордерів

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> список станів

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Відстежувати зміни стану ордера
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Стан: {state['state']}, "
                          f"Тип: {state['type']}, "
                          f"Ціна: {state['price']}")

    except KeyboardInterrupt:
        print("\nЗупинка трекера життєвого циклу...")
        print(f"\nВідстежено {len(order_states)} ордерів")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Монітор невдалих транзакцій

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Перевірити невдалі транзакції
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Не DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[НЕВДАЛА ТРАНЗАКЦІЯ #{failed_count}]")
                print(f"   Код повернення: {res.trade_return_code}")
                print(f"   Коментар: {res.broker_comment_to_operation}")
                print(f"   Символ: {tx.symbol}")
                print(f"   Order: #{tx.order_ticket}")
                print(f"   Запитаний обсяг: {tx.volume}")
                print(f"   Ціна: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Оригінальний запит:")
                    print(f"     Дія: {req.action}")
                    print(f"     Символ: {req.symbol}")
                    print(f"     Обсяг: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nЗупинка монітора. Усього невдалих: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Збирач статистики транзакцій

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Перевірити успіх/невдачу
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Вивести статистику
        print("\n" + "=" * 70)
        print("ЗВІТ ЗІ СТАТИСТИКИ ТРАНЗАКЦІЙ")
        print("=" * 70)
        print(f"Усього транзакцій:  {stats['total_transactions']:>6,}")
        print(f"Успішних:          {stats['successful']:>6,}")
        print(f"Невдалих:              {stats['failed']:>6,}")

        print("\nЗа типом:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Тип {tx_type}: {count:>6,}")

        print("\nЗа станом:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Стан {state}: {count:>6,}")

        print("\nЗа символом:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Збирати статистику протягом 5 хвилин
asyncio.run(collect_transaction_stats(300))
```

### 6) Торговий щоденник у реальному часі

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Створити запис щоденника
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Додати інформацію про результат, якщо доступна
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Додати баланс рахунку
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Показати запис
            print(f"\n{'=' * 70}")
            print(f"ЗАПИС ЩОДЕННИКА #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Час:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Символ:    {entry['symbol']}")
            print(f"Тип:       {entry['type']}")
            print(f"Order:      #{entry['order_ticket']}")
            print(f"Deal:       #{entry['deal_ticket']}")
            print(f"Позиція:   #{entry['position_ticket']}")
            print(f"Ціна:      {entry['price']}")
            print(f"Обсяг:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Стан:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Баланс:    ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Періодично зберігати щоденник
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} записів у щоденник")

    except KeyboardInterrupt:
        print(f"\n\nЗупинка щоденника. Усього записів: {len(journal_entries)}")

        # Експортувати щоденник
        with open('trade_journal.txt', 'w') as f:
            f.write("ЩОДЕННИК ТОРГІВЛІ\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Запис #{i}\n")
                f.write(f"  Час: {entry['timestamp']}\n")
                f.write(f"  Символ: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Ціна: {entry['price']}\n")
                f.write("\n")

        print(f"Щоденник експортовано до trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Див. також

* [OnTrade](./on_trade.md) - Простіший потік торгових подій (менш детальний)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Надіслати торгові ордери
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Перевірити ордер перед надсиланням
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Отримати історичні ордери
