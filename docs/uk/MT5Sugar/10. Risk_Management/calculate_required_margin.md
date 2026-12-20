# Обчислення необхідної маржі (`calculate_required_margin`)

> **Метод Sugar:** обчислює маржу, необхідну для відкриття позиції з указаними параметрами.

**Інформація про API:**

* **Метод:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Повертає:** необхідну маржу у валюті рахунку (float)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Так | - | Торговий символ (наприклад, "EURUSD") |
| `volume` | `float` | Так | - | Обсяг позиції в lots |
| `order_type` | `Optional[int]` | Ні | `None` | Enum типу ордера (за замовчуванням BUY) |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `float` | Необхідна маржа у валюті рахунку (наприклад, USD) |

---

## 🏛️ Основне

**Що робить:**

- Обчислює маржу, потрібну для відкриття позиції
- Використовує вбудоване обчислення маржі MT5
- Враховує кредитне плече та специфікації символу
- Повертає суму у валюті рахунку

**Ключова поведінка:**

- За замовчуванням ордер BUY, якщо тип не вказано
- Використовує поточну ринкову ціну (ASK для BUY, BID для SELL)
- Обчислення: `margin = (volume × contract_size × price) / leverage`
- Оминає шар Service, викликає Account безпосередньо
- Повертає фактичну вимогу до маржі з MT5

**Формула:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Під капотом

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**Ланцюжок викликів:**

1. Sugar викликає Service.get_symbol_tick() для поточної ціни
2. Sugar визначає ціну на основі order_type (ASK для BUY, BID для SELL)
3. Sugar створює OrderCalcMarginRequest з symbol, type, volume, price
4. Sugar отримує екземпляр Account від Service
5. Sugar викликає Account.order_calc_margin() безпосередньо
6. Account надсилає gRPC-запит на обчислення маржі
7. Термінал обчислює точну вимогу до маржі
8. Повертає значення маржі як float

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Коли використовувати

**Використовуйте `calculate_required_margin()`, коли:**

- Перевіряєте достатність маржі перед торгівлею
- Обчислюєте максимально доступний розмір позиції
- Виконуєте обчислення керування ризиком
- Виконуєте перевірку перед угодою
- Відстежуєте рівень маржі

**Не використовуйте, коли:**

- Не потрібна точна маржа (використовуйте оцінку)
- Уже знаєте приблизну маржу
- Не обмежені маржею
- Критична продуктивність

---

## 🔗 Приклади

### Приклад 1: перевірка маржі перед торгівлею

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Обчислюємо необхідну маржу
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Отримуємо доступну маржу
    free_margin = await sugar.get_free_margin()

    print(f"Необхідна маржа: ${margin_needed:.2f}")
    print(f"Доступна маржа: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Достатньо маржі - відкриваємо позицію")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ордер відкрито: {ticket}")
    else:
        print("Недостатньо маржі")
        shortage = margin_needed - free_margin
        print(f"Не вистачає: ${shortage:.2f}")

# Вивід:
# Необхідна маржа: $1084.32
# Доступна маржа: $5000.00
# Достатньо маржі - відкриваємо позицію
# Ордер відкрито: 123456789
```

### Приклад 2: обчислення максимально доступного обсягу

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Отримуємо доступну маржу
    free_margin = await sugar.get_free_margin()

    print(f"Доступна маржа: ${free_margin:.2f}")

    # Двійковий пошук максимального обсягу
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Округлюємо до кроку символу
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Максимально доступний обсяг: {best_volume} lots")
    print(f"Необхідна маржа: ${margin_for_best:.2f}")

# Вивід:
# Доступна маржа: $5000.00
# Максимально доступний обсяг: 4.61 lots
# Необхідна маржа: $4998.23
```

### Приклад 3: порівняння маржі для різних символів

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Необхідна маржа для {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Отримуємо доступну маржу
    free_margin = await sugar.get_free_margin()
    print(f"\nДоступна маржа: ${free_margin:.2f}")

    # Знаходимо найдешевший символ
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nНайдешевше торгувати: {cheapest} (${margins[cheapest]:.2f})")

# Вивід:
# Необхідна маржа для 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Доступна маржа: $5000.00
#
# Найдешевше торгувати: EURUSD ($1084.32)
```

---

## Типові помилки

**Помилка 1: неврахування наявних позицій**
```python
# ERROR: Free margin already accounts for open positions
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Це правильно - free_margin уже зменшено на відкриті позиції
if margin_needed <= free_margin:
    # Безпечно відкривати
```

**Помилка 2: використання старого обчислення маржі**
```python
# ERROR: Price changes, margin changes
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Обчислення маржі тепер застаріле
if margin <= free_margin:  # Старе значення маржі
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Рішення:** обчислюйте безпосередньо перед торгівлею
```python
# Обчислюємо свіжу маржу прямо перед угодою
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Негайно виконуємо
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Помилка 3: ігнорування параметра order_type**
```python
# У більшості випадків маржа BUY/SELL однакова
# Але деякі символи можуть мати різницю маржі за напрямком

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# За замовчуванням BUY
```

**Рішення:** вказуйте тип ордера за потреби
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Для BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Для SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Корисні поради

**Порада 1: допоміжна функція перевірки маржі**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Перевіряє, чи достатньо маржі для позиції."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# Використання
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Неможливо відкрити: {e}")
```

**Порада 2: обчислення рівня маржі після угоди**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Показує, як зміниться рівень маржі після угоди."""
    # Поточний стан
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Обчислюємо додаткову необхідну маржу
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Змодельований стан після угоди
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Поточний стан:")
    print(f"  Маржа: ${margin:.2f}")
    print(f"  Вільна маржа: ${free_margin:.2f}")
    print(f"  Рівень маржі: {margin_level:.2f}%")

    print(f"\nПісля відкриття {volume} lots {symbol}:")
    print(f"  Маржа: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Вільна маржа: ${new_free_margin:.2f}")
    print(f"  Рівень маржі: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nWARNING: Рівень маржі впаде нижче 100%!")

# Використання
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Порада 3: знайдіть оптимальний обсяг для цільового рівня маржі**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Обчислює обсяг, що підтримує цільовий рівень маржі."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Обчислюємо максимально дозволену додаткову маржу
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Уже нижче цільового рівня маржі")
        return 0.0

    # Двійковий пошук обсягу
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Округлюємо до кроку символу
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Використання
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Безпечний обсяг для підтримки рівня маржі 200%: {volume} lots")
```

---

## 📚 Дивіться також

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - отримати доступну маржу
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - отримати відсоток рівня маржі
- [can_open_position](can_open_position.md) - перевірити, чи можна відкрити позицію
- [calculate_position_size](calculate_position_size.md) - обчислити розмір позиції за ризиком
