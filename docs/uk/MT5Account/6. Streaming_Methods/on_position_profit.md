# Стрімінг прибутку/збитку позицій у реальному часі

> **Запит:** підписатися на оновлення прибутку/збитку відкритих позицій у реальному часі.

**Інформація про API:**

* **Python API:** `MT5Account.on_position_profit(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.SubscriptionService`
* **Proto-визначення:** `OnPositionProfit` (визначено у `mt5-term-api-subscriptions.proto`)

### RPC

* **Сервіс:** `mt5_term_api.SubscriptionService`
* **Метод:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Низькорівневий клієнт (згенерований):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Лише найважливіше

* **Що це.** Періодичний потік оновлень прибутку/збитку позицій.
* **Навіщо це потрібно.** Відстежувати P&L, реалізувати логіку stop-loss, стежити за продуктивністю рахунку.
* **Періодичні оновлення.** Оновлення надсилаються через визначені інтервали (наприклад, кожні 500 ms).

---

## 🎯 Призначення

Використовуйте це, щоб:

* Відстежувати прибуток/збиток відкритих позицій у реальному часі
* Реалізувати динамічну логіку stop-loss та take-profit
* Стежити за продуктивністю рахунку в реальному часі
* Налаштувати сповіщення про прибуток/збиток
* Створювати дашборди P&L у реальному часі
* Негайно виявляти зміни позицій

