# MT5Account - Інформація про рахунок - Огляд

> Баланс рахунку, equity, маржа, кредитне плече, валюта та інші властивості рахунку. Використовуйте цю сторінку, щоб вибрати відповідний API для доступу до стану рахунку.

## 📁 Що тут міститься

* **[account_summary](./account_summary.md)** - **уся інформація про рахунок** одразу (баланс, equity, кредитне плече, кредит, час сервера тощо). **РЕКОМЕНДОВАНО**
* **[account_info_double](./account_info_double.md)** - **одне значення double** з рахунку (баланс, equity, маржа, прибуток, кредит, рівень маржі тощо).
* **[account_info_integer](./account_info_integer.md)** - **одне ціле значення** з рахунку (login, кредитне плече, режим торгівлі, ліміт ордерів, дозвіл на торгівлю тощо).
* **[account_info_string](./account_info_string.md)** - **одне рядкове значення** з рахунку (ім'я, сервер, валюта, компанія).

---

## 📚 Покрокові посібники

Потрібні детальні пояснення з розбором коду рядок за рядком? Перегляньте ці посібники:

* **[account_summary - Як це працює](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Як це працює](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Як це працює](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Як це працює](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Простими словами

* **account_summary** - **універсальне рішення** для отримання повного знімка рахунку (баланс, equity, кредитне плече, валюта тощо).
* **account_info_double** - отримати **одну числову властивість**, коли вам потрібен лише баланс або маржа.
* **account_info_integer** - отримати **одну цілу властивість**, наприклад номер login або кредитне плече.
* **account_info_string** - отримати **одну текстову властивість**, наприклад ім'я рахунку або валюту.

> Загальне правило: потрібен **повний знімок** - `account_summary()`; потрібне **одне конкретне значення** - `account_info_*` (double/integer/string).

---

## Швидкий вибір

| Якщо вам потрібно                                    | Використовуйте            | Повертає                   | Ключові вхідні дані                 |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Повний знімок рахунку (усі значення)                 | `account_summary`         | AccountSummaryData         | *(немає)*                           |
| Одне числове значення (баланс, equity, маржа тощо)   | `account_info_double`     | Одне `float`               | Enum властивості (BALANCE, EQUITY тощо) |
| Одне ціле значення (login, кредитне плече тощо)       | `account_info_integer`    | Одне `int`                 | Enum властивості (LOGIN, LEVERAGE тощо) |
| Одне текстове значення (ім'я, валюта, сервер тощо)    | `account_info_string`     | Одне `str`                 | Enum властивості (NAME, CURRENCY тощо) |

---

## ℹ️ Перехресні посилання та підводні камені

* **Рівень маржі** - використовуйте `account_info_double(ACCOUNT_MARGIN_LEVEL)`, щоб отримати його у відсотках.
* **Вільна маржа** - використовуйте `account_info_double(ACCOUNT_MARGIN_FREE)` для доступної маржі.
* **account_summary** включає базову інформацію (баланс, equity, кредитне плече); для маржі використовуйте `account_info_double`.
* Методи **account_info_*** легші, якщо вам потрібна лише одна властивість.
* **Валюта** впливає на те, як розраховується прибуток - завжди перевіряйте валюту рахунку.
* **Кредитне плече** визначає вимоги до маржі - більше кредитне плече = менше потрібно маржі.
* **Крайній термін/тайм-аут** - не забувайте встановлювати відповідний крайній термін для асинхронних викликів.

---

## 🟢 Мінімальні приклади

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Отримати повний знімок рахунку
summary = await account.account_summary()

print(f"Баланс: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Кредитне плече: 1:{summary.account_leverage}")
```

```python
# Отримати окрему властивість - баланс рахунку
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Баланс: ${balance:.2f}")
```

```python
# Отримати кредитне плече рахунку
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Кредитне плече: 1:{leverage}")
```

```python
# Отримати валюту рахунку
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Валюта: {currency}")
```

```python
# Перевірити стан рахунку
summary = await account.account_summary()

# Отримати рівень маржі (account_summary не включає маржу, потрібен окремий виклик)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Рівень маржі критичний!")
elif margin_level < 200:
    print("[WARNING] Низький рівень маржі")
else:
    print("[OK] Здоровий рівень маржі")
```

```python
# Перевірити рахунок перед торгівлею
summary = await account.account_summary()

# Перевірити, чи дозволена торгівля
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Торгівля вимкнена на цьому рахунку")

# Перевірити мінімальний баланс
if summary.account_balance < 100:
    raise ValueError(f"Занадто низький баланс: ${summary.account_balance:.2f}")

print(f"[OK] Рахунок готовий до торгівлі")
print(f"   Баланс: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Кредитне плече: 1:{summary.account_leverage}")
```

```python
# Моніторинг equity рахунку в реальному часі
async def monitor_equity(interval: float = 5.0):
    """Моніторинг equity кожні N секунд"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Плаваючий P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Отримати всі відомості про рахунок для журналювання
async def log_account_details():
    """Журналювати повну інформацію про рахунок"""
    summary = await account.account_summary()

    # Отримати додаткову інформацію про маржу
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"ВІДОМОСТІ ПРО РАХУНОК")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Ім'я:           {summary.account_user_name}")
    print(f"Брокер:         {summary.account_company_name}")
    print(f"Режим:          {mode}")
    print(f"Валюта:         {summary.account_currency}")
    print(f"Кредитне плече: 1:{summary.account_leverage}")
    print(f"")
    print(f"Баланс:         ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Кредит:         ${summary.account_credit:,.2f}")
    print(f"Вільна маржа:   ${free_margin:,.2f}")
    print(f"Рівень маржі:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Дивіться також

* **Інформація про символи:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - отримати дані символів/ринку
* **Позиції та ордери:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - керувати позиціями та ордерами
* **Торгівля:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - розміщувати та керувати операціями
