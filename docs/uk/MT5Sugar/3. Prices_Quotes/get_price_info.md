# Отримання повної інформації про ціну (`get_price_info`)

> **Метод Sugar:** повертає повні дані про ціну (BID, ASK, spread, мітка часу) в одному виклику.

**Інформація про API:**

* **Метод:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Повертає:** dataclass `PriceInfo` з bid, ask, spread, time, symbol
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | За замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ні | `None` | Назва символу (використовує default, якщо не вказано) |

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

- Отримує повні дані tick із терміналу MT5
- Обчислює spread автоматично
- Повертає структурований dataclass PriceInfo
- Використовує default символ, якщо не вказано

**Ключова поведінка:**

- Викидає `ValueError`, якщо символ не вказано і default не встановлено
- Повертає ринкові дані в реальному часі
- Spread обчислюється (не з поля spread терміналу)

---

## ⚡ Під капотом

```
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

1. Sugar валідує символ (використовує default або викидає помилку)
2. Service отримує tick через шар Account
3. Account надсилає gRPC-запит до терміналу
4. Sugar загортає результат у dataclass PriceInfo з обчисленим spread

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Коли використовувати

**Використовуйте `get_price_info()`, коли:**

- Вам потрібен повний знімок ціни з міткою часу
- Будуєте системи моніторингу цін
- Потрібно журналювати дані ціни з точним часом
- Бажаєте структуровані дані замість окремих викликів

**Не використовуйте, коли:**

- Вам потрібен лише BID або ASK (використовуйте `get_bid()` чи `get_ask()`)
- Вам потрібен лише spread (використовуйте `get_spread()`)
- Потрібні потокові оновлення (використовуйте натомість стрімінг прибутку позицій)

---

## 🔗 Приклади

### Приклад 1: Базова інформація про ціну

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Отримати повну інформацію про ціну
    price = await sugar.get_price_info()

    print(f"Символ: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Час: {price.time}")

    await sugar.disconnect()

# Вивід:
# Символ: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Час: 2026-02-03 14:23:15
```

### Приклад 2: Ціна для конкретного символу

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Отримати ціни для кількох символів
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Приклад 3: Система журналювання цін

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Журналювати ціни кожні 5 секунд
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Поширені помилки

**Помилка 1: Default символ не встановлено**
```python
# ERROR: Символ не вказано
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Викидає ValueError
```

**Рішення:** Завжди вказуйте символ або встановлюйте default
```python
# Варіант 1: встановити default
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Варіант 2: передати явно
price = await sugar.get_price_info("EURUSD")
```

**Помилка 2: Використання застарілих даних про ціну**
```python
# Ціна — це знімок, а не живе оновлення
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Показує стару ціну 60 секунд тому
```

**Рішення:** Завжди отримуйте свіжі дані перед використанням
```python
# Отримати новий знімок за потреби
price = await sugar.get_price_info()
print(price.bid)  # Поточна ціна
```

---

## Поради

**Порада 1: Структуровані дані для зручного доступу**

```python
price = await sugar.get_price_info()

# Чистий доступ до всіх полів
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Порада 2: Використовуйте для валідації ціни**

```python
price = await sugar.get_price_info()

# Перевірити, чи spread надто широкий
if price.spread > 0.0005:  # 5 pips для EURUSD
    print(f"Попередження: Виявлено широкий spread ({price.spread})")
```

**Порада 3: Поєднуйте з інформацією про символ**

```python
# Отримати ціну та обчислити у валюті рахунку
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Використати ціну з digits символу для правильного форматування
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Див. також

- [get_bid](get_bid.md) — отримати лише ціну BID
- [get_ask](get_ask.md) — отримати лише ціну ASK
- [get_spread](get_spread.md) — отримати лише spread
- [wait_for_price](wait_for_price.md) — зачекати на оновлення ціни з тайм-аутом
