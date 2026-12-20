# Стрімінг торгових подій

> **Запит:** підписатися на всі події, пов'язані з торгівлею: ордери, угоди, позиції.

**Інформація про API:**

* **Python API:** `MT5Account.on_trade(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.SubscriptionService`
* **Proto-визначення:** `OnTrade` (визначено у `mt5-term-api-subscriptions.proto`)

### RPC

* **Сервіс:** `mt5_term_api.SubscriptionService`
* **Метод:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Низькорівневий клієнт (згенерований):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Підписується на всі події, пов'язані з торгівлею: ордери, угоди, позиції.

        Yields:
            OnTradeData: Дані торгової події.
        """
```

**Повідомлення запиту:**

```protobuf
message OnTradeRequest {
  // Без параметрів - підписується на всі торгові події
}
```

## 💬 Лише найважливіше

* **Що це.** Потік усієї торгової активності на рахунку в реальному часі.
* **Навіщо це потрібно.** Відстежувати угоди, виявляти зміни позицій, стежити за виконанням ордерів.
* **Керований подіями.** Оновлення спрацьовують негайно, коли відбуваються торгові події.

---

## 🎯 Призначення

Використовуйте це, щоб:

* Відстежувати всю торгову активність у реальному часі
* Виявляти, коли позиції відкриваються або закриваються
* Відстежувати життєвий цикл відкладених ордерів
* Створювати системи журналювання торгових подій
* Реалізувати торгові сповіщення
* Синхронізувати локальний стан з MT5


---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування стрімінгу (необов'язково) |

---

## ⬆️ Вихідні дані - Асинхронний генератор

Повертає асинхронний генератор, що видає об'єкти `OnTradeData`.

**Поля `OnTradeData`:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Тип події                            |
| `event_data`                  | `OnTradeEventData`        | Детальна інформація про подію        |
| `account_info`                | `OnEventAccountInfo`      | Поточний стан рахунку                |
| `terminal_instance_guid_id`   | `str`                     | Ідентифікатор екземпляра термінала   |

**Поля `OnTradeEventData` (усі є repeated/списками):**

| Field                         | Type                              | Description                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Створені нові відкладені ордери      |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Видалені відкладені ордери           |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Ордери зі зміною стану               |
| `new_positions`               | `repeated OnTradePositionInfo`    | Відкриті нові позиції                |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Закриті позиції                      |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Змінені позиції                      |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Нові історичні ордери                |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Видалені історичні ордери            |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Оновлені історичні ордери          |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Нові угоди в історії                 |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Угоди видалені з історії             |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Угоди оновлені в історії            |

**Структура та використання ENUMs:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Тип групи подій
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Використовує: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Використовує: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Використовує: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Використовує: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Використовує: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Використовує: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Використовує: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Використовує: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum типу групи подій (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Використовується в полі `OnTradeData.type`:

| Name           | Value | Description                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Подія прибутку ордера                |
| `OrderUpdate`  | 1     | Подія оновлення ордера               |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enums, що використовуються у вкладених структурах:**

Наступні enums використовуються вкладеними типами повідомлень усередині `OnTradeEventData`:

| Nested Structure              | Used in Fields                                    | Enums Used                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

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
| `SUB_POSITION_REASON_CLIENT`   | 0     | Позиція відкрита з настільного термінала|
| `SUB_POSITION_REASON_MOBILE`   | 1     | Позиція відкрита з мобільного застосунку |
| `SUB_POSITION_REASON_WEB`      | 2     | Позиція відкрита з веб-термінала     |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Позиція відкрита Expert Advisor      |
| `SUB_POSITION_REASON_SL`       | 4     | Позиція закрита за Stop Loss         |
| `SUB_POSITION_REASON_TP`       | 5     | Позиція закрита за Take Profit       |
| `SUB_POSITION_REASON_SO`       | 6     | Позиція закрита за Stop Out          |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum типу угоди (SUB_ENUM_DEAL_TYPE):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Угода на купівлю                     |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Угода на продаж                      |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Операція з балансом                  |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Кредитна операція                    |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Додаткове нарахування                |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Корекція                             |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Бонус                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Комісія                              |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**Enum типу входу угоди (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Вхід на ринок                        |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Вихід з ринку                        |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Розворот                             |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Закриття зустрічною позицією          |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum причини угоди (SUB_ENUM_DEAL_REASON):**

| Name                                 | Value | Description                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Угода з настільного термінала        |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Угода з мобільного застосунку        |
| `SUB_DEAL_REASON_WEB`                | 2     | Угода з веб-термінала                |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Угода від Expert Advisor             |
| `SUB_DEAL_REASON_SL`                 | 4     | Угода за Stop Loss                   |
| `SUB_DEAL_REASON_TP`                 | 5     | Угода за Take Profit                 |
| `SUB_DEAL_REASON_SO`                 | 6     | Угода за Stop Out                    |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Угода за rollover                    |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Угода за варіаційною маржею          |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Угода за спліт                       |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Угода за корпоративною дією          |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OnTrade - Як це працює](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи стрімінгу `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_stream_with_reconnect`.
* **Асинхронний генератор:** Метод повертає асинхронний генератор - використовуйте `async for` для споживання даних.
* **Без параметрів:** Цей потік автоматично підписується на ВСІ торгові події.
* **Всеохоплюючий:** Відстежує ордери, позиції та угоди (як активні, так і історичні).
* **Керований подіями:** Оновлення надходять негайно, коли відбуваються події (не періодично).
* **Кілька списків:** Кожне оновлення може містити кілька типів подій одночасно.
* **Управління ресурсами:** Завжди скасовуйте потоки після завершення, щоб звільнити ресурси.

---

## 🔗 Приклади використання

### 1) Моніторинг усіх торгових подій

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Нові позиції
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[НОВА ПОЗИЦІЯ] #{pos.index}")

            # Закриті позиції
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[ЗАКРИТА ПОЗИЦІЯ] #{pos.index}")

            # Оновлені позиції
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[ОНОВЛЕНА ПОЗИЦІЯ] #{pos.index}")

            # Нові відкладені ордери
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[НОВИЙ ОРДЕР] #{order.index}")

            # Видалені відкладені ордери
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[ВИДАЛЕНИЙ ОРДЕР] #{order.index}")

            # Інформація про рахунок
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Баланс: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Зупинка монітора торгівлі...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Журналювальник торгових подій

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # Записати нові позиції
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] НОВА_ПОЗИЦІЯ | Індекс: {pos.index}")

            # Записати закриті позиції
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] ЗАКРИТА_ПОЗИЦІЯ | Індекс: {pos.index}")

            # Записати оновлені позиції
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] ОНОВЛЕНА_ПОЗИЦІЯ | Індекс: {pos.index}")

            # Записати нові відкладені ордери
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] НОВИЙ_ОРДЕР | Індекс: {order.index}")

            # Записати зміни стану ордерів
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ЗМІНА_СТАНУ_ОРДЕРА | Індекс: {order.index}")

            # Записати нові угоди
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] НОВА_УГОДА | Індекс: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Усього записано подій: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nЗупинка журналювальника. Усього подій: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Трекер відкриття/закриття позицій

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Відстежувати нові позиції
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Позиція #{pos.index}")
                print(f"   Активних: {len(active_positions)}, "
                      f"Усього відкрито: {total_opened}")

            # Відстежувати закриті позиції
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Позиція #{pos.index}")
                print(f"   Активних: {len(active_positions)}, "
                      f"Усього закрито: {total_closed}")

            # Показати поточний стан
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Поточний стан:")
                print(f"   Активні позиції: {len(active_positions)}")
                print(f"   Усього відкрито: {total_opened}")
                print(f"   Усього закрито: {total_closed}")
                print(f"   Частка закритих: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nЗупинка трекера...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Торгові сповіщення в реальному часі

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Сповістити про нові позиції
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] Відкрито {count} нових позицій")

                if trade_data.account_info:
                    print(f"   Поточний баланс: ${trade_data.account_info.balance:.2f}")
                    print(f"   Поточний equity: ${trade_data.account_info.equity:.2f}")

            # Сповістити про закриті позиції
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] Закрито {count} позицій")

                if trade_data.account_info:
                    print(f"   Поточний баланс: ${trade_data.account_info.balance:.2f}")
                    print(f"   Загальний прибуток: ${trade_data.account_info.profit:.2f}")

            # Сповістити про відкладені ордери
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] Створено {count} відкладених ордерів")

            # Сповістити про виконання ордерів
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] Виконано/скасовано {count} відкладених ордерів")

    except KeyboardInterrupt:
        print("\nЗупинка сповіщень...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Збирач торгової статистики

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # Вивести фінальну статистику
        print("\n" + "=" * 60)
        print("ЗВІТ ЗІ СТАТИСТИКИ ТОРГІВЛІ")
        print("=" * 60)
        print(f"Відкрито позицій:    {stats['positions_opened']:>6,}")
        print(f"Закрито позицій:    {stats['positions_closed']:>6,}")
        print(f"Змінено позицій:   {stats['positions_modified']:>6,}")
        print(f"Створено ордерів:       {stats['orders_created']:>6,}")
        print(f"Видалено ордерів:       {stats['orders_removed']:>6,}")
        print(f"Виконано угод:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Збирати статистику протягом 5 хвилин
asyncio.run(collect_trade_statistics(300))
```

### 6) Синхронізатор торгівлі в реальному часі

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> дані позиції
        self.orders = {}     # index -> дані ордера

    async def sync_trades(self, account):
        """Синхронізувати локальний стан з рахунком MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Синхронізувати позиції
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Додано позицію #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Видалено позицію #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Оновити дані позиції
                    print(f"[SYNC] Оновлено позицію #{pos.index}")

            # Синхронізувати ордери
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Додано ордер #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Видалено ордер #{order.index}")

            # Показати поточний стан
            print(f"\n[STATE] Локальний стан: {len(self.positions)} позицій, "
                  f"{len(self.orders)} ордерів\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nЗупинка синхронізатора...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Див. також

* [OnTradeTransaction](./on_trade_transaction.md) - Детальніші події транзакцій
* [OnPositionProfit](./on_position_profit.md) - Транслювати оновлення прибутку позицій
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Отримати знімок поточних позицій
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Отримати історичні ордери
