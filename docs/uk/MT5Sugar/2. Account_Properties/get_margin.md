# Отримання використаної маржі (`get_margin`)

> **Метод Sugar:** Повертає поточну використану маржу (заблоковані кошти) одним рядком.

**Інформація про API:**

* **Метод:** `sugar.get_margin()`
* **Повертає:** Використану маржу як `float`
* **Шар:** ВИСОКИЙ (MT5Sugar)

---

## Сигнатура методу

```python
async def get_margin(self) -> float
```

---

## ℹ️ Вхід / Вихід

| Вхід | Тип | Опис |
|-------|------|-------------|
| *Немає* | - | Параметри не потрібні |

| Вихід | Тип | Опис |
|--------|------|-------------|
| `margin` | `float` | Поточна використана маржа |

---

## 🏛️ Основне

* **Що це:** Сума маржі, заблокованої всіма вашими відкритими позиціями.
* **Навіщо потрібно:** Перевірка доступної маржі перед відкриттям нових угод, розрахунок рівня маржі.
* **Формула:** Загальна маржа, потрібна для підтримання поточних відкритих позицій.

---

## ⚡ Під капотом

```
MT5Sugar.get_margin()
    ↓ викликає
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ викликає
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ Термінал MT5
```

**Що відбувається:**

1. **Шар Sugar:** Викликає сервіс із константою ACCOUNT_MARGIN
2. **Шар Service:** Викликає рахунок із property_id для маржі
3. **Шар Account:** gRPC-виклик із конкретним enum властивості
4. **Результат:** Використана маржа як float

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Коли використовувати

**Перед торгівлею** - Перевірте, чи є вільна маржа для нових позицій

**Управління ризиками** - Моніторте використання маржі відносно розміру рахунку

**Розрахунок рівня маржі** - Розрахуйте (Equity / Margin) * 100

**Розрахунок розміру позиції** - Переконайтеся, що не перевищуєте ліміти маржі

**Кілька позицій** - Відстежуйте загальний обсяг зарезервованої маржі

---

## 🔗 Приклади використання

### 1) Базове використання

```python
margin = await sugar.get_margin()
print(f"Використана маржа: ${margin:.2f}")
# Вивід: Використана маржа: $500.00
```

---

### 2) Перевірка доступної маржі перед торгівлею

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:            ${equity:.2f}")
print(f"Використана маржа: ${margin:.2f}")
print(f"Вільна маржа:      ${free_margin:.2f}")

if free_margin < 100:
    print("Недостатньо вільної маржі для торгівлі")
```

---

### 3) Розрахунок рівня маржі

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Рівень маржі: {margin_level:.2f}%")

    if margin_level < 200:
        print("ПОПЕРЕДЖЕННЯ: Низький рівень маржі")
    elif margin_level < 100:
        print("НЕБЕЗПЕКА: Ризик stop-out!")
else:
    print("Немає відкритих позицій")
```

---

## Пов'язані методи

**Методи, пов'язані з маржею:**

* `get_free_margin()` - Доступна маржа для торгівлі
* `get_margin_level()` - Рівень маржі у відсотках
* `get_equity()` - Поточна вартість рахунку
* `calculate_required_margin()` - Розрахувати маржу для запланованої угоди
* `get_account_info()` - Усі дані рахунку, включно з маржею

**Розрахунок маржі:**

```python
# Ручний розрахунок
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Або використайте спеціальні методи
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Поширені помилки

### 1) Плутанина маржі з балансом

```python
# НЕПРАВИЛЬНО - маржа це не баланс
margin = await sugar.get_margin()
print(f"У мене ${margin:.2f}")  # Це заблоковано, а не доступно!

# ПРАВИЛЬНО - використовуйте баланс або equity
balance = await sugar.get_balance()
print(f"Баланс: ${balance:.2f}")
```

### 2) Неперевірка маржі перед торгівлею

```python
# НЕПРАВИЛЬНО - відкриття угоди без перевірки маржі
ticket = await sugar.buy_market("EURUSD", 1.0)  # Може дати збій!

# ПРАВИЛЬНО - спершу перевірте вільну маржу
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Недостатньо маржі")
```

---

## Поради

1. **Нульова маржа = Немає позицій** - Маржа дорівнює 0, коли немає відкритих позицій

2. **Маржа зростає з кредитним плечем** - Менше кредитне плече = більше потрібної маржі

3. **Слідкуйте за рівнем маржі** - Тримайте рівень маржі вище 200% для безпеки

4. **Використовуйте get_free_margin()** - Простіше, ніж розрахунок equity - margin

5. **Розраховуйте перед торгівлею** - Використовуйте `calculate_required_margin()` для планування угод

---

## 📚 Див. також

- [get_free_margin](get_free_margin.md) - Отримати доступну маржу для торгівлі
- [get_margin_level](get_margin_level.md) - Отримати рівень маржі у відсотках
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Розрахувати потрібну маржу для угоди
