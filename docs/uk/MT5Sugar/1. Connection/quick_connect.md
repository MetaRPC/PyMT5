# Швидке підключення до кластера MT5 (`quick_connect`)

> **Метод Sugar:** Найпростіший спосіб підключитися до сервера MT5 за назвою кластера.

**Інформація про API:**

* **Метод:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Повертає:** None (кидає виняток у разі збою)
* **Шар:** ВИСОКИЙ (MT5Sugar)

---

## Сигнатура методу

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Так | - | Ідентифікатор кластера MT5 (напр., "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Ні | `30` | Секунди очікування готовності термінала |
| `**kwargs` | - | Ні | - | Зарезервовано для сумісних із майбутніми версіями опцій підключення |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `None` | Нічого не повертає в разі успіху, кидає виняток у разі збою |

**Кидає:**

- `RuntimeError`, якщо облікові дані недоступні в MT5Account
- `Exception`, якщо підключення до кластера не вдалося

---

## 🏛️ Основне

**Що він робить:**

- Підключається до сервера MT5 за назвою кластера
- Використовує облікові дані з MT5Account
- Перевіряє з'єднання з терміналом
- Чекає до 30 секунд готовності термінала
- Оновлює GUID сесії із сервера

**Ключова поведінка:**

- Найпростіший метод підключення (лише назва кластера)
- Внутрішньо використовує connect_by_server_name
- Блокує до готовності термінала або таймауту
- Ідеально підходить для перепідключення чи зміни рахунків

---

## ⚡ Під капотом

```
MT5Sugar.quick_connect()
    ↓ перевіряє облікові дані
    ↓ викликає
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ Термінал MT5
    ↓ чекає готовності термінала (таймаут 30 с)
    ↓ оновлює GUID сесії
```

**Ланцюжок викликів:**

1. Sugar звертається до базового MT5Account
2. Перевіряє наявність атрибутів user та password
3. Викликає Account.connect_by_server_name() з назвою кластера
4. Рахунок надсилає gRPC-запит ConnectEx до термінала
5. Термінал перевіряє облікові дані та підключається
6. Чекає на terminal_is_alive з таймаутом 30 секунд
7. Оновлює GUID сесії з відповіді сервера
8. Повертається в разі успіху або кидає виняток

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Коли використовувати

**Використовуйте `quick_connect()`, коли:**

- Перше підключення до сервера MT5
- Перепідключення після розриву
- Перемикання між кластерами demo/live
- Просте підключення без складного налаштування

**Не використовуйте, коли:**

- Потрібні власні параметри підключення
- Не знаєте назви кластера
- Хочете неблокуюче підключення

---

## 🔗 Приклади

### Приклад 1: Базове підключення

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Створення рахунку з обліковими даними
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Підключення до demo-кластера FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Підключення встановлено успішно")

    # Перевірка з'єднання
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Баланс: ${balance}")
```

### Приклад 2: Підключення із власним таймаутом

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Дозволити до 60 секунд на готовність термінала
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Підключено")
```

### Приклад 3: Автоматичне перепідключення у разі збою

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Спроба підключення {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Підключення встановлено успішно")
            break

        except Exception as e:
            print(f"Спроба {attempt} дала збій: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 секунд
                print(f"Повторна спроба через {wait_time} секунд...")
                await asyncio.sleep(wait_time)
            else:
                print("Усі спроби підключення дали збій")
                raise

    # Перевірка з'єднання
    if await sugar.ping():
        print("Сервер відповідає")
```

---

## Поширені помилки

**Помилка 1: Неправильна назва кластера**
```python
# ПОМИЛКА: назва кластера не існує або є друкарська помилка
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Неправильний дефіс
except Exception as e:
    print(e)  # Підключення не вдалося
```

**Рішення:** Використовуйте точну назву кластера від брокера
```python
# Візьміть назву кластера з документації вашого брокера
await sugar.quick_connect("FxPro-MT5 Demo")  # Правильно
```

**Помилка 2: Облікові дані не задано**
```python
# ПОМИЛКА: MT5Account створено без облікових даних
account = MT5Account(id_=uuid4())  # Без user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Рішення:** Завжди використовуйте create() з обліковими даними
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Помилка 3: Відсутність обробки збою підключення**

```python
# Без обробки помилок
await sugar.quick_connect("FxPro-MT5 Demo")
# Якщо станеться збій, програма аварійно завершиться
```

**Рішення:** Оберніть у try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Підключено")
except Exception as e:
    print(f"Підключення не вдалося: {e}")
    # Обробіть коректно
```

---

## Поради

**Порада 1: Зберігайте назву кластера в конфігурації**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Порада 2: Перевіряйте з'єднання після підключення**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Перевірити і канал, і сервер
assert sugar.is_connected(), "Канал не підключено"
assert await sugar.ping(), "Сервер не відповідає"

print("Повністю підключено та перевірено")
```

**Порада 3: Перемикання між demo та live**
```python
# Підключення до demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Торгівля на DEMO")

# Пізніше: перемикання на live (якщо використовується інший рахунок)
# Примітка: Потрібно створити новий MT5Account з обліковими даними live
# quick_connect() використовує наявні облікові дані
```

**Порада 4: Використовуйте контекст для автоматичного прибирання**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Виконати торгові операції
        balance = await sugar.get_balance()
        print(f"Баланс: ${balance}")

    finally:
        # Прибирання за потреби
        print("Сесію завершено")
```

---

## 📚 Див. також

- [is_connected](is_connected.md) - Перевірка стану з'єднання
- [ping](ping.md) - Перевірка чутливості сервера
