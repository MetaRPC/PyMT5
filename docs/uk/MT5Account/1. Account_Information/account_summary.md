# Отримання повного зведення рахунку

> **Запит:** повний знімок рахунку з **усіма основними властивостями** в одному виклику (баланс, equity, кредитне плече, валюта, час сервера тощо).

**Інформація про API:**

* **API низького рівня:** `MT5Account.account_summary(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.AccountHelper`
* **Визначення Proto:** `AccountSummary` (визначено в `mt5-term-api-account-helper.proto`)

### RPC

* **Сервіс:** `mt5_term_api.AccountHelper`
* **Метод:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Клієнт низького рівня (згенерований):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати повний знімок рахунку з усіма основними властивостями в одному виклику.
* **Навіщо це потрібно.** Це найефективніший спосіб отримати кілька властивостей рахунку (баланс, equity, кредитне плече тощо).
* **Коли використовувати.** Використовуйте цей метод для загальної інформації про рахунок. Використовуйте методи `account_info_*` лише для окремих конкретних властивостей.

---

## 🎯 Призначення

Використовуйте його, щоб отримати всебічну інформацію про рахунок:

* **РЕКОМЕНДОВАНИЙ** метод для отримання огляду рахунку
* Отримати баланс, equity, кредит в одному виклику
* Перевірити логін, ім'я, сервер, компанію рахунку
* Отримати кредитне плече та торговий режим (demo/real)
* Отримати валюту рахунку
* Отримати час сервера зі зсувом UTC
* Ефективно — одне звернення замість кількох викликів

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [account_summary - Як це працює](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Сигнатура методу

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Повідомлення запиту:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Повідомлення відповіді:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                     | Опис                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | Крайній термін для виклику gRPC (дата й час UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції                    |

**`property_id` не потрібен** — цей метод повертає всі доступні властивості.

**Варіанти крайнього терміну:**

```python
from datetime import datetime, timedelta, timezone

# 1. З крайнім терміном (рекомендовано)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. З подією скасування
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Без крайнього терміну (використовує типовий тайм-аут, якщо налаштовано)
summary = await account.account_summary()
```

---

## ⬆️ Вихідні дані - `AccountSummaryData`

| Поле                                   | Тип                         | Тип Python  | Опис                                                 |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Номер рахунку                                        |
| `account_balance`                      | `double`                    | `float`     | Баланс рахунку у валюті депозиту                      |
| `account_equity`                       | `double`                    | `float`     | Equity рахунку (баланс + плаваючий прибуток/збиток)   |
| `account_user_name`                    | `string`                    | `str`       | Ім'я власника рахунку                                |
| `account_leverage`                     | `int64`                     | `int`       | Кредитне плече рахунку (напр., 100 для 1:100)        |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Торговий режим: 0=DEMO, 1=CONTEST, 2=REAL           |
| `account_company_name`                 | `string`                    | `str`       | Назва брокера/компанії                               |
| `account_currency`                     | `string`                    | `str`       | Валюта рахунку (USD, EUR тощо)                       |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Поточний час сервера                                 |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Зсув часового поясу сервера відносно UTC (у хвилинах) |
| `account_credit`                       | `double`                    | `float`     | Кредит рахунку у валюті депозиту                     |
| `account_margin`                       | `double`                    | `float`     | Маржа, що використовується зараз (валюта депозиту)   |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Зсув часового поясу сервера відносно UTC (у секундах) |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Поточний час сервера в UTC                           |
| `account_margin_free`                  | `double`                    | `float`     | Доступна вільна маржа (валюта депозиту)              |
| `account_margin_level`                 | `double`                    | `float`     | Рівень маржі у відсотках                             |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Режим розрахунку маржі                               |
| `account_trade_allowed`                | `bool`                      | `bool`      | Чи дозволено торгівлю на рахунку                      |
| `account_trade_expert`                 | `bool`                      | `bool`      | Чи дозволено торгівлю через Expert Advisor           |
| `terminal_connected`                   | `bool`                      | `bool`      | Чи підключений термінал до сервера                    |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Чи дозволено торгівлю в терміналі                     |

**Повертане значення:** метод повертає об'єкт `AccountSummaryData`, усі поля якого доступні як атрибути.

---

## 🧱 Пов'язані enum (з proto)

> **Примітка:** таблиці показують спрощені імена констант для зручності читання.
> У коді Python використовуйте повний шлях enum з модуля account_helper.

### `MrpcEnumAccountTradeMode`

Визначено в `mt5-term-api-account-helper.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Демо-рахунок |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Конкурсний рахунок |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Реальний рахунок |

**Використання в Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Доступ до констант
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Перевірити режим рахунку
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Реальний рахунок - будьте обережні!")
```

---

## 🧩 Примітки та поради

* **РЕКОМЕНДОВАНИЙ метод:** це найефективніший спосіб отримати інформацію про рахунок — використовуйте його замість кількох викликів `account_info_*`.
* **Автоматичне перепідключення:** усі методи `MT5Account` мають вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Потрібне підключення:** перед використанням цього методу потрібно викликати `connect_by_host_port()` або `connect_by_server_name()`.
* **Інформація про маржу включена:** цей метод уже повертає `account_margin`, `account_margin_free` та `account_margin_level` (а також `account_margin_mode`) — окремі виклики `account_info_double()` для них не потрібні.
* **Час сервера:** поле `server_time` — це protobuf Timestamp; перетворіть його за допомогою `.ToDatetime()` або `.seconds`.

---

## 🔗 Приклади використання

### 1) Отримати повне зведення рахунку

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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

        # Отримати зведення
        summary = await account.account_summary(deadline=deadline)

        # Доступ до полів
        print(f"Зведення рахунку:")
        print(f"  Login: {summary.account_login}")
        print(f"  Ім'я: {summary.account_user_name}")
        print(f"  Баланс: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Кредит: ${summary.account_credit:.2f}")
        print(f"  Валюта: {summary.account_currency}")
        print(f"  Кредитне плече: 1:{summary.account_leverage}")
        print(f"  Брокер: {summary.account_company_name}")

        # Торговий режим
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Режим: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Вивести відформатовану інформацію про рахунок

```python
async def print_account_info(account: MT5Account):
    """Вивести гарно відформатовану інформацію про рахунок"""
    summary = await account.account_summary()

    # Визначити тип рахунку
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Обчислити плаваючий P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"ІНФОРМАЦІЯ ПРО РАХУНОК")
    print(f"{'='*60}")
    print(f"Рахунок:     #{summary.account_login} ({summary.account_user_name})")
    print(f"Тип:         {mode}")
    print(f"Брокер:      {summary.account_company_name}")
    print(f"Валюта:      {summary.account_currency}")
    print(f"Кредитне плече: 1:{summary.account_leverage}")
    print(f"")
    print(f"Баланс:      ${summary.account_balance:,.2f}")
    print(f"Кредит:      ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"Плаваючий:   ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Використання:
await print_account_info(account)
```

### 3) Перевірити стан рахунку

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Комплексна перевірка стану рахунку.

    Повертає:
        Словник з метриками стану та статусом
    """
    summary = await account.account_summary()

    # Обчислити метрики
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Визначити статус стану
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Оцінка стану
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Стан рахунку: {status}")
    print(f"  Баланс: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Використання:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Рахунок потребує уваги!")
```

### 4) Отримати час сервера

```python
async def get_server_time(account: MT5Account):
    """Отримати час сервера та інформацію про часовий пояс"""
    summary = await account.account_summary()

    # Поточний час сервера в UTC (однозначний, з часовим поясом)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Зсув часового поясу сервера відносно UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Локальний час сервера = UTC сервера + зсув
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Час сервера (UTC): {server_utc}")
    print(f"Зсув UTC: {tz_offset_hours:+.1f} годин")
    print(f"Локальний час сервера: {server_local}")

    return server_utc

# Використання:
server_time = await get_server_time(account)
```

### 5) Перевірити рахунок перед торгівлею

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Перевіряє, що рахунок готовий до торгівлі.

    Повертає:
        True, якщо рахунок проходить усі перевірки
    """
    summary = await account.account_summary()

    # Перевірка 1: Мінімальний баланс
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Занадто низький баланс: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Перевірка 2: Equity > Баланс (без значних збитків)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Значні збитки: ${pnl:.2f}")
        return False

    # Перевірка 3: Розумне кредитне плече
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Незвичайне кредитне плече: 1:{summary.account_leverage}")

    # Перевірка 4: Підтримувана валюта
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Непідтримувана валюта: {summary.account_currency}")

    print(f"[OK] Перевірку рахунку пройдено:")
    print(f"   Баланс: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Кредитне плече: 1:{summary.account_leverage}")

    return True

# Використання:
if await validate_for_trading(account):
    # Почати торгівлю
    pass
else:
    print("Неможливо торгувати на цьому рахунку")
```

### 6) Записати початок сесії в журнал

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Записати початок сесії з повними даними рахунку"""
    summary = await account.account_summary()

    # Налаштувати логування
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Отримати назву режиму
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Записати інформацію про сесію
    logging.info("=" * 60)
    logging.info("ТОРГОВУ СЕСІЮ РОЗПОЧАТО")
    logging.info(f"Рахунок: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Брокер: {summary.account_company_name}")
    logging.info(f"Режим: {mode}")
    logging.info(f"Баланс: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Кредитне плече: 1:{summary.account_leverage}")

    # Час сервера
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Час сервера: {server_time}")
    logging.info("=" * 60)

# Використання:
await log_session_start(account)
```

### 7) Моніторинг equity рахунку

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Відстежувати зміни equity рахунку.

    Аргументи:
        account: екземпляр MT5Account
        interval: Інтервал оновлення в секундах
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Обчислити зміну
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Плаваючий: ${floating:+,.2f} | "
                      f"Зміна: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Плаваючий: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Помилка: {e}")

        await asyncio.sleep(interval)

# Використання:
# await monitor_equity(account, interval=10.0)  # Оновлювати кожні 10 секунд
```

### 8) Порівняти кілька рахунків

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Отримати зведення для кількох рахунків.

    Аргументи:
        accounts: Список екземплярів MT5Account

    Повертає:
        Список об'єктів AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # Вивести порівняння
    print("\nПорівняння рахунків:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Використання:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Поширені шаблони

### Перевірка ініціалізації рахунку

```python
async def initialize_account(account: MT5Account):
    """Ініціалізувати та перевірити підключення рахунку"""
    # Підключитися
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Отримати зведення для перевірки підключення
    summary = await account.account_summary()

    print(f"[OK] Підключено до рахунку #{summary.account_login}")
    print(f"   Баланс: ${summary.account_balance:.2f} {summary.account_currency}")

    # Повернути зведення для подальшого використання
    return summary
```

### Оцінка ризику

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Оцінити рівень торгового ризику"""
    summary = await account.account_summary()

    # Обчислити фактори ризику
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Оцінка ризику
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Перевірити поточні збитки
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Оцінка ризику: {risk}")
    print(f"  Кредитне плече: 1:{leverage}")
    print(f"  Баланс: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Дивіться також

* [account_info_double](./account_info_double.md) - Отримати конкретні властивості рахунку типу double (маржа тощо)
* [account_info_integer](./account_info_integer.md) - Отримати конкретні властивості рахунку типу integer
* [account_info_string](./account_info_string.md) - Отримати конкретні властивості рахунку типу string
