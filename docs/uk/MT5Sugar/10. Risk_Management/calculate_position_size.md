# Обчислення розміру позиції (`calculate_position_size`)

> **Метод Sugar:** обчислює оптимальний розмір позиції на основі відсотка ризику рахунку та stop loss.

**Інформація про API:**

* **Метод:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Повертає:** розмір позиції в lots (float)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Так | - | Торговий символ (наприклад, "EURUSD") |
| `risk_percent` | `float` | Так | - | Ризик як відсоток балансу (наприклад, 2.0 для 2%) |
| `sl_pips` | `float` | Так | - | Відстань Stop Loss у pips |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `float` | Оптимальний розмір позиції в lots, підлаштований під обмеження символу |

---

## 🏛️ Основне

**Що робить:**

- Обчислює розмір позиції на основі фіксованого відсотка ризику
- Використовує стандартну формулу керування ризиком forex
- Автоматично підлаштовується під обмеження обсягу символу
- Повертає обсяг, готовий до використання в ордерах

**Ключова поведінка:**

- Формула: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Значення pip обчислюється як: `point × 10 × contract_size`
- Округлює до volume_step символу
- Обмежує до volume_min і volume_max
- Базується на поточному балансі рахунку

**Формула керування ризиком:**

1. Обчислити суму ризику у валюті рахунку
2. Обчислити значення pip для 1 lot
3. Обчислити volume = risk_amount / (sl_pips × pip_value)
4. Округлити та обмежити до обмежень символу

---

## ⚡ Під капотом

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**Ланцюжок викликів:**

1. Sugar викликає get_balance() для отримання поточного балансу
2. Sugar викликає get_symbol_info() для параметрів символу
3. Sugar обчислює risk_amount з балансу та risk_percent
4. Sugar обчислює pip_value, використовуючи point і contract_size
5. Sugar обчислює сирий обсяг за формулою
6. Sugar округлює обсяг до volume_step
7. Sugar обмежує до volume_min і volume_max
8. Повертає кінцевий обсяг

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Використовує: get_balance (рядок 386), get_symbol_info (рядок 1615)

---

## Коли використовувати

**Використовуйте `calculate_position_size()`, коли:**

- Реалізуєте керування ризиком із фіксованим відсотком
- Будуєте автоматизовані торгові системи
- Обчислюєте безпечні розміри позицій
- Визначаєте розмір позиції на основі ризику
- Дотримуєтеся правил управління капіталом

**Не використовуйте, коли:**

- Використовуєте фіксовані розміри lot
- Визначаєте розмір позиції вручну
- Не використовуєте stop loss
- Потрібні складніші обчислення ризику
- Розмір позиції заздалегідь визначений

---

## 🔗 Приклади

### Приклад 1: базовий ризик 2% на угоду

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Ризик 2% на угоду
    sl_pips = 50  # stop loss 50 pips

    # Обчислюємо розмір позиції
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Отримуємо інформацію про рахунок
    balance = await sugar.get_balance()

    print(f"Баланс рахунку: ${balance:.2f}")
    print(f"Ризик на угоду: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Розмір позиції: {volume} lots")

    # Розміщуємо ордер з обчисленим розміром
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Ордер розміщено: {ticket}")

# Вивід:
# Баланс рахунку: $10000.00
# Ризик на угоду: 2.0% = $200.00
# Stop loss: 50 pips
# Розмір позиції: 0.4 lots
# Ордер розміщено: 123456789
```

### Приклад 2: різні рівні ризику

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Пробуємо різні рівні ризику
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Розміри позицій для {symbol} зі SL {sl_pips} pip:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  Ризик {risk_pct}%: {volume} lots")

# Вивід:
# Розміри позицій для EURUSD зі SL 30 pip:
#   Ризик 0.5%: 0.17 lots
#   Ризик 1.0%: 0.33 lots
#   Ризик 2.0%: 0.67 lots
#   Ризик 5.0%: 1.67 lots
```

### Приклад 3: тісний проти широкого stop loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Різні розміри stop loss
    stop_losses = [20, 50, 100, 200]

    print(f"Розміри позицій за ризику {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL {sl_pips} pip: {volume} lots")

# Вивід:
# Розміри позицій за ризику 2.0%:
#   SL 20 pip: 1.0 lots
#   SL 50 pip: 0.4 lots
#   SL 100 pip: 0.2 lots
#   SL 200 pip: 0.1 lots
```

---

## Типові помилки

**Помилка 1: використання points замість pips**
```python
# ERROR: sl_pips expects pips, not points
sl_points = 200  # 200 points = 20 pips для EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Обчислює для 200 pips замість 20 pips, обсяг буде в 10 разів замалим
```

**Рішення:** конвертуйте points у pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Помилка 2: не перевіряти мінімальний обсяг**
```python
# Дуже тісний SL або низький ризик можуть дати обсяг < мінімуму
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Повертає volume_min (0.01), навіть якщо обчислення дає 0.001
```

**Рішення:** перевіряйте, що отримуєте
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Попередження: використовується мінімальний обсяг {volume}")
    print("Розгляньте збільшення ризику % або розширення stop loss")
```

**Помилка 3: баланс змінюється під час торгівлі**
```python
# Обсяг обчислено на основі початкового балансу
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Після кількох угод баланс змінився
# Але використовується старе обчислення обсягу
await sugar.buy_market("EURUSD", volume=volume)  # Може ризикувати більше/менше, ніж 2%
```

**Рішення:** перераховуйте перед кожною угодою
```python
# Завжди обчислюйте наново перед кожною угодою
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Негайно використовуйте
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Корисні поради

**Порада 1: безпечний калькулятор розміру позиції з перевіркою**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Обчислює розмір позиції з перевіркою."""
    # Обчислюємо
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Отримуємо обмеження
    info = await sugar.get_symbol_info(symbol)

    # Перевіряємо, чи на мінімумі
    if volume == info.volume_min:
        print(f"WARNING: За мінімального обсягу {volume}")
        print(f"Фактичний ризик може бути вищим за {risk_pct}%")

    # Перевіряємо, чи на максимумі
    if volume == info.volume_max:
        print(f"WARNING: За максимального обсягу {volume}")
        print(f"Ризик перевищує {risk_pct}% - зменшіть ризик або розширте SL")

    return volume

# Використання
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Порада 2: обчислення фактичного доларового ризику**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Обчислює та відображає доларовий ризик."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Отримуємо інформацію про символ
    info = await sugar.get_symbol_info(symbol)

    # Обчислюємо значення pip
    pip_value = info.point * 10 * info.contract_size

    # Обчислюємо доларовий ризик
    dollar_risk = sl_pips * pip_value * volume

    print(f"Баланс: ${balance:.2f}")
    print(f"Ризик: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Обсяг: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Фактичний ризик: ${dollar_risk:.2f}")

# Використання
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Порада 3: розподіл ризику між кількома позиціями**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Розподіляє загальний ризик між кількома позиціями."""
    # Ділимо ризик порівну
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Використання
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Кожна позиція ризикує 2% (6% / 3 позиції)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Дивіться також

- [calculate_required_margin](calculate_required_margin.md) - обчислити маржу для позиції
- [can_open_position](can_open_position.md) - перевірити, чи можна відкрити позицію
- [get_balance](../2.%20Account_Properties/get_balance.md) - отримати баланс рахунку
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - отримати параметри символу
