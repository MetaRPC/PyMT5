# Посібник зі стримінгу gRPC та керування підписками

> **Повний посібник** з роботи з підписками в реальному часі в PyMT5

Цей документ охоплює:

- ✅ **Як правильно підписуватися** на потоки ринкових даних
- ✅ **Як зупиняти підписки** без витоків ресурсів
- ✅ **Поширені патерни** від простих до складних
- ✅ **Архітектуру** та вбудовані механізми безпеки
- ✅ **Усунення несправностей** і найкращі практики

---

## Зміст

1. [Швидкий старт — проста підписка](#quick-start-simple-subscription)
2. [Доступні методи стримінгу](#available-streaming-methods)
3. [Повні патерни (від простого до складного)](#complete-patterns-simple-advanced)
4. [Проблема: чому потоками потрібно керувати](#problem-why-streams-need-management)
5. [Рішення та найкращі практики](#solutions-and-best-practices)
6. [Складні приклади з Enums](#advanced-examples-with-enums)
7. [Кілька одночасних потоків](#multiple-concurrent-streams)
8. [Архітектура та безпека](#architecture-notes)
9. [Усунення несправностей](#troubleshooting-and-async-task-leaks)

---

## Швидкий старт — проста підписка

### 1️⃣ Найпростіший патерн (автоматичний тайм-аут)

**Використовуйте asyncio.wait_for** — автоматично зупиняється після завершення часу:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Налаштування підключення
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Стрім на 10 секунд — зупиняється автоматично!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Стрім завершено")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(main())
```

**Коли використовувати:** швидкі приклади, тестування, короткі сесії моніторингу

---

### 2️⃣ Патерн ручного керування

**Для повного контролю** — ви вирішуєте, коли зупинитися:

```python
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

    # ✅ Створити подію скасування
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Ціна: {tick.bid:.5f}")

    # Запустити моніторинг у фоні
    monitor_task = asyncio.create_task(monitor_prices())

    # ... виконуйте іншу роботу ...

    # Зупинити за потреби
    await asyncio.sleep(5)
    cancel_event.set()  # Сигнал потоку зупинитися
    await asyncio.sleep(0.5)  # Дати потоку час на очищення

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(main())
```

**Коли використовувати:** довгостроковий моніторинг, фонові сервіси, застосунки для продакшену

---

## Доступні методи стримінгу

### MT5Account (низькорівневі потоки)

Усі методи стримінгу повертають **асинхронні генератори**, що віддають об'єкти даних.

| Method | Опис | Повертає (асинхронний генератор) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Тіки цін у реальному часі для символів | `OnSymbolTickData` |
| `on_trade()` | Торгові події (виконання, модифікація ордерів тощо) | `OnTradeData` |
| `on_position_profit()` | Оновлення P&L позицій | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Tickets ордерів/позицій | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Низькорівневі події торгових транзакцій | `OnTradeTransactionData` |

**Усі підтримують параметр `cancellation_event` для коректної зупинки!**

**Документація:**

- [Огляд методів стримінгу](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Приклади:**

- `examples/1_lowlevel/03_streaming_methods.py` — приклади низькорівневого стримінгу

- `examples/2_service/05_service_streaming.py` — приклади стримінгу середнього рівня

---

## Повні патерни (від простого до складного)

### Патерн 1: швидкий приклад (5-10 секунд)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Автоматичний тайм-аут — ідеально для тестування
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(quick_stream_example())
# Зупиняється автоматично після 5 тіків або 10 секунд ✅
```

---

### Патерн 2: стримінг з обмеженням за подіями

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Досягнуто максимум подій ({max_events}) — зупинка")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Очікування коректного очищення
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(event_limited_streaming())
```

---

### Патерн 3: зупинка за умовою

```python
async def condition_based_stop():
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

    try:
        # ✅ Зупинка при виконанні певної умови
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Ціна: {tick.bid:.5f}")

            # Зупинити, якщо ціна перетинає поріг
            if tick.bid > 1.10000:
                print("Досягнуто цільову ціну!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(condition_based_stop())
```

---

### Патерн 4: фоновий сервіс з ручним керуванням

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Запустити моніторинг у фоні"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Внутрішній цикл моніторингу"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Обробити кожен тік"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Ваша логіка тут...

    async def stop(self):
        """Коректно зупинити моніторинг"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Дати час на очищення
            await self.task

# Використання:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Моніторинг... Натисніть Ctrl+C для зупинки")
    await asyncio.sleep(30)  # Моніторинг протягом 30 секунд

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(main())
```

---

## Проблема: чому потоками потрібно керувати

Під час роботи зі стримінгом gRPC у PyMT5 критично важливо розуміти життєвий цикл потоку:

**Підписки на потік** (`on_symbol_tick`, `on_trade` тощо) — це **активні асинхронні задачі з мережевими з'єднаннями**, що продовжують працювати, доки їх явно не зупинять.

---

## Пояснення проблеми

### Що відбувається без належного очищення

```python
# ❌ ПОГАНО: потік працює вічно
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ ПРОБЛЕМА: потік усе ще працює у фоні!
                   # ❌ ПРОБЛЕМА: gRPC-з'єднання не закрито!

    # ❌ Потік продовжує споживати ресурси
    # ❌ Мережеве з'єднання залишається відкритим
    # ❌ Пам'ять поступово накопичується
```

**Результат:**

- Фонова асинхронна задача продовжує споживати ресурси
- Термінал MT5 продовжує надсилати оновлення
- **Витік асинхронних задач** — задачі накопичуються в циклі подій
- Мережеве з'єднання залишається відкритим
- Кілька покинутих потоків = **серйозний витік ресурсів**

---

## Рішення та найкращі практики

## Рішення 1: завжди використовуйте cancellation_event ✅

### Патерн 1: створюйте cancellation_event заздалегідь

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ КРИТИЧНО: створіть подію скасування
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Передати в потік
        ):
            tick = tick_data.symbol_tick
            print(f"Ціна: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ ПРАВИЛЬНО: сигнал зупинитися
                break

    finally:
        # ✅ КРИТИЧНО: дати потоку час на очищення
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(proper_cancellation())
```

### Патерн 2: тайм-аут через asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Ціна: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Автоматично зупиняється через 30 секунд
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Стрім досяг тайм-ауту")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(timeout_pattern())
```

---

## Рішення 2: завжди очищайте у блоці finally ✅

**КРИТИЧНО:** завжди відключайтеся та чекайте на очищення потоку

### ✅ ПРАВИЛЬНО — належне очищення

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Обробка даних...
            pass

    finally:
        # ✅ КРИТИЧНО: правильна послідовність очищення
        # Крок 1: сигнал усім потокам зупинитися
        cancel_event.set()

        # Крок 2: очікування коректного очищення (0.5-1.0 секунди)
        await asyncio.sleep(0.5)

        # Крок 3: закрити gRPC-канал
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(proper_cleanup())
```

---

## Поширені помилки стримінгу

### ❌ Помилка 1: немає події скасування

```python
# ❌ НЕПРАВИЛЬНО: немає способу коректно зупинити потік
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Якщо захочете зупинити — ВИ НЕ ЗМОЖЕТЕ зробити це коректно!
```

**Виправлення:**
```python
# ✅ ПРАВИЛЬНО: можна коректно зупинити будь-коли
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Тепер можна викликати cancel_event.set() для зупинки
```

---

### ❌ Помилка 2: break без очищення

```python
# ❌ НЕПРАВИЛЬНО: break не очищає ресурси
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Потік усе ще працює!

    # ❌ Немає очищення — витік ресурсів!
```

**Виправлення:**
```python
# ✅ ПРАВИЛЬНО: належне очищення у finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Час на очищення
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")
```

---

### ❌ Помилка 3: немає відключення

```python
# ❌ НЕПРАВИЛЬНО: канал ніколи не закривається
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Обробка...
        pass

    # ❌ Забули відключитися — витік з'єднання!
```

**Виправлення:**
```python
# ✅ ПРАВИЛЬНО: завжди відключайтеся у finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Обробка...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ КРИТИЧНО: закриває gRPC-канал
```

---

## Складні приклади з Enums

### Приклад 1: фільтрація торгових подій за типом

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Моніторинг торгових подій і фільтрація за типом за допомогою enums protobuf.
    Показує, як працювати з SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Використання enums protobuf для фільтрації
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Моніторинг торгових транзакцій (фільтр за типом)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Фільтрація за типом транзакції за допомогою enums
                if tx.type == ORDER_ADD:
                    print(f"[НОВИЙ ОРДЕР] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ОРДЕР ВИДАЛЕНО] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[НОВА УГОДА] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(filter_trade_events())
```

---

### Приклад 2: сортування та фільтрація позицій за прибутком

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Моніторинг прибутку позицій і сортування за P&L.
    Показує складну обробку даних під час стримінгу.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Моніторинг позицій (відсортовано за прибутком)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Зібрати всі оновлені позиції
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Сортувати за прибутком (за спаданням — спершу прибуткові)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[ОНОВЛЕННЯ] Усього позицій: {len(positions_sorted)}")
            print(f"{'Символ':<10} {'Ticket':<10} {'Прибуток':<12} {'Статус':<10}")
            print("-" * 60)

            # ✅ Показати топ-5 прибуткових і топ-5 збиткових
            for pos in positions_sorted[:5]:  # Топ-5 прибуткових
                status = "✅ ПРИБУТОК" if pos.profit > 0 else "❌ ЗБИТОК"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... проміжні позиції пропущено ...")

            for pos in positions_sorted[-5:]:  # Топ-5 збиткових
                status = "✅ ПРИБУТОК" if pos.profit > 0 else "❌ ЗБИТОК"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Розрахувати статистику
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Загальний P&L: {total_profit:+.2f} | Прибуткових: {winners} | Збиткових: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Приклад 3: фільтрація ордерів за станом і типом

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Моніторинг торгових подій і фільтрація ордерів за станом і типом.
    Показує складну фільтрацію з кількома enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Визначити значення enum для фільтрації
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Моніторинг відкладених ордерів (фільтр за станом)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Обробити нові ордери — лише відкладені limit-ордери
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[НОВИЙ ВІДКЛАДЕНИЙ] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Обробити ордери зі зміненим станом — показати лише виконані або скасовані
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[ВИКОНАНО] Ордер #{current.ticket} виконано: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[СКАСОВАНО] Ордер #{current.ticket} скасовано: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Приклад 4: агрегація тіків кількох символів із сортуванням

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Агрегація тіків з кількох символів і сортування за spread.
    Показує складну обробку даних з кількома символами.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Відстежувати останній тік для кожного символу
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Моніторинг {len(symbols)} символів, сортування за spread...")
        print("-" * 80)

        update_interval = 5  # Друкувати відсортовані результати кожні 5 тіків
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Оновити останній тік для символу
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Кожні N тіків показувати відсортований підсумок
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Підсумок тіків (відсортовано за spread):")
                print("-" * 80)
                print(f"{'Ранг':<6} {'Символ':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Тіки':<8}")
                print("-" * 80)

                # ✅ Розрахувати spreads і відсортувати
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Сортувати за spread (за зростанням — спершу найвужчий)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Показати відсортовані результати
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Для 4-значних пар
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Усього отримано тіків: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Кілька одночасних потоків

### Приклад: запуск кількох потоків одночасно

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Одночасний запуск кількох методів стримінгу.
    Показує належне керування кількома потоками.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Одна подія скасування для ВСІХ потоків
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Моніторинг тікових даних"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Моніторинг торгових подій"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Отримано подію: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Моніторинг прибутку позицій"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] оновлено позицій: {total_positions}")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Автоматична зупинка після заданого часу"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Автоматична зупинка через {duration} секунд...")
        cancel_event.set()

    try:
        print("Запуск кількох одночасних потоків...")
        print("-" * 60)

        # ✅ Запустити всі потоки одночасно
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Зупинити всі через 30 секунд
        )

    finally:
        # ✅ Переконатися, що подію скасування встановлено
        cancel_event.set()

        # ✅ Дочекатися очищення всіх потоків
        await asyncio.sleep(0.5)

        # ✅ Відключитися (закриває канал)
        try:
            await account.disconnect()
            print("[DONE] Усі потоки коректно зупинено")
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Нотатки з архітектури

### Як працює стримінг Python у MT5Account

**🔑 Критичне розуміння:**

**УСІ методи стримінгу** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) всередині використовують **той самий прихований механізм**: `execute_stream_with_reconnect`.

Ось чому:
- Поведінка циклу while стосується **ВСІХ** операцій стримінгу
- Механізм `cancellation_event` потрібен для **ВСІХ** методів стримінгу
- Правила очищення ресурсів **однакові** для всіх операцій стримінгу

**Користувачі не бачать цього напряму** — коли ви викликаєте `account.on_symbol_tick()`, всередині викликається `execute_stream_with_reconnect`, що містить нескінченний цикл перепідключення.

**Потік даних:**

```
Код користувача (цикл async for)
    ↓
Асинхронний генератор (віддає дані)
    ↓
execute_stream_with_reconnect (фонова асинхронна задача)
    ↓
gRPC ClientStream
    ↓
Мережа (до терміналу MT5)
```

**Поширення скасування:**
```
Код користувача → cancellation_event → асинхронний генератор → gRPC-виклик → Мережа
```

**Коли ви встановлюєте cancellation_event:**

1. Користувач викликає `cancel_event.set()` у своєму коді
2. Цикл while перевіряє умову на наступній ітерації:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Після .set() → обидві умови False → цикл ЗУПИНЯЄТЬСЯ
   ```
3. Поточна ітерація завершується (async for віддає останні дані)
4. Виконується блок `finally` → `stream.cancel()` закриває gRPC-потік ✅
5. Цикл переривається (нові потоки не створюються)
6. Мережеве з'єднання закривається
7. Ресурси звільнено ✅

**Ключова думка:** цикл while перевіряє `cancellation_event.is_set()` **на кожній ітерації**. Виклик `.set()` змушує цикл завершитися після закінчення поточного потоку.

### Механізм очищення MT5Account

⚠️ **Важливо:** цей механізм є **внутрішнім для ВСІХ методів стримінгу**. Коли ви викликаєте будь-який метод стримінгу (`on_symbol_tick`, `on_trade` тощо), насправді ви за лаштунками використовуєте `execute_stream_with_reconnect`.

Метод `execute_stream_with_reconnect` має вбудовану логіку перепідключення з автоматичним очищенням потоку:

```python
# У MT5Account (реальна структура)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ КРИТИЧНО: нескінченний цикл перепідключення
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Віддати дані користувачу
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Мережева помилка → спроба перепідключення
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ ЗАВЖДИ закриває поточний gRPC-потік

        # Логіка перепідключення
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Цикл продовжується → створює НОВИЙ потік
        else:
            break  # Вихід лише тут
```

**Що це означає:**

✅ **Що він РОБИТЬ:**
- Автоматично закриває поточний gRPC-потік (у блоці `finally`)
- Обробляє мережеві помилки з автоматичним перепідключенням
- Очищає ресурси для кожного окремого потоку

⚠️ **Чого він НЕ робить:**
- **Не зупиняє цикл перепідключення** без `cancellation_event`
- **Не запобігає створенню** нових потоків

**Критичне розуміння:**

```python
# ❌ БЕЗ cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Немає cancellation_event!
    if count >= 10:
        break  # Користувач робить break → поточний потік закривається ✅
                # АЛЕ цикл while продовжується → створює НОВИЙ потік ❌
                # → ВИТІК: осиротілий потік продовжує працювати

# ✅ З cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Зупиняє цикл while ✅
        break               # Поточний потік закривається ✅
                            # → ЧИСТО: нові потоки не створюються
```

**Підсумок:**

- ✅ `stream.cancel()` очищає **поточний** потік
- ❌ **Лише** `cancellation_event.set()` зупиняє **цикл while перепідключення**
- 🔑 **Як це працює**: `while cancellation_event is None or not cancellation_event.is_set()` перевіряє на кожній ітерації
- 🔴 **Без cancellation_event** → умова while завжди True → цикл працює вічно → **ВИТІК**
- 🔴 **З cancellation_event, але без .set()** → умова while залишається True → цикл працює вічно → **ВИТІК**
- ✅ **З cancellation_event.set()** → умова while стає False → цикл зупиняється → **ЧИСТО**
- ✅ **Ви МАЄТЕ викликати `disconnect()`**, щоб звільнити gRPC-з'єднання (воно закриває канал)

---

## Рекомендації

### ✅ РОБІТЬ:

1. **Завжди використовуйте `cancellation_event`** з методами стримінгу
2. **Завжди викликайте `cancel_event.set()`** перед виходом
3. **Завжди використовуйте блоки `try/finally`** для очищення
4. **Завжди чекайте 0.5-1.0 секунди** після встановлення cancellation_event
5. **Завжди відключайтеся** у блоці finally: `await account.disconnect()`
6. **Використовуйте `asyncio.wait_for()`** для автоматичних тайм-аутів
7. **Використовуйте `asyncio.gather()`** для одночасного запуску кількох потоків

### ❌ НЕ РОБІТЬ:

1. **Ніколи не починайте стримінг без cancellation_event**
2. **Ніколи не виходьте з циклу через break без встановлення cancellation_event**
3. **Ніколи не забувайте блок finally** з кодом очищення
4. **Ніколи не пропускайте період очікування** після скасування
5. **Ніколи не залишайте канал відкритим** після стримінгу
6. **Ніколи не ігноруйте винятки** від потоків

---

## Усунення несправностей і витоки асинхронних задач

### Перевірка на витоки задач

```python
import asyncio

async def check_task_leaks():
    # Перед стримінгом
    before = len(asyncio.all_tasks())
    print(f"Задач до: {before}")

    # Ваш код стримінгу тут...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Попередження при відключенні: {e}")

    # Після стримінгу (трохи зачекайте на очищення)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Задач після: {after}")
    print(f"Витекло задач: {after - before}")
    # Має бути 0-1 за правильного очищення

asyncio.run(check_task_leaks())
```

### Налагодження незавершених задач

```python
import asyncio

async def debug_pending_tasks():
    # Отримати всі задачі
    tasks = asyncio.all_tasks()

    print(f"Усього незавершених задач: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Задача {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Готово: {task.done()}")
        if not task.done():
            print(f"  ⚠️  ВСЕ ЩЕ ПРАЦЮЄ!")
        print()
```

### Поширені патерни витоків

1. **Невикористання cancellation_event:**
   ```python
   # ❌ Витік: потік ніколи не зупиняється
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Забули параметр cancellation_event
       pass
   ```

2. **Невстановлення cancellation_event:**
   ```python
   # ❌ Витік: потік продовжує працювати після break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Забули cancel_event.set()
   ```

3. **Незакриття каналу:**
   ```python
   # ❌ Витік: з'єднання залишається відкритим
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Забули await account.disconnect()
   ```

---

## Див. також

* **[Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)** — повна документація методів стримінгу
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** — довідник зі стримінгу тіків
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** — довідник торгових подій
* **[Python asyncio documentation](https://docs.python.org/3/library/asyncio.html)** — офіційний посібник з asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** — офіційний посібник з gRPC для Python

---

**Пам'ятайте:** потоки — це потужні інструменти для ринкових даних у реальному часі, але вони потребують належного керування життєвим циклом. Опануйте cancellation_event, завжди очищайте у блоках finally, і ваш код стримінгу буде надійним і без витоків. Вдалого стримінгу! 🚀
