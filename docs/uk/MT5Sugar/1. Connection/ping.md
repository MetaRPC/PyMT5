# Ping сервера MT5 (`ping`)

> **Метод Sugar:** Перевіряє чутливість сервера легким запитом.

**Інформація про API:**

* **Метод:** `sugar.ping(timeout: float = 5.0)`
* **Повертає:** `True`, якщо сервер відповідає, інакше `False`
* **Шар:** ВИСОКИЙ (MT5Sugar)

---

## Сигнатура методу

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Ні | `5.0` | Таймаут у секундах для спроби ping |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `bool` | `True`, якщо сервер відповідає в межах таймауту, інакше `False` |

---

## 🏛️ Основне

**Що він робить:**

- Надсилає легкий запит до сервера MT5
- Очікує на відповідь протягом періоду таймауту
- Перевіряє фактичний стан сервера (а не лише стан каналу)
- Повертає False при таймауті або будь-якій помилці

**Ключова поведінка:**

- Використовує get_symbols_total() як запит ping
- Таймаут за замовчуванням 5 секунд
- Перехоплює TimeoutError та всі винятки
- Не змінює жодного стану

---

## ⚡ Під капотом

```
MT5Sugar.ping()
    ↓ обгортає в asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ викликає
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ Термінал MT5
```

**Ланцюжок викликів:**

1. Sugar обгортає запит у контекст asyncio.timeout
2. Викликає Service.get_symbols_total() з selected_only=True
3. Сервіс пересилає виклик до Account.symbols_total()
4. Рахунок надсилає gRPC-запит до термінала
5. Якщо відповідь надійшла в межах таймауту, повертає True
6. При таймауті або винятку повертає False

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Коли використовувати

**Використовуйте `ping()`, коли:**

- Перевіряєте фактичну чутливість сервера
- Перевіряєте з'єднання після таймауту
- Виконуєте перевірки стану в системах моніторингу
- Перед критичними операціями

**Не використовуйте, коли:**

- Потрібен лише стан каналу (використовуйте `is_connected()`)
- Виконуєте звичайні операції (ping перед цим не потрібен)
- Потрібні високочастотні перевірки (надто велике навантаження)

---

## 🔗 Приклади

### Приклад 1: Базовий ping сервера

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping сервера
    responsive = await sugar.ping()

    if responsive:
        print("Сервер відповідає")
    else:
        print("Сервер не відповідає")

# Вивід:
# Сервер відповідає
```

### Приклад 2: Ping із власним таймаутом

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Швидкий ping із таймаутом 2 секунди
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Сервер відповів менш ніж за 2 секунди")
    else:
        print("Сервер повільний або не відповідає")
```

### Приклад 3: Монітор стану з'єднання

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Перевірити і канал, і сервер
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Стан: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Стан: ЗБІЙ ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Перепідключення...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Поширені помилки

**Помилка 1: Використання перед кожною операцією**
```python
# ПОГАНО: ping перед кожною операцією
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Надто велике навантаження!
```

**Рішення:** Робіть ping періодично, а не перед кожною операцією
```python
# Ping один раз на старті
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Потім виконуйте операції без ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**Помилка 2: Надто короткий таймаут**
```python
# ПОМИЛКА: таймаут 0.1 секунди надто короткий
responsive = await sugar.ping(timeout=0.1)
# Може дати збій навіть за гарного з'єднання
```

**Рішення:** Використовуйте розумний таймаут (2-5 секунд)
```python
# Дайте достатньо часу на мережевий цикл туди-назад
responsive = await sugar.ping(timeout=3.0)
```

**Помилка 3: Відсутність обробки результату False**
```python
# Жодної дії, коли ping дає збій
if not await sugar.ping():
    pass  # Що тепер?
```

**Рішення:** Реалізуйте логіку відновлення
```python
if not await sugar.ping():
    print("Ping дав збій - спроба перепідключення")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Перепідключення дало збій: {e}")
```

---

## Поради

**Порада 1: Поєднуйте з is_connected для повної перевірки**

```python
# Повна перевірка з'єднання
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Швидка перевірка каналу
    server_ok = await sugar.ping()     # Фактична перевірка сервера

    return channel_ok and server_ok

# Використовуйте перед критичними операціями
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Порада 2: Використовуйте прогресивні таймаути**
```python
# Спробувати спершу швидкий ping, потім довший
async def smart_ping(sugar):
    # Швидка спроба (1 секунда)
    if await sugar.ping(timeout=1.0):
        return True

    # Повільніша спроба (5 секунд)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Порада 3: Журналюйте затримку ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: таймаут")

    return responsive
```

---

## 📚 Див. також

- [is_connected](is_connected.md) - Перевірка стану каналу
- [quick_connect](quick_connect.md) - Підключення до кластера MT5
