# Розміщення SELL LIMIT зі SL/TP (`sell_limit_with_sltp`)

> **Метод Sugar:** розміщує відкладений ордер SELL LIMIT зі Stop Loss і Take Profit.

**Інформація про API:**

* **Метод:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Повертає:** номер тикета ордера (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `sl` | `Optional[float]` | Ні | `None` | Ціна Stop Loss (абсолютна ціна) |
| `tp` | `Optional[float]` | Ні | `None` | Ціна Take Profit (абсолютна ціна) |
| `sl_pips` | `Optional[float]` | Ні | `None` | Stop Loss у pips від входу (альтернатива sl) |
| `tp_pips` | `Optional[float]` | Ні | `None` | Take Profit у pips від входу (альтернатива tp) |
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

- Розміщує ордер SELL LIMIT вище поточної ціни
- Встановлює SL/TP на відкладеному ордері
- Коли ордер виконується, SL/TP автоматично активні
- Підтримує як абсолютні ціни, так і pips від входу

**Ключова поведінка:**

- Ціна SELL LIMIT має бути ВИЩЕ поточного BID
- SL/TP обчислюються від ціни входу (не від поточної ціни)
- SELL: SL вище входу, TP нижче входу
- Обчислення pips використовує ціну входу як орієнтир
- Ордер залишається відкладеним, доки ціна не буде досягнута

---

## ⚡ Під капотом

```
MT5Sugar.sell_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar перевіряє параметр ціни входу
2. Якщо вказано sl_pips або tp_pips, отримує інформацію про символ для значення point
3. Обчислює SL/TP від ціни входу: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Будує OrderSendRequest з TMT5_ORDER_TYPE_SELL_LIMIT і SL/TP
5. Надсилає ордер через Service → Account → gRPC
6. Повертає тикет ордера, ордер залишається відкладеним

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `sell_limit_with_sltp()`, коли:**

- Хочете продати за вищою ціною з автоматичним керуванням ризиком
- Плануєте вхід із заздалегідь визначеними SL/TP
- Застосовуєте стратегію продажу на ралі із захистом
- Налаштовуєте ордери до руху ринку

**Не використовуйте, коли:**

- Потрібен негайний вхід (використовуйте `sell_market_with_sltp()`)
- Хочете змінити SL/TP після виконання ордера
- Ціна може ніколи не досягти рівня limit

---

## 🔗 Приклади

### Приклад 1: продаж на ралі із захистом у pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Поточний BID: 1.0850
    # Розміщуємо SELL LIMIT на 1.0870 зі SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # на 50 pips вище входу 1.0870
        tp_pips=100,  # на 100 pips нижче входу 1.0870
        comment="Sell rally protected"
    )

    print(f"Ордер SELL LIMIT: #{ticket} на 1.0870")
    print(f"Після виконання: SL=1.0920, TP=1.0770")
```

### Приклад 2: вхід на рівні опору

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

    # Опір на 1.0900
    resistance = 1.0900

    # Розміщуємо SELL LIMIT на опорі з абсолютними SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL на 30 pips вище опору
        tp=resistance - 0.0100,  # TP на 100 pips нижче
        comment="Resistance rejection"
    )

    print(f"Ордер на опорі {resistance}: #{ticket}")
```

### Приклад 3: драбина цілей прибутку

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Спочатку відкриваємо позицію SELL
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Потім розміщуємо ордери SELL LIMIT як цілі прибутку
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: close 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: close 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: close 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Ціль прибутку #{ticket} на {entry}")
```

---

## Типові помилки

**Помилка 1: ціна входу нижче поточного BID**
```python
# ERROR: SELL LIMIT must be ABOVE current price
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Нижче поточного BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Рішення:** переконайтеся, що ціна limit вище поточного BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (вище)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Помилка 2: неправильний напрямок SL/TP для SELL**
```python
# ERROR: SL below entry, TP above entry (backwards!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # НЕПРАВИЛЬНО: нижче входу
    tp=1.0900   # НЕПРАВИЛЬНО: вище входу
)
```

**Рішення:** SELL = SL вище, TP нижче
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Вище входу (1.0920)
    tp=entry - 0.0100   # Нижче входу (1.0770)
)
```

**Помилка 3: обчислення від поточної ціни замість входу**
```python
# WRONG: SL/TP relative to current, not entry
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # НЕПРАВИЛЬНО: від поточної (1.0900)
    tp=bid - 0.0100   # НЕПРАВИЛЬНО: від поточної (1.0750)
)
# Коли ордер виконається на 1.0870, SL лише за 30 pips!
```

**Рішення:** використовуйте pips або обчислюйте від ціни входу
```python
entry = 1.0870

# Варіант 1: використати pips (автоматично)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips від входу
    tp_pips=100   # 100 pips від входу
)

# Варіант 2: обчислити від входу
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # від входу
    tp=entry - 0.0100   # від входу
)
```

---

## Корисні поради

**Порада 1: розміщуйте ордери заздалегідь на ключових рівнях**
```python
# Розміщуємо ордери до того, як ринок досягне опору
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Розміщено {len(tickets)} ордерів на опорі")
```

**Порада 2: динамічний SL на основі відстані входу**
```python
# Тісніший SL для ближчих цілей
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Близька ціль = тісний SL
    (1.0880, 40),  # Середня ціль = середній SL
    (1.0900, 50)   # Далека ціль = ширший SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Порада 3: поєднуйте з масштабуванням позиції**
```python
# Відкриваємо малу позицію, додаємо більше через limit-ордери
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Додаємо ще, якщо ціна піде в ралі до опору
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # на 20 pips вище
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Початковий: #{initial}, Додатковий: #{add_on}")
```

---

## 📚 Дивіться також

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT зі SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL за ринком зі SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT без SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - змінити SL/TP після виконання
