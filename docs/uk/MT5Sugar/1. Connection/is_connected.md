# Перевірка стану з'єднання (`is_connected`)

> **Метод Sugar:** Перевіряє, чи активне gRPC-з'єднання із сервером MT5.

**Інформація про API:**

* **Метод:** `sugar.is_connected()`
* **Повертає:** `True`, якщо підключено, інакше `False`
* **Шар:** ВИСОКИЙ (MT5Sugar)
* **Тип:** Синхронний метод (без async/await)

---

## Сигнатура методу

```python
def is_connected(self) -> bool
```

---

## 🔽 Вхідні параметри

Немає

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `bool` | `True`, якщо gRPC-канал у стані READY або IDLE, інакше `False` |

---

## 🏛️ Основне

**Що він робить:**

- Перевіряє стан підключення gRPC-каналу
- Повертає True для станів READY або IDLE
- Повертає False, якщо канал недоступний або в стані помилки
- Не намагається підключитися (неблокуюча перевірка)

**Ключова поведінка:**

- Синхронний метод (await не потрібен)
- Безпечно викликати будь-коли (перехоплює винятки)
- Не змінює стан з'єднання
- Повертає False за будь-якого винятку

---

## ⚡ Під капотом

```
MT5Sugar.is_connected()
    ↓ звертається до
MT5Service.get_account()
    ↓ перевіряє стан каналу
grpc.Channel.get_state(try_to_connect=False)
    ↓ повертає
ChannelConnectivity enum (READY/IDLE/...)
```

**Ланцюжок викликів:**

1. Sugar звертається до базового MT5Account із сервісу
2. Перевіряє, чи має рахунок атрибут channel
3. Викликає channel.get_state() з try_to_connect=False
4. Порівнює стан із READY або IDLE
5. Повертає True, якщо підключено, інакше False
6. Перехоплює всі винятки та повертає False

**Пов'язані файли:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Коли використовувати

**Використовуйте `is_connected()`, коли:**

- Перевіряєте з'єднання перед операціями
- Реалізуєте моніторинг стану з'єднання
- Перевіряєте стан перед критичними операціями
- Будуєте логіку повторного підключення

**Не використовуйте, коли:**

- Хочете пінгувати сервер (використовуйте `ping()`)
- Потрібно перевірити фактичну чутливість сервера
- Хочете встановити з'єднання (використовуйте quick_connect())

---

## 🔗 Приклади

### Приклад 1: Базова перевірка з'єднання

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Створення екземпляра MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Перевірка з'єднання (await не потрібен - синхронно)
if sugar.is_connected():
    print("Підключено до сервера MT5")
else:
    print("Не підключено")

# Вивід:
# Підключено до сервера MT5
```

### Приклад 2: Умовні операції

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Спочатку підключитися
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Перевірка перед операцією
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Баланс: ${balance}")
    else:
        print("Не вдається отримати баланс - немає з'єднання")
```

### Приклад 3: Цикл моніторингу з'єднання

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Моніторинг з'єднання кожні 10 секунд
    while True:
        if sugar.is_connected():
            print("З'єднання в нормі")
        else:
            print("З'єднання втрачено - перепідключення...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Поширені помилки

**Помилка 1: Плутанина з ping**
```python
# is_connected() перевіряє лише стан каналу, а не стан сервера
if sugar.is_connected():
    # Канал відкритий, але сервер може не відповідати
    pass
```

**Рішення:** Використовуйте ping() для фактичної перевірки стану сервера
```python
# Перевірити стан каналу
channel_ok = sugar.is_connected()

# Перевірити чутливість сервера
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Повністю підключено та відповідає")
```

**Помилка 2: Використання await (метод синхронний)**
```python
# ПОМИЛКА: is_connected() НЕ асинхронний
connected = await sugar.is_connected()  # SyntaxError
```

**Рішення:** Викликайте без await
```python
# Правильно: синхронний виклик
connected = sugar.is_connected()
```

**Помилка 3: Припущення, що False означає остаточну відмову**
```python
if not sugar.is_connected():
    print("З'єднання втрачено остаточно")
    # Не обов'язково так - можливо, ще триває ініціалізація
```

**Рішення:** Поєднуйте з логікою повторних спроб
```python
if not sugar.is_connected():
    print("Немає з'єднання - спроба підключитися")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Поради

**Порада 1: Швидка попередня перевірка**
```python
# Перевірка перед критичними операціями
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Продовжити операції
balance = await sugar.get_balance()
```

**Порада 2: Використання в assertion для налагодження**
```python
# Переконатися в наявності з'єднання в тестах
assert sugar.is_connected(), "Повинно бути з'єднання перед тестом"

# Запустити тестові операції
await sugar.buy_market(volume=0.01)
```

**Порада 3: Журналювання змін стану з'єднання**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("З'єднання відновлено")
        else:
            print("З'єднання втрачено")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Див. також

- [ping](ping.md) - Перевірка чутливості сервера
- [quick_connect](quick_connect.md) - Підключення до кластера MT5
