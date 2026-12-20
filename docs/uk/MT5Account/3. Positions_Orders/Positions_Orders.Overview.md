# MT5Account - Позиції та ордери - Огляд

> Керуйте відкритими позиціями, відкладеними ордерами та історичними торговими даними. Запитуйте значення тіків і аналізуйте результати торгівлі.

## 📁 Що тут міститься

* **[positions_total](./positions_total.md)** - **лише кількість** відкритих позицій (легкий запит).
* **[opened_orders](./opened_orders.md)** - **повні відомості** про всі відкладені ордери та відкриті позиції.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **лише ticket ID** відкритих ордерів/позицій (легше, ніж повні відомості).
* **[order_history](./order_history.md)** - **історичні ордери та угоди** в межах діапазону часу з пагінацією.
* **[positions_history](./positions_history.md)** - **історичні закриті позиції**, відфільтровані за часом відкриття.
* **[tick_value_with_size](./tick_value_with_size.md)** - **значення тіків і розміри контрактів** для кількох символів (для розрахунку P/L).

---

## 📚 Покрокові навчальні матеріали

Хочете детальні пояснення з розбором коду рядок за рядком? Перегляньте ці посібники:

* **[positions_total - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Як це працює](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Простими словами

* **positions_total** - швидко дізнатися **кількість** відкритих позицій (без деталей).
* **opened_orders** - отримати **повний знімок** усіх відкладених ордерів і відкритих позицій.
* **opened_orders_tickets** - отримати **лише ticket ID** (ефективніше, ніж повні відомості).
* **order_history** - отримати **минулі ордери/угоди** в межах діапазону дат.
* **positions_history** - отримати **закриті позиції** з даними про прибуток/збиток.
* **tick_value_with_size** - отримати **значення тіків** для розрахунку прибутку на pip.

> Загальне правило: потрібна **лише кількість** - `positions_total()`; потрібні **ticket ID** - `opened_orders_tickets()`; потрібні **повні відомості** - `opened_orders()`; потрібна **історія** - `order_history()` або `positions_history()`.

---

## Швидкий вибір

| Якщо вам потрібно                                    | Використовуйте            | Повертає                   | Ключові вхідні дані                 |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Кількість відкритих позицій                          | `positions_total`         | PositionsTotalData (count) | *(немає)*                           |
| Повні відомості про відкриті ордери/позиції          | `opened_orders`           | OpenedOrdersData (lists)   | Режим сортування (необов'язково)    |
| Лише ticket ID відкритих елементів                   | `opened_orders_tickets`   | Lists of ticket IDs        | *(немає)*                           |
| Історичні ордери в межах діапазону часу              | `order_history`           | OrdersHistoryData          | from_dt, to_dt, режим сортування, сторінка |
| Історичні закриті позиції                            | `positions_history`       | PositionsHistoryData       | sort_type, діапазон часу відкриття, сторінка |
| Значення тіків і розміри контрактів                  | `tick_value_with_size`    | TickValueWithSizeData      | Список імен символів                |

---

## ℹ️ Перехресні посилання та нюанси

* **positions_total** - найшвидший спосіб перевірити, чи існують позиції (лише кількість, без деталей).
* **opened_orders проти opened_orders_tickets** - використовуйте версію з тікетами для легшого навантаження, коли вам потрібні лише ID.
* **order_history проти positions_history** - order_history отримує ордери/угоди; positions_history отримує закриті позиції.
* **Пагінація** - order_history і positions_history підтримують пагінацію для великих наборів даних (використовуйте параметри page і size).
* **Фільтри за часом** - order_history використовує час закриття; positions_history використовує час відкриття.
* **Значення тіка** - потрібне для розрахунку P/L на pip/tick; помножте на рух у pips і розмір лота.
* **Розмір контракту** - зазвичай 100 000 для основних валютних пар, 100 для металів (залежить від символу).

---

## 🟢 Мінімальні фрагменти

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Отримати кількість відкритих позицій
data = await account.positions_total()
print(f"Відкриті позиції: {data.total_positions}")
```

```python
# Отримати всі відкриті ордери та позиції
data = await account.opened_orders()

print(f"Відкладені ордери: {len(data.opened_orders)}")
print(f"Відкриті позиції: {len(data.position_infos)}")

# Показати позиції
for pos in data.position_infos:
    print(f"Позиція #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Отримати лише ticket ID (легкий запит)
data = await account.opened_orders_tickets()

print(f"Тікети ордерів: {data.opened_orders_tickets}")
print(f"Тікети позицій: {data.opened_position_tickets}")
```

```python
# Отримати історію ордерів за останні 7 днів
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Усього ордерів: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Угода: ${item.history_deal.profit:.2f}")
```

```python
# Отримати закриті позиції за останні 30 днів
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Закриті позиції: {len(data.history_positions)}")
print(f"Загальний прибуток: ${total_profit:+.2f}")
```

```python
# Отримати значення тіків для символів
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Значення тіка=${info.TradeTickValue:.2f}, "
          f"Розмір контракту={info.TradeContractSize:.0f}")
```

```python
# Перевірити, чи можна відкрити нову позицію (ліміт позицій)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Досягнуто ліміту позицій!")
else:
    print(f"[OK] Можна відкрити ще {max_positions - data.total_positions} позицію(ій)")
```

```python
# Розрахувати загальний плаваючий P/L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Загальний плаваючий P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Рахунок у просадці")
```

```python
# Відстежувати нові позиції
async def monitor_positions(interval: float = 5.0):
    """Відстежувати зміни позицій"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Нова позиція: #{ticket}")
        for ticket in closed:
            print(f"[-] Закрита позиція: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Проаналізувати результати торгівлі
async def analyze_performance(days: int = 30):
    """Проаналізувати результати торгівлі за останні N днів"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nРезультати (останні {days} днів):")
    print(f"  Усього угод: {total}")
    print(f"  Прибуткові: {wins} ({win_rate:.1f}%)")
    print(f"  Збиткові: {losses}")
    print(f"  Чистий прибуток: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Розрахувати прибуток на pip для визначення розміру позиції
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Розрахувати розмір позиції на основі ризику"""
    # Отримати значення тіка
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Символ {symbol} не знайдено")

    info = data.symbol_tick_size_infos[0]

    # Припускаючи 1 лот
    profit_per_pip = info.TradeTickValue * 10  # 10 тіків на pip

    # Розрахувати розмір лота
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Визначення розміру позиції для {symbol}:")
    print(f"  Ризик: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Розмір лота: {lots:.2f}")

    return lots

# Використання:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Дивіться також

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - отримати баланс рахунку, equity, кредитне плече
* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - отримати ціни символів і параметри
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - розміщувати та керувати угодами
