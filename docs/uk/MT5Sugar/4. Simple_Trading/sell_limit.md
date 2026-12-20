# Розміщення ордера SELL LIMIT (`sell_limit`)

> **Метод Sugar:** розміщує відкладений ордер SELL LIMIT для продажу вище поточної ціни.

**Інформація про API:**

* **Метод:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Повертає:** номер тикета ордера (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def sell_limit(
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
| `price` | `float` | Так | `0.0` | Ціна limit (має бути ВИЩЕ поточного BID) |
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

- Створює відкладений ордер SELL LIMIT
- Ордер спрацьовує, коли ціна BID зростає до вказаного рівня
- Під час спрацювання автоматично перетворюється на позицію SELL
- Ордер залишається відкладеним, доки не спрацює або не буде скасований

**Ключова поведінка:**

- Ціна SELL LIMIT має бути ВИЩЕ поточного BID
- Ордер виконується лише за вказаною ціною або кращою
- Використовується для продажу за вищою ціною (продаж на ралі)
- Не використовує slippage (ордер limit виконується за точною ціною)

---

## ⚡ Під капотом

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar будує OrderSendRequest з TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar викликає Service.place_order() із запитом
3. Service передає виклик до Account.order_send()
4. Account надсилає gRPC-запит до термінала
5. Sugar перевіряє returned_code == 10009 (TRADE_RETCODE_DONE)
6. Повертає тикет ордера з result.order
7. Ордер залишається відкладеним у терміналі, доки ціна не буде досягнута

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `sell_limit()`, коли:**

- Хочете продати за вищою ціною (чекаєте на ралі)
- Плануєте вхід до того, як ціна досягне рівня
- Очікуєте, що ціна зросте, а потім впаде (продаж на вершині)
- Реалізуєте стратегію продажу на ралі

**Не використовуйте, коли:**

- Потрібна негайна позиція (використовуйте `sell_market()`)
- Хочете продати нижче поточної ціни (використовуйте `sell_stop()`)
- Ціна може ніколи не досягти рівня limit (розгляньте ринковий ордер)

---

## 🔗 Приклади

### Приклад 1: базовий ордер Sell Limit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Поточний BID: 1.0850
    # Розміщуємо SELL LIMIT на 1.0860 (вище поточної ціни)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"Ордер SELL LIMIT розміщено: #{ticket}")

# Вивід:
# Ордер SELL LIMIT розміщено: #123456792
```

### Приклад 2: цілі Take Profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Спочатку відкриваємо позицію BUY
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Позиція BUY: #{buy_ticket}")

    # Встановлюємо ордери SELL LIMIT як цілі прибутку
    # Поточна ціна: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Ціль прибутку #{ticket} на {price}")
```

### Приклад 3: продаж на рівні опору

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відомий рівень опору
    resistance = 1.0900

    # Поточна ціна
    bid = await sugar.get_bid()

    # Розміщуємо ордер лише якщо ціна нижче опору
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT на опорі {resistance}: #{ticket}")

        # Відстань до опору
        pips_away = (resistance - bid) / 0.0001
        print(f"До опору {pips_away:.1f} pips")
    else:
        print("Уже вище рівня опору")
```

---

## Типові помилки

**Помилка 1: ціна нижче поточного BID**
```python
# ERROR: SELL LIMIT must be ABOVE current price
# Current BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Нижче поточної ціни
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Рішення:** переконайтеся, що ціна limit вище поточного BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (вище поточної)
ticket = await sugar.sell_limit(price=limit_price)
```

**Помилка 2: плутанина із закриттям BUY**
```python
# WRONG: Thinking SELL LIMIT will close a BUY position
buy_ticket = await sugar.buy_market()

# Це НЕ закриває позицію BUY
# Це створює НОВИЙ відкладений ордер SELL LIMIT
sell_ticket = await sugar.sell_limit(price=1.0870)

# Щоб закрити позицію BUY, використовуйте:
await sugar.close_position(buy_ticket)
```

**Помилка 3: занадто далеко від поточної ціни**
```python
# Ордер може ніколи не виконатися, якщо ціна занадто далеко
bid = await sugar.get_bid()  # 1.0850

# Розміщення на 500 pips вище (може ніколи не досягти)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Ордер залишається відкладеним нескінченно
```

**Рішення:** використовуйте реалістичні цінові цілі
```python
bid = await sugar.get_bid()

# Прийнятна ціль: на 20-50 pips вище
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Корисні поради

**Порада 1: стратегія сіткового продажу**
```python
# Розміщуємо кілька ордерів SELL LIMIT вище поточної ціни
bid = await sugar.get_bid()

# Створюємо сітку кожні 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Рівень сітки {i}: {price}")
```

**Порада 2: поєднуйте з підтримкою/опором**
```python
# Технічний аналіз: розміщення ордера на опорі
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Розміщуємо SELL LIMIT на найближчому опорі вище
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Ордер розміщено на опорі: {level}")
        break
```

---

## 📚 Дивіться також

- [buy_limit](buy_limit.md) - розмістити відкладений ордер BUY LIMIT
- [sell_stop](sell_stop.md) - розмістити відкладений ордер SELL STOP
- [sell_market](sell_market.md) - негайно відкрити позицію SELL
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT зі SL/TP
