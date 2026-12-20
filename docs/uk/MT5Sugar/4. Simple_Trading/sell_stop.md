# Розміщення ордера SELL STOP (`sell_stop`)

> **Метод Sugar:** розміщує відкладений ордер SELL STOP для продажу нижче поточної ціни (вхід на пробої вниз).

**Інформація про API:**

* **Метод:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Повертає:** номер тикета ордера (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def sell_stop(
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
| `price` | `float` | Так | `0.0` | Ціна stop (має бути НИЖЧЕ поточного BID) |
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

- Створює відкладений ордер SELL STOP
- Ордер спрацьовує, коли ціна BID опускається до вказаного рівня
- Під час спрацювання автоматично перетворюється на позицію SELL
- Ордер залишається відкладеним, доки не спрацює або не буде скасований

**Ключова поведінка:**

- Ціна SELL STOP має бути НИЖЧЕ поточного BID
- Використовується для торгівлі на пробої вниз (продаж, коли ціна пробиває підтримку)
- Виконується за ринком після досягнення ціни stop (не за точною ціною)
- Корисна для стратегій слідування за трендом і пробою підтримки

---

## ⚡ Під капотом

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar будує OrderSendRequest з TMT5_ORDER_TYPE_SELL_STOP
2. Sugar викликає Service.place_order() із запитом
3. Service передає виклик до Account.order_send()
4. Account надсилає gRPC-запит до термінала
5. Sugar перевіряє returned_code == 10009 (TRADE_RETCODE_DONE)
6. Повертає тикет ордера з result.order
7. Ордер залишається відкладеним, доки ціна не досягне рівня stop

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `sell_stop()`, коли:**

- Торгуєте пробої вниз нижче підтримки
- Слідуєте за низхідним трендом (продаж на імпульсі)
- Хочете увійти лише якщо ціна підтверджує напрямок
- Реалізуєте стратегії пробою вниз

**Не використовуйте, коли:**

- Потрібна негайна позиція (використовуйте `sell_market()`)
- Хочете продати за вищою ціною (використовуйте `sell_limit()`)
- Ціна може розвернутися до досягнення рівня stop
- На ринку в діапазоні (хибні пробої вниз)

---

## 🔗 Приклади

### Приклад 1: базовий вхід на пробої вниз

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Поточний BID: 1.0850
    # Підтримка на 1.0830
    # Розміщуємо SELL STOP нижче підтримки
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"Ордер SELL STOP розміщено: #{ticket}")

# Вивід:
# Ордер SELL STOP розміщено: #123456794
```

### Приклад 2: кілька рівнів підтримки

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Поточна ціна: 1.0850
    # Ключові рівні підтримки
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Розміщуємо SELL STOP трохи нижче кожної підтримки
        stop_price = support - 0.0005  # на 5 pips нижче

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP на {stop_price}: #{ticket}")

    print(f"Усього ордерів на пробої вниз: {len(tickets)}")
```

### Приклад 3: слідування за трендом з SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Отримуємо поточний мінімум
    bid = await sugar.get_bid()

    # Розміщуємо SELL STOP на 20 pips нижче поточної ціни
    # (входимо лише якщо низхідний тренд триває)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # на 20 pips нижче

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP на {stop_price} (підтверджує низхідний тренд)")
    print(f"Ордер: #{ticket}")
```

---

## Типові помилки

**Помилка 1: ціна вище поточного BID**
```python
# ERROR: SELL STOP must be BELOW current price
# Current BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Вище поточної ціни
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Рішення:** переконайтеся, що ціна stop нижче поточного BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (нижче поточної)
ticket = await sugar.sell_stop(price=stop_price)
```

**Помилка 2: плутанина SELL STOP із SELL LIMIT**
```python
# SELL LIMIT: Sell ABOVE current price (better price)
# SELL STOP: Sell BELOW current price (breakdown)

# Current price: 1.0850

# LIMIT: Sell if price rises to 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Sell if price falls to 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Помилка 3: хибні пробої вниз**
```python
# Ціна торкається рівня stop, потім розвертається
# Ордер спрацьовує на 1.0830, потім ціна зростає до 1.0850
# Результат: негайний збиток

# Ордер stop розміщено на 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Ціна стрибає до 1.0829 (спрацьовує ордер)
# Ціна зростає назад до 1.0850 (збиток)
```

**Рішення:** розміщуйте stop за значущим рівнем із запасом
```python
# Додаємо запас за підтримкою
support = 1.0830
buffer = 0.0005  # запас 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Корисні поради

**Порада 1: використовуйте денний мінімум**
```python
# Стратегія пробою вниз: продаж нижче вчорашнього мінімуму
yesterday_low = 1.0835

# Розміщуємо SELL STOP на 5 pips нижче
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Порада 2: поєднуйте з кількома таймфреймами**
```python
# Розміщуємо SELL STOP нижче підтримки на кількох таймфреймах
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Використовуємо найсильнішу (найнижчу) підтримку
main_support = min(h4_support, h1_support, m15_support)

# Розміщуємо нижче найсильнішої підтримки
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Дивіться також

- [buy_stop](buy_stop.md) - розмістити відкладений ордер BUY STOP
- [sell_limit](sell_limit.md) - розмістити відкладений ордер SELL LIMIT
- [sell_market](sell_market.md) - негайно відкрити позицію SELL

