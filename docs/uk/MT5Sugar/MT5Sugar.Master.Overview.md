# MT5Sugar - Загальний огляд

> Високорівневі зручні методи для автоматизації торгівлі в MetaTrader 5 на Python

**MT5Sugar** обгортає екземпляр `MT5Service` (композиція, а не успадкування) і додає зручні методи для:

- Розрахунку розміру позиції з урахуванням ризику (ризик у відсотках, SL/TP на основі pips)
- Автоматичної нормалізації обсягу та ціни
- Масових операцій (закриття всіх позицій, управління кількома угодами)
- Аналізу історії та статистики
- Перевірки перед торгівлею та контролю маржі
- Моніторингу P/L у реальному часі та відстеження позицій
- Спрощеного управління з'єднанням

---

## Навігація за категоріями

### 🔌 [01] ПІДКЛЮЧЕННЯ

**Підключення до термінала MT5 та перевірка стану з'єднання**

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `quick_connect()` | Підключення за назвою кластера (РЕКОМЕНДОВАНО) | [Довідка](1.%20Connection/quick_connect.md) |
| `is_connected()` | Перевірка підключення до MT5 | [Довідка](1.%20Connection/is_connected.md) |
| `ping()` | Перевірка, що з'єднання активне | [Довідка](1.%20Connection/ping.md) |

---

### 💰 [02] ВЛАСТИВОСТІ РАХУНКУ

