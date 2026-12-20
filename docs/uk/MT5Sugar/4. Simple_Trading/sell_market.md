# Відкриття позиції SELL за ринком (`sell_market`)

> **Метод Sugar:** відкриває позицію SELL за поточною ринковою ціною одним викликом.

**Інформація про API:**

* **Метод:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Повертає:** номер тикета позиції (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ні | `None` | Торговий символ (якщо не вказано, використовується символ за замовчуванням) |
| `volume` | `float` | Ні | `0.01` | Обсяг позиції в lots |
| `comment` | `str` | Ні | `""` | Коментар до ордера (видимий у терміналі) |
| `magic` | `int` | Ні | `0` | Magic number для ідентифікації ордера |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `int` | Номер тикета позиції (унікальний ідентифікатор) |

**Викликає винятки:**

- `ValueError`, якщо символ не вказано і немає символу за замовчуванням
- `RuntimeError`, якщо виконання ордера не вдалося (`returned_code != 10009`)

---

## 🏛️ Основне

**Що робить:**

- Отримує з термінала поточну ціну BID
- Створює запит на ринковий ордер SELL
- Виконує ордер із допуском slippage у 10 points
- У разі успіху повертає номер тикета

**Ключова поведінка:**

- SELL = прибуток, коли ціна ПАДАЄ
- Використовує ціну BID (нижча ціна)
- Slippage за замовчуванням: 10 points
- Викликає виняток, якщо ордер не вдався
- Позиція відкривається негайно за ринком

---

## ⚡ Під капотом

```
MT5Sugar.sell_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar отримує поточний tick через шар Service
2. Sugar будує OrderSendRequest з TMT5_ORDER_TYPE_SELL
3. Sugar викликає Service.place_order() із запитом
4. Service передає виклик до Account.order_send()
5. Account надсилає gRPC-запит до термінала
6. Sugar перевіряє returned_code == 10009 (TRADE_RETCODE_DONE)
7. Повертає номер тикета з result.order

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `sell_market()`, коли:**

- Очікуєте, що ціна піде ВНИЗ
- Потрібне негайне виконання позиції
- Не потрібні Stop Loss чи Take Profit (простий вхід)
- Будуєте базові торгові стратегії

**Не використовуйте, коли:**

- Потрібні SL/TP під час входу (використовуйте `sell_market_with_sltp()`)
- Хочете увійти за конкретною ціною (використовуйте `sell_limit()` або `sell_stop()`)
- Ринок закритий або неліквідний
- Ціна рухається занадто швидко (розгляньте відкладені ордери)

---

## 🔗 Приклади

### Приклад 1: базова позиція SELL

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію SELL з обсягом за замовчуванням (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Позицію відкрито: #{ticket}")

# Вивід:
# Позицію відкрито: #123456790
```

### Приклад 2: SELL з довільними параметрами

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію SELL обсягом 0.1 lot на GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Приклад 3: стратегія хеджування (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Відкриваємо протилежні позиції для хеджування
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Хедж відкрито: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Відстежуємо та пізніше закриваємо прибуткову сторону
        balance = await sugar.get_balance()
        print(f"Баланс: ${balance}")

    except RuntimeError as e:
        print(f"Хеджування не вдалося: {e}")
```

---

## Типові помилки

**Помилка 1: плутанина BUY і SELL**
```python
# WRONG: Thinking SELL means "sell to close" a position
# SELL відкриває НОВУ позицію, що дає прибуток від падіння ціни
ticket = await sugar.sell_market()  # Відкриває нову позицію SELL

# Щоб закрити позицію, використовуйте close_position()
await sugar.close_position(ticket)
```

**Рішення:** пам'ятайте, що SELL = відкриття короткої позиції
```python
# Відкриваємо коротку (SELL) позицію
sell_ticket = await sugar.sell_market()  # Прибуток, якщо ціна падає

# Закриваємо цю позицію
await sugar.close_position(sell_ticket)
```

**Помилка 2: подумки використовувати ASK замість BID**
```python
# SELL використовує ціну BID (нижчу)
# Якщо поточні ціни: BID=1.08430, ASK=1.08445
# SELL відкривається на 1.08430 (BID)
# Прибуток, якщо ціна падає нижче 1.08430
```

**Рішення:** пам'ятайте: SELL використовує BID, BUY використовує ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL відкривається на BID
sell_ticket = await sugar.sell_market()  # Відкривається на 1.08430
```

**Помилка 3: неправильні очікування щодо напрямку прибутку**
```python
# WRONG: Expecting profit when price rises
ticket = await sugar.sell_market()
# Ціна йде з 1.0843 → 1.0850
# Результат: ЗБИТОК (не прибуток)

# CORRECT: Profit when price falls
ticket = await sugar.sell_market()
# Ціна йде з 1.0843 → 1.0835
# Результат: ПРИБУТОК
```

---

## Корисні поради

**Порада 1: перевіряйте тренд перед SELL**
```python
# Проста ковзна середня для перетину тренду
current_price = await sugar.get_bid()

# SELL, коли ціна нижче ковзної середньої (низхідний тренд)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Порада 2: поєднуйте з моніторингом позиції**
```python
import asyncio

# Відкриваємо SELL і відстежуємо прибуток
ticket = await sugar.sell_market(volume=0.1)

# Опитуємо прибуток позиції, доки не буде досягнуто цілі
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # позиція вже не відкрита
    print(f"Поточний прибуток: ${pos.profit:.2f}")

    # Закриваємо, якщо досягнуто цілі прибутку
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Порада 3: перевіряйте spread перед SELL**
```python
# Переконуємося у вузькому spread перед продажем
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips для EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread занадто широкий для SELL: {spread}")
```

---

## 📚 Дивіться також

- [buy_market](buy_market.md) - відкрити позицію BUY за ринком
- [sell_limit](sell_limit.md) - розмістити відкладений ордер SELL LIMIT
- [sell_stop](sell_stop.md) - розмістити відкладений ордер SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - відкрити SELL зі SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - закрити позицію за тикетом