---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OnPositionProfit - Як це працює](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Підписується на оновлення прибутку відкритих позицій у реальному часі.

        Yields:
            OnPositionProfitData: Дані оновлення прибутку.
        """
```

**Повідомлення запиту:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Інтервал опитування в мілісекундах
  bool ignore_empty_data = 2;           // Пропускати кадри без змін (за замовчуванням: true)
}
```

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Інтервал у мілісекундах для опитування сервера|
| `ignore_empty`       | `bool`                         | Пропускати кадри без змін (за замовчуванням: True)|
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування стрімінгу (необов'язково) |

---

## ⬆️ Вихідні дані - Асинхронний генератор

Повертає асинхронний генератор, що видає об'єкти `OnPositionProfitData`.

**Поля `OnPositionProfitData`:**

| Field                         | Type                                   | Description                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Тип оновлення                        |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Нещодавно відкриті позиції           |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Позиції зі зміною прибутку           |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Закриті позиції                      |
| `account_info`                | `OnEventAccountInfo`                   | Поточна інформація про рахунок       |
| `terminal_instance_guid_id`   | `str`                                  | Ідентифікатор екземпляра термінала   |

**Поля `OnPositionProfitPositionInfo`:**

| Field             | Type     | Description                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Індекс позиції у списку                  |
| `ticket`          | `uint64` | Номер тикета позиції                     |
| `profit`          | `double` | Поточний прибуток/збиток                 |
| `position_symbol` | `string` | Торговий символ                          |

**Поля `OnEventAccountInfo`:**

| Field             | Type     | Description                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Баланс рахунку                           |
| `equity`          | `double` | Equity рахунку                           |
| `profit`          | `double` | Загальний прибуток                       |
| `margin`          | `double` | Використана маржа                        |
| `margin_free`     | `double` | Вільна маржа                             |

**Enum типу позиції (SUB_ENUM_POSITION_TYPE):**

| Name                      | Value | Description                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Позиція на купівлю (long)            |
| `SUB_POSITION_TYPE_SELL`  | 1     | Позиція на продаж (short)            |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Доступ до значень enum
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи стрімінгу `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_stream_with_reconnect`.
* **Асинхронний генератор:** Метод повертає асинхронний генератор - використовуйте `async for` для споживання даних.
* **Інтервал опитування:** Обирайте інтервал відповідно до ваших потреб - коротші інтервали = частіші оновлення, але вище навантаження.
* **Ігнорувати порожні:** Встановіть `ignore_empty=True`, щоб пропускати оновлення, коли нічого не змінилося (рекомендовано).
* **Три списки:** Кожне оновлення містить `new_positions`, `updated_positions` та `deleted_positions`.
* **Інформація про рахунок:** Кожне оновлення включає поточний баланс рахунку, equity та маржу.
* **Управління ресурсами:** Завжди скасовуйте потоки після завершення, щоб звільнити ресурси.

---

## 🔗 Приклади використання

### 1) Моніторинг P&L усіх позицій

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Опитувати кожні 500 ms, пропускати порожні оновлення
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Нові позиції
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Позиція #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Оновлені позиції (прибуток змінився)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Позиція #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Закриті позиції
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Позиція #{pos.ticket} ({pos.position_symbol}): "
                          f"Фінальний P&L={pos.profit:.2f}")

            # Підсумок рахунку
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Баланс={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Прибуток={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Зупинка потоку...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Дашборд загального P&L у реальному часі

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Відстежувати всі позиції
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Додати нові позиції
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Оновити наявні позиції
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Видалити закриті позиції
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Обчислити загальний P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Показати дашборд
            print("\033[2J\033[H")  # Очистити екран
            print("=" * 60)
            print(f"ДАШБОРД P&L У РЕАЛЬНОМУ ЧАСІ")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Баланс:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Маржа:   ${acc.margin:,.2f}")
                print(f"Вільна:     ${acc.free_margin:,.2f}")
                print(f"Прибуток:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nВідкриті позиції: {len(positions)}")
            print(f"Загальний P&L: ${total_profit:,.2f}\n")

            # Показати окремі позиції
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nЗупинка дашборду...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Автоматичний stop-loss при цільовому прибутку

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Перевірити оновлені позиції щодо цільового прибутку
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Прибуток досягнуто для #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Закрити позицію
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Закрити все
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Успіх
                        print(f"[SUCCESS] Позицію #{pos.ticket} закрито")
                    else:
                        print(f"[FAILED] Не вдалося закрити #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nЗупинка авто-TP...")

    finally:
        await account.channel.close()

# Закрити позиції, коли вони досягнуть прибутку $100
asyncio.run(auto_take_profit(100.0))
```

### 4) Захист через ліміт збитків

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Перевірити надмірні збитки
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Перевищено ліміт збитків для #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Екстрене закриття
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Дозволити більший slippage для екстреного випадку
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Позицію #{pos.ticket} закрито")
                    else:
                        print(f"[FAILED] Не вдалося закрити: {result.error.description}")

    except KeyboardInterrupt:
        print("\nЗупинка захисту від збитків...")

    finally:
        await account.channel.close()

# Закрити позиції, коли вони втрачають більше ніж $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Трекер статистики P&L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Сховище статистики
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Додати нові позиції
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Оновити статистику
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Позначити видалені позиції
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Вивести статистику
        print("\n" + "=" * 70)
        print("ЗВІТ ЗІ СТАТИСТИКИ P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nПозиція #{ticket} ({s['symbol']}) - {status}")
            print(f"  Макс. прибуток:    ${s['max_profit']:>10,.2f}")
            print(f"  Макс. збиток:      ${s['max_loss']:>10,.2f}")
            print(f"  Оновлень:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Фінальний P&L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Поточний P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Відстежувати статистику протягом 5 хвилин
asyncio.run(track_pnl_stats(300))
```

### 6) Сповіщення про загальний прибуток рахунку

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Перевірити, чи досягнуто ціль
                if total_profit >= target and not alerted:
                    print(f"\n[ЦІЛЬ ДОСЯГНУТА]")
                    print(f"Загальний прибуток рахунку: ${total_profit:.2f}")
                    print(f"Баланс: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Показати прогрес
                progress = (total_profit / target) * 100
                print(f"\rПрибуток: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% від цілі)", end="")

    except KeyboardInterrupt:
        print("\nЗупинка сповіщення...")

    finally:
        await account.channel.close()

# Сповістити, коли загальний прибуток досягне $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Див. також

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Отримати повні деталі позицій (знімок)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Закрити позиції
* [OnSymbolTick](./on_symbol_tick.md) - Транслювати оновлення цін
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Отримати інформацію про рахунок (знімок)
