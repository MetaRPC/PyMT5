# Відкриття позиції BUY за ринком (`buy_market`)

> **Метод Sugar:** відкриває позицію BUY за поточною ринковою ціною одним викликом.

**Інформація про API:**

* **Метод:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Повертає:** номер тикета позиції (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def buy_market(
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

- Отримує з термінала поточну ціну ASK
- Створює запит на ринковий ордер BUY
- Виконує ордер із допуском slippage у 10 points
- У разі успіху повертає номер тикета

**Ключова поведінка:**

- BUY = прибуток, коли ціна ЗРОСТАЄ
- Використовує ціну ASK (вища ціна)
- Slippage за замовчуванням: 10 points
- Викликає виняток, якщо ордер не вдався
- Позиція відкривається негайно за ринком

---

## ⚡ Під капотом

```
MT5Sugar.buy_market()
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
2. Sugar будує OrderSendRequest з TMT5_ORDER_TYPE_BUY
3. Sugar викликає Service.place_order() із запитом
4. Service передає виклик до Account.order_send()
5. Account надсилає gRPC-запит до термінала
6. Sugar перевіряє returned_code == 10009 (TRADE_RETCODE_DONE)
7. Повертає номер тикета з result.order

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `buy_market()`, коли:**

- Очікуєте, що ціна піде ВГОРУ
- Потрібне негайне виконання позиції
- Не потрібні Stop Loss чи Take Profit (простий вхід)
- Будуєте базові торгові стратегії

**Не використовуйте, коли:**

- Потрібні SL/TP під час входу (використовуйте `buy_market_with_sltp()`)
- Хочете увійти за конкретною ціною (використовуйте `buy_limit()` або `buy_stop()`)
- Ринок закритий або неліквідний
- Ціна рухається занадто швидко (розгляньте відкладені ордери)

---

## 🔗 Приклади

### Приклад 1: базова позиція BUY

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію BUY з обсягом за замовчуванням (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Позицію відкрито: #{ticket}")

# Вивід:
# Позицію відкрито: #123456789
```

### Приклад 2: BUY з довільними параметрами

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію BUY обсягом 0.1 lot на GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Приклад 3: обробка помилок

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Успіх! Ticket: {ticket}")

        # Отримуємо поточний баланс після угоди
        balance = await sugar.get_balance()
        print(f"Новий баланс: ${balance}")

    except RuntimeError as e:
        print(f"Не вдалося виконати ордер: {e}")
        # Обробляємо збій (наприклад, недостатня маржа, ринок закрито)
```

---

## Типові помилки

**Помилка 1: не вказано символ**
```python
# ERROR: No default symbol set
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Викликає ValueError
```

**Рішення:** завжди встановлюйте символ за замовчуванням або передавайте символ явно
```python
# Варіант 1: встановити за замовчуванням
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Варіант 2: передати явно
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Помилка 2: недостатня маржа**
```python
# ERROR: Trying to open position larger than account margin allows
try:
    ticket = await sugar.buy_market(volume=10.0)  # Завеликий обсяг
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Рішення:** перевіряйте вільну маржу перед торгівлею
```python
free_margin = await sugar.get_free_margin()
# Обчислюємо безпечний обсяг на основі вільної маржі
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Помилка 3: ринок закрито**
```python
# ERROR: Trying to trade during weekend or holidays
try:
    ticket = await sugar.buy_market()  # Ринок закрито
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Рішення:** перевіряйте години роботи ринку або коректно обробляйте збій
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Ринок закрито, спробуємо пізніше")
    else:
        raise
```

---

## Корисні поради

**Порада 1: збережіть тикет для подальших операцій**
```python
# Відкриваємо позицію та зберігаємо тикет
ticket = await sugar.buy_market(volume=0.1)

# Пізніше: закриваємо саме цю позицію
await sugar.close_position(ticket)
```

**Порада 2: використовуйте magic numbers для групування угод**
```python
# Угоди стратегії 1 використовують magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Угоди стратегії 2 використовують magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Закриваємо лише угоди стратегії 1, фільтруючи за magic number
```

**Порада 3: перевіряйте ціну перед відкриттям**
```python
# Перевіряємо, що ціна входу прийнятна
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Торгуємо лише якщо spread прийнятний
if spread < 0.0005:  # 5 pips для EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread занадто широкий: {spread}")
```

---

## 📚 Дивіться також

- [sell_market](sell_market.md) - відкрити позицію SELL за ринком
- [buy_limit](buy_limit.md) - розмістити відкладений ордер BUY LIMIT
- [buy_stop](buy_stop.md) - розмістити відкладений ордер BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - відкрити BUY зі SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - закрити позицію за тикетом
