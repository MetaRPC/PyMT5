# Обчислення необхідної маржі

> **Запит:** Обчислити маржу, необхідну для запланованої торгової операції.

**Інформація про API:**

* **Python API:** `MT5Account.order_calc_margin(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.TradeFunctions`
* **Proto-визначення:** `OrderCalcMargin` (визначено у `mt5-term-api-trade-functions.proto`)
* **Enums у цьому методі:** 1 enum з 9 константами (1 вхідний)

### RPC

* **Сервіс:** `mt5_term_api.TradeFunctions`
* **Метод:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Низькорівневий клієнт (згенерований):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Лише найважливіше

* **Що це.** Обчислює необхідну маржу для угоди, не виконуючи її.
* **Навіщо це потрібно.** Планування розміру позицій та управління ризиками.
* **Валюта рахунку.** Повертає маржу у валюті вашого рахунку (USD, EUR тощо).

---

## 🎯 Призначення

Використовуйте це, щоб:

* Обчислювати вимоги до маржі перед торгівлею
* Визначати максимальний розмір позиції для доступної маржі
* Планувати кілька позицій
* Виконувати обчислення для управління ризиками
* Аналізувати маржу портфеля
* Порівнювати вимоги до маржі між символами

---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OrderCalcMargin - Як це працює](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        Обчислює маржу, необхідну для запланованої торгової операції.

        Returns:
            OrderCalcMarginData: Необхідна маржа у валюті рахунку.
        """
```

**Повідомлення запиту:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Назва символу
  ENUM_ORDER_TYPE_TF order_type = 2;  // Тип ордера
  double volume = 3;            // Обсяг угоди в lots
  double open_price = 4;        // Ціна відкриття ордера
}
```

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Запит на обчислення маржі                     |
| `deadline`           | `Optional[datetime]`           | Крайній термін для операції (необов'язково)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування запиту (необов'язково)   |

**Поля `OrderCalcMarginRequest`:**

| Field        | Type                    | Description                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Назва символу (наприклад, "EURUSD")  |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Тип ордера (enum)                    |
| `volume`     | `double`                | Обсяг угоди в lots                   |
| `open_price` | `double`                | Ціна відкриття ордера                |

---

## ⬆️ Вихідні дані

Повертає об'єкт `OrderCalcMarginData` з обчисленням маржі.

**Поля `OrderCalcMarginData`:**

| Field    | Type     | Description                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Необхідна маржа у валюті рахунку     |

---

## 🧱 Пов'язані enums (з proto)

### `ENUM_ORDER_TYPE_TF`

Використовується у `OrderCalcMarginRequest` для визначення типу ордера для обчислення маржі.

| Constant Name                 | Value | Description                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Ринковий ордер на купівлю            |
| `ORDER_TYPE_TF_SELL`          | 1     | Ринковий ордер на продаж             |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Відкладений ордер Buy Limit          |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Відкладений ордер Sell Limit         |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Відкладений ордер Buy Stop           |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Відкладений ордер Sell Stop          |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Відкладений ордер Buy Stop Limit     |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Відкладений ордер Sell Stop Limit    |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Закриття зустрічною позицією         |

**Використання:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Доступ до значень enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_with_reconnect`.
* **Без виконання:** Цей метод лише обчислює маржу, НЕ виконує ордери.
* **Той самий запит:** Використовує ідентичну структуру запиту, що й `order_send`.
* **Вплив кредитного плеча:** Результат залежить від кредитного плеча символу та налаштувань рахунку.
* **Обчислення в реальному часі:** Використовує поточні ринкові ціни для обчислення.
* **Відмінність від order_check:** Цей метод повертає лише маржу, `order_check` перевіряє повний ордер.

---

## 🔗 Приклади використання

### 1) Обчислення маржі для однієї угоди

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Обчислити маржу для 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Обчислення маржі:")
        print(f"  Символ: EURUSD")
        print(f"  Обсяг: 0.10 lots")
        print(f"  Необхідна маржа: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Порівняння маржі між символами

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"Вимоги до маржі для {volume} lots:\n")
        print(f"{'Символ':<10} {'Маржа':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Маржа залежить від реальної ціни та специфікації символу:
            # використовуйте поточне котирування, а не фіксовану ціну.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) Обчислення максимального розміру позиції

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Обчислити максимальний розмір позиції, використовуючи X% вільної маржі"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Отримати доступну маржу
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Обчислення максимальної позиції для {symbol}:")
        print(f"  Вільна маржа: ${summary.account_margin_free:,.2f}")
        print(f"  Використовується {margin_percent}% = ${available_margin:,.2f}\n")

        # Маржа залежить від реальної ціни символу; використовуйте поточне котирування.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Двійковий пошук максимального обсягу
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] Максимальний розмір позиції: {best_volume:.2f} lots")

        # Перевірити остаточне обчислення
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Необхідна маржа: ${final_result.margin:,.2f}")
        print(f"  Використання маржі: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Обчислення маржі портфеля

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Запланований портфель
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Отримати поточний стан рахунку
        summary = await account.account_summary()

        print(f"Аналіз маржі портфеля\n")
        print(f"Поточний стан:")
        print(f"  Баланс: ${summary.account_balance:,.2f}")
        print(f"  Вільна маржа: ${summary.account_margin_free:,.2f}\n")

        print(f"Заплановані угоди:")
        print(f"{'Символ':<10} {'Обсяг':<10} {'Маржа':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Перевірити, чи вміщується портфель
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Портфель вміщується!")
            print(f"  Використання маржі: {usage_percent:.1f}%")
            print(f"  Залишок вільної маржі: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Недостатньо маржі!")
            print(f"  Необхідно: ${total_margin:,.2f}")
            print(f"  Доступно: ${summary.account_margin_free:,.2f}")
            print(f"  Дефіцит: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Визначення розміру позиції за використанням маржі

> **Примітка:** необхідна маржа **не є** максимальним збитком угоди. Цей приклад обмежує **використання маржі** як відсоток від балансу; щоб визначити розмір за реальним ризиком (потенційний збиток до Stop Loss), використовуйте `order_calc_profit` з ціною вашого SL.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Визначити розмір позиції, обмеживши використання маржі X% від балансу"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Отримати баланс рахунку
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Маржа залежить від реальної ціни символу; використовуйте поточне котирування.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Визначення розміру позиції за використанням маржі для {symbol}:")
        print(f"  Баланс рахунку: ${summary.account_balance:,.2f}")
        print(f"  Максимальне використання маржі: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Протестувати різні обсяги
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Обсяг':<10} {'Маржа':<15} {'% від балансу':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) Допоміжний клас для обчислення маржі

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Кешувати обчислення

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Отримати маржу з кешуванням"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Маржа залежить від реальної ціни символу; використовуйте поточне котирування.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """Обчислити ефективне кредитне плече для символу.

        contract_size — це розмір контракту символу (100000 лише для стандартних
        валютних пар FX); для інших інструментів передайте реальний розмір контракту символу.
        """
        # Поточна ціна (symbol_info_tick повертає tick безпосередньо)
        tick = await self.account.symbol_info_tick(symbol)

        # Обчислити маржу для заданого обсягу
        margin = await self.get_margin(symbol, volume)

        # Вартість контракту = ціна * contract_size * обсяг
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    calc = MarginCalculator(account)

    try:
        # Обчислити маржу
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Маржа для 0.10 lots EURUSD: ${margin:,.2f}")

        # Обчислити кредитне плече
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Ефективне кредитне плече: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Див. також

* [OrderCheck](./order_check.md) - Повна перевірка ордера (включає маржу)
* [OrderCalcProfit](./order_calc_profit.md) - Обчислити потенційний прибуток/збиток
* [OrderSend](./order_send.md) - Виконати ордери
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Отримати інформацію про маржу рахунку
