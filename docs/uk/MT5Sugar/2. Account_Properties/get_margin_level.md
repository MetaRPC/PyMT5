# Отримання рівня маржі (`get_margin_level`)

> **Метод Sugar:** повертає рівень маржі у відсотках (Equity/Margin × 100) в один рядок.

**Інформація про API:**

* **Метод:** `sugar.get_margin_level()`
* **Повертає:** рівень маржі як `float` (відсоток)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Вхід / Вихід

| Вхід | Тип | Опис |
|-------|------|-------------|
| *Немає* | - | Параметри не потрібні |

| Вихід | Тип | Опис |
|--------|------|-------------|
| `margin_level` | `float` | Рівень маржі у відсотках |

---

## 🏛️ Основне

* **Що це:** відношення equity до використаної маржі, виражене у відсотках.
* **Навіщо потрібен:** моніторити стан рахунку та уникати маржин-колів.
* **Формула:** Рівень маржі = (Equity / Використана маржа) × 100

---

## ⚡ Під капотом

```
MT5Sugar.get_margin_level()
    ↓ викликає
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ викликає
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ Термінал MT5
```

**Що відбувається:**

1. **Шар Sugar:** викликає сервіс із константою ACCOUNT_MARGIN_LEVEL
2. **Шар Service:** запитує властивість рівня маржі
3. **Шар Account:** gRPC-виклик до терміналу
4. **Результат:** попередньо обчислений рівень маржі від MT5

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Коли використовувати

**Моніторинг ризику** — безперервно перевіряти безпеку рахунку

**Запобігання stop-out** — уникати примусового закриття позицій

**Керування позиціями** — вирішувати, коли закривати чи зменшувати позиції

**Торгові ліміти** — встановлювати мінімальні пороги рівня маржі

**Автоматизовані системи** — запускати оповіщення чи дії залежно від рівня

---

## 🔗 Приклади використання

### 1) Базова перевірка рівня маржі

```python
margin_level = await sugar.get_margin_level()
print(f"Рівень маржі: {margin_level:.2f}%")

if margin_level < 200:
    print("ПОПЕРЕДЖЕННЯ: Низький рівень маржі")
# Вивід: Рівень маржі: 450.00%
```

---

### 2) Керування позиціями на основі ризику

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("КРИТИЧНО: Stop-out неминучий!")
    # Закрити збиткові позиції
    await sugar.close_all_positions()
elif margin_level < 200:
    print("ПОПЕРЕДЖЕННЯ: Зменшіть експозицію")
    # Закрити 50% позицій
elif margin_level > 500:
    print("Безпечно торгувати")
```

---

### 3) Повна панель маржі

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("ПАНЕЛЬ СТАНУ МАРЖІ")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Використана маржа: ${margin:>10,.2f}")
print(f"Вільна маржа:  ${free_margin:>10,.2f}")
print(f"Рівень маржі:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Статус: {status}")
```

---

## Пов'язані методи

**Методи аналізу маржі:**

* `get_equity()` — загальна вартість рахунку
* `get_margin()` — використана маржа
* `get_free_margin()` — доступна маржа
* `get_balance()` — баланс рахунку
* `get_account_info()` — усі дані рахунку одразу

**Розуміння рівнів маржі:**
```python
# Ручне обчислення
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Або отримати напряму з MT5
margin_level = await sugar.get_margin_level()

# Обидва мають збігатися
```

---

## Поширені помилки

### 1) Нерозуміння порогів рівня маржі

```python
# НЕПРАВИЛЬНО - не знати лімітів брокера
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Потрібно закрити позиції")  # Занадто пізно!

# ПРАВИЛЬНО - дійте завчасно
if margin_level < 200:
    print("Зменшіть експозицію зараз")
elif margin_level < 100:
    print("КРИТИЧНО: Негайно закрийте позиції")
```

### 2) Ігнорування випадку нульової маржі

```python
# НЕПРАВИЛЬНО - ділення на нуль, коли немає позицій
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Помилка, якщо margin = 0!

# ПРАВИЛЬНО - використайте get_margin_level() або спершу перевірте
margin_level = await sugar.get_margin_level()
# Або вручну з перевіркою:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Поради

1. **Пороги брокера** — типові рівні stop-out: 20-50%, маржин-кол: 80-100%

2. **Моніторте безперервно** — у живій торгівлі перевіряйте кожні кілька хвилин

3. **Налаштуйте оповіщення** — запускайте попередження на 200%, 150%, 100%

4. **Дійте завчасно** — не чекайте маржин-колу — зменшуйте позиції на 200%

5. **Нуль = Немає позицій** — рівень маржі дорівнює 0, коли у вас немає відкритих позицій

---

## 📚 Див. також

- [get_margin](get_margin.md) — отримати використану маржу
- [get_free_margin](get_free_margin.md) — отримати доступну маржу для торгівлі
- [get_equity](get_equity.md) — отримати equity (баланс + плаваючий P/L)
