# Отримання ставок маржі символу

> **Запит:** отримати ставки маржі для символу та типу ордера.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_info_margin_rate(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolInfoMarginRate` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати початкову та підтримувальну ставки маржі для конкретного символу та типу ордера.
* **Навіщо це потрібно.** Розрахувати вимоги до маржі перед розміщенням ордерів, зрозуміти умови кредитного плеча.
* **Коли використовувати.** Використовуйте перед торгівлею для оцінки потреб у маржі, особливо для різних типів ордерів (BUY/SELL).

---

## 🎯 Призначення

Використовуйте його для запиту вимог до маржі:

* Розрахувати необхідну маржу перед відкриттям позицій
* Зрозуміти різницю в маржі між ордерами BUY та SELL
* Оцінити вплив кредитного плеча на маржу
* Перевірити доступну маржу перед торгівлею
* Порівняти вимоги до маржі між символами
* Планувати розмір позиції на основі доступності маржі

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_info_margin_rate - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Повідомлення запиту:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Вхідні дані

| Параметр    | Тип                      | Опис                                  |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (required)         | Ім'я символу                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Тип ордера (BUY, SELL тощо)          |
| `deadline`    | `datetime` (optional)   | Крайній термін для виклику gRPC (дата й час UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції |

---

## ⬆️ Вихідні дані

| Поле                      | Тип      | Тип Python  | Опис                            |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Початкова ставка маржі            |
| `maintenance_margin_rate` | `double` | `float`     | Підтримувальна ставка маржі        |

**Повертане значення:** метод повертає об'єкт `SymbolInfoMarginRateData` з полями ставок маржі.

---

## 🧱 Пов'язані enum (з proto)

> **Примітка:** у коді Python використовуйте повний шлях enum з модуля market_info.

### `ENUM_ORDER_TYPE`

Визначено в `mt5-term-api-market-info.proto`.

| Константа | Значення | Опис |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Ринковий ордер Buy |
| `ORDER_TYPE_SELL` | 1 | Ринковий ордер Sell |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Відкладений ордер Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Відкладений ордер Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | Відкладений ордер Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | Відкладений ордер Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Відкладений ордер Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Відкладений ордер Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | Закриття протилежним ордером |

**Використання в Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати ставки маржі для ордерів BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Початкова ставка маржі: {rates.initial_margin_rate}")
print(f"Підтримувальна ставка маржі: {rates.maintenance_margin_rate}")
```

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **Значення ставок маржі:**
  - **Початкова ставка маржі:** ставка, що використовується при відкритті позиції (множиться на вартість контракту)
  - **Підтримувальна ставка маржі:** ставка, що використовується для підтримання відкритої позиції
* **Різниця ставок:** ордери BUY та SELL можуть мати різні ставки маржі для одного символу.
* **Хеджові рахунки:** на хеджових рахунках ставки маржі зазвичай однакові для BUY та SELL.
* **Неттингові рахунки:** на неттингових рахунках розрахунки маржі можуть відрізнятися залежно від напрямку позиції.
* **Розрахунок:** Необхідна маржа = (Розмір контракту × Обсяг × Ціна) × Ставка маржі
* **Обробка UUID:** UUID екземпляра терміналу автоматично генерується сервером, якщо не вказано.
  Для явного контролю (напр., у потокових сценаріях) передайте `id_=uuid4()` до конструктора.

---

## 🔗 Приклади використання

### 1) Отримати ставки маржі для ордера BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати ставки маржі для ордера BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Ставки маржі ордера BUY:")
print(f"  Початкова: {rates.initial_margin_rate}")
print(f"  Підтримувальна: {rates.maintenance_margin_rate}")
```

### 2) Порівняти ставки маржі BUY та SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати ставки маржі BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Отримати ставки маржі SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Ставки маржі XAUUSD:")
print(f"  BUY  - Початкова: {buy_rates.initial_margin_rate}, Підтримувальна: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Початкова: {sell_rates.initial_margin_rate}, Підтримувальна: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Однакові ставки маржі для обох напрямків (хеджовий рахунок)")
else:
    print("  Різні ставки маржі (перевірте тип рахунку)")
```

### 3) Розрахувати необхідну маржу перед торгівлею

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Обчислити необхідну маржу для відкриття позиції"""

    # Отримати ставки маржі
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Отримати розмір контракту
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Отримати поточну ціну (ASK для BUY, BID для SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Обчислити маржу
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Використання
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Необхідна маржа для 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Перевірити, чи достатньо доступної маржі

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Перевірити, чи достатньо маржі на рахунку для відкриття позиції"""

    # Обчислити необхідну маржу (з попереднього прикладу)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Отримати вільну маржу
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Перевірити, чи достатньо
    if free_margin >= required_margin:
        print(f"[OK] Достатньо маржі:")
        print(f"  Необхідно: ${required_margin:.2f}")
        print(f"  Доступно: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Недостатньо маржі:")
        print(f"  Необхідно: ${required_margin:.2f}")
        print(f"  Доступно: ${free_margin:.2f}")
        print(f"  Дефіцит: ${required_margin - free_margin:.2f}")
        return False

# Використання
if await can_open_position(account, "EURUSD", 2.0):
    print("На рахунку достатньо вільної маржі, щоб відкрити позицію 2.0 lot (за цією оцінкою)")
```

### 5) Отримати ставки маржі з тайм-аутом

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Встановити крайній термін
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Ставки маржі отримано: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Тайм-аут або помилка: {e}")
```

### 6) Порівняти вимоги до маржі між символами

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Порівняти вимоги до маржі для кількох символів"""

    print(f"{'Символ':<10} {'Початкова ставка':<15} {'Підтримувальна ставка':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Використання
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Дивіться також

* [symbol_info_double](./symbol_info_double.md) - Отримати властивості символу типу double (розмір контракту, ціни)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Розрахувати маржу для конкретних параметрів ордера
* [account_info_double](../1. Account_Information/account_info_double.md) - Отримати інформацію про маржу рахунку
