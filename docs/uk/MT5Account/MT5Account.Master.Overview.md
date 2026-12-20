# MT5Account - Загальний огляд

> Одна сторінка, щоб **швидко зорієнтуватися**: що де міститься, як вибрати потрібний API та прямі посилання на кожен **огляд** і **специфікацію методу** в цьому наборі документації.

---

## 🚦 Почніть тут - Огляди розділів

* **[1. Інформація про рахунок - Огляд](./1.%20Account_Information/Account_Information.Overview.md)**
  Баланс/Equity/маржа/кредитне плече рахунку, повний знімок або окремі властивості.

* **[2. Інформація про символи - Огляд](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Котирування, властивості символів, правила торгівлі, керування Market Watch.

* **[3. Позиції та ордери - Огляд](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Відкриті позиції, відкладені ордери, історичні угоди, історія ордерів.

* **[4. Глибина ринку (DOM) - Огляд](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Котирування рівня II, дані книги ордерів, підписка на глибину ринку.

* **[5. Торгові операції - Огляд](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Виконання ордерів, керування позиціями, розрахунки маржі, перевірка операцій.

* **[6. Методи streaming - Огляд](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Потоки в реальному часі: tick-и, угоди, оновлення прибутку, журнал транзакцій.

---

## 🧭 Як вибрати API

| Якщо вам потрібно...             | Перейдіть до...               | Типові методи                                                               |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Знімок рахунку                   | Інформація про рахунок        | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Котирування та властивості символів | Інформація про символи     | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Поточні позиції та ордери        | Позиції та ордери             | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Історичні угоди                  | Позиції та ордери             | `order_history()`, `positions_history()`                                     |
| Значення tick для розрахунку P/L | Позиції та ордери             | `tick_value_with_size()`                                                     |
| Level II / Книга ордерів         | Глибина ринку (DOM)           | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Торгові операції                 | Торгові операції              | `order_send()`, `order_modify()`, `order_close()`                            |
| Передторгові розрахунки          | Торгові операції              | `order_calc_margin()`, `order_check()`                                       |
| Оновлення в реальному часі       | Методи streaming              | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Шаблон використання (Python async/await)

Кожен метод дотримується асинхронного шаблону з gRPC «під капотом»:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Створюємо екземпляр MT5Account через create() - РЕКОМЕНДОВАНО
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Підключення до терміналу MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Виклик асинхронного методу - через account_summary() (РЕКОМЕНДОВАНО)
        summary = await account.account_summary()
        print(f"Баланс: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Завжди закривайте з'єднання
        await account.channel.close()

asyncio.run(main())
```

---

Кожен метод має однакову структуру:

* **Async/Await:** Методи «запит-відповідь» є `async` - викликайте їх з `await`. Методи streaming повертають асинхронні генератори, і їх споживають через `async for` (не через `await`)
* **Автоматичне перепідключення:** Звичайні виклики RPC використовують wrapper `execute_with_reconnect`; методи streaming використовують `execute_stream_with_reconnect`
* **Повідомлення Protobuf:** Запит/відповідь використовують структури protobuf «під капотом»
* **Коди повернення:** Торгові операції повертають коди стану (10009 = успіх)
* **Методи streaming:** Використовуйте `async for` для споживання потоків даних у реальному часі

**Мітки часу:** Unix-мітки часу (секунди від епохи) або об'єкти `datetime`.

**Методи streaming:** Повертають асинхронні генератори - використовуйте цикл `async for` для отримання оновлень.

---

# 📚 Повний індекс - Усі специфікації методів

---

## 📄 1. Інформація про рахунок

* **Огляд:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Повний знімок

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Уся інформація про рахунок одразу (баланс, equity, маржа тощо).

### Окремі властивості

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Одне значення double (баланс, equity, маржа, прибуток тощо).
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Одне ціле значення (login, кредитне плече, ліміт ордерів тощо).
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Одне рядкове значення (ім'я, сервер, валюта, компанія).

---

## 📊 2. Інформація про символи

* **Огляд:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Керування символами

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Кількість доступних символів.
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Перевірити, чи існує символ на платформі.
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Отримати ім'я символу за позицією в індексі.
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Додати/видалити символ з Market Watch.
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Перевірити, чи синхронізовані дані символу.

### Властивості символів

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Одна властивість double (BID, ASK, POINT тощо).
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Одна ціла властивість (DIGITS, SPREAD тощо).
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Одна рядкова властивість (DESCRIPTION, CURRENCY_BASE тощо).
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Поточні дані tick (BID, ASK, обсяг, час).
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Усі параметри символу одразу (РЕКОМЕНДОВАНО).

### Умови торгівлі

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Ставки маржі для символу та типу ордера.
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Час сесій котирування для дня тижня.
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Час торгових сесій для дня тижня.

---

## 📦 3. Позиції та ордери

* **Огляд:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Поточні позиції та ордери

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Кількість відкритих позицій (легкий запит).
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Повні відомості про всі відкриті ордери/позиції.
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Лише ідентифікатори тикетів (легше навантаження).

### Історичні дані

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Історичні ордери/угоди в межах часового діапазону.
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Історія закритих позицій.

### Розрахунки

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Значення tick та розміри контрактів для розрахунку P/L.

---

## 📈 4. Глибина ринку (DOM)

* **Огляд:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Котирування Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Підписатися на глибину ринку для символу.
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Отримати поточні дані книги ордерів.
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Скасувати підписку на глибину ринку.

---

## 🛠 5. Торгові операції

* **Огляд:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Виконання та керування ордерами

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Розміщення ринкових або відкладених ордерів.
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Змінити SL/TP або параметри ордера.
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Закрити позиції (повністю або частково).

### Передторгові розрахунки

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Розрахувати маржу, необхідну для операції.
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Перевірити торговий запит перед виконанням.

---

## 📡 6. Методи streaming

* **Огляд:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Оновлення цін у реальному часі

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Потік tick-ів у реальному часі для символів.

### Торгові події

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Зміни позицій/ордерів (відкриття, закриття, модифікація).
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Детальний журнал транзакцій (повний аудиторський слід).

### Моніторинг позицій

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Періодичні оновлення прибутку/збитку.
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Періодичні списки тикетів (легкий запит).

---

## 🎯 Швидка навігація за сценаріями використання

| Я хочу...                             | Використовувати цей метод                                                    |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ІНФОРМАЦІЯ ПРО РАХУНОК**            |                                                                              |
| Отримати повний знімок рахунку        | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Отримати баланс рахунку               | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Отримати equity рахунку               | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Отримати кредитне плече рахунку        | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Отримати валюту рахунку               | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **ПОЗИЦІЇ ТА ОРДЕРИ**                 |                                                                              |
| Отримати кількість відкритих позицій  | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Отримати всі відкриті ордери/позиції  | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Отримати лише ідентифікатори тикетів  | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Отримати історію ордерів              | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Отримати історію закритих позицій     | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Отримати значення tick для розрахунку P/L | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **ГЛИБИНА РИНКУ**                     |                                                                              |
| Підписатися на котирування Level II   | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Отримати дані книги ордерів           | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Скасувати підписку на Level II        | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **ТОРГОВІ ОПЕРАЦІЇ**                  |                                                                              |
| Відкрити ринкову позицію BUY          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Відкрити ринкову позицію SELL         | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Розмістити ордер BUY LIMIT            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Розмістити ордер SELL LIMIT           | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Розмістити ордер BUY STOP             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Розмістити ордер SELL STOP            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Змінити SL/TP позиції                 | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Закрити позицію                       | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Розрахувати маржу перед операцією     | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Перевірити операцію перед виконанням  | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **ПІДПИСКИ В РЕАЛЬНОМУ ЧАСІ**         |                                                                              |
| Транслювати ціни наживо               | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Відстежувати торгові події            | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Відстежувати зміни прибутку           | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Відстежувати зміни тикетів            | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Детальний журнал транзакцій           | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Ключові концепції

### Коди повернення (торгові операції)

* **10009** = Успіх / DONE
* **10004** = Requote
* **10006** = Запит відхилено
* **10013** = Недійсний запит
* **10014** = Недійсний обсяг
* **10015** = Недійсна ціна
* **10016** = Недійсні stops
* **10018** = Ринок закрито
* **10019** = Недостатньо коштів
* **10031** = Немає з'єднання з торговим сервером

Завжди перевіряйте поле `returned_code` у результатах торгових операцій.

---

## Важливі зауваження

* **Перевіряйте коди повернення:** Кожна торгова операція повертає код стану (10009 = успіх)
* **Перевіряйте параметри:** Використовуйте `order_check()` перед `order_send()`
* **Обробляйте винятки:** Можуть виникати помилки мережі/протоколу
* **Асинхронний контекст:** Усі методи мають викликатися в асинхронному контексті
* **Очищення потоків:** Належно скасовуйте потоки за допомогою `cancellation_event`
* **Мітки часу:** Не всі значення часу в UTC. Поля `*_utc` (наприклад, `time_utc`, `time_msc_utc`) у UTC; поля `time`/`time_msc` використовують часовий пояс сервера брокера, а час торгових сесій залежить від сесії. Перевіряйте тип кожного поля.
* **Обмеження брокера:** Не всі брокери підтримують усі можливості (DOM, hedging тощо)
* **Автоматичне перепідключення:** Усі методи мають вбудовану логіку перепідключення

---

"Торгуйте безпечно, пишіть чистий код, і нехай ваші асинхронні потоки завжди течуть без перебоїв."
