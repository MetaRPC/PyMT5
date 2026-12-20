# Отримання цілих властивостей рахунку

> **Запит:** конкретна властивість рахунку цілого типу з терміналу **MT5** за ідентифікатором властивості.

**Інформація про API:**

* **API низького рівня:** `MT5Account.account_info_integer(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.AccountInformation`
* **Визначення Proto:** `AccountInfoInteger` (визначено в `mt5-term-api-account-information.proto`)

### RPC

* **Сервіс:** `mt5_term_api.AccountInformation`
* **Метод:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Клієнт низького рівня (згенерований):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати конкретну властивість рахунку цілого типу за ID (login, кредитне плече, режим торгівлі тощо).
* **Навіщо це потрібно.** Отримати окремі налаштування рахунку без завантаження всіх даних. Корисно для перевірок конфігурації.
* **Коли використовувати.** Використовуйте `account_summary()` для кількох властивостей. Використовуйте цей метод для запитів однієї властивості.

---

## 🎯 Призначення

Використовуйте його для запиту конкретних цілих властивостей рахунку:

* Отримати номер login рахунку
* Перевірити кредитне плече рахунку
* Перевірити дозволи на торгівлю (торгівля дозволена, експерт дозволений)
* Перевірити режим торгівлі рахунку (demo/real/contest)
* Отримати максимальний ліміт відкладених ордерів
* Перевірити режим розрахунку маржі
* Перевірити налаштування закриття FIFO та hedge

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [account_info_integer - Як це працює](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Сигнатура методу

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Повідомлення запиту:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Повідомлення відповіді:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                               | Опис                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Ідентифікатор властивості, що вказує, яку властивість отримати |
| `deadline`    | `datetime` (optional)             | Крайній термін для виклику gRPC (дата й час UTC)        |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції                           |

**Варіанти крайнього терміну:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. З крайнім терміном (рекомендовано)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. З подією скасування
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Без крайнього терміну (використовує типовий тайм-аут, якщо налаштовано)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Вихідні дані

| Поле              | Тип     | Тип Python  | Опис                                             |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Значення запитаної властивості рахунку           |

**Повертане значення:** Метод безпосередньо повертає `int` (витягнуто з `AccountInfoIntegerData.requested_value`).

---

## 🧱 Пов'язані enum (з proto)

> **Примітка:** У таблицях показано спрощені імена констант для зручності читання.
> У коді Python можна використовувати як повну, так і скорочену форму:
>
> **Повний формат:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Скорочений формат:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Обидві форми допустимі в Python protobuf. Ми рекомендуємо **скорочений формат** для простоти.

### `AccountInfoIntegerPropertyType`

Визначено в `mt5-term-api-account-information.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Номер рахунку |
| `ACCOUNT_TRADE_MODE` | 1 | Режим торгівлі рахунку (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Кредитне плече рахунку |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Максимальна дозволена кількість активних відкладених ордерів |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Режим встановлення мінімально дозволеної маржі |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Торгівля дозволена для поточного рахунку |
| `ACCOUNT_TRADE_EXPERT` | 6 | Торгівля дозволена для Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Режим розрахунку маржі |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Кількість цифр після десяткової коми для валюти рахунку |
| `ACCOUNT_FIFO_CLOSE` | 9 | Прапорець, що позицію можна закрити лише за правилом FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging дозволено |

**Використання в Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Доступ до констант безпосередньо
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# або використовуйте повне ім'я enum
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** Якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Віддавайте перевагу account_summary:** Для кількох властивостей використовуйте натомість `account_summary()`, щоб уникнути багатьох циклів обміну.
* **Потрібне з'єднання:** Ви повинні викликати `connect_by_host_port()` або `connect_by_server_name()` перед використанням цього методу.
* **Булеві значення:** Властивості на кшталт `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` повертають 1 (true) або 0 (false).
* **Потокобезпека:** Усі асинхронні методи безпечно викликати одночасно з кількох завдань asyncio.
* **Обробка UUID:** UUID екземпляра терміналу автоматично генерується сервером, якщо не надано. 
  Для явного контролю (наприклад, у сценаріях streaming) передайте `id_=uuid4()` у конструктор.

---

## 🔗 Приклади використання

### 1) Отримати кредитне плече рахунку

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

        # Отримати кредитне плече
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Кредитне плече рахунку: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Отримати номер login рахунку

```python
async def get_account_login(account: MT5Account) -> int:
    """Отримати номер login рахунку"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Використання:
login = await get_account_login(account)
print(f"Login рахунку: {login}")
```

### 3) Перевірити, чи дозволена торгівля

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Перевіряє, чи дозволена торгівля для цього рахунку.

    Повертає:
        True, якщо торгівля дозволена, інакше False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Повертає 1 (true) або 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Торгівля дозволена")
    else:
        print("[ERROR] Торгівля вимкнена")

    return is_allowed

# Використання:
if await is_trading_allowed(account):
    # Розмістити ордери
    pass
else:
    print("Неможливо торгувати на цьому рахунку")
```

### 4) Перевірити дозволи Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Перевіряє, чи дозволено Expert Advisor торгувати"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Використання:
if await is_ea_allowed(account):
    print("[OK] Expert Advisor можуть торгувати")
else:
    print("[ERROR] Expert Advisor вимкнені")
```

### 5) Отримати максимальний ліміт відкладених ордерів

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Отримати максимальну дозволену кількість відкладених ордерів"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Використання:
max_orders = await get_max_pending_orders(account)
print(f"Максимум відкладених ордерів: {max_orders}")

if max_orders == 0:
    print("[WARNING] Немає ліміту на відкладені ордери (або необмежено)")
```

### 6) Перевірити тип рахунку (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Отримати режим торгівлі рахунку.

    Повертає:
        "DEMO", "CONTEST" або "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Зіставити з читабельними іменами
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Тип рахунку: {mode_name}")

    return mode_name

# Використання:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Запущено на demo-рахунку")
elif account_type == "REAL":
    print("[CRITICAL] Запущено на real-рахунку - будьте обережні!")
```

### 7) Перевірити налаштування hedging

```python
async def check_hedging_settings(account: MT5Account):
    """Перевіряє, чи ввімкнені hedging та закриття FIFO"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Перевірити, чи дозволено hedging
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Перевірити правило закриття FIFO
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Налаштування hedging:")
    print(f"  Hedging дозволено: {'Так' if hedge_allowed else 'Ні'}")
    print(f"  Закриття FIFO: {'Увімкнено' if fifo_close else 'Вимкнено'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Використання:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Можна відкривати протилежні позиції на тому ж символі")
else:
    print("[INFO] Неможливо hedge - лише режим netting")
```

---

## Поширені шаблони

### Перевірка перед торгівлею

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Перевіряє, що рахунок готовий до торгівлі.

    Повертає:
        True, якщо рахунок готовий до торгівлі
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Перевірити, чи дозволена торгівля
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Торгівля вимкнена на цьому рахунку")
        return False

    # Перевірити, чи кредитне плече розумне
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Недійсне налаштування кредитного плеча")
        return False

    print(f"[OK] Рахунок готовий до торгівлі (Кредитне плече: 1:{leverage})")
    return True
```

### Перевірка типу рахунку

```python
async def require_demo_account(account: MT5Account):
    """Переконатися, що ми працюємо на demo-рахунку (перевірка безпеки)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Цей скрипт вимагає DEMO-рахунок! Поточний режим: {trade_mode}"
        )

    print("[OK] Підтверджено: Запущено на DEMO-рахунку")
```

---

## 📚 Дивіться також

* [account_summary](./account_summary.md) - Отримати всі властивості рахунку за один виклик (РЕКОМЕНДОВАНО)
* [account_info_double](./account_info_double.md) - Отримати конкретні double-властивості рахунку
* [account_info_string](./account_info_string.md) - Отримати конкретні рядкові властивості рахунку
