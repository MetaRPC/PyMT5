# Часткове закриття позиції (`close_position_partial`)

> **Метод Sugar:** закриває частину позиції на вказаний обсяг.

**Інформація про API:**

* **Метод:** `sugar.close_position_partial(ticket, volume)`
* **Повертає:** `True`, якщо часткове закриття успішне, інакше `False`
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обовʼязковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Так | - | Номер ticket позиції |
| `volume` | `float` | Так | - | Обсяг для закриття (має бути меншим за обсяг позиції) |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `bool` | `True`, якщо часткове закриття успішне (return_code == 10009), інакше `False` |

**Викидає:**

- `ValueError`, якщо позицію не знайдено
- `ValueError`, якщо volume >= обсягу позиції

---

## 🏛️ Основне

**Що робить:**

- Закриває вказаний обсяг відкритої позиції
- Решта обсягу залишається як вихідна позиція
- Створює зустрічний ринковий ордер на вказаний обсяг
- Ticket вихідної позиції залишається зі зменшеним обсягом

**Ключова поведінка:**

- Обсяг має бути меншим за обсяг позиції
- Позиції BUY: закриваються ордером SELL за ціною BID
- Позиції SELL: закриваються ордером BUY за ціною ASK
- Решта позиції зберігає той самий номер ticket
- Використовує усталене прослизання 10 points

---

## ⚡ Що відбувається всередині

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar отримує всі позиції, щоб знайти відповідний ticket
2. Викидає ValueError, якщо позицію не знайдено
3. Перевіряє volume < position.volume (викидає, якщо >=)
4. Визначає зустрічний тип ордера (BUY→SELL, SELL→BUY)
5. Отримує поточну ціну tick (BID для SELL, ASK для BUY)
6. Створює OrderSendRequest зі зустрічною операцією та частковим обсягом
7. Надсилає ордер через Service.place_order()
8. Повертає True, якщо returned_code == 10009

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `close_position_partial()`, коли:**

- Частково фіксуєте прибуток на цільових рівнях
- Поступово виходите з позицій
- Зменшуєте експозицію, залишаючи позицію відкритою
- Реалізуєте багатоступеневі стратегії виходу

**Не використовуйте, коли:**

- Потрібно закрити всю позицію (використовуйте `close_position()`)
- Обсяг дорівнює або перевищує обсяг позиції
- Позицію вже закрито

---

## 🔗 Приклади

### Приклад 1: фіксація половини прибутку

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Позицію відкрито: #{ticket}, 0.10 lots")

    # Чекаємо на прибуток (спрощено)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Закриваємо половину позиції
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Закрито 0.05 lots, 0.05 lots залишається")
    else:
        print("Часткове закриття не вдалося")

```

### Приклад 2: багатоступенева стратегія виходу

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Позиція: #{ticket}, 0.30 lots за {entry_price}")

    # Вихід у 3 етапи
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Чекаємо, доки ціна досягне цілі
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Закрито {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Усі цілі досягнуто, позицію повністю закрито")

```

### Приклад 3: зменшення ризику на прибутку

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо позицію
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Закриваємо 75% за прибутку 50 pips, залишаємо 25% працювати
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Закриваємо 0.15 lots (75%), залишаємо 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Закрито 75%, залишаємо 25% працювати з trailing stop")

                # Переносимо решту 0.05 lots у беззбиток
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Поширені помилки

**Помилка 1: завеликий обсяг**
```python
# Позиція має 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ПОМИЛКА: не можна закрити 0.10 або більше
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Рішення:** завжди закривайте менше за обсяг позиції
```python
# Закриваємо частину, не все
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Помилка 2: не відстежується обсяг, що залишився**
```python
# Відкриваємо 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Закриваємо 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# ПОМИЛКА: не можна закрити 0.06 (залишилося лише 0.05)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Рішення:** відстежуйте або перевіряйте обсяг, що залишився
```python
# Перевіряємо обсяг позиції перед закриттям
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Обсяг, що залишився: {remaining}")

        # Закриваємо лише те, що залишилося
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Помилка 3: кілька часткових закриттів без оновлення обсягу**
```python
# Відкриваємо 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Закриваємо поетапно
await sugar.close_position_partial(ticket, 0.10)  # залишилося 0.20
await sugar.close_position_partial(ticket, 0.10)  # залишилося 0.10
await sugar.close_position_partial(ticket, 0.10)  # залишилося 0.00

# ПОМИЛКА: позицію повністю закрито, ticket недійсний для подальших часткових закриттів
await sugar.close_position_partial(ticket, 0.05)
```

**Рішення:** перевіряйте, чи досі існує позиція
```python
# Після кожного часткового закриття перевіряйте, чи існує позиція
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Перевіряємо, чи досі існує позиція
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Позицію повністю закрито")
```

---

## Поради

**Порада 1: поступовий вихід за відсотком**
```python
# Отримуємо поточний обсяг позиції
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Закриваємо 50% позиції
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Закрито 50%: {close_volume} lots")
```

**Порада 2: поєднання з коригуванням SL**
```python
# Закриваємо частину та переносимо SL у беззбиток
entry_price = 1.0850

# Закриваємо 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Переносимо SL у беззбиток для решти
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Порада 3: пірамідальна стратегія виходу**
```python
# Вихід у пірамідальний спосіб (спершу більші обсяги)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Закриваємо половину
    (0.10, "33%"),  # Закриваємо третину решти
    (0.05, "17%")   # Залишаємо малий обсяг працювати
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Закрито {label}: {volume} lots")

    await asyncio.sleep(60)  # Чекаємо між виходами
```

---

## 📚 Дивіться також

- [close_position](close_position.md) - Закрити всю позицію
- [close_all_positions](close_all_positions.md) - Закрити всі позиції
- [modify_position_sltp](modify_position_sltp.md) - Змінити SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Відкрити позицію BUY
