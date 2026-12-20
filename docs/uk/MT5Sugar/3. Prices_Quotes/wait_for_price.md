# Очікування оновлення ціни (`wait_for_price`)

> **Метод Sugar:** чекає на дійсне оновлення ціни з налаштовуваним тайм-аутом.

**Інформація про API:**

* **Метод:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Повертає:** dataclass `PriceInfo`, коли ціну отримано
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ні | `None` | Назва символу (використовує default, якщо не вказано) |
| `timeout` | `float` | Ні | `5.0` | Максимальний час очікування в секундах |

---

## Значення, що повертається

| Поле | Тип | Опис |
|-------|------|-------------|
| `symbol` | `str` | Назва символу |
| `bid` | `float` | Поточна ціна BID (ціна продажу) |
| `ask` | `float` | Поточна ціна ASK (ціна купівлі) |
| `spread` | `float` | Поточний spread (ask - bid) |
| `time` | `datetime` | Мітка часу ціни |

---

## 🏛️ Основне

**Що він робить:**

- Намагається отримати ціну в межах періоду тайм-ауту
- Використовує asyncio.timeout для операції з обмеженням у часі
- Викидає TimeoutError, якщо ціну не отримано вчасно
- Повертає PriceInfo в разі успіху

**Ключова поведінка:**

- Викидає `ValueError`, якщо символ не вказано і default не встановлено
- Викидає `TimeoutError`, якщо тайм-аут спливе до отримання ціни
- Тайм-аут за замовчуванням — 5 секунд
- Внутрішньо викликає `get_price_info()`

---

## ⚡ Під капотом

```
MT5Sugar.wait_for_price()
    ↓ обгортає тайм-аутом
MT5Sugar.get_price_info()
    ↓ викликає
MT5Service.get_symbol_tick()
    ↓ викликає
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Термінал MT5
```

**Ланцюжок викликів:**

1. Sugar обгортає get_price_info() контекстом asyncio.timeout
2. Якщо ціну отримано в межах тайм-ауту, повертає PriceInfo
3. Якщо тайм-аут спливає, викидає TimeoutError з описовим повідомленням
4. Механізм тайм-ауту запобігає безкінечному зависанню

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Внутрішній виклик get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Коли використовувати

**Використовуйте `wait_for_price()`, коли:**

- Запускаєтесь і треба переконатися в з'єднанні з ринком
- Перевіряєте, що символ має живі котирування
- Потрібна ціна з гарантією тайм-ауту
- Будуєте надійні послідовності запуску

**Не використовуйте, коли:**

- Ви знаєте, що ринок відкрито (використовуйте `get_price_info()`)
- Потрібні потокові оновлення (використовуйте стрімінг прибутку позицій)
- Тайм-аут не важливий (використовуйте `get_price_info()`)

---

## 🔗 Приклади

### Приклад 1: Безпечний запуск з'єднання

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Зачекати до 10 секунд на дійсну ціну
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"З'єднання підтверджено! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Не вдалося отримати ціну: {e}")
        await sugar.disconnect()
        return

    # Продовжити торгову логіку
    await sugar.disconnect()
```

### Приклад 2: Валідація кількох символів

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Немає доступних котирувань")

    await sugar.disconnect()
```

### Приклад 3: Повтор з експоненційною затримкою

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Успіх зі спроби {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Спроба {attempt + 1} не вдалася, повторюємо...")
            timeout *= 2  # Експоненційна затримка

            if attempt == max_attempts - 1:
                print("Усі спроби не вдалися")

    await sugar.disconnect()
```

---

## Поширені помилки

**Помилка 1: Надто короткий тайм-аут**
```python
# ERROR: Тайм-аут надто короткий для повільних з'єднань
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Не спрацьовує навіть із дійсним з'єднанням
    pass
```

**Рішення:** Використовуйте розумний тайм-аут (5-10 секунд)
```python
# Дайте достатньо часу для мережі й терміналу
price = await sugar.wait_for_price(timeout=10.0)
```

**Помилка 2: Використання під час закриття ринку**
```python
# Ринок закрито, завжди буде тайм-аут
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Очікувано у вихідні/свята
    pass
```

**Рішення:** Спершу перевіряйте години ринку або коректно обробляйте тайм-аут
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Ринок може бути закритий або символ недоступний")
```

**Помилка 3: Не обробляти TimeoutError**
```python
# ERROR: Необроблений виняток аварійно завершує програму
price = await sugar.wait_for_price(timeout=3.0)  # Може викинути виняток!
```

**Рішення:** Завжди загортайте в try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Коректно обробити тайм-аут
    logger.error(f"Тайм-аут ціни: {e}")
```

---

## Поради

**Порада 1: Валідуйте з'єднання після підключення**
```python
await sugar.quick_connect("YourBroker-Demo")

# Переконатися, що з'єднання повністю працездатне
try:
    await sugar.wait_for_price(timeout=10.0)
    print("З'єднання готове")
except TimeoutError:
    print("З'єднання встановлено, але немає ринкових даних")
```

**Порада 2: Використовуйте для визначення годин ринку**
```python
# Швидка перевірка доступності ринку
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Ринок {'відкритий' if market_open else 'закритий'}")
```

**Порада 3: Поєднуйте з вибором символу**
```python
# Переконатися, що символ обрано і він має котирування
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Зачекати на ціну, щоб підтвердити, що вибір спрацював
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} обрано і отримує котирування")
except TimeoutError:
    print(f"{symbol} не вдалося обрати або немає котирувань")
```

---

## 📚 Див. також

- [get_price_info](get_price_info.md) — отримати ціну без тайм-ауту
- [get_bid](get_bid.md) — отримати лише ціну BID
- [get_ask](get_ask.md) — отримати лише ціну ASK
- [get_spread](get_spread.md) — отримати лише spread
