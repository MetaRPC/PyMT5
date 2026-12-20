# Отримання значення тіка та розміру контракту для символів

> **Запит:** інформація про значення тіка та розмір контракту для кількох символів.

**Інформація про API:**

* **Низькорівневий API:** `MT5Account.tick_value_with_size(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.AccountHelper`
* **Proto-визначення:** `TickValueWithSize` (визначено в `mt5-term-api-account-helper.proto`)
* **Enums у цьому методі:** 0 enums (проста структура даних)

### RPC

* **Сервіс:** `mt5_term_api.AccountHelper`
* **Метод:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Низькорівневий клієнт (згенерований):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Лише найнеобхідніше

* **Що це.** Отримати значення тіків і розміри контрактів для кількох символів за один виклик.
* **Навіщо це потрібно.** Розрахувати вартість позиції, вимоги до маржі та прибуток/збиток у валюті рахунку.
* **Коли використовувати.** Використовуйте перед торгівлею, щоб зрозуміти значення тіка та розмір контракту для розрахунку ризику.

---

## 🎯 Призначення

Використовуйте для отримання критично важливих торгових параметрів:

* Отримати значення тіка (вартість руху на один тік)
* Отримати розмір тіка (мінімальна зміна ціни)
* Отримати розмір контракту (розмір лота)
* Розрахувати прибуток/збиток на тік
* Зрозуміти вимоги до маржі
* Ефективно запитувати кілька символів одразу

---

## 📚 Навчальний матеріал

Детальне пояснення рядок за рядком з прикладами дивіться тут:
**-> [tick_value_with_size - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Сигнатура методу

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Повідомлення запиту:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Повідомлення відповіді:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                     | Опис                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (обов'язково) | Список імен символів для запиту                       |
| `deadline`    | `datetime` (необов'язково) | Крайній термін для виклику gRPC (datetime у UTC)     |
| `cancellation_event` | `asyncio.Event` (необов'язково) | Подія для скасування операції               |

**Використання:**

```python
from datetime import datetime, timedelta, timezone

# Запитати кілька символів
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Вивід - `TickValueWithSizeData`

| Поле                     | Тип                       | Тип Python             | Опис                                     |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Список інформації про значення/розмір тіка для кожного символу |

**Кожен TickSizeSymbol містить:**

| Поле                   | Тип      | Тип Python  | Опис                                                 |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Індекс у наборі результатів                          |
| `Name`                 | `string` | `str`       | Ім'я символу                                         |
| `TradeTickValue`       | `double` | `float`     | Значення тіка (і для прибутку, і для збитку)         |
| `TradeTickValueProfit` | `double` | `float`     | Значення тіка для розрахунку прибутку                |
| `TradeTickValueLoss`   | `double` | `float`     | Значення тіка для розрахунку збитку                  |
| `TradeTickSize`        | `double` | `float`     | Мінімальна зміна ціни (розмір тіка)                  |
| `TradeContractSize`    | `double` | `float`     | Розмір контракту (розмір лота, напр. 100000 для EURUSD) |

---

## 🧩 Нотатки та поради

* **Пакетний запит:** запитуйте кілька символів за один виклик для ефективності.
* **Значення тіка:** вартість у валюті рахунку руху на один тік.
* **Розмір контракту:** розмір одного стандартного лота (напр. 100000 одиниць для EURUSD).
* **Розрахунок прибутку/збитку:** використовуйте значення тіка та розмір тіка для розрахунку P/L на pip/tick.
* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC.
* **Потрібне підключення:** спершу викличте `connect_by_host_port()` або `connect_by_server_name()`.
* **Потокобезпека:** безпечно викликати одночасно з кількох задач asyncio.

---

## 🔗 Приклади використання

### 1) Отримати значення тіків для кількох символів

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Значення тіка: ${info.TradeTickValue:.2f}")
            print(f"  Розмір тіка: {info.TradeTickSize}")
            print(f"  Розмір контракту: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Розрахувати прибуток на pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Розрахувати прибуток на pip для заданого символу та обсягу"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Символ {symbol} не знайдено")

    info = data.symbol_tick_size_infos[0]

    # Розрахувати прибуток на pip (припускаючи 10 тіків на pip для більшості пар)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Обсяг: {lots} lots")
    print(f"  Прибуток на pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Використання:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Розрахувати вимогу до маржі

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Розрахувати вимогу до маржі для позиції"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Символ {symbol} не знайдено")

    info = data.symbol_tick_size_infos[0]

    # Маржа = (Розмір контракту * Lots * Ціна) / Кредитне плече
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Розрахунок маржі для {symbol}:")
    print(f"  Обсяг: {lots} lots")
    print(f"  Ціна: {price}")
    print(f"  Кредитне плече: 1:{leverage}")
    print(f"  Розмір контракту: {info.TradeContractSize:.0f}")
    print(f"  Необхідна маржа: ${margin:.2f}")

    return margin

# Використання:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Отримати інформацію про тік для всіх основних пар

```python
async def get_major_pairs_info(account: MT5Account):
    """Отримати інформацію про значення тіка для основних валютних пар"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nІнформація про тіки основних пар:")
    print(f"{'Символ':<10} {'Значення тіка':<12} {'Розмір тіка':<12} {'Розмір контракту':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Використання:
await get_major_pairs_info(account)
```

### 5) Розрахувати вартість позиції

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Розрахувати загальну вартість позиції"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Символ {symbol} не знайдено")

    info = data.symbol_tick_size_infos[0]

    # Вартість позиції = Розмір контракту * Lots * Ціна
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nРозрахунок вартості позиції:")
    print(f"  Символ: {symbol}")
    print(f"  Обсяг: {lots} lots")
    print(f"  Ціна: {price}")
    print(f"  Розмір контракту: {info.TradeContractSize:.0f}")
    print(f"  Вартість позиції: ${position_value:,.2f}")

    return result

# Використання:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Порівняти значення тіків між символами

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Порівняти значення тіків для кількох символів"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Сортувати за значенням тіка
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nСимволи, відсортовані за значенням тіка:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} за тік")

    return sorted_infos

# Використання:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Розрахувати відстань Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Розрахувати максимальну відстань SL для заданого максимального збитку"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Символ {symbol} не знайдено")

    info = data.symbol_tick_size_infos[0]

    # Розрахувати дозволені pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nРозрахунок Stop Loss для {symbol}:")
    print(f"  Обсяг: {lots} lots")
    print(f"  Максимальний збиток: ${max_loss:.2f}")
    print(f"  Прибуток на pip: ${profit_per_pip:.2f}")
    print(f"  Максимальна відстань SL: {max_pips:.1f} pips")

    return max_pips

# Використання:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Перевірити існування символів

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Перевірити, які символи дійсні та доступні"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nПеревірка символів:")
    print(f"  Дійсні символи: {valid}")
    if invalid:
        print(f"  Недійсні символи: {invalid}")

    return result

# Використання:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Поширені патерни

### Отримати значення тіка для одного символу

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Отримати значення тіка для одного символу"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Розрахувати ризик на позицію

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Розрахувати суму ризику для позиції зі SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Дивіться також

* [opened_orders](./opened_orders.md) - Отримати поточно відкриті позиції
* [positions_total](./positions_total.md) - Отримати кількість відкритих позицій
