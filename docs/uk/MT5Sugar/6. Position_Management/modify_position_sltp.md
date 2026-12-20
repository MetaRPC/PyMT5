# Зміна SL/TP позиції (`modify_position_sltp`)

> **Метод Sugar:** змінює Stop Loss та/або Take Profit відкритої позиції.

**Інформація про API:**

* **Метод:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Повертає:** `True`, якщо змінено успішно, інакше `False`
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обовʼязковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Так | - | Номер ticket позиції |
| `sl` | `Optional[float]` | Ні | `None` | Нова ціна Stop Loss (None, щоб залишити поточну) |
| `tp` | `Optional[float]` | Ні | `None` | Нова ціна Take Profit (None, щоб залишити поточну) |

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

- Отримує поточну позицію за ticket
- Змінює Stop Loss та/або Take Profit
- Зберігає незмінені значення
- Перевіряє зміну з терміналом

**Ключова поведінка:**

- Передайте `None`, щоб залишити поточний SL або TP без змін
- Має відповідати мінімальному stop level брокера
- SL/TP мають бути коректними для напряму позиції
- Повертає False, якщо зміна не вдалася

---

## ⚡ Що відбувається всередині

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar отримує всі позиції через Service.get_opened_orders()
2. Sugar шукає позицію з відповідним ticket
3. Якщо не знайдено, викидає ValueError
4. Sugar зберігає поточний SL/TP, якщо нові значення дорівнюють None
5. Sugar створює OrderModifyRequest з ticket і новими SL/TP
6. Sugar викликає Service.modify_order()
7. Service передає виклик у Account.order_modify()
8. Повертає True, якщо returned_code == 10009, інакше False

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Коли використовувати

**Використовуйте `modify_position_sltp()`, коли:**

- Коригуєте Stop Loss після того, як позиція перейшла в прибуток
- Встановлюєте Take Profit після відкриття позиції
- Реалізуєте стратегії trailing stop
- Коригуєте керування ризиком

**Не використовуйте, коли:**

- Потрібно змінити лише SL (для ясності використовуйте `modify_position_sl()`)
- Потрібно змінити лише TP (для ясності використовуйте `modify_position_tp()`)
- Позицію вже закрито

---

## 🔗 Приклади

### Приклад 1: додавання SL/TP до наявної позиції

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію без SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Позицію відкрито: #{ticket}")

    # Додаємо SL/TP після відкриття
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss на 1.0800
        tp=1.0950   # Take Profit на 1.0950
    )

    if success:
        print("SL/TP успішно додано")
    else:
        print("Не вдалося додати SL/TP")

```

### Приклад 2: перенесення Stop Loss у беззбиток

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію BUY за 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Початковий SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Відстежуємо позицію
    while True:
        current_price = await sugar.get_bid()

        # Переносимо SL у беззбиток за прибутку 30 pips
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Переносимо SL на вхід (беззбиток)
                tp=None          # Залишаємо TP без змін
            )

            if success:
                print("Stop Loss перенесено в беззбиток")
                break

        await asyncio.sleep(5)

```

### Приклад 3: trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Початковий SL 50 pips

    # Встановлюємо початковий SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Тягнемо стоп
    while True:
        current_price = await sugar.get_bid()

        # Оновлюємо найкращу ціну
        if current_price > best_price:
            best_price = current_price

            # Обчислюємо новий SL
            new_sl = best_price - trailing_distance

            # Переносимо SL лише вгору, ніколи вниз
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL підтягнуто до {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Поширені помилки

**Помилка 1: неправильний напрям SL/TP**
```python
# Позиція BUY відкрита за 1.0850
ticket = await sugar.buy_market()

# ПОМИЛКА: SL вище входу, TP нижче входу (навпаки!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # НЕПРАВИЛЬНО: SL вище входу
    tp=1.0800   # НЕПРАВИЛЬНО: TP нижче входу
)
# Зміна, найімовірніше, не вдасться
```

**Рішення:** памʼятайте, для BUY: SL нижче, TP вище
```python
# Позиція BUY за 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Правильно: SL нижче входу
    tp=1.0950   # Правильно: TP вище входу
)
```

**Помилка 2: не обробляється ситуація, коли позицію не знайдено**
```python
# Позицію вже закрито або ticket недійсний
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Рішення:** спершу перевірте, чи існує позиція
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Позицію {ticket} не знайдено")
```

**Помилка 3: SL/TP занадто близько до поточної ціни**
```python
# Брокер вимагає мінімальний stop level 10 pips
bid = await sugar.get_bid()  # 1.0850

# ПОМИЛКА: SL лише за 2 pips (мінімум брокера - 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Занадто близько!
)
# Повертає False
```

**Рішення:** дотримуйтесь мінімального stop level брокера
```python
bid = await sugar.get_bid()

# Використовуйте щонайменше мінімум брокера (наприклад, 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # За 10 pips
)
```

---

## Поради

**Порада 1: змінюйте лише те, що потрібно**
```python
# Змінюємо лише SL, залишаємо TP без змін
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Змінюємо лише TP, залишаємо SL без змін
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Змінюємо обидва
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Порада 2: видалення SL/TP встановленням у 0**
```python
# Видаляємо Stop Loss і Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Порада 3: пакетна зміна кількох позицій**
```python
# Змінюємо SL для всіх позицій
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Переносимо SL у беззбиток для всіх прибуткових позицій
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Ціна входу
            tp=None
        )
        print(f"Позицію #{pos.ticket} перенесено в беззбиток")
```

---

## 📚 Дивіться також

- [modify_position_sl](modify_position_sl.md) - Змінити лише Stop Loss
- [modify_position_tp](modify_position_tp.md) - Змінити лише Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Відкрити з SL/TP
- [close_position](close_position.md) - Повністю закрити позицію
