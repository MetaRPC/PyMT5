# Отримання плаваючого прибутку (`get_floating_profit`)

> **Метод Sugar:** повертає сумарний нереалізований P/L за всіма відкритими позиціями.

**Інформація про API:**

* **Метод:** `sugar.get_floating_profit()`
* **Повертає:** плаваючий прибуток/збиток як `float`
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Вхід / Вихід

| Вхід | Тип | Опис |
|-------|------|-------------|
| *Немає* | - | Параметри не потрібні |

| Вихід | Тип | Опис |
|--------|------|-------------|
| `profit` | `float` | Сумарний плаваючий прибуток (додатний) або збиток (від'ємний) |

---

## 🏛️ Основне

* **Що це:** сума нереалізованого прибутку/збитку за всіма відкритими позиціями.
* **Навіщо потрібен:** відстежувати результат у реальному часі, не закриваючи позиції.
* **Формула:** Плаваючий P/L = Equity - Баланс

---

## ⚡ Під капотом

```
MT5Sugar.get_floating_profit()
    ↓ викликає
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ викликає
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ Термінал MT5
```

**Що відбувається:**

1. **Шар Sugar:** викликає сервіс із константою ACCOUNT_PROFIT
2. **Шар Service:** запитує у рахунку властивість profit
3. **Шар Account:** gRPC-виклик до терміналу
4. **Результат:** сума P/L усіх відкритих позицій, оновлюється з кожним tick

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Коли використовувати

**Відстеження результату** — моніторити прибуток без закриття

**Керування ризиком** — перевіряти, чи збитки перевищують ліміти

**Рішення про Take Profit** — вирішувати, коли закривати прибуткові позиції

**Моніторинг Stop Loss** — відстежувати, чи прийнятні збитки

**Відображення на панелі** — показувати P/L рахунку в реальному часі

---

## 🔗 Приклади використання

### 1) Базова перевірка плаваючого P/L

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Прибуток: +${profit:.2f}")
else:
    print(f"Збиток: ${profit:.2f}")

# Вивід: Прибуток: +$125.50
```

---

### 2) Відстеження результату відносно балансу

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Перевірка: equity має дорівнювати balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Початковий баланс: ${balance:.2f}")
print(f"Плаваючий P/L:     ${floating_pl:+.2f}")
print(f"Поточний equity:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Дохідність:        {profit_percent:+.2f}%")
```

---

### 3) Керування ризиком — закрити, якщо перевищено ліміт збитку

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Баланс:        ${balance:.2f}")
print(f"Плаваючий P/L: ${floating_pl:+.2f}")
print(f"Макс. збиток:  -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Перевищено ліміт збитку - закриваємо всі позиції")
    await sugar.close_all_positions()
```

---

## Пов'язані методи

**Методи відстеження P/L:**

* `get_balance()` — початковий капітал + закриті угоди
* `get_equity()` — баланс + плаваючий P/L
* `get_total_profit()` — псевдонім для get_floating_profit()
* `get_profit_by_symbol()` — P/L для конкретного символу
* `get_profit()` — історичний прибуток за період

**Співвідношення P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Ці вирази еквівалентні:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Поширені помилки

### 1) Плутати плаваючий і реалізований прибуток

```python
# НЕПРАВИЛЬНО - плаваючий прибуток НЕ реалізований
floating_pl = await sugar.get_floating_profit()
print(f"Я заробив ${floating_pl:.2f}")  # Ще ні!

# ПРАВИЛЬНО - лише коли позиції закрито
balance_before = await sugar.get_balance()
# ... закрити позиції ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Реалізований прибуток: ${realized_profit:.2f}")
```

### 2) Не враховувати від'ємні значення

```python
# НЕПРАВИЛЬНО - припускати, що прибуток завжди додатний
profit = await sugar.get_floating_profit()
print(f"Прибуток: ${profit:.2f}")  # Заплутано, якщо від'ємний!

# ПРАВИЛЬНО - показувати знак явно
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Прибуток: +${profit:.2f}")
else:
    print(f"Збиток: ${profit:.2f}")
```

---

## Поради

1. **Оновлюється в реальному часі** — плаваючий P/L змінюється з кожним ціновим tick

2. **Не реалізований, доки не закрито** — плаваючий прибуток може зникнути до закриття

3. **Використовуйте для моніторингу** — відстежуйте, але не покладайтеся на нього для рішень

4. **Формула equity** — Equity = Баланс + Плаваючий P/L (завжди)

5. **Відстеження за символом** — використовуйте `get_profit_by_symbol()` для окремих символів

---

## 📚 Див. також

- [get_equity](get_equity.md) — отримати equity (баланс + плаваючий P/L)
- [get_balance](get_balance.md) — отримати поточний баланс рахунку
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) — отримати прибуток для конкретного символу
