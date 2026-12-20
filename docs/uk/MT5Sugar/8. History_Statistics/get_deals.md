# Отримання історичних угод (`get_deals`)

> **Метод Sugar:** отримує закриті позиції (угоди) за вказаний період часу.

**Інформація про API:**

* **Метод:** `sugar.get_deals(period, from_date, to_date)`
* **Повертає:** список об'єктів закритих позицій
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Ні | `Period.TODAY` | Enum періоду часу (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Ні | `None` | Початкова дата (обов'язкова, якщо period=CUSTOM) |
| `to_date` | `Optional[date]` | Ні | `None` | Кінцева дата (обов'язкова, якщо period=CUSTOM) |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `List` | Список об'єктів закритих позицій (порожній список, якщо немає угод) |

---

## 🏛️ Основне

**Що робить:**

- Отримує закриті позиції з історії
- Підтримує попередньо визначені періоди через enum Period
- Повертає повні деталі позиції (ticket, symbol, profit, commission, swap тощо)
- Отримує до 10 000 позицій за запит

**Ключова поведінка:**

- Використовує positions_history (включає profit/commission/swap)
- Сортується за часом відкриття за зростанням
- Повертає порожній список, якщо немає угод
- Період CUSTOM вимагає from_date і to_date

---

## ⚡ Під капотом

```
MT5Sugar.get_deals()
    ↓ converts period to datetime range
MT5Sugar._get_period_range()
    ↓ calls
MT5Service.get_positions_history()
    ↓ calls
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar перетворює enum Period на діапазон datetime
2. Sugar викликає Service.get_positions_history() з діапазоном дат
3. Service передає виклик до Account.positions_history()
4. Account надсилає gRPC-запит до термінала
5. Повертає список history_positions (до 10 000)

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Зручні методи

Усі ці методи внутрішньо викликають `get_deals()` з різними періодами:

```python
# Угоди за сьогодні
deals = await sugar.get_deals_today()
# Те саме, що: await sugar.get_deals(Period.TODAY)

# Угоди за вчора
deals = await sugar.get_deals_yesterday()
# Те саме, що: await sugar.get_deals(Period.YESTERDAY)

# Угоди за цей тиждень (з понеділка до сьогодні)
deals = await sugar.get_deals_this_week()
# Те саме, що: await sugar.get_deals(Period.THIS_WEEK)

# Угоди за цей місяць
deals = await sugar.get_deals_this_month()
# Те саме, що: await sugar.get_deals(Period.THIS_MONTH)

# Довільний діапазон дат
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Те саме, що: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Коли використовувати

**Використовуйте `get_deals()`, коли:**

- Аналізуєте історію торгівлі
- Обчислюєте статистику (win rate, середній прибуток тощо)
- Переглядаєте минулі угоди
- Будуєте торговий журнал

**Не використовуйте, коли:**

- Потрібна лише загальна сума прибутку (використовуйте `get_profit()`)
- Потрібні поточні відкриті позиції (використовуйте `get_open_positions()`)
- Потрібні дані в реальному часі (це історичні дані)

---

## 🔗 Приклади

### Приклад 1: угоди за сьогодні

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо угоди за сьогодні
    deals = await sugar.get_deals(Period.TODAY)
    # Або: deals = await sugar.get_deals_today()

    print(f"Угоди за сьогодні: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Прибуток: ${deal.profit:.2f}")

# Вивід:
# Угоди за сьогодні: 5
# #123456: EURUSD 0.1 lots, Прибуток: $12.50
# #123457: GBPUSD 0.05 lots, Прибуток: -$3.20
```

### Приклад 2: продуктивність за цей тиждень

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо угоди за цей тиждень
    deals = await sugar.get_deals_this_week()

    if deals:
        # Обчислюємо статистику
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Продуктивність за цей тиждень:")
        print(f"  Усього угод: {total_trades}")
        print(f"  Win rate: {win_rate:.1f}%")
        print(f"  Загальний P&L: ${total_profit:.2f}")
```

### Приклад 3: аналіз довільного діапазону дат

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Отримуємо угоди за січень 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Або: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Аналізуємо за символом
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Січень 2024 за символом:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} угод, ${profit:.2f}")
```

---

## Типові помилки

**Помилка 1: відсутні from_date/to_date для періоду CUSTOM**
```python
# ERROR: CUSTOM requires dates
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Рішення:** завжди вказуйте дати для CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Помилка 2: припущення, що список ніколи не порожній**
```python
# ERROR: Crashes if no deals
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError, якщо порожній
```

**Рішення:** перевіряйте, чи список порожній
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Немає угод за сьогодні")
```

**Помилка 3: перевищення ліміту в 10 000 позицій**
```python
# Отримання угод за цілий рік
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Повертає максимум 10 000 позицій
```

**Рішення:** розбивайте великі діапазони дат
```python
# Отримуємо угоди помісячно для великих діапазонів
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Корисні поради

**Порада 1: обчисліть win rate**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Win rate: {win_rate:.1f}%")
```

**Порада 2: знайдіть найкращу/найгіршу угоду**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Найкраща угода: #{best.ticket} ${best.profit:.2f}")
    print(f"Найгірша угода: #{worst.ticket} ${worst.profit:.2f}")
```

**Порада 3: середній прибуток на угоду**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Середній на угоду: ${avg_profit:.2f}")
```

---

## 📚 Дивіться також

- [get_profit](get_profit.md) - отримати загальний прибуток за період
- [get_daily_stats](get_daily_stats.md) - вичерпна щоденна статистика
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - поточні позиції
