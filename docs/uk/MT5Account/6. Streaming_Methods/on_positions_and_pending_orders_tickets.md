# Стрімінг тикетів позицій та відкладених ордерів

> **Запит:** підписатися на періодичні оновлення ID тикетів позицій та відкладених ордерів.

**Інформація про API:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.SubscriptionService`
* **Proto-визначення:** `OnPositionsAndPendingOrdersTickets` (визначено у `mt5-term-api-subscriptions.proto`)

### RPC

* **Сервіс:** `mt5_term_api.SubscriptionService`
* **Метод:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Низькорівневий клієнт (згенерований):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Лише найважливіше

* **Що це.** Періодичний потік ID тикетів для відкритих позицій та відкладених ордерів.
* **Навіщо це потрібно.** Легкий моніторинг позицій/ордерів, виявлення змін без повних даних.
* **Періодичні оновлення.** Знімок надсилається через визначені інтервали (наприклад, кожні 1000 ms).

---

## 🎯 Призначення

Використовуйте це, щоб:

* Відстежувати зміни кількості позицій та ордерів
* Виявляти, коли відкриваються нові позиції (з'являються нові тикети)
* Виявляти, коли позиції закриваються (тикети зникають)
* Легка альтернатива `on_trade`, коли вам потрібні лише ID тикетів
* Відстежувати життєвий цикл тикетів без отримання повних даних позицій
* Створювати ефективні системи виявлення змін


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Підписується на оновлення ID тикетів позицій та відкладених ордерів.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Знімок тикетів.
        """
```

**Повідомлення запиту:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Інтервал опитування в мілісекундах
}
```

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Інтервал опитування в мілісекундах            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування стрімінгу (необов'язково) |

---

## ⬆️ Вихідні дані - Асинхронний генератор

Повертає асинхронний генератор, що видає об'єкти `OnPositionsAndPendingOrdersTicketsData`.

**Поля `OnPositionsAndPendingOrdersTicketsData`:**

| Field                         | Type                          | Description                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Список ID тикетів відкритих позицій   |
| `pending_order_tickets`       | `repeated uint64`             | Список ID тикетів відкладених ордерів  |
| `server_time`                 | `google.protobuf.Timestamp`   | Мітка часу сервера                   |
| `terminal_instance_guid_id`   | `str`                         | Ідентифікатор екземпляра термінала   |


---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OnPositionsAndPendingOrdersTickets - Як це працює](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи стрімінгу `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_stream_with_reconnect`.
* **Асинхронний генератор:** Метод повертає асинхронний генератор - використовуйте `async for` для споживання даних.
* **Періодичні знімки:** Кожне оновлення є повним знімком (не інкрементальними змінами).
* **Легкий:** Повертає лише ID тикетів - використовуйте це, коли вам не потрібні повні дані позицій/ордерів.
* **Виявлення змін:** Порівнюйте списки тикетів між оновленнями, щоб виявляти нові/закриті позиції.
* **Інтервал опитування:** Обирайте інтервал відповідно до ваших потреб - коротший = частіші оновлення.
* **Ефективність ресурсів:** Набагато легший, ніж `on_trade` чи `on_position_profit`.

---

## 🔗 Приклади використання

### 1) Моніторинг змін тикетів

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # Опитувати щосекунди
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Виявити нові позиції
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Позиції: {new_positions}")

            # Виявити закриті позиції
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Позиції: {closed_positions}")

            # Виявити нові відкладені ордери
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Ордери: {new_orders}")

            # Виявити видалені відкладені ордери
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Ордери: {removed_orders}")

            # Показати поточний стан
            print(f"[STATUS] Позиції: {len(current_positions)}, "
                  f"Ордери: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Зупинка монітора...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Сповіщення про зміни кількості позицій

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # Сповіщати про зміни
            if current_count > prev_count:
                print(f"\n[ALERT] ВІДКРИТО {current_count - prev_count} позиці(й)")
                print(f"   Усього позицій: {current_count}")
                print(f"   Тикети: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] ЗАКРИТО {prev_count - current_count} позиці(й)")
                print(f"   Залишилось позицій: {current_count}")
                print(f"   Тикети: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nЗупинка сповіщень...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Відстеження статистики позицій/ордерів

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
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
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Оновити максимальні значення
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Підрахувати відкриті/закриті
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Вивести статистику
        print("\n" + "=" * 60)
        print("ЗВІТ ЗІ СТАТИСТИКИ ТИКЕТІВ")
        print("=" * 60)
        print(f"Тривалість:          {duration_seconds} секунд")
        print(f"Отримано оновлень:  {stats['updates']}")
        print(f"Макс. позицій:     {stats['max_positions']}")
        print(f"Макс. ордерів:        {stats['max_orders']}")
        print(f"Усього відкрито:      {stats['total_opened']}")
        print(f"Усього закрито:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Відстежувати протягом 5 хвилин
asyncio.run(track_ticket_statistics(300))
```

### 4) Обмежувач кількості позицій

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] Досягнуто ліміту позицій!")
                print(f"   Поточні позиції: {position_count}/{max_positions}")
                print(f"   Тикети: {list(update.position_tickets)}")
                print(f"   [BLOCK] Нові позиції слід заблокувати\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Позиції: {position_count}/{max_positions} "
                      f"({available} доступних слотів)")

    except KeyboardInterrupt:
        print("\nЗупинка обмежувача...")

    finally:
        await account.channel.close()

# Сповістити, коли відкрито 5 або більше позицій
asyncio.run(position_count_limiter(5))
```

### 5) Журналювання змін тикетів у файл

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # Записати нові позиції
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Позицію відкрито: {ticket}")

                # Записати закриті позиції
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Позицію закрито: {ticket}")

                # Записати нові ордери
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ордер створено: {ticket}")

                # Записати видалені ордери
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ордер видалено: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nЗупинка журналювальника...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Легкий дашборд моніторингу позицій

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # Очистити екран
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"ДАШБОРД МОНІТОРИНГУ ПОЗИЦІЙ")
            print("=" * 70)
            print(f"Час роботи:     {runtime}")
            print(f"Час сервера: {server_time}")
            print(f"Останнє оновлення: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nВідкриті позиції: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Тикет #{ticket}")
            else:
                print("  (немає)")

            print(f"\nВідкладені ордери: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Тикет #{ticket}")
            else:
                print("  (немає)")

            print("\n" + "=" * 70)
            print("Натисніть Ctrl+C для зупинки")

    except KeyboardInterrupt:
        print("\n\nЗупинка дашборду...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Див. також

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Отримати знімок тикетів (разово)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Отримати повні дані позицій (разово)
* [OnTrade](./on_trade.md) - Транслювати детальні торгові події
* [OnPositionProfit](./on_position_profit.md) - Транслювати оновлення прибутку позицій
