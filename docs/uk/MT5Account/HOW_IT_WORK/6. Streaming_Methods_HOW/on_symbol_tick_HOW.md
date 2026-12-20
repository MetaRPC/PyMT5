## on_symbol_tick — Як це працює

---

## 📌 Огляд

`on_symbol_tick()` — це низькорівневий потоковий метод, призначений для отримання **необроблених даних tick у реальному часі** для одного або кількох символів.

Метод надає доступ до кожного ринкового tick (bid / ask), але **не виконує жодних обчислень і не зберігає стан**. Усі похідні метрики, аналітика й торгова логіка реалізуються виключно на боці користувача.

У цьому прикладі потік tick використовується для **збору статистики Bid-Ask spread** за фіксований проміжок часу.

---

## Сигнатура методу

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Ключові особливості:

* асинхронний потоковий метод (`async for`)
* повертає потік оновлень tick
* не має вбудованого механізму зупинки
* час життя повністю контролюється користувачем

---

## 🧩 Приклад коду — Відстеження статистики Bid-Ask spread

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

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Статистика spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Отримано ticks: {len(values)}")
            print(f"  Середній spread: {avg_spread * 10000:.1f} pips")
            print(f"  Мінімальний spread: {min(values) * 10000:.1f} pips")
            print(f"  Максимальний spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Детальне пояснення

---

### 1️⃣ Підготовка сховища даних

```python
spreads = defaultdict(list)
```

Створюється структура для накопичення даних користувача:

* ключ — назва торгового символу
* значення — список записаних значень spread

Метод `on_symbol_tick()` **не агрегує й не зберігає історію**, тому вся статистика збирається вручну.

---

### 2️⃣ Керування часом життя потоку

```python
cancel_event = asyncio.Event()
```

Потік не має вбудованого механізму завершення.

Час життя потоку повністю контролюється користувачем через `cancellation_event`.

---

### 3️⃣ Завершення за асинхронним таймером

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Допоміжна корутина:

* виконується паралельно з обробкою tick
* очікує заданий інтервал часу
* коректно завершує потік без винятків

---

### 4️⃣ Підписка на потік tick

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

На цьому етапі:

* створюється підписка для вказаних символів
* сервер починає надсилати оновлення tick
* кожна ітерація циклу відповідає одному ринковому tick

Метод повертає **потік подій**, а не стан ринку.

---

### 5️⃣ Обробка tick на боці користувача

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Саме тут виконується вся бізнес-логіка:

* обчислення похідних значень
* агрегація даних
* підготовка аналітики

API в цьому процесі виступає виключно як джерело даних.

---

### 6️⃣ Завершення потоку й подальша обробка

Після встановлення `cancel_event`:

* потік даних коректно завершується
* код користувача переходить до аналізу
* виконуються всі потрібні обчислення

---

### 7️⃣ Подальша обробка й виведення статистики

```python
print("\n=== Статистика spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Отримано ticks: {len(values)}")
    print(f"  Середній spread: {avg_spread * 10000:.1f} pips")
    print(f"  Мінімальний spread: {min(values) * 10000:.1f} pips")
    print(f"  Максимальний spread: {max(values) * 10000:.1f} pips")
```

На цьому етапі потік уже завершено, і код працює **виключно з накопиченими даними**.

Тут виконується:

* перебір усіх символів, для яких було отримано tick
* аналіз зібраних значень spread
* обчислення агрегованих метрик

---

#### Кількість отриманих tick

```python
len(values)
```

Показує:

* скільки ринкових подій було отримано
* фактичну щільність потоку
* непряму оцінку ліквідності символу за вибраний період

---

#### Середній spread

```python
avg_spread = sum(values) / len(values)
```

Середнє значення обчислюється **після завершення потоку**:

* API не надає готових агрегатів
* обчислення виконуються на боці користувача
* формулу можна змінити під будь-які вимоги

Перетворення на pips:

```python
avg_spread * 10000
```

— це користувацька домовленість, а не частина API.

---

#### Мінімальний і максимальний spread

```python
min(values)
max(values)
```

Дозволяє:

* оцінити діапазон коливань spread
* виявити екстремальні значення
* порівняти поведінку різних символів

---

## Підсумкова модель відповідальності

**`on_symbol_tick()`**:

* доставляє необроблені ринкові події
* не інтерпретує дані
* не керує часом життя
* не зберігає історію

**Код користувача**:

* керує підпискою
* визначає тривалість обробки
* обчислює метрики
* будує аналітику або стратегії

---

## Підсумок

Цей приклад ілюструє патерн потокового передавання необроблених даних:

**підписатися → отримувати необроблені tick → накопичувати дані → обчислювати статистику**

Ключові моменти:

* `on_symbol_tick()` доставляє необроблені ринкові tick (bid/ask), а не похідні метрики
* кожен tick — це атомарна ринкова подія
* код користувача відповідає за:
  * зберігання історії tick
  * обчислення похідних значень (spread, середні, min/max)
  * визначення часу життя потоку
  * подальшу обробку накопичених даних

API виступає суто як джерело даних, тоді як уся аналітика, агрегація та інтерпретація повністю залишаються на боці користувача.
