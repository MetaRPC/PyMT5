# Отримання інформації про рахунок (`get_account_info`)

> **Метод Sugar:** повертає повну інформацію про рахунок як структурований dataclass.

**Інформація про API:**

* **Метод:** `sugar.get_account_info()`
* **Повертає:** dataclass `AccountInfo` з 10 полями
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Вхід / Вихід

| Вхід | Тип | Опис |
|-------|------|-------------|
| *Немає* | - | Параметри не потрібні |

| Вихід | Тип | Опис |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Повна інформація про рахунок |

**Поля AccountInfo:**

- `login` (int) — номер рахунку
- `balance` (float) — баланс рахунку
- `equity` (float) — поточний equity
- `profit` (float) — плаваючий P/L
- `margin` (float) — використана маржа
- `free_margin` (float) — вільна маржа
- `margin_level` (float) — рівень маржі %
- `leverage` (int) — кредитне плече рахунку
- `currency` (str) — валюта рахунку
- `company` (str) — назва брокера

---

## 🏛️ Основне

* **Що це:** єдиний метод, щоб отримати ВСІ дані рахунку одразу.
* **Навіщо потрібен:** ефективніше, ніж викликати 10+ окремих методів.
* **Перевага:** один виклик API замість кількох запитів.

---

## ⚡ Під капотом

```
MT5Sugar.get_account_info()
    ↓ викликає
MT5Service.get_account_summary()
    ↓ викликає кілька
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 викликів внутрішньо)
AccountHelperService + AccountInformationService
    ↓ Термінал MT5
```

**Що відбувається:**

1. **Шар Sugar:** викликає сервіс, загортає результат у dataclass AccountInfo
2. **Шар Service:** робить 5 внутрішніх gRPC-викликів, повертає AccountSummary
3. **Шар Account:** поєднує account_summary() + 4 виклики account_info_double()
4. **Результат:** повний знімок рахунку в одному dataclass

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Коли використовувати

**Панель рахунку** — показати всі метрики рахунку

**Перевірки ризику** — перевірити кілька параметрів одразу

**Журналювання** — записати повний стан рахунку

**Ухвалення рішень** — доступ до всіх даних для торгової логіки

**Ефективність** — замінити кілька окремих викликів

---

## 🔗 Приклади використання

### 1) Отримати всі дані рахунку одразу

```python
info = await sugar.get_account_info()

print(f"Рахунок:      {info.login}")
print(f"Баланс:       ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Прибуток:     ${info.profit:+.2f}")
print(f"Вільна маржа: ${info.free_margin:.2f}")
print(f"Рівень маржі: {info.margin_level:.2f}%")
print(f"Кредитне плече: 1:{info.leverage}")
print(f"Валюта:       {info.currency}")
```

---

### 2) Ефективний проти неефективного підходу

```python
# НЕЕФЕКТИВНО - 6 окремих викликів
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# ЕФЕКТИВНО - 1 виклик отримує все
info = await sugar.get_account_info()
# Доступ: info.balance, info.equity, info.margin, тощо.
```

---

### 3) Повна перевірка стану рахунку

```python
info = await sugar.get_account_info()

print("=" * 50)
print("ЗВІТ ПРО СТАН РАХУНКУ")
print("=" * 50)
print(f"Брокер:        {info.company}")
print(f"Рахунок:       {info.login}")
print(f"Валюта:        {info.currency}")
print(f"Кредитне плече: 1:{info.leverage}")
print("-" * 50)
print(f"Баланс:        ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"Прибуток/Збиток: ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Використана маржа: ${info.margin:>12,.2f}")
print(f"Вільна маржа:  ${info.free_margin:>12,.2f}")
print(f"Рівень маржі:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Оцінка стану
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "НИЗЬКА МАРЖА"
else:
    status = "HEALTHY"

print(f"Статус: {status}")
```

---

## Пов'язані методи

**Окремі геттери (менш ефективні):**

* `get_balance()` — лише баланс
* `get_equity()` — лише equity
* `get_margin()` — лише маржа
* `get_free_margin()` — лише вільна маржа
* `get_margin_level()` — лише рівень маржі
* `get_floating_profit()` — лише плаваючий P/L

**Найкраща практика:**

```python
# Якщо потрібні 1-2 значення:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Якщо потрібні 3+ значення:
info = await sugar.get_account_info()
# Використовуйте info.balance, info.equity, info.margin, тощо.
```

---

## Поширені помилки

### 1) Робити кілька викликів, коли достатньо одного

```python
# НЕПРАВИЛЬНО - марнотратно
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 окремі gRPC-оберти!

# ПРАВИЛЬНО - ефективно
info = await sugar.get_account_info()
# 1 виклик, доступ до всіх полів
```

### 2) Неправильне використання dataclass

```python
# НЕПРАВИЛЬНО - відтворення того, що вже є
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Просто використовуйте info безпосередньо!

# ПРАВИЛЬНО - використовуйте dataclass як є
info = await sugar.get_account_info()
print(f"Баланс: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Поради

1. **Використовуйте для панелей** — ідеально для показу повного стану рахунку

2. **Кешуйте для ефективності** — якщо потрібно кілька полів, викличте один раз і перевикористовуйте

3. **Переваги dataclass** — підказки типів, автодоповнення в IDE

4. **Перевіряйте стан маржі** — використовуйте `margin_level` і `free_margin` для моніторингу ризику

5. **Перевага одного виклику** — ефективніше, ніж кілька окремих викликів методів

---

## 📚 Див. також

- [get_balance](get_balance.md) — отримати поточний баланс рахунку
- [get_equity](get_equity.md) — отримати equity (баланс + плаваючий P/L)
- [get_margin](get_margin.md) — отримати використану маржу
