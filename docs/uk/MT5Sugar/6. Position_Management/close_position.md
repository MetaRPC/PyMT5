# Повне закриття позиції (`close_position`)

> **Метод Sugar:** закриває відкриту позицію за номером ticket одним викликом.

**Інформація про API:**

* **Метод:** `sugar.close_position(ticket: int)`
* **Повертає:** `True`, якщо закрито успішно, інакше `False`
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обовʼязковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Так | - | Номер ticket позиції, яку потрібно закрити |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `bool` | `True`, якщо позицію закрито (return_code == 10009), інакше `False` |

---

## 🏛️ Основне

**Що робить:**

- Закриває всю позицію за номером ticket
- Автоматично створює зустрічний ринковий ордер (BUY→SELL, SELL→BUY)
- Повертає булевий статус успіху
- Перевіряє код повернення від терміналу

**Ключова поведінка:**

- Позиції BUY закриваються ордером SELL за ціною BID
- Позиції SELL закриваються ордером BUY за ціною ASK
- Повертає False, якщо закриття не вдалося (без винятку)
- У разі успіху позиція видаляється з терміналу

---

## ⚡ Що відбувається всередині

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar створює OrderCloseRequest з ticket
2. Sugar викликає Service.close_order()
3. Service передає виклик у Account.order_close()
4. Account надсилає gRPC-запит до терміналу
5. Термінал створює зустрічний ринковий ордер, щоб закрити позицію
6. Sugar перевіряє return_code == 10009 (TRADE_RETCODE_DONE)
7. Повертає True у разі успіху, False у разі невдачі

**Повʼязані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Коли використовувати

**Використовуйте `close_position()`, коли:**

- Потрібно повністю вийти з позиції
- Вручну фіксуєте прибуток або обмежуєте збитки
- Потрібне екстрене закриття позиції
- Прибираєте позиції наприкінці торгової сесії

**Не використовуйте, коли:**

- Потрібне часткове закриття (використовуйте `close_position_partial()`)
- Потрібно закрити всі позиції (використовуйте `close_all_positions()`)
- Позицію вже закрито

---

## 🔗 Приклади

### Приклад 1: базове закриття позиції

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"Позицію відкрито: #{ticket}")

    # Закриваємо позицію
    success = await sugar.close_position(ticket)

    if success:
        print(f"Позицію #{ticket} успішно закрито")
    else:
        print(f"Не вдалося закрити позицію #{ticket}")
```

### Приклад 2: закриття з перевіркою прибутку

```python
async def close_with_profit_check():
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

    # Відстежуємо прибуток
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Поточний прибуток: ${profit:.2f}")

        # Закриваємо, якщо прибуток >= $50 або збиток >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Позицію закрито за ${profit:.2f}")
                break
            else:
                print("Закрити не вдалося, повторна спроба...")

        await asyncio.sleep(5)
```

### Приклад 3: закриття кількох позицій

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо кілька позицій
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Позиція {i+1}: #{ticket}")

    # Закриваємо кожну позицію
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Закрито #{ticket}")
        else:
            print(f"Невдача #{ticket}")
```

---

## Поширені помилки

**Помилка 1: не перевіряється значення, що повертається**
```python
# ПОГАНО: припускати, що закриття завжди вдається
await sugar.close_position(ticket)
# Позиція може залишитися відкритою, якщо закриття не вдалося!
```

**Рішення:** завжди перевіряйте значення, що повертається
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Не вдалося закрити позицію {ticket}")
    # Обробіть невдачу (повтор, оповіщення тощо)
```

**Помилка 2: спроба закрити вже закриту позицію**
```python
# Закриваємо позицію
await sugar.close_position(ticket)

# ПОМИЛКА: спроба закрити ще раз
await sugar.close_position(ticket)  # Повертає False
```

**Рішення:** відстежуйте закриті позиції
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Пізніше: перевірка перед закриттям
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Помилка 3: ігнорування умов ринку**
```python
# Ринок закрито на вихідних
success = await sugar.close_position(ticket)  # Повертає False
```

**Рішення:** перевіряйте години роботи ринку або коректно обробляйте ситуацію
```python
success = await sugar.close_position(ticket)

if not success:
    # Можливо, ринок закрито, проблема зі зʼєднанням тощо
    print("Закрити не вдалося - перевірте стан ринку")
```

---

## Поради

**Порада 1: використовуйте try-except для надійності**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Позицію закрито")
    else:
        print("Закриття повернуло False")

except Exception as e:
    print(f"Виняток під час закриття: {e}")
```

**Порада 2: поєднуйте з перевіркою прибутку позиції**
```python
# Отримуємо підсумковий прибуток перед закриттям
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Закрито з прибутком: ${profit:.2f}")
```

**Порада 3: закриття позицій за magic number**
```python
# Отримуємо всі позиції
positions_data = await sugar._service.get_opened_orders()

# Закриваємо лише позиції з певним magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Закрито magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Дивіться також

- [close_all_positions](close_all_positions.md) - Закрити всі відкриті позиції
- [close_position_partial](close_position_partial.md) - Частково закрити позицію
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Відкрити позицію BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Відкрити позицію SELL