**Швидкий доступ до балансу рахунку та показників маржі**

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `get_balance()` | Баланс рахунку (лише реалізований прибуток) | [Довідка](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Поточний Equity (баланс + плаваючий P/L) | [Довідка](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Поточна використана маржа | [Довідка](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Доступна маржа для нових позицій | [Довідка](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Рівень маржі у відсотках (Equity / Margin x 100) | [Довідка](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Загальний плаваючий прибуток/збиток за всіма відкритими позиціями | [Довідка](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Повний знімок рахунку за один виклик | [Довідка](2.%20Account_Properties/get_account_info.md) |

**Синтаксис властивості:**

- `balance` -- асинхронна властивість, еквівалент `get_balance()` | [Довідка](2.%20Account_Properties/balance_property.md)

**Структури даних:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] ЦІНИ ТА КОТИРУВАННЯ

**Робота з поточними ринковими цінами**

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `get_bid()` | Поточна ціна BID для символу | [Довідка](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Поточна ціна ASK для символу | [Довідка](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Поточний spread (ASK - BID) в одиницях ціни | [Довідка](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Повний знімок ціни (bid, ask, spread, time) | [Довідка](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Очікування дійсної ціни з таймаутом | [Довідка](3.%20Prices_Quotes/wait_for_price.md) |

**Структури даних:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] ПРОСТА ТОРГІВЛЯ

**Розміщення ринкових та відкладених ордерів без SL/TP**

#### Ринкові ордери

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `buy_market()` | BUY за поточною ціною ASK | [Довідка](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL за поточною ціною BID | [Довідка](4.%20Simple_Trading/sell_market.md) |

#### Відкладені ордери

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- купівля нижче поточної ціни | [Довідка](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- продаж вище поточної ціни | [Довідка](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- купівля вище поточної ціни (пробій) | [Довідка](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- продаж нижче поточної ціни (пробій вниз) | [Довідка](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] ТОРГІВЛЯ З SL/TP

**Розміщення ордерів зі Stop Loss та Take Profit за один виклик**

Підтримує як абсолютні значення цін, так і нотацію на основі pips через параметри `sl_pips` / `tp_pips`.

#### Ринкові ордери з SL/TP

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY з SL/TP (ціни або pips) | [Довідка](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL з SL/TP (ціни або pips) | [Довідка](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Відкладені ордери з SL/TP

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit з SL/TP | [Довідка](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit з SL/TP | [Довідка](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Приклад:**
```python
# BUY EURUSD: SL 50 pips, TP 100 pips (R:R 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] УПРАВЛІННЯ ПОЗИЦІЯМИ

**Зміна та закриття наявних позицій**

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `close_position()` | Закрити всю позицію за ticket | [Довідка](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Часткове закриття із зазначеним обсягом | [Довідка](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Закрити всі відкриті позиції (за бажанням за символом) | [Довідка](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Змінити SL та/або TP (передайте None, щоб зберегти) | [Довідка](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Змінити лише Stop Loss | [Довідка](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Змінити лише Take Profit | [Довідка](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] ІНФОРМАЦІЯ ПРО ПОЗИЦІЇ

**Запит та аналіз відкритих позицій**

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `get_open_positions()` | Отримати всі відкриті позиції | [Довідка](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Отримати конкретну позицію за ticket (None, якщо не знайдено) | [Довідка](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Отримати всі позиції для конкретного символу | [Довідка](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Перевірити наявність позицій (за бажанням за символом) | [Довідка](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Загальна кількість відкритих позицій | [Довідка](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Загальний плаваючий P/L за всіма позиціями | [Довідка](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Плаваючий P/L для конкретного символу | [Довідка](7.%20Position_Information/get_profit_by_symbol.md) |

**Структури даних:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] ІСТОРІЯ ТА СТАТИСТИКА

**Отримання історії торгівлі та аналітики результативності**

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `get_deals()` | Закриті позиції за вказаний період | [Довідка](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Загальний реалізований P/L за вказаний період | [Довідка](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Докладна денна статистика | [Довідка](8.%20History_Statistics/get_daily_stats.md) |

**Зручні wrappers для `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (від понеділка до зараз)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Зручні wrappers для `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Структури даних:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] ІНФОРМАЦІЯ ПРО СИМВОЛИ

**Властивості символів та торгові умови**

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `get_symbol_info()` | Повні параметри символу за один виклик | [Довідка](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Список усіх доступних символів у брокера | [Довідка](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Перевірити, чи існує символ і чи доступний | [Довідка](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Мінімальна відстань SL/TP у points | [Довідка](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Десяткова точність ціни символу | [Довідка](9.%20Symbol_Information/get_symbol_digits.md) |

**Структури даних:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] УПРАВЛІННЯ РИЗИКАМИ

**Розрахунок розміру позиції, обчислення маржі та перевірка перед торгівлею**

| Метод | Опис | Документація |
|--------|-------------|---------------|
| `calculate_position_size()` | Автоматичний розрахунок розміру лота за відсотком ризику | [Довідка](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Маржа, потрібна для конкретної позиції | [Довідка](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Повна перевірка перед торгівлею через MT5 order_check | [Довідка](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Максимальний торговий обсяг для символу | [Довідка](10.%20Risk_Management/get_max_lot_size.md) |

**Приклад:**
```python
# Автоматичний розрахунок розміру лота для ризику 2% з SL 50 pips
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Поширені сценарії використання

### 1. Простий ринковий ордер
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Позиція відкрита: #{ticket}")
```

### 2. Ринковий ордер з SL/TP у pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} відкрито (R:R 1:2)")
```

### 3. Розрахунок розміру позиції з урахуванням ризику
```python
symbol = "EURUSD"
risk_percent = 2.0      # Ризик 2% від балансу
sl_pips = 50            # Stop Loss 50 pips

# Автоматичний розрахунок розміру лота
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Перевірка перед торгівлею
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Торгувати не можна: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Позиція #{ticket} відкрита (ризик {risk_percent}%)")
```

### 4. Повний торговий процес
```python
# Крок 1: Підключення
await sugar.quick_connect("FxPro-MT5 Demo")

# Крок 2: Перевірка символу
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Символ недоступний")

# Крок 3: Розрахунок розміру позиції (ризик 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Крок 4: Перевірка
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Торгувати не можна: {reason}")

# Крок 5: Торгівля
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Позиція #{ticket} відкрита")
```

### 5. Моніторинг позицій та закриття при просадці
```python
total_profit = await sugar.get_total_profit()
print(f"Плаваючий P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Просадка $500 -- закриваю всі позиції")
    closed_count = await sugar.close_all_positions()
    print(f"Закрито {closed_count} позицій")
```

### 6. Звіт про денну результативність
```python
info = await sugar.get_account_info()
print(f"Рахунок: #{info.login}, Баланс: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Сьогодні -- Угоди: {stats.deals_count}, Прибуток: ${stats.profit:.2f}")
```

### 7. Аналіз за конкретним символом
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} має відкриту позицію: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} плаваючий P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Закрито {closed} позицій для {symbol}")
```

### 8. Відкладений ордер з перевіркою
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Отримати поточну ціну
price_info = await sugar.get_price_info(symbol)
print(f"Поточний bid: {price_info.bid}, ask: {price_info.ask}")

# Перевірити маржу
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Недостатньо маржі")

# Розмістити Buy Limit нижче поточної ціни
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit розміщено: #{ticket}")
```

### 9. Відстеження тижневої результативності
```python
deals = await sugar.get_deals_this_week()
print(f"Угод цього тижня: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Відсоток прибуткових: {win_rate:.1f}%")
    print(f"Загальний прибуток: ${total_profit:.2f}")
```

### 10. Портфель з кількох символів
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("СТАТУС ПОРТФЕЛЯ")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} позицій, P/L: ${profit:.2f}")

print(f"\nЗагальний плаваючий P/L: ${total_floating:.2f}")
```

---

## Пов'язана документація

- **MT5Account** -- Низькорівневі методи gRPC/Proto | [Огляд MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Сервісний шар середнього рівня | [Огляд MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (цей документ) -- Високорівневі зручні методи

---

## Архітектура

```
MT5Sugar (високий рівень)  <-- Ви тут
    |  Спрощена торгівля, управління ризиками, аналітика
    v
MT5Service (середній рівень)
    |  Перетворення типів, управління таймаутами
    v
MT5Account (низький рівень)
    |  Прямі виклики gRPC/Protobuf
    v
Термінал MetaTrader 5
```

**Порівняння шарів:**

| Можливість | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Складність | Низькорівневий Proto | Типізований середній рівень | Високорівнева зручність |
| Крива навчання | Крута | Помірна | Полога |
| Багатослівність | Висока | Середня | Низька |
| Управління ризиками | Вручну | Вручну | Вбудоване |
| Розрахунок розміру позиції | Вручну | Вручну | Автоматичний |
| SL/TP | Лише ціни | Лише ціни | Pips або ціни |
| Сценарій використання | Власні wrappers | Стандартні застосунки | Торгові боти |

---

## Домовленості

- Усі методи асинхронні -- завжди використовуйте `await`
- Ціни завжди абсолютні (напр., 1.08500), а не відносні
- Обсяги завжди в lots (напр., 0.1), а не в одиницях валюти
- **Points** -- мінімальний крок ціни (для 5-значних: 0.00001)
- **Pips** -- стандартна одиниця трейдера (для 5-значних: 1 pip = 10 points = 0.0001)
- Параметри `sl_pips` / `tp_pips` приймають pips
- `get_min_stop_level()` повертає points (не pips)
- Таймаути вбудовані (зазвичай 5 секунд) -- вказувати не потрібно
- Усі часи -- це час сервера MT5 (не локальний час)
- Імена символів чутливі до регістру -- використовуйте верхній регістр (напр., "EURUSD")
- `get_profit()` повертає валовий прибуток -- не віднімає комісію та swap. Для чистого використовуйте `get_daily_stats()`
- `get_deals()` повертає до 10 000 позицій за запит -- розбивайте великі діапазони дат

---

## Найкращі практики

### Управління ризиками

```python
# ЗАВЖДИ використовуйте calculate_position_size для торгівлі з урахуванням ризику
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Добре

# Не використовуйте фіксовані розміри лотів -- не масштабуються з розміром рахунку
# volume = 0.1  # Погано
```

### Перевірка перед торгівлею

```python
# ЗАВЖДИ перевіряйте перед торгівлею
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Торгувати не можна: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Обробка помилок

```python
# ЗАВЖДИ перевіряйте помилки
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Успіх: #{ticket}")
except RuntimeError as e:
    print(f"Не вдалося виконати угоду: {e}")
```

### Використовуйте методи на основі pips

```python
# Віддавайте перевагу нотації на основі pips (інтуїтивніше)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Добре

# Замість ручного розрахунку цін (схильно до помилок)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Погано -- ручний розрахунок
```

### Управління з'єднанням

```python
# Перевірте з'єднання перед торгівлею
if not sugar.is_connected():  # is_connected() синхронний (без await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Перевірте за допомогою ping
if not await sugar.ping():
    raise RuntimeError("З'єднання втрачено")
```

---

## Швидкий старт

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Створення екземплярів
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Підключення
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Розрахунок розміру позиції (ризик 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Перевірка
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Торгувати не можна: {reason}")

    # 5. Торгівля з pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Позиція #{ticket} відкрита")
    print(f"Ризик: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Почніть з `buy_market_with_sltp()`, `calculate_position_size()` та `can_open_position()` -- ці три методи покривають 80% торгових потреб.
