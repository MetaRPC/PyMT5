# Стрімінг ticks символів у реальному часі

> **Запит:** підписатися на дані ticks у реальному часі для вказаних символів.

**Інформація про API:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.SubscriptionService`
* **Proto-визначення:** `OnSymbolTick` (визначено у `mt5-term-api-subscriptions.proto`)

### RPC

* **Сервіс:** `mt5_term_api.SubscriptionService`
* **Метод:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Низькорівневий клієнт (згенерований):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Лише найважливіше

* **Що це.** Потік цінових ticks у реальному часі для вказаних символів.
* **Навіщо це потрібно.** Відстежувати ціни в реальному часі, реалізувати стратегії на основі ticks, стежити за рухами ринку.
* **Висока частота.** Може генерувати багато оновлень за секунду під час активної торгівлі.

---

## 🎯 Призначення

Використовуйте це, щоб:

* Відстежувати зміни цін символів у реальному часі
* Реалізувати торгові стратегії на основі ticks
* Відстежувати спреди bid/ask у реальному часі
* Створювати дашборди цін у реальному часі
* Негайно виявляти рухи цін
* Збирати дані ticks для аналізу


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Підписується на дані ticks у реальному часі для вказаних символів.

        Yields:
            OnSymbolTickData: Асинхронний потік відповідей з даними ticks.
        """
```

**Повідомлення запиту:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // Список символів для підписки
}
```

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Назви символів для підписки (наприклад, ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування стрімінгу (необов'язково) |

---

## ⬆️ Вихідні дані - Асинхронний генератор

Повертає асинхронний генератор, що видає об'єкти `OnSymbolTickData`.

**Поля `OnSymbolTickData`:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Дані tick (див. нижче)               |
| `terminal_instance_guid_id`   | `str`                     | Ідентифікатор екземпляра термінала   |

**Поля `MrpcSubscriptionMqlTick`:**

| Field         | Type                          | Description                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Назва символу                            |
| `time`        | `google.protobuf.Timestamp`   | Час останнього оновлення ціни            |
| `time_msc`    | `int64`                       | Час останнього оновлення ціни (мілісекунди) |
| `bid`         | `float64`| Поточна ціна Bid                         |
| `ask`         | `float64`| Поточна ціна Ask                         |
| `last`        | `float64`| Ціна останньої угоди (Last)              |
| `volume`      | `uint64` | Обсяг для поточної ціни Last             |
| `volume_real` | `float64`| Обсяг для поточної ціни Last (реальний)  |
| `flags`       | `uint32` | Прапорці tick (індикація buy/sell)       |


---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OnSymbolTick - Як це працює](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи стрімінгу `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_stream_with_reconnect`.
* **Асинхронний генератор:** Метод повертає асинхронний генератор - використовуйте `async for` для споживання даних.
* **Кілька символів:** Ви можете підписатися на кілька символів в одному потоці.
* **Скасування:** Передайте `asyncio.Event` та викликайте `event.set()`, щоб акуратно зупинити потік.
* **Висока частота:** Потоки ticks можуть мати дуже високу частоту - переконайтеся, що ваша обробка ефективна.
* **Управління ресурсами:** Завжди скасовуйте потоки після завершення, щоб звільнити ресурси.
* **Обробка помилок:** Помилки виникають як винятки - обгортайте в try/except для обробки помилок.
* **Обробка UUID:** UUID екземпляра термінала генерується автоматично сервером, якщо не надано. 
  Для явного контролю (наприклад, у сценаріях стрімінгу) передайте `id_=uuid4()` у конструктор.

---

## 🔗 Приклади використання

### 1) Моніторинг ticks EURUSD у реальному часі

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Підписатися на ticks EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Зупинка потоку ticks...")

    finally:
        await account.channel.close()

# Запуск
asyncio.run(monitor_ticks())
```

### 2) Моніторинг кількох символів зі скасуванням

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Створити подію скасування
    cancel_event = asyncio.Event()

    # Зупинити через 30 секунд
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nЗупинка потоку...")

    try:
        # Запустити завдання автоскасування
        cancel_task = asyncio.create_task(auto_cancel())

        # Підписатися на кілька символів
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # для 4-значних пар

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Відстеження статистики спреду bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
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
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Зупинити через 60 секунд
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # Вивести статистику
        print("\n=== Статистика spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Отримано ticks: {len(spread_list)}")
            print(f"  Середній spread: {avg_spread * 10000:.1f} pips")
            print(f"  Мін. spread: {min_spread * 10000:.1f} pips")
            print(f"  Макс. spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Система цінових сповіщень

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Налаштувати цінові сповіщення
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Перевірити верхній поріг
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] bid {symbol} {tick.bid:.5f} "
                          f"ВИЩЕ за {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Перевірити нижній поріг
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] bid {symbol} {tick.bid:.5f} "
                          f"НИЖЧЕ за {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Зупинити, якщо всі сповіщення спрацювали
            if len(triggered) == len(alerts) * 2:
                print("\nУсі сповіщення спрацювали. Зупинка...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Журналювання ticks у реальному часі у CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # Зупинити через 5 хвилин
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Відкрити файл CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Записати в CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"Записано {tick_count} ticks...")
                    csvfile.flush()  # Скинути на диск

        await stop_task
        print(f"\nУсього записано ticks: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Паралельний моніторинг ticks за допомогою завдань

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Обробляти ticks EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Обмежити вивід

async def process_gbpusd_ticks(account):
    """Обробляти ticks GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Обмежити вивід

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

    try:
        # Запустити кілька потоків одночасно
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nЗупинка потоків...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Див. також

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Отримати знімок поточного tick (разово)
* [OnTrade](./on_trade.md) - Транслювати торгові події
* [OnPositionProfit](./on_position_profit.md) - Транслювати оновлення прибутку позицій
