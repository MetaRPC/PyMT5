# Отримання рядкових властивостей рахунку

> **Запит:** конкретна властивість рахунку рядкового типу з терміналу **MT5** за ідентифікатором властивості.

**Інформація про API:**

* **API низького рівня:** `MT5Account.account_info_string(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.AccountInformation`
* **Визначення Proto:** `AccountInfoString` (визначено в `mt5-term-api-account-information.proto`)

### RPC

* **Сервіс:** `mt5_term_api.AccountInformation`
* **Метод:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Клієнт низького рівня (згенерований):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати конкретну властивість рахунку рядкового типу за ID (ім'я, сервер, валюта, компанія).
* **Навіщо це потрібно.** Отримати окремі текстові властивості рахунку без завантаження всіх даних. Корисно для журналювання та конфігурації.
* **Коли використовувати.** Використовуйте `account_summary()` для кількох властивостей. Використовуйте цей метод для запитів однієї властивості.

---

## 🎯 Призначення

Використовуйте його для запиту конкретних рядкових властивостей рахунку:

* Отримати ім'я власника рахунку
* Отримати ім'я торгового сервера
* Отримати валюту рахунку (USD, EUR тощо)
* Отримати ім'я брокера/компанії
* Перевірити з'єднання з сервером
* Журналювати відомості про рахунок

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [account_info_string - Як це працює](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Сигнатура методу

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Повідомлення запиту:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Повідомлення відповіді:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                               | Опис                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Ідентифікатор властивості, що вказує, яку властивість отримати |
| `deadline`    | `datetime` (optional)             | Крайній термін для виклику gRPC (дата й час UTC)        |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції                           |

**Варіанти крайнього терміну:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. З крайнім терміном (рекомендовано)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. З подією скасування
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Без крайнього терміну (використовує типовий тайм-аут, якщо налаштовано)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Вихідні дані

| Поле              | Тип      | Тип Python  | Опис                                             |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Значення запитаної властивості рахунку           |

**Повертане значення:** Метод безпосередньо повертає `str` (витягнуто з `AccountInfoStringData.requested_value`).

---

## 🧱 Пов'язані enum (з proto)

> **Примітка:** У коді Python слід використовувати повний шлях класу enum для типобезпеки та ясності:
>
> **Рекомендовано:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Також допустимо:** `account_info_pb2.ACCOUNT_CURRENCY` (прямий доступ)
>
> Ми рекомендуємо **повний формат** для кращої підтримки IDE та щоб уникнути плутанини між різними типами властивостей.

### `AccountInfoStringPropertyType`

Визначено в `mt5-term-api-account-information.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Ім'я клієнта |
| `ACCOUNT_SERVER` | 1 | Ім'я торгового сервера |
| `ACCOUNT_CURRENCY` | 2 | Валюта рахунку (USD, EUR тощо) |
| `ACCOUNT_COMPANY` | 3 | Ім'я компанії, що обслуговує рахунок |

**Використання в Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Рекомендовано: використовуйте повний шлях класу enum
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Також допустимо: прямий доступ (але менш зрозуміло)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Примітки та поради

* **Віддавайте перевагу account_summary:** Для кількох властивостей використовуйте натомість `account_summary()`, щоб уникнути багатьох циклів обміну.
* **Потрібне з'єднання:** Ви повинні викликати `connect_by_host_port()` або `connect_by_server_name()` перед використанням цього методу.
* **Формат валюти:** Валюта повертається як 3-літерний код (USD, EUR, GBP тощо).

---

## 🔗 Приклади використання

### 1) Отримати валюту рахунку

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

        # Отримати валюту
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Валюта рахунку: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Отримати ім'я власника рахунку

```python
async def get_account_name(account: MT5Account) -> str:
    """Отримати ім'я власника рахунку"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Використання:
name = await get_account_name(account)
print(f"Ім'я рахунку: {name}")
```

### 3) Отримати ім'я торгового сервера

```python
async def get_server_name(account: MT5Account) -> str:
    """Отримати ім'я торгового сервера"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Використання:
server = await get_server_name(account)
print(f"Торговий сервер: {server}")
```

### 4) Отримати ім'я компанії-брокера

```python
async def get_broker_name(account: MT5Account) -> str:
    """Отримати ім'я брокера/компанії"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Використання:
broker = await get_broker_name(account)
print(f"Брокер: {broker}")
```

### 5) Журналювати відомості про рахунок

```python
async def log_account_details(account: MT5Account):
    """Журналювати всі рядкові властивості рахунку"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Отримати всі рядкові властивості
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Журналювати відомості
    print(f"=" * 50)
    print(f"Відомості про рахунок:")
    print(f"  Власник: {name}")
    print(f"  Сервер: {server}")
    print(f"  Валюта: {currency}")
    print(f"  Брокер: {company}")
    print(f"=" * 50)

# Використання:
await log_account_details(account)
```

### 6) Перевірити з'єднання з сервером

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Перевіряє, що ми підключені до очікуваного сервера.

    Аргументи:
        account: екземпляр MT5Account
        expected_server: Очікуване ім'я сервера

    Повертає:
        True, якщо підключено до правильного сервера
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Підключено до {server}, очікувалося {expected_server}")
        return False

    print(f"[OK] Підтверджено: Підключено до {server}")
    return True

# Використання:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Неправильний сервер!")
```

### 7) Форматування на основі валюти

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Форматувати баланс із символом валюти рахунку.

    Аргументи:
        account: екземпляр MT5Account
        balance: Сума балансу

    Повертає:
        Відформатований рядок балансу
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Зіставити коди валют із символами
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Форматувати залежно від валюти
    if currency == "JPY":
        # JPY не використовує десяткові знаки
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Використання:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Баланс: {formatted}")  # Вивід: Баланс: $10000.50
```

### 8) Згенерувати заголовок сесії

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Отримати повну інформацію про сесію для журналювання"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Отримати всі рядкові властивості
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Використання:
session = await get_session_info(account)
print(f"Сесію розпочато: {session.timestamp}")
print(f"Рахунок: {session.account_name}")
print(f"Брокер: {session.broker} ({session.server})")
print(f"Валюта: {session.currency}")
```

---

## Поширені шаблони

### Ідентифікація рахунку

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Згенерувати унікальний ідентифікатор рахунку для журналювання.

    Повертає:
        Рядок ідентифікатора: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Використання:
account_id = await get_account_identifier(account)
print(f"Торгуємо як: {account_id}")
# Вивід: Торгуємо як: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Валідатор валюти

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Перевіряє, що валюта рахунку є в дозволеному списку.

    Аргументи:
        account: екземпляр MT5Account
        allowed_currencies: Список дозволених кодів валют (наприклад, ["USD", "EUR"])

    Повертає:
        True, якщо валюта дозволена
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Валюта {currency} не дозволена. Дозволені: {allowed_currencies}")
        return False

    print(f"[OK] Валюта {currency} дійсна")
    return True

# Використання:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Валюта рахунку не підтримується")
```

### Перевірка середовища сервера

```python
async def get_environment(account: MT5Account) -> str:
    """
    Визначити середовище (production/demo) на основі імені сервера.

    Повертає:
        "PRODUCTION", "DEMO" або "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Використання:
env = await get_environment(account)
print(f"Середовище: {env}")

if env == "PRODUCTION":
    print("[WARNING] Торгівля на PRODUCTION-сервері!")
```

---

## 📚 Дивіться також

* [account_summary](./account_summary.md) - Отримати всі властивості рахунку за один виклик (РЕКОМЕНДОВАНО)
* [account_info_double](./account_info_double.md) - Отримати конкретні double-властивості рахунку
* [account_info_integer](./account_info_integer.md) - Отримати конкретні цілі властивості рахунку
