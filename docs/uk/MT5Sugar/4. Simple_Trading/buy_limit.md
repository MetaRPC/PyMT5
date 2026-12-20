# Розміщення ордера BUY LIMIT (`buy_limit`)

> **Метод Sugar:** розміщує відкладений ордер BUY LIMIT для купівлі нижче поточної ціни.

**Інформація про API:**

* **Метод:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Повертає:** номер тикета ордера (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ні | `None` | Торговий символ (якщо не вказано, використовується символ за замовчуванням) |
| `volume` | `float` | Ні | `0.01` | Обсяг ордера в lots |
| `price` | `float` | Так | `0.0` | Ціна limit (має бути НИЖЧЕ поточного ASK) |
| `comment` | `str` | Ні | `""` | Коментар до ордера (видимий у терміналі) |
| `magic` | `int` | Ні | `0` | Magic number для ідентифікації ордера |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `int` | Номер тикета ордера (унікальний ідентифікатор) |

**Викликає винятки:**

- `ValueError`, якщо символ не вказано і немає символу за замовчуванням
- `RuntimeError`, якщо розміщення ордера не вдалося (`returned_code != 10009`)

---

## 🏛️ Основне

**Що робить:**

- Створює відкладений ордер BUY LIMIT
- Ордер спрацьовує, коли ціна ASK опускається до вказаного рівня
- Під час спрацювання автоматично перетворюється на позицію BUY
- Ордер залишається відкладеним, доки не спрацює або не буде скасований

**Ключова поведінка:**

- Ціна BUY LIMIT має бути НИЖЧЕ поточного ASK
- Ордер виконується лише за вказаною ціною або кращою
- Використовується для купівлі за нижчою ціною (купівля на просадці)
- Не використовує slippage (ордер limit виконується за точною ціною)

---

## ⚡ Під капотом

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar будує OrderSendRequest з TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar викликає Service.place_order() із запитом
3. Service передає виклик до Account.order_send()
4. Account надсилає gRPC-запит до термінала
5. Sugar перевіряє returned_code == 10009 (TRADE_RETCODE_DONE)
6. Повертає тикет ордера з result.order
7. Ордер залишається відкладеним у терміналі, доки ціна не буде досягнута

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `buy_limit()`, коли:**

- Хочете купити за нижчою ціною (чекаєте на відкат)
- Плануєте вхід до того, як ціна досягне рівня
- Уникаєте сплати spread під час негайного виконання
- Реалізуєте стратегію купівлі на просадці

**Не використовуйте, коли:**

- Потрібна негайна позиція (використовуйте `buy_market()`)
- Хочете купити вище поточної ціни (використовуйте `buy_stop()`)
- Ціна може ніколи не досягти рівня limit (розгляньте ринковий ордер)

---

## 🔗 Приклади

### Приклад 1: базовий ордер Buy Limit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Поточний ASK: 1.0850
    # Розміщуємо BUY LIMIT на 1.0840 (нижче поточної ціни)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"Ордер BUY LIMIT розміщено: #{ticket}")

# Вивід:
# Ордер BUY LIMIT розміщено: #123456791
```

### Приклад 2: кілька ордерів limit (сіткова торгівля)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Поточна ціна: 1.0850
    # Розміщуємо ордери BUY LIMIT на кількох рівнях
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Ордер #{ticket} на {price}")

    print(f"Усього розміщено ордерів: {len(tickets)}")
```

### Приклад 3: умовний ордер limit

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Отримуємо поточну ціну
    ask = await sugar.get_ask()

    # Розміщуємо limit на 20 pips нижче поточної ціни
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # на 20 pips нижче

    # Переконуємося, що ціна прийнятна
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT встановлено на {limit_price}")
    else:
        print("Обчислено некоректну ціну limit")
```

---

## Типові помилки

**Помилка 1: ціна вище поточного ASK**
```python
# ERROR: BUY LIMIT must be BELOW current price
# Current ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Вище поточної ціни
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Рішення:** переконайтеся, що ціна limit нижче поточного ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (нижче поточної)
ticket = await sugar.buy_limit(price=limit_price)
```

**Помилка 2: неправильний формат ціни**
```python
# ERROR: Using pips instead of price
ticket = await sugar.buy_limit(price=20)  # НЕПРАВИЛЬНО: 20 — це не ціна
```

**Рішення:** вказуйте реальну ціну, а не pips
```python
# Спочатку отримуємо поточну ціну
ask = await sugar.get_ask()  # 1.0850

# Обчислюємо цільову ціну
target = ask - 0.0020  # на 20 pips нижче для EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Корисні поради

**Порада 1: використовуйте digits символу для точності ціни**
```python
# Переконайтеся, що ціна має правильну кількість десяткових знаків
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Округлюємо ціну limit до digits символу
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Порада 2: відстежуйте відкладені ордери**
```python
# Розміщуємо ордер limit
ticket = await sugar.buy_limit(price=1.0840)

# Перевіряємо, чи ордер досі відкладений, чи вже виконаний
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Ордер {ticket} досі відкладений")
        break
else:
    print(f"Ордер {ticket} виконано (став позицією)")
```

**Порада 3: поєднуйте зі Stop Loss**
```python
# Розміщуємо ордер limit, потім змінюємо його зі SL після виконання
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Чекаємо, доки ордер виконається (стане позицією)
# Потім додаємо stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL на 20 pips
    )
except ValueError:
    print("Ордер ще не виконано")
```

---

## 📚 Дивіться також

- [sell_limit](sell_limit.md) - розмістити відкладений ордер SELL LIMIT
- [buy_stop](buy_stop.md) - розмістити відкладений ордер BUY STOP
- [buy_market](buy_market.md) - негайно відкрити позицію BUY
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT зі SL/TP
