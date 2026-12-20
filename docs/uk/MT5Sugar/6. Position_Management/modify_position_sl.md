# Зміна лише Stop Loss позиції (`modify_position_sl`)

> **Метод Sugar:** зручний метод для зміни лише Stop Loss позиції.

**Інформація про API:**

* **Метод:** `sugar.modify_position_sl(ticket, sl)`
* **Повертає:** `True`, якщо змінено успішно, інакше `False`
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обовʼязковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Так | - | Номер ticket позиції |
| `sl` | `float` | Так | - | Нова ціна Stop Loss |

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

- Змінює лише ціну Stop Loss
- Залишає Take Profit без змін
- Зручний wrapper навколо `modify_position_sltp()`
- Чистіший синтаксис для змін лише SL

**Ключова поведінка:**

- Take Profit залишається без змін
- Має відповідати мінімальному stop level брокера
- SL має бути коректним для напряму позиції
- Усередині викликає `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Що відбувається всередині

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar викликає modify_position_sltp() з параметром sl та tp=None
2. Повний ланцюжок дивіться в [modify_position_sltp](modify_position_sltp.md)
3. Значення Take Profit зберігається з поточної позиції

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Внутрішній виклик: `src/pymt5/mt5_sugar.py:1196`

---

## Коли використовувати

**Використовуйте `modify_position_sl()`, коли:**

- Потрібно змінити лише Stop Loss
- Реалізуєте trailing stop
- Переносите SL у беззбиток
- Take Profit має залишитися без змін

**Не використовуйте, коли:**

- Потрібно змінити і SL, і TP (використовуйте `modify_position_sltp()`)
- Потрібно змінити лише TP (використовуйте `modify_position_tp()`)

---

## 🔗 Приклади

### Приклад 1: перенесення SL у беззбиток

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію за 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Чекаємо на прибуток 30 pips
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Переносимо SL у беззбиток (TP залишається на початковій цілі)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL перенесено в беззбиток: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Приклад 2: підтягування Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо з SL 50 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Початковий SL: {initial_sl}")

    # Через деякий час підтягуємо до 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL підтягнуто до: {new_sl}")

```

### Приклад 3: простий trailing stop

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Початковий SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Тягнемо стоп
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Переносимо SL лише вгору
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL підтягнуто до: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Поширені помилки

**Помилка 1: забути, що TP залишається без змін**
```python
# Якщо позиція мала TP на 1.0950, він залишиться на 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP досі 1.0950, не видалений
```

**Рішення:** щоб змінити і TP, використовуйте modify_position_sltp()
```python
# Змінюємо обидва
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Помилка 2: неправильний напрям SL**
```python
# Позиція BUY за 1.0850
ticket = await sugar.buy_market()

# ПОМИЛКА: SL вище ціни входу
await sugar.modify_position_sl(ticket, sl=1.0900)  # Неправильний напрям
```

**Рішення:** памʼятайте, для BUY: SL нижче входу
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Правильно
```

**Помилка 3: не перевіряється значення, що повертається**
```python
# Зміна може не вдатися (обмеження брокера тощо)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL міг не змінитися, якщо зміна не вдалася
```

**Рішення:** перевіряйте значення, що повертається
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Зміна SL не вдалася")
```

---

## Поради

**Порада 1: видалення SL встановленням у 0**
```python
# Видаляємо Stop Loss (TP залишаємо)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Порада 2: пакетна зміна SL для всіх позицій**
```python
# Переносимо всі позиції у беззбиток
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Переносимо SL на ціну входу
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Позицію #{pos.ticket} перенесено в беззбиток")
```

**Порада 3: поступове підтягування SL**
```python
# Поступово підтягуємо SL у міру руху ціни
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Прогресивно тугіше

for new_sl in stops:
    # Чекаємо, доки ціна виправдає тугіший SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL підтягнуто до {new_sl}")
```

---

## 📚 Дивіться також

- [modify_position_tp](modify_position_tp.md) - Змінити лише Take Profit
- [modify_position_sltp](modify_position_sltp.md) - Змінити і SL, і TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Відкрити з SL/TP
- [close_position](close_position.md) - Закрити позицію
