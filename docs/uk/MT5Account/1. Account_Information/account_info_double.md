# Отримання властивостей рахунку типу double

> **Запит:** конкретна властивість рахунку типу double з терміналу **MT5** за ідентифікатором властивості.

**Інформація про API:**

* **API низького рівня:** `MT5Account.account_info_double(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.AccountInformation`
* **Визначення Proto:** `AccountInfoDouble` (визначено в `mt5-term-api-account-information.proto`)

### RPC

* **Сервіс:** `mt5_term_api.AccountInformation`
* **Метод:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Клієнт низького рівня (згенерований):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати конкретну властивість рахунку типу double за ID (баланс, equity, маржа тощо).
* **Навіщо це потрібно.** Отримати окремі метрики рахунку без завантаження всіх даних. Корисно для точкових перевірок.
* **Коли використовувати.** Використовуйте `account_summary()` для кількох властивостей. Використовуйте цей метод для запитів однієї властивості.

---

## 🎯 Призначення

Використовуйте його для запиту конкретних числових властивостей рахунку:

* Перевірити баланс рахунку перед торгівлею
* Відстежувати використання маржі та рівень маржі
* Перевірити наявність вільної маржі
* Відстежувати плаваючий прибуток/збиток
* Відстежувати рівні margin call та stop out

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [account_info_double - Як це працює](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Сигнатура методу

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Повідомлення запиту:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Повідомлення відповіді:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                               | Опис                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Ідентифікатор властивості, що вказує, яку властивість отримати |
| `deadline`    | `datetime` (optional)             | Крайній термін для виклику gRPC (дата й час UTC)        |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції                           |

**Варіанти крайнього терміну:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. З крайнім терміном (рекомендовано)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. З подією скасування
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Пізніше: cancel_event.set()

# 3. Без крайнього терміну (використовує типовий тайм-аут, якщо налаштовано)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Вихідні дані

| Поле              | Тип       | Тип Python  | Опис                                             |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Значення запитаної властивості рахунку           |

**Повертане значення:** Метод безпосередньо повертає `float` (витягнуто з `AccountInfoDoubleData.requested_value`).

---

## 🧱 Пов'язані enum (з proto)

> **💡 Примітка:** У таблицях показано спрощені імена констант для зручності читання.
> У коді Python можна використовувати як повну, так і скорочену форму:
>
> **Повний формат:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Скорочений формат:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Обидві форми допустимі в Python protobuf. Ми рекомендуємо **скорочений формат** для простоти.

### `AccountInfoDoublePropertyType`

Визначено в `mt5-term-api-account-information.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Баланс рахунку у валюті депозиту |
| `ACCOUNT_CREDIT` | 1 | Кредит рахунку у валюті депозиту |
| `ACCOUNT_PROFIT` | 2 | Поточний прибуток рахунку у валюті депозиту |
| `ACCOUNT_EQUITY` | 3 | Equity рахунку у валюті депозиту |
| `ACCOUNT_MARGIN` | 4 | Використана маржа рахунку у валюті депозиту |
| `ACCOUNT_MARGIN_FREE` | 5 | Вільна маржа рахунку у валюті депозиту |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Рівень маржі рахунку у відсотках |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Рівень margin call (у % або валюті депозиту) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Рівень stop out маржі (у % або валюті депозиту) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Початкова маржа (зарезервована для відкладених ордерів) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Підтримувальна маржа (зарезервований мінімальний equity) |
| `ACCOUNT_ASSETS` | 11 | Поточні активи рахунку |
| `ACCOUNT_LIABILITIES` | 12 | Поточні зобов'язання рахунку |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Поточна сума заблокованої комісії |

**Використання в Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Доступ до констант безпосередньо
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# або використовуйте повне ім'я enum
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** Якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Типи властивостей:** Рівні margin call та stop out можуть бути у відсотках або валюті депозиту залежно від налаштувань рахунку.
* **Потокобезпека:** Усі асинхронні методи безпечно викликати одночасно з кількох завдань asyncio.

---

## 🔗 Приклади використання

### 1) Отримати баланс рахунку

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Створити екземпляр рахунку
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Спочатку підключитися
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Встановити крайній термін
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Отримати баланс
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Баланс рахунку: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Отримати поточний equity

```python
async def get_equity(account: MT5Account) -> float:
    """Отримати поточний equity рахунку"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Використання:
equity = await get_equity(account)
print(f"Поточний Equity: ${equity:.2f}")
```

### 3) Перевірити рівень маржі перед торгівлею

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Перевіряє, чи рівень маржі вище мінімального порогу.

    Аргументи:
        account: екземпляр MT5Account
        min_level: Мінімальний необхідний рівень маржі (%)

    Повертає:
        True, якщо рівень маржі достатній

    Викидає:
        ValueError: Якщо рівень маржі нижче мінімуму
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Рівень маржі: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Рівень маржі {margin_level:.2f}% нижче мінімуму {min_level:.2f}%"
        )

    return True

# Використання:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Безпечно торгувати")
except ValueError as e:
    print(f"[ERROR] Неможливо торгувати: {e}")
```

### 4) Отримати вільну маржу

```python
async def get_free_margin(account: MT5Account) -> float:
    """Отримати доступну вільну маржу"""
    # Без крайнього терміну - використовує типовий тайм-аут
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Використання:
free_margin = await get_free_margin(account)
print(f"Вільна маржа: ${free_margin:.2f}")
```

### 5) Моніторинг плаваючого прибутку/збитку

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Моніторинг плаваючого P/L кожні N секунд"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Плаваючий P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Помилка: {e}")

        await asyncio.sleep(interval)

# Використання:
# await monitor_profit(account, interval=5.0)  # Оновлювати кожні 5 секунд
```

### 6) Перевірити кілька властивостей послідовно

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Отримати повну інформацію про маржу"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Отримати використану маржу
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Отримати вільну маржу
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Отримати рівень маржі
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Використання:
info = await get_margin_info(account)
print(f"Інформація про маржу:")
print(f"  Використано: ${info.used_margin:.2f}")
print(f"  Вільно: ${info.free_margin:.2f}")
print(f"  Рівень: {info.margin_level:.2f}%")

# Примітка: Для кращої продуктивності використовуйте account_summary()
# щоб отримати всі властивості за один виклик
```

### 7) З подією скасування

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Отримати баланс з підтримкою скасування"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Операцію скасовано")
        raise

# Використання:
cancel_event = asyncio.Event()

# Запустити операцію
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Скасувати через 1 секунду
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Скасовано користувачем")
```

---

## 🔧 Поширені шаблони

### Безпечна перевірка торгівлі

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Перевіряє, чи має рахунок достатньо вільної маржі для торгівлі.

    Аргументи:
        account: екземпляр MT5Account
        required_margin: Необхідна маржа для операції

    Повертає:
        True, якщо доступно достатньо маржі
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Недостатньо маржі: потрібно ${required_margin:.2f}, є ${free_margin:.2f}")
        return False

    print(f"[OK] Достатньо маржі: доступно ${free_margin:.2f}")
    return True
```

### Система попередження про рівень маржі

```python
async def check_margin_warning(account: MT5Account):
    """Перевірити рівень маржі та попередити, якщо занадто низький"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Рівень маржі {level:.2f}% - Stop out неминучий!")
    elif level < 200:
        print(f"[WARNING] Рівень маржі {level:.2f}% - Зона margin call")
    elif level < 500:
        print(f"[CAUTION] Рівень маржі {level:.2f}% - Уважно стежте")
    else:
        print(f"[OK] Рівень маржі {level:.2f}%")
```

### Перевірка стану рахунку

```python
async def check_account_health(account: MT5Account):
    """Повна перевірка стану рахунку"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Отримати всі критичні метрики
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Звіт про стан рахунку:")
    print(f"  Баланс: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  Плаваючий P/L: ${profit:+.2f}")
    print(f"  Рівень маржі: {margin_level:.2f}%")

    # Оцінка стану
    if margin_level > 500 and equity >= balance:
        print("  Статус: [HEALTHY]")
    elif margin_level > 200:
        print("  Статус: [MODERATE]")
    else:
        print("  Статус: [RISKY]")
```

---

## 📚 Дивіться також

* [account_summary](./account_summary.md) - Отримати всі властивості рахунку за один виклик (РЕКОМЕНДОВАНО)
* [account_info_integer](./account_info_integer.md) - Отримати конкретні цілі властивості рахунку
* [account_info_string](./account_info_string.md) - Отримати конкретні рядкові властивості рахунку
