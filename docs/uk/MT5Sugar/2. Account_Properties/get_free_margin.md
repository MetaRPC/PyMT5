# Отримання вільної маржі (`get_free_margin`)

> **Метод Sugar:** повертає доступну маржу для нових позицій в один рядок.

**Інформація про API:**

* **Метод:** `sugar.get_free_margin()`
* **Повертає:** вільну маржу як `float`
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Вхід / Вихід

| Вхід | Тип | Опис |
|-------|------|-------------|
| *Немає* | - | Параметри не потрібні |

| Вихід | Тип | Опис |
|--------|------|-------------|
| `free_margin` | `float` | Доступна маржа для торгівлі |

---

## 🏛️ Основне

* **Що це:** equity мінус використана маржа — кошти, доступні для відкриття нових позицій.
* **Навіщо потрібен:** перевірити, що маржі достатньо, перш ніж відкривати угоди.
* **Формула:** Вільна маржа = Equity - Використана маржа

---

## ⚡ Під капотом

```
MT5Sugar.get_free_margin()
    ↓ викликає
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ викликає
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ Термінал MT5
```

**Що відбувається:**

1. **Шар Sugar:** викликає сервіс із константою ACCOUNT_MARGIN_FREE
2. **Шар Service:** запитує у рахунку конкретну властивість
3. **Шар Account:** gRPC-виклик з enum властивості
4. **Результат:** доступна маржа, обчислена MT5

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Коли використовувати

**Перед торгівлею** — завжди перевіряйте перед відкриттям нових позицій

**Визначення розміру позиції** — обчислити максимальний безпечний обсяг

**Керування ризиком** — забезпечити достатній буфер маржі

**Кілька ордерів** — перевірити маржу для запланованих угод

**Запобігання збоям** — уникнути помилок «недостатньо коштів»

---

## 🔗 Приклади використання

### 1) Перевірка перед відкриттям позиції

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Недостатньо маржі для торгівлі")
    return

# Безпечно продовжувати
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Обчислення максимального розміру позиції

```python
free_margin = await sugar.get_free_margin()
# Припустимо, 1 lot потребує ~1000 маржі
max_lots = free_margin / 1000

print(f"Вільна маржа: ${free_margin:.2f}")
print(f"Макс. лоти:   {max_lots:.2f}")

# Краще: використовуйте calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Моніторинг стану маржі

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"Використана маржа: ${margin:.2f}")
print(f"Вільна маржа: ${free_margin:.2f}")
print(f"Рівень маржі: {margin_level:.0f}%")

if free_margin < 500:
    print("ПОПЕРЕДЖЕННЯ: Низька вільна маржа!")
```

---

## Пов'язані методи

**Методи, пов'язані з маржею:**

* `get_margin()` — наразі використана маржа
* `get_equity()` — загальна вартість рахунку
* `get_margin_level()` — рівень маржі у відсотках
* `calculate_required_margin()` — обчислити маржу для запланованої угоди
* `can_open_position()` — перевірити, чи можлива угода

**Патерн перевірки маржі:**
```python
# Ручна перевірка
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Безпечно торгувати
    pass

# Або використайте помічник
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Поширені помилки

### 1) Не перевіряти маржу перед торгівлею

```python
# НЕПРАВИЛЬНО - торгівля без перевірки маржі
ticket = await sugar.buy_market("EURUSD", 1.0)  # Може не спрацювати!

# ПРАВИЛЬНО - спершу перевірте вільну маржу
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Груба оцінка
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Використання застарілого значення маржі

```python
# НЕПРАВИЛЬНО - перевірити один раз і перевикористовувати
free_margin = await sugar.get_free_margin()
# ... пізніше ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Маржа могла змінитися!

# ПРАВИЛЬНО - перевіряйте перед кожною угодою
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Поради

1. **Завжди перевіряйте** — ніколи не торгуйте без перевірки вільної маржі

2. **Використовуйте calculate_required_margin()** — точніше, ніж грубі оцінки

3. **Тримайте буфер** — не використовуйте 100% вільної маржі (залиште 20-30% запасу)

4. **Маржа змінюється** — вільна маржа оновлюється з кожним ціновим tick

5. **Використовуйте can_open_position()** — поєднує перевірку маржі з іншими валідаціями

---

## 📚 Див. також

- [get_margin](get_margin.md) — отримати використану маржу
- [get_margin_level](get_margin_level.md) — отримати рівень маржі у відсотках
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — обчислити необхідну маржу для угоди
