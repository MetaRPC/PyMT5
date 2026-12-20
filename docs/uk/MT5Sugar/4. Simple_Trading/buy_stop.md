# Розміщення ордера BUY STOP (`buy_stop`)

> **Метод Sugar:** розміщує відкладений ордер BUY STOP для купівлі вище поточної ціни (вхід на пробої).

**Інформація про API:**

* **Метод:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Повертає:** номер тикета ордера (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def buy_stop(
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
| `price` | `float` | Так | `0.0` | Ціна stop (має бути ВИЩЕ поточного ASK) |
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

- Створює відкладений ордер BUY STOP
- Ордер спрацьовує, коли ціна ASK зростає до вказаного рівня
- Під час спрацювання автоматично перетворюється на позицію BUY
- Ордер залишається відкладеним, доки не спрацює або не буде скасований

**Ключова поведінка:**

- Ціна BUY STOP має бути ВИЩЕ поточного ASK
- Використовується для торгівлі на пробої (купівля, коли ціна пробиває опір)
- Виконується за ринком після досягнення ціни stop (не за точною ціною)
- Корисна для стратегій слідування за трендом

---

## ⚡ Під капотом

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar будує OrderSendRequest з TMT5_ORDER_TYPE_BUY_STOP
2. Sugar викликає Service.place_order() із запитом
3. Service передає виклик до Account.order_send()
4. Account надсилає gRPC-запит до термінала
5. Sugar перевіряє returned_code == 10009 (TRADE_RETCODE_DONE)
6. Повертає тикет ордера з result.order
7. Ордер залишається відкладеним, доки ціна не досягне рівня stop

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `buy_stop()`, коли:**

- Торгуєте пробої вище опору
- Слідуєте за висхідним трендом (купівля на імпульсі)
- Хочете увійти лише якщо ціна підтверджує напрямок
- Реалізуєте стратегії пробою

**Не використовуйте, коли:**

- Потрібна негайна позиція (використовуйте `buy_market()`)
- Хочете купити за нижчою ціною (використовуйте `buy_limit()`)
- Ціна може розвернутися до досягнення рівня stop
- На ринку в діапазоні (хибні пробої)

---

## 🔗 Приклади

### Приклад 1: базовий вхід на пробої

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Поточний ASK: 1.0850
    # Опір на 1.0870
    # Розміщуємо BUY STOP вище опору
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"Ордер BUY STOP розміщено: #{ticket}")

# Вивід:
# Ордер BUY STOP розміщено: #123456793
```

### Приклад 2: кілька рівнів пробою

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Поточна ціна: 1.0850
    # Ключові рівні опору
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Розміщуємо BUY STOP трохи вище кожного опору
        stop_price = resistance + 0.0005  # на 5 pips вище

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP на {stop_price}: #{ticket}")

    print(f"Усього ордерів на пробої: {len(tickets)}")
```

### Приклад 3: слідування за трендом з BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Отримуємо поточний максимум
    ask = await sugar.get_ask()

    # Розміщуємо BUY STOP на 20 pips вище поточної ціни
    # (входимо лише якщо висхідний тренд триває)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # на 20 pips вище

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP на {stop_price} (підтверджує висхідний тренд)")
    print(f"Ордер: #{ticket}")
```

---

## Типові помилки

**Помилка 1: ціна нижче поточного ASK**
```python
# ERROR: BUY STOP must be ABOVE current price
# Current ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Нижче поточної ціни
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Рішення:** переконайтеся, що ціна stop вище поточного ASK
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (вище поточної)
ticket = await sugar.buy_stop(price=stop_price)
```

**Помилка 2: плутанина BUY STOP з BUY LIMIT**
```python
# BUY LIMIT: Buy BELOW current price (better price)
# BUY STOP: Buy ABOVE current price (breakout)

# Current price: 1.0850

# LIMIT: Buy if price drops to 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Buy if price rises to 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Помилка 3: хибні пробої**
```python
# Ціна торкається рівня stop, потім розвертається
# Ордер спрацьовує на 1.0870, потім ціна падає до 1.0850
# Результат: негайний збиток

# Ордер stop розміщено на 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Ціна стрибає до 1.0871 (спрацьовує ордер)
# Ціна падає назад до 1.0850 (збиток)
```

**Рішення:** розміщуйте stop за значущим рівнем із запасом
```python
# Додаємо запас за опором
resistance = 1.0870
buffer = 0.0005  # запас 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Корисні поради

**Порада 1: поєднуйте зі Stop Loss**
```python
# Розміщуємо BUY STOP з готовим планом SL
stop_price = 1.0870
stop_loss = 1.0850  # на 20 pips нижче входу

# Розміщуємо ордер
ticket = await sugar.buy_stop(price=stop_price)

# Після виконання ордера (став позицією) додаємо SL
# Відстежуємо та змінюємо, щойно позиція відкриється
```

**Порада 2: використовуйте денний максимум**
```python
# Стратегія пробою: купівля вище вчорашнього максимуму
yesterday_high = 1.0865

# Розміщуємо BUY STOP на 5 pips вище
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Дивіться також

- [sell_stop](sell_stop.md) - розмістити відкладений ордер SELL STOP
- [buy_limit](buy_limit.md) - розмістити відкладений ордер BUY LIMIT
- [buy_market](buy_market.md) - негайно відкрити позицію BUY
