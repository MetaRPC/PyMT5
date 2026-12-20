# Отримання загальної кількості відкритих позицій

> **Запит:** загальна кількість поточно відкритих позицій на торговому рахунку.

**Інформація про API:**

* **Низькорівневий API:** `MT5Account.positions_total(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.TradeFunctions`
* **Proto-визначення:** `PositionsTotal` (визначено в `mt5-term-api-trade-functions.proto`)
* **Enums у цьому методі:** 0 enums (лише проста кількість)

### RPC

* **Сервіс:** `mt5_term_api.TradeFunctions`
* **Метод:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Низькорівневий клієнт (згенерований):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Лише найнеобхідніше

* **Що це.** Отримати загальну кількість відкритих позицій без отримання детальних даних про позиції.
* **Навіщо це потрібно.** Швидка перевірка відкритих позицій. Корисно для керування ризиками та торгової логіки.
* **Коли використовувати.** Використовуйте, коли вам потрібна лише кількість. Використовуйте `opened_orders()` для повних відомостей про позиції.

---

## 🎯 Призначення

Використовуйте для отримання простої кількості відкритих позицій:

* Перевірити, чи є відкриті позиції
* Відстежувати кількість позицій перед відкриттям нових угод
* Реалізувати ліміти позицій (максимум одночасних позицій)
* Швидка перевірка стану без завантаження повних даних про позиції
* Ефективно - мінімальна передача даних

---

## 📚 Навчальний матеріал

