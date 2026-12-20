# Розміщення BUY LIMIT зі SL/TP (`buy_limit_with_sltp`)

> **Метод Sugar:** розміщує відкладений ордер BUY LIMIT зі Stop Loss і Take Profit.

**Інформація про API:**

* **Метод:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Повертає:** номер тикета ордера (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | Так | `0.0` | Ціна limit (має бути НИЖЧЕ поточного ASK) |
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

- Розміщує ордер BUY LIMIT нижче поточної ціни
- Встановлює SL/TP на відкладеному ордері
- Коли ордер виконується, SL/TP автоматично активні
- Підтримує як абсолютні ціни, так і pips від входу

**Ключова поведінка:**

- Ціна BUY LIMIT має бути НИЖЧЕ поточного ASK
- SL/TP обчислюються від ціни входу (не від поточної ціни)
- BUY: SL нижче входу, TP вище входу
- Обчислення pips використовує ціну входу як орієнтир
- Ордер залишається відкладеним, доки ціна не буде досягнута

---

## ⚡ Під капотом

```
MT5Sugar.buy_limit_with_sltp()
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
3. Обчислює SL/TP від ціни входу: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Будує OrderSendRequest з TMT5_ORDER_TYPE_BUY_LIMIT і SL/TP
5. Надсилає ордер через Service → Account → gRPC
6. Повертає тикет ордера, ордер залишається відкладеним

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `buy_limit_with_sltp()`, коли:**

- Хочете купити за нижчою ціною з автоматичним керуванням ризиком
- Плануєте вхід із заздалегідь визначеними SL/TP
- Застосовуєте стратегію купівлі на просадці із захистом
- Налаштовуєте ордери до руху ринку

**Не використовуйте, коли:**

- Потрібен негайний вхід (використовуйте `buy_market_with_sltp()`)
- Хочете змінити SL/TP після виконання ордера
- Ціна може ніколи не досягти рівня limit

---

## 🔗 Приклади

### Приклад 1: купівля на просадці із захистом у pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Поточний ASK: 1.0850
    # Розміщуємо BUY LIMIT на 1.0840 зі SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # на 50 pips нижче входу 1.0840
        tp_pips=100,  # на 100 pips вище входу 1.0840
        comment="Buy dip protected"
    )

    print(f"Ордер BUY LIMIT: #{ticket} на 1.0840")
    print(f"Після виконання: SL=1.0790, TP=1.0940")
```

### Приклад 2: вхід на рівні підтримки

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Підтримка на 1.0820
    support = 1.0820

    # Розміщуємо BUY LIMIT на підтримці з абсолютними SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL на 30 pips нижче підтримки
        tp=support + 0.0100,  # TP на 100 pips вище
        comment="Support bounce"
    )

    print(f"Ордер на підтримці {support}: #{ticket}")
```

### Приклад 3: сіткова торгівля із захистом

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Поточний ASK: 1.0850
    # Розміщуємо сітку ордерів BUY LIMIT нижче
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Ордер сітки #{ticket} на {entry_price}")

    print(f"Усього ордерів сітки: {len(tickets)}")
```

---

## Типові помилки

**Помилка 1: використання поточної ціни для обчислення SL/TP**
```python
# WRONG: Calculating SL/TP from current price
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ERROR: SL/TP мають бути відносно входу (1.0840), а не поточної ціни (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # НЕПРАВИЛЬНО: на основі поточної ціни
    tp=ask + 0.0100   # НЕПРАВИЛЬНО: на основі поточної ціни
)
```

**Рішення:** обчислюйте SL/TP від ціни входу або використовуйте pips
```python
entry_price = 1.0840

# Варіант 1: використати pips (автоматичне обчислення від входу)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Варіант 2: обчислити від ціни входу
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # від входу
    tp=entry_price + 0.0100   # від входу
)
```

**Помилка 2: ціна входу вище поточного ASK**
```python
# ERROR: BUY LIMIT must be BELOW current price
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Вище поточного ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Рішення:** переконайтеся, що ціна limit нижче поточного ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (нижче)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Помилка 3: забути напрямок SL/TP**
```python
# ERROR: SL above entry, TP below entry (backwards!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # НЕПРАВИЛЬНО: вище входу
    tp=1.0830   # НЕПРАВИЛЬНО: нижче входу
)
```

**Рішення:** BUY = SL нижче, TP вище
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # нижче входу
    tp=entry + 0.0100   # вище входу
)
```

---

## Корисні поради

**Порада 1: використовуйте pips для чистих ордерів**
```python
# Pips автоматично обчислюють коректні SL/TP від входу
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Буде 1.0790
    tp_pips=100,  # Буде 1.0940
    comment="Clean setup"
)
```

**Порада 2: розміщуйте ордери заздалегідь біля відомих рівнів**
```python
# Економічний календар: підтримка на 1.0820
# Розміщуємо ордер до того, як ринок досягне рівня
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Ордер чекає, доки ціна не впаде до 1.0820
```

**Порада 3: перевіряйте статус ордера пізніше**
```python
# Розміщуємо ордер
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Пізніше: перевіряємо, чи виконано
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Ордер #{ticket} виконано і тепер це позиція")
        break

if not filled:
    print(f"Ордер #{ticket} досі відкладений")
```

---

## 📚 Дивіться також

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT зі SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY за ринком зі SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT без SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - змінити SL/TP після виконання
