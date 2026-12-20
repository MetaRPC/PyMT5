# Надсилання ринкового або відкладеного ордера

> **Запит:** Надіслати ринковий або відкладений ордер на торговий сервер.

**Інформація про API:**

* **Python API:** `MT5Account.order_send(...)` (визначено у `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-сервіс:** `mt5_term_api.TradingHelper`
* **Proto-визначення:** `OrderSend` (визначено у `mt5-term-api-trading-helper.proto`)
* **Enums у цьому методі:** 2 enums з 13 константами (2 вхідних)

### RPC

* **Сервіс:** `mt5_term_api.TradingHelper`
* **Метод:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Низькорівневий клієнт (згенерований):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Лише найважливіше

* **Що це.** Надсилає ринкові або відкладені ордери на торговий сервер MT5.
* **Навіщо це потрібно.** Основний метод для відкриття позицій та розміщення відкладених ордерів.
* **Код успіху.** Код повернення 10009 означає успіх.

---

## 🎯 Призначення

Використовуйте це, щоб:

* Відкривати ринкові позиції (BUY або SELL)
* Розміщувати відкладені ордери (LIMIT, STOP, STOP_LIMIT)
* Встановлювати рівні Stop Loss та Take Profit
* Вказувати термін дії ордера
* Додавати коментарі до ордерів та magic numbers

---

## 📚 Туторіал

Для детального покрокового пояснення з прикладами див.:
**[OrderSend - Як це працює](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Асинхронно надсилає ринковий або відкладений ордер на торговий сервер.

        Returns:
            OrderSendData: Відповідь з даними підтвердження угоди/ордера.
        """
```

**Повідомлення запиту:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Торговий символ
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Тип ордера (BUY, SELL, BUY_LIMIT тощо)
  double volume = 3;                             // Обсяг ордера в lots
  double price = 4;                              // Ціна ордера (для відкладених ордерів)
  uint64 slippage = 5;                           // Максимальний slippage у points
  double stop_loss = 6;                          // Ціна Stop Loss (необов'язково)
  double take_profit = 7;                        // Ціна Take Profit (необов'язково)
  string comment = 8;                            // Коментар ордера
  uint64 expert_id = 9;                          // ID Expert Advisor (magic number)
  double stop_limit_price = 10;                  // Ціна stop limit (для ордерів STOP_LIMIT)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Тип терміну дії (GTC, DAY тощо)
  google.protobuf.Timestamp expiration_time = 12;       // Час закінчення терміну дії
}
```

---

## 🔽 Вхідні дані

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Запит ордера (див. поля вище)                 |
| `deadline`           | `Optional[datetime]`           | Крайній термін для операції (необов'язково)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Подія для скасування запиту (необов'язково)   |

---

## ⬆️ Вихідні дані

Повертає об'єкт `OrderSendData`.

**Поля `OrderSendData`:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Код повернення (10009 = успіх)       |
| `deal`                        | `uint32`  | Тикет угоди (для ринкових ордерів)   |
| `order`                       | `uint32`  | Тикет ордера (для відкладених ордерів)|
| `volume`                      | `double`  | Виконаний обсяг                      |
| `price`                       | `double`  | Ціна виконання                       |
| `bid`                         | `double`  | Поточна ціна Bid                     |
| `ask`                         | `double`  | Поточна ціна Ask                     |
| `comment`                     | `string`  | Коментар брокера                     |
| `request_id`                  | `uint32`  | ID запиту                            |
| `ret_code_external`           | `uint64`  | Зовнішній код повернення             |
| `returned_string_code`        | `string`  | Код повернення у вигляді рядка       |
| `returned_code_description`   | `string`  | Опис коду повернення                 |

---

## 🧱 Пов'язані enums (з proto)

### `TMT5_ENUM_ORDER_TYPE`

Використовується у `OrderSendRequest` для визначення типу ордера.

| Constant Name                     | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Ринковий ордер на купівлю            |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Ринковий ордер на продаж             |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Відкладений ордер Buy Limit          |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Відкладений ордер Sell Limit         |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Відкладений ордер Buy Stop           |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Відкладений ордер Sell Stop          |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Відкладений ордер Buy Stop Limit     |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Відкладений ордер Sell Stop Limit    |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Закриття зустрічною позицією          |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Доступ до значень enum
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Використовується у `OrderSendRequest` для визначення часу життя ордера.

| Constant Name                   | Value | Description                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Дійсний до скасування                |
| `TMT5_ORDER_TIME_DAY`           | 1     | Дійсний до кінця поточного торгового дня        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Дійсний до вказаної дати             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Дійсний до вказаного дня             |

**Використання:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Доступ до значень enum
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Нотатки та поради

* **Автоматичне перепідключення:** Усі методи `MT5Account` мають вбудований захист від тимчасових gRPC-помилок з автоматичним перепідключенням через `execute_with_reconnect`.
* **Код повернення:** Завжди перевіряйте `returned_code == 10009`, щоб підтвердити успіх.
* **Ринковий чи відкладений:** Використовуйте операцію 0 (BUY) або 1 (SELL) для ринкових ордерів, інші коди — для відкладених ордерів.
* **Slippage:** Встановлюйте відповідний slippage для ринкових ордерів, щоб дозволити рух ціни.
* **Обсяг:** Обсяг вказується в lots (наприклад, 0.01 = 1 мікролот).
* **SL/TP:** Можна встановити під час розміщення ордера або змінити пізніше.
* **Magic number:** Використовуйте `expert_id` для ідентифікації ордерів вашого EA.
* **Результат (deal/order):** `order_send` повертає `deal` (ID угоди) та `order` (тикет відкладеного ордера). Щоб змінити або закрити отриману **позицію**, не використовуйте `deal` як тикет позиції: отримайте тикет з `opened_orders().position_infos`.
* **Перевірка:** Використовуйте `order_check` перед надсиланням, щоб перевірити ордер.

---

## 🔗 Приклади використання

### 1) Надсилання ринкового ордера BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Створити запит на ринковий ордер BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 мікролот)
            price=0,      # 0 для ринкових ордерів
            slippage=20,  # Максимальний slippage 20 points
            stop_loss=0,  # Без SL
            take_profit=0,  # Без TP
            comment="Market BUY",
            expert_id=12345
        )

        # Надіслати ордер
        result = await account.order_send(request)

        # Перевірити результат
        if result.returned_code == 10009:
            print(f"[SUCCESS] Ордер виконано!")
            print(f"  Deal: #{result.deal}")
            print(f"  Обсяг: {result.volume}")
            print(f"  Ціна: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Код: {result.returned_code}")
            print(f"  Опис: {result.returned_code_description}")
            print(f"  Коментар: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Надсилання ринкового ордера з SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Спочатку отримати поточну ціну
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Обчислити рівні SL/TP (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # на 50 pips нижче
        tp_price = current_ask + (50 * pip_size)  # на 50 pips вище

        # Створити ордер BUY із SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Ордер із SL/TP виконано!")
            print(f"  Вхід: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Розміщення відкладеного ордера BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Отримати поточну ціну
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Розмістити BUY LIMIT на 20 pips нижче поточної ціни
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Створити ордер BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Не використовується для відкладених ордерів
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Ордер BUY LIMIT розміщено!")
            print(f"  Order: #{result.order}")
            print(f"  Ціна: {limit_price:.5f}")
            print(f"  Поточна: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Розміщення ордера BUY STOP із терміном дії

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Отримати поточну ціну
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Розмістити BUY STOP на 20 pips вище поточної ціни
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Встановити термін дії на 1 годину від поточного моменту
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Створити ордер BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Ордер BUY STOP розміщено!")
            print(f"  Order: #{result.order}")
            print(f"  Ціна: {stop_price:.5f}")
            print(f"  Закінчується: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Кілька ордерів з обробкою помилок

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Успішно: {successful}, Не вдалося: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Ордер з логікою повторних спроб

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # секунди

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Ордер виконано зі спроби {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Ціна: {result.price}")
                break
            else:
                print(f"[FAILED] Код: {result.returned_code}")
                print(f"  Опис: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Повторна спроба через {retry_delay} секунд...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Досягнуто максимальної кількості спроб. Припинення.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Див. також

* [OrderCheck](./order_check.md) - Перевірити ордер перед надсиланням
* [OrderModify](./order_modify.md) - Змінити наявні ордери
* [OrderClose](./order_close.md) - Закрити позиції
* [OrderCalcMargin](./order_calc_margin.md) - Обчислити необхідну маржу
* [OrderCalcProfit](./order_calc_profit.md) - Обчислити потенційний прибуток/збиток