Детальне пояснення рядок за рядком з прикладами дивіться тут:
**-> [positions_total - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Сигнатура методу

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Повідомлення запиту:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Повідомлення відповіді:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                     | Опис                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (необов'язково) | Крайній термін для виклику gRPC (datetime у UTC)     |
| `cancellation_event` | `asyncio.Event` (необов'язково) | Подія для скасування операції               |

**Немає додаткових параметрів** - цей метод повертає лише загальну кількість.

**Опції deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. З deadline (рекомендовано)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. З подією скасування
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Без deadline (використовує тайм-аут за замовчуванням, якщо налаштовано)
result = await account.positions_total()
```

---

## ⬆️ Вивід - `PositionsTotalData`

| Поле              | Тип     | Тип Python  | Опис                                             |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Загальна кількість поточно відкритих позицій      |

**Значення, що повертається:** метод повертає об'єкт `PositionsTotalData` з полем `total_positions`, доступним як атрибут.

**Доступ до кількості:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Відкриті позиції: {count}")
```

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** усі методи `MT5Account` мають вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Тайм-аут за замовчуванням:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Легкий:** цей метод повертає лише кількість - використовуйте `opened_orders()` для отримання повних відомостей про позиції.
* **Потрібне підключення:** перед використанням цього методу потрібно викликати `connect_by_host_port()` або `connect_by_server_name()`.
* **Кількість у реальному часі:** кількість відображає поточний стан на момент виклику.
* **Потокобезпека:** усі асинхронні методи безпечно викликати одночасно з кількох задач asyncio.
* **Обробка UUID:** UUID екземпляра терміналу генерується сервером автоматично, якщо не надано. Для явного контролю (наприклад, у сценаріях стрімінгу) передайте `id_=uuid4()` до конструктора.

---

## 🔗 Приклади використання

### 1) Отримати загальну кількість відкритих позицій

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Створити екземпляр рахунку
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Спершу підключитися
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Встановити deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Отримати загальну кількість позицій
        data = await account.positions_total(deadline=deadline)

        print(f"Усього відкритих позицій: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Перевірити, чи є відкриті позиції

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Перевірити, чи є відкриті позиції.

    Returns:
        True, якщо є відкриті позиції
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] Відкрито {data.total_positions} позицію(ій)")
    else:
        print("[OK] Немає відкритих позицій")

    return has_positions

# Використання:
if await has_open_positions(account):
    print("Рахунок має активні позиції")
else:
    print("Рахунок без відкритих позицій")
```

### 3) Перевірка ліміту позицій

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Перевірити, чи поточна кількість позицій нижче ліміту.

    Args:
        account: екземпляр MT5Account
        max_positions: максимально дозволена кількість відкритих позицій

    Returns:
        True, якщо можна відкрити більше позицій
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Досягнуто ліміту позицій: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Можна відкрити ще {remaining} позицію(ій)")
    return True

# Використання:
if await check_position_limit(account, max_positions=5):
    # Розмістити новий ордер
    pass
else:
    print("Неможливо відкрити нову позицію - досягнуто ліміту")
```

### 4) Відстежувати кількість позицій

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Відстежувати кількість позицій кожні N секунд.

    Args:
        account: екземпляр MT5Account
        interval: інтервал оновлення в секундах
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Позицію відкрито: {count} загалом")
                else:
                    print(f"[-] Позицію закрито: {count} загалом")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Позиції: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Використання:
# await monitor_positions(account, interval=5.0)  # Оновлювати кожні 5 секунд
```

### 5) Перевірка перед торгівлею

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Перевірити, чи може рахунок прийняти нові позиції.

    Args:
        account: екземпляр MT5Account
        max_positions: максимальна кількість дозволених одночасних позицій

    Returns:
        True, якщо торгівля дозволена
    """
    # Отримати кількість позицій
    data = await account.positions_total()
    count = data.total_positions

    # Перевірити ліміт позицій
    if count >= max_positions:
        print(f"[ERROR] Перевищено ліміт позицій: {count}/{max_positions}")
        return False

    print(f"[OK] Поточні позиції: {count}/{max_positions}")
    return True

# Використання:
if await validate_can_trade(account, max_positions=10):
    # Розмістити ордер
    pass
else:
    print("Торгівлю заблоковано - забагато позицій")
```

### 6) Зачекати на закриття позицій

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Чекати, доки всі позиції не будуть закриті.

    Args:
        account: екземпляр MT5Account
        timeout_seconds: максимальний час очікування
        check_interval: як часто перевіряти

    Raises:
        TimeoutError: якщо позиції не закриваються протягом тайм-ауту
    """
    import time
    start_time = time.time()

    print("Очікування закриття всіх позицій...")

    while True:
        # Перевірити тайм-аут
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} позицію(ій) все ще відкрито після {timeout_seconds}s"
            )

        # Отримати кількість позицій
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Усі позиції закрито")
            return

        print(f"[INFO] Очікування... {count} позицію(ій) все ще відкрито")
        await asyncio.sleep(check_interval)

# Використання:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Система сповіщень про кількість позицій

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Сповіщати, коли кількість позицій досягає порогів.

    Args:
        account: екземпляр MT5Account
        warning_threshold: попереджати при цій кількості
        critical_threshold: критично при цій кількості
        interval: інтервал перевірки в секундах
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} позицій - на межі ліміту!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} позицій - наближення до ліміту")
            else:
                print(f"[OK] {count} позицій")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Використання:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Порівняти кількість позицій із цільовою

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Порівняти поточну кількість позицій із цільовою.

    Args:
        account: екземпляр MT5Account
        target_positions: цільова кількість позицій

    Returns:
        Словник із даними порівняння
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Точно на цілі: {current} позицій")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} вище цілі ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} нижче цілі ({current}/{target_positions})")

    return result

# Використання:
result = await compare_with_target(account, target_positions=5)
print(f"Статус: {result['status']}")
```

---

## Поширені патерни

### Швидка перевірка позицій

```python
async def is_flat(account: MT5Account) -> bool:
    """Перевірити, чи рахунок не має відкритих позицій"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Захист ліміту позицій

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Перевірити, чи можна відкрити ще одну позицію"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Перевірка ризиків перед торгівлею

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Комплексна перевірка ризиків перед торгівлею"""
    data = await account.positions_total()

    # Не більше ніж 10 одночасних позицій
    if data.total_positions >= 10:
        print("[ERROR] Забагато відкритих позицій")
        return False

    print(f"[OK] Перевірку ризиків пройдено ({data.total_positions} позицій)")
    return True
```

---

## 📚 Дивіться також

* [opened_orders](./opened_orders.md) - Отримати повні відомості про всі відкриті ордери та позиції
* [opened_orders_tickets](./opened_orders_tickets.md) - Отримати лише ticket ID (легше, ніж opened_orders)
* [positions_history](./positions_history.md) - Отримати історичні закриті позиції
