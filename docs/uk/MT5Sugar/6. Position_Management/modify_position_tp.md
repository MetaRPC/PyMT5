# Зміна лише Take Profit позиції (`modify_position_tp`)

> **Метод Sugar:** зручний метод для зміни лише Take Profit позиції.

**Інформація про API:**

* **Метод:** `sugar.modify_position_tp(ticket, tp)`
* **Повертає:** `True`, якщо змінено успішно, інакше `False`
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обовʼязковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Так | - | Номер ticket позиції |
| `tp` | `float` | Так | - | Нова ціна Take Profit |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `bool` | `True`, якщо зміну виконано успішно (return_code == 10009), інакше `False` |

**Викидає:**
- `ValueError`, якщо позицію з указаним ticket не знайдено

---

## 🏛️ Основне

**Що робить:**

- Змінює лише ціну Take Profit
- Залишає Stop Loss без змін
- Зручний wrapper навколо `modify_position_sltp()`
- Чистіший синтаксис для змін лише TP

**Ключова поведінка:**

- Stop Loss залишається без змін
- Має відповідати мінімальному stop level брокера
- TP має бути коректним для напряму позиції
- Усередині викликає `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Що відбувається всередині

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar викликає modify_position_sltp() з параметром tp та sl=None
2. Повний ланцюжок дивіться в [modify_position_sltp](modify_position_sltp.md)
3. Значення Stop Loss зберігається з поточної позиції

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Внутрішній виклик: `src/pymt5/mt5_sugar.py:1196`

---

## Коли використовувати

**Використовуйте `modify_position_tp()`, коли:**

- Потрібно змінити лише Take Profit
- Розширюєте цільовий рівень прибутку
- Додаєте TP до позиції без TP
- Stop Loss має залишитися без змін

**Не використовуйте, коли:**

- Потрібно змінити і SL, і TP (використовуйте `modify_position_sltp()`)
- Потрібно змінити лише SL (використовуйте `modify_position_sl()`)

---

## 🔗 Приклади

### Приклад 1: додавання TP до позиції

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію без TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Спочатку без TP
    )

    print(f"Позицію відкрито: #{ticket} лише з SL")

    # Пізніше додаємо Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP додано на {tp_price}")

```

### Приклад 2: розширення цільового рівня прибутку

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо з консервативним TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Консервативне співвідношення R/R 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Початковий TP: {initial_tp} (50 pips)")

    # Якщо тренд продовжується, розширюємо TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Розширюємо TP до 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP розширено до {new_tp} (100 pips)")

```

### Приклад 3: динамічний TP на основі волатильності

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Обчислюємо TP на основі нещодавнього руху ціни (спрощено)
    # У реальному сценарії використовуйте ATR або інший показник волатильності
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Встановлюємо TP на рівні 3x поточного spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Динамічний TP встановлено на {tp_price}")
        print(f"Відстань TP: {tp_distance:.5f}")

```

---

## Поширені помилки

**Помилка 1: забути, що SL залишається без змін**
```python
# Якщо позиція мала SL на 1.0800, він залишиться на 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL досі 1.0800, не видалений
```

**Рішення:** щоб змінити і SL, використовуйте modify_position_sltp()
```python
# Змінюємо обидва
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Помилка 2: неправильний напрям TP**
```python
# Позиція BUY за 1.0850
ticket = await sugar.buy_market()

# ПОМИЛКА: TP нижче ціни входу
await sugar.modify_position_tp(ticket, tp=1.0800)  # Неправильний напрям
```

**Рішення:** памʼятайте, для BUY: TP вище входу
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Правильно
```

**Помилка 3: встановлення TP занадто близько**
```python
# Брокер вимагає мінімальну відстань
bid = await sugar.get_bid()  # 1.0850

# ПОМИЛКА: TP лише за 2 pips (мінімум брокера - 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Повертає False
```

**Рішення:** дотримуйтесь мінімального stop level брокера
```python
bid = await sugar.get_bid()

# Використовуйте щонайменше мінімум брокера (наприклад, 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Поради

**Порада 1: видалення TP встановленням у 0**
```python
# Видаляємо Take Profit (SL залишаємо)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Порада 2: масштабування TP за розміром позиції**
```python
# Більші позиції = ближчий TP (менший ризик)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Велика позиція: консервативний TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Мала позиція: агресивний TP (100 pips)
        tp = pos.price_open + 0.0100

    # Для позицій BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Порада 3: прогресивне коригування TP**
```python
# Розширюємо TP у міру переходу позиції в прибуток
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Прогресивні цілі

for new_tp in tps:
    # Чекаємо, доки ціна наблизиться до поточного TP
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP розширено до {new_tp}")
```

---

## 📚 Дивіться також

- [modify_position_sl](modify_position_sl.md) - Змінити лише Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - Змінити і SL, і TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Відкрити з SL/TP
- [close_position](close_position.md) - Закрити позицію
