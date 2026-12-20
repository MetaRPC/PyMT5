# MT5Account - Методи стрімінгу - Огляд

> Потоки в реальному часі: ticks, угоди, оновлення прибутку, журнал транзакцій. Використовуйте цю сторінку, щоб вибрати правильний API для підписок у реальному часі.

## 📁 Що тут міститься

### Оновлення цін у реальному часі

* **[on_symbol_tick](./on_symbol_tick.md)** - потік ticks у реальному часі для символів.

### Торгові події

* **[on_trade](./on_trade.md)** - зміни позицій/ордерів (відкриті, закриті, змінені).
* **[on_trade_transaction](./on_trade_transaction.md)** - детальний журнал транзакцій (повний аудиторський слід).

### Моніторинг позицій

* **[on_position_profit](./on_position_profit.md)** - періодичні оновлення прибутку/збитку.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - періодичні списки тикетів (легкі).

---

## 📚 Покрокові туторіали

**Примітка:** Методи стрімінгу — це API на основі асинхронних генераторів. Перегляньте сторінки окремих методів для детальних прикладів патернів asyncio та обробки подій.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Детальні приклади стрімінгу ticks
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Патерни моніторингу торгових подій
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Приклади журналювання транзакцій
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Патерни моніторингу P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Приклади відстеження тикетів

---

## 🧭 Простими словами

* **on_symbol_tick** -> **транслювати ціни в реальному часі** для символів (оновлення bid, ask, обсягу).
* **on_trade** -> **відстежувати торгові події** (позиція відкрита/закрита/змінена).
* **on_trade_transaction** -> **детальний журнал аудиту** усіх торгових операцій.
* **on_position_profit** -> **періодичні оновлення P/L** для відкритих позицій.
* **on_positions_and_pending_orders_tickets** -> **періодичні списки тикетів** (легкий моніторинг).

> Практичне правило: потрібні **ціни в реальному часі** -> `on_symbol_tick`; потрібні **сповіщення про торгівлю** -> `on_trade`; потрібен **детальний аудит** -> `on_trade_transaction`; потрібен **моніторинг P/L** -> `on_position_profit`.

---

## Швидкий вибір

| Якщо вам потрібно...                             | Використати                                 | Повертає (асинхронний потік)       | Ключові вхідні дані                 |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Ticks цін у реальному часі                       | `on_symbol_tick`                            | OnSymbolTickData                   | Список назв символів                |
| Сповіщення про торгові події                     | `on_trade`                                  | OnTradeData                        | *(немає)*                           |
| Детальний журнал аудиту транзакцій               | `on_trade_transaction`                      | OnTradeTransactionData             | *(немає)*                           |
| Оновлення прибутку/збитку в реальному часі        | `on_position_profit`                        | OnPositionProfitData               | Інтервал (ms), прапорець ignore_empty|
| Зміни списку тикетів у реальному часі            | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Інтервал (ms)                   |

---

## ℹ️ Перехресні посилання та підводні камені

* **Стрімінг = асинхронні генератори** - Методи повертають асинхронні генератори, використовуйте `async for` для споживання даних.
* **Скасування** - Використовуйте `asyncio.Event` та викликайте `event.set()`, щоб акуратно зупинити потоки.
* **Асинхронні генератори (не `await`)** - Методи стрімінгу повертають асинхронні генератори та споживаються через `async for`, а не викликаються простим `await`.
* **on_symbol_tick** - Висока частота, може генерувати багато оновлень за секунду.
* **on_trade** - Спрацьовує на кожну торгову подію (відкриття, закриття, змінення, видалення).
* **on_trade_transaction** - Найдетальніший, включає всі типи та стани транзакцій.
* **on_position_profit** - Періодичні оновлення через визначені інтервали (наприклад, кожні 500 ms).
* **Управління ресурсами** - Завжди скасовуйте потоки після завершення, щоб закрити з'єднання та звільнити ресурси.
* **Обробка помилок** - Помилки виникають як винятки - обгортайте в try/except для обробки помилок.
* **Автоматичне перепідключення** - Усі потоки мають вбудоване перепідключення через `execute_stream_with_reconnect`.

---

## 🟢 Мінімальні фрагменти

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Транслювати ticks у реальному часі для EURUSD
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("Зупинка...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Відстежувати торгові події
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

            if event.new_positions:
                print(f"Нові позиції: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Закриті позиції: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Відстежувати прибуток/збиток позицій
async def monitor_pnl():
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
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# Відстежувати тикети позицій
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

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"Відкриті позиції: {len(update.position_tickets)}")
            print(f"Відкладені ордери: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Детальний журнал транзакцій
async def transaction_log():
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
            print(f"Транзакція: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, Стан: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Кілька потоків зі скасуванням
async def multiple_streams():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] Подію отримано")

    try:
        # Запустити кілька потоків одночасно
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Зупинити всі через 30 секунд
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Використання події скасування для акуратного завершення
async def stream_with_cancellation():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def handle_keyboard_interrupt():
        """Очікувати Ctrl+C і запустити скасування"""
        try:
            await asyncio.Event().wait()  # Очікувати нескінченно
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Створити завдання для обробки переривання з клавіатури
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Потік із підтримкою скасування
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nАкуратна зупинка потоку...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Див. також

* **Інформація про рахунок:** [account_summary](../1.%20Account_Information/account_summary.md) - отримати поточний стан рахунку
* **Позиції:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - отримати знімок поточних позицій
* **Інформація про символ:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - отримати знімок поточної ціни
