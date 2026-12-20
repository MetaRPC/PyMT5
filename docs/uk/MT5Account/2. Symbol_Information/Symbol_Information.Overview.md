# MT5Account - Інформація про символ - Огляд

> Ціни, властивості, параметри та торгові умови символів. Запитуйте окремі властивості або отримуйте повні дані символу.

## 📁 Що тут міститься

* **[symbols_total](./symbols_total.md)** - **кількість** доступних символів.
* **[symbol_exist](./symbol_exist.md)** - **перевірити, чи існує символ** на платформі.
* **[symbol_name](./symbol_name.md)** - **отримати ім'я символу** за позицією індексу.
* **[symbol_select](./symbol_select.md)** - **додати/видалити символ** з Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **перевірити, чи синхронізовані дані символу**.
* **[symbol_info_double](./symbol_info_double.md)** - **одна властивість типу double** (BID, ASK, POINT тощо).
* **[symbol_info_integer](./symbol_info_integer.md)** - **одна властивість типу integer** (DIGITS, SPREAD тощо).
* **[symbol_info_string](./symbol_info_string.md)** - **одна властивість типу string** (DESCRIPTION, CURRENCY_BASE тощо).
* **[symbol_info_tick](./symbol_info_tick.md)** - **дані поточного tick** (BID, ASK, обсяг, час).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **ставки маржі** для символу та типу ордера.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **час сесій котирування** для дня тижня.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **час торгових сесій** для дня тижня.
* **[symbol_params_many](./symbol_params_many.md)** - **усі параметри символу одразу** (РЕКОМЕНДОВАНО для кількох властивостей).

---

## 📚 Покрокові туторіали

Хочете детальні пояснення з розбором коду рядок за рядком? Перегляньте ці посібники:

* **[symbols_total - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Простою мовою

* **symbols_total** - скільки символів доступно (усі або лише з Market Watch).
* **symbol_exist** - перевірити, чи є ім'я символу дійсним.
* **symbol_name** - отримати ім'я символу за номером позиції.
* **symbol_select** - показати/приховати символ у Market Watch.
* **symbol_is_synchronized** - перевірити, чи дані символу актуальні.
* **symbol_info_double** - отримати одне числове значення (ціна, spread тощо).
* **symbol_info_integer** - отримати одне ціле значення (знаки, points spread тощо).
* **symbol_info_string** - отримати одне текстове значення (опис, валюта тощо).
* **symbol_info_tick** - отримати знімок поточної ціни.
* **symbol_info_margin_rate** - отримати вимоги до маржі.
* **symbol_info_session_quote/trade** - отримати години торгівлі.
* **symbol_params_many** - отримати УСІ властивості в одному виклику (найефективніше).

> Правило великого пальця: потрібні **усі властивості** - `symbol_params_many()` (РЕКОМЕНДОВАНО); потрібна **одна властивість** - `symbol_info_*`; потрібна **поточна ціна** - `symbol_info_tick()`.

---

## Швидкий вибір

| Якщо вам потрібно                                    | Використовуйте                | Повертає                   | Ключові параметри                   |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Кількість символів                                   | `symbols_total`               | SymbolsTotalData (кількість) | selected_only (bool)                |
| Перевірити, чи існує символ                           | `symbol_exist`                | SymbolExistData (bool)     | ім'я символу                        |
| Ім'я символу за позицією                              | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Додати/видалити з Market Watch                        | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Перевірити синхронізацію даних                        | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | ім'я символу                        |
| Одне значення типу double                             | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| Одне значення типу integer                            | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| Одне значення типу string                             | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| Поточний tick (BID/ASK/обсяг)                         | `symbol_info_tick`            | MrpcMqlTick                | ім'я символу                        |
| Ставки маржі                                          | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Час сесій котирування                                 | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Час торгових сесій                                    | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| УСІ параметри символу (РЕКОМЕНДОВАНО)                  | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (необов'язково), пагінація  |

---

## ℹ️ Перехресні посилання та підводні камені

* **symbol_params_many** - РЕКОМЕНДОВАНО для отримання кількох властивостей (один виклик замість багатьох).
* **BID vs ASK** - BID — ціна продажу, ASK — ціна купівлі. Spread = ASK - BID.
* **DIGITS** - кількість десяткових знаків символу (напр., 5 для EURUSD = 1.12345).
* **SPREAD** - поточний spread у points, не в pips (для 5 знаків: 1 pip = 10 points).
* **Market Watch** - символи мають бути в Market Watch, щоб отримати ціни.
* **Синхронізація** - перевіряйте `symbol_is_synchronized()` перед торгівлею.
* **Час сесій** - повертається в секундах від півночі (перетворіть на години:хвилини).
* **Дані tick** - використовуйте `symbol_info_tick()` для знімка ціни в реальному часі.

---

## 🟢 Мінімальні фрагменти коду

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Отримати всі параметри символу (РЕКОМЕНДОВАНО)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Знаки: {info.digits}")
    print(f"Розмір контракту: {info.trade_contract_size}")
```

```python
# Отримати поточний tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Отримати конкретні властивості
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# Перевірити, чи існує символ
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD існує ({'власний' if data.is_custom else 'стандартний'})")
```

```python
# Отримати всі символи Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Символи Market Watch: {symbols}")
```

```python
# Додати символ до Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Символ додано до Market Watch")
```

```python
# Обчислити spread у pips
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# Отримати всі символи з параметрами
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Усього символів: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Отримати ставки маржі
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Початкова маржа: {rates.initial_margin_rate}")
print(f"Підтримуюча маржа: {rates.maintenance_margin_rate}")
```

```python
# Перевірити години торгівлі
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"Торгівля в понеділок: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Дивіться також

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - отримати баланс, equity, кредитне плече рахунку
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - керувати відкритими позиціями та ордерами
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - розміщувати та керувати угодами
