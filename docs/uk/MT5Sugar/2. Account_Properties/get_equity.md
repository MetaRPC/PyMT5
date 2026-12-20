# Отримання Equity рахунку (`get_equity`)

> **Метод Sugar:** Повертає поточний equity (баланс + плаваючий P/L) одним рядком.

**Інформація про API:**

* **Метод:** `sugar.get_equity()`
* **Повертає:** Поточний equity як `float`
* **Шар:** ВИСОКИЙ (MT5Sugar)

---

## Сигнатура методу

```python
async def get_equity(self) -> float
```

---

## ℹ️ Вхід / Вихід

| Вхід | Тип | Опис |
|-------|------|-------------|
| *Немає* | - | Параметри не потрібні |

| Вихід | Тип | Опис |
|--------|------|-------------|
| `equity` | `float` | Поточний equity (баланс + плаваючий прибуток) |

---

## 🏛️ Основне

* **Що це:** Поточна вартість рахунку, що включає плаваючий прибуток/збиток відкритих позицій.
* **Навіщо потрібно:** Вартість рахунку в реальному часі, розрахунок рівня маржі, управління ризиками.
* **Формула:** Equity = Баланс + Плаваючий прибуток - Плаваючий збиток

---

## ⚡ Під капотом

```
MT5Sugar.get_equity()
    ↓ викликає
MT5Service.get_account_summary()
    ↓ викликає
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ Термінал MT5
```

**Що відбувається:**

1. **Шар Sugar:** Простий асинхронний метод витягує поле equity
2. **Шар Service:** Повертає dataclass AccountSummary
3. **Шар Account:** gRPC-виклик до термінала
4. **Результат:** Баланс + P/L усіх відкритих позицій

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Коли використовувати

**Управління ризиками** - Розрахунок рівня маржі та доступних коштів

**Моніторинг позицій** - Відстеження вартості рахунку в реальному часі

**Запобігання stop-out** - Моніторинг equity, щоб уникнути margin call

**Відстеження результативності** - Перегляд загальної вартості рахунку з відкритими угодами

**Перед торгівлею** - Перевірка достатності equity для нових позицій

---

## 🔗 Приклади використання

### 1) Базове використання

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Вивід: Equity: $10250.50
```

---

### 2) Порівняння балансу та equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Баланс:        ${balance:.2f}")
print(f"Equity:        ${equity:.2f}")
print(f"Плаваючий P/L: ${floating_pl:+.2f}")

# Вивід:
# Баланс:        $10000.00
# Equity:        $10250.50
# Плаваючий P/L: +$250.50
```

---

### 3) Моніторинг рівня маржі

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Маржа:         ${margin:.2f}")
    print(f"Рівень маржі:  {margin_level:.2f}%")

    if margin_level < 100:
        print("ПОПЕРЕДЖЕННЯ: Низький рівень маржі!")
```

---

## Пов'язані методи

**Методи вартості рахунку:**

* `get_balance()` - Баланс без відкритих позицій
* `get_floating_profit()` - Лише P/L від відкритих позицій
* `get_margin()` - Використана маржа
* `get_margin_level()` - Рівень маржі у відсотках
* `get_account_info()` - Усі дані рахунку одразу

**Ключова різниця:**
```python
# Balance: З чого ви почали + закриті угоди
balance = await sugar.get_balance()

# Equity: Баланс + плаваючий P/L (перевірка реальності)
equity = await sugar.get_equity()

# Різниця — це P/L ваших відкритих позицій
floating = equity - balance
```

---

## Поширені помилки

### 1) Використання балансу замість equity для перевірки маржі

```python
# НЕПРАВИЛЬНО - баланс не відображає відкриті позиції
balance = await sugar.get_balance()
if balance < 1000:
    print("Мало коштів")  # Може бути хибним!

# ПРАВИЛЬНО - equity показує реальну вартість рахунку
equity = await sugar.get_equity()
if equity < 1000:
    print("Мало коштів")  # Точна перевірка
```

### 2) Ігнорування плаваючих збитків

```python
# НЕПРАВИЛЬНО - перевірка лише балансу
balance = await sugar.get_balance()
print(f"У мене ${balance:.2f}")  # Оманливо, якщо позиції збиткові

# ПРАВИЛЬНО - перевіряйте equity для реальної картини
equity = await sugar.get_equity()
print(f"Реальна вартість: ${equity:.2f}")  # Показує справжню ситуацію
```

---

## Поради

1. **Equity — це реальність** - Завжди використовуйте equity для поточної вартості рахунку

2. **Формула рівня маржі** - (Equity / Margin) * 100

3. **Слідкуйте за stop-out** - Брокери закривають позиції, коли рівень маржі падає нижче порогу (зазвичай 20-50%)

4. **Використовуйте get_account_info()** - Отримайте equity, баланс, маржу одразу

5. **Відстежуйте зміни equity** - Моніторте equity з часом для вимірювання результативності

---

## 📚 Див. також

- [get_balance](get_balance.md) - Отримати поточний баланс рахунку
- [get_floating_profit](get_floating_profit.md) - Отримати поточний плаваючий прибуток/збиток
- [get_margin_level](get_margin_level.md) - Отримати рівень маржі у відсотках
