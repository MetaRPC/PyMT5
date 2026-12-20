# MT5Account - ទីតាំង និង order - ទិដ្ឋភាពទូទៅ

> គ្រប់គ្រងទីតាំងបើក, order រង់ចាំ និងទិន្នន័យជួញដូរកន្លងមក។ សួរតម្លៃ tick និងវិភាគលទ្ធផលជួញដូរ។

## 📁 មានអ្វីនៅទីនេះ

* **[positions_total](./positions_total.md)** - **តែចំនួន** ទីតាំងបើក (ពិនិត្យស្រាល)។
* **[opened_orders](./opened_orders.md)** - **ព័ត៌មានពេញ** របស់ order រង់ចាំ និងទីតាំងបើកទាំងអស់។
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **តែលេខ ticket** របស់ order/ទីតាំងដែលបើក (ស្រាលជាងព័ត៌មានពេញ)។
* **[order_history](./order_history.md)** - **order និង deal កន្លងមក** ក្នុងចន្លោះពេល ទាញតាមទំព័រ។
* **[positions_history](./positions_history.md)** - **ទីតាំងបិទកន្លងមក** ត្រងតាមម៉ោងបើក។
* **[tick_value_with_size](./tick_value_with_size.md)** - **តម្លៃ tick និងទំហំកិច្ចសន្យា** សម្រាប់ symbol ច្រើន (គណនា P/L)។

---

## 📚 មេរៀនម្តងមួយជំហាន

ចង់បានការពន្យល់លម្អិត បំបែកកូដម្តងមួយបន្ទាត់? មើលមេរៀនទាំងនេះ៖

* **[positions_total - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 ពន្យល់សាមញ្ញ

* **positions_total** - **រាប់** រហ័សថាមានទីតាំងបើកប៉ុន្មាន (គ្មានលម្អិត)។
* **opened_orders** - យក **ស្ថានភាពពេញ** របស់ order រង់ចាំ និងទីតាំងបើកទាំងអស់។
* **opened_orders_tickets** - យក **តែលេខ ticket** (សន្សំជាងព័ត៌មានពេញ)។
* **order_history** - យក **order/deal កន្លងមក** ក្នុងចន្លោះកាលបរិច្ឆេទ។
* **positions_history** - យក **ទីតាំងបិទ** ជាមួយទិន្នន័យចំណេញ/ខាត។
* **tick_value_with_size** - យក **តម្លៃ tick** សម្រាប់គណនាចំណេញក្នុងមួយ pip។

> គន្លឹះ៖ ត្រូវការ **តែចំនួន** - `positions_total()`; ត្រូវការ **លេខ ticket** - `opened_orders_tickets()`; ត្រូវការ **ព័ត៌មានពេញ** - `opened_orders()`; ត្រូវការ **ប្រវត្តិ** - `order_history()` ឬ `positions_history()`។

---

## ជ្រើសរើសរហ័ស

| បើអ្នកត្រូវការ | ប្រើ | ត្រឡប់ | បញ្ចូលសំខាន់ |
| --- | --- | --- | --- |
| ចំនួនទីតាំងបើក | `positions_total` | PositionsTotalData (ចំនួន) | *(គ្មាន)* |
| ព័ត៌មានពេញរបស់ order/ទីតាំងបើក | `opened_orders` | OpenedOrdersData (បញ្ជី) | របៀបតម្រៀប (ស្រេចចិត្ត) |
| តែលេខ ticket របស់អ្វីដែលបើក | `opened_orders_tickets` | បញ្ជីលេខ ticket | *(គ្មាន)* |
| order កន្លងមកក្នុងចន្លោះពេល | `order_history` | OrdersHistoryData | from_dt, to_dt, របៀបតម្រៀប, ទំព័រ |
| ទីតាំងបិទកន្លងមក | `positions_history` | PositionsHistoryData | sort_type, ចន្លោះម៉ោងបើក, ទំព័រ |
| តម្លៃ tick និងទំហំកិច្ចសន្យា | `tick_value_with_size` | TickValueWithSizeData | បញ្ជីឈ្មោះ symbol |

---

## ℹ️ យោង និងចំណុចប្រុង

* **positions_total** - វិធីលឿនបំផុតពិនិត្យថាមានទីតាំងឬអត់ (តែចំនួន គ្មានលម្អិត)។
* **opened_orders ធៀប opened_orders_tickets** - ប្រើកំណែ ticket បើអ្នកត្រូវការតែលេខ បន្ទុកស្រាលជាង។
* **order_history ធៀប positions_history** - order_history យក order/deal; positions_history យកទីតាំងបិទ។
* **ទាញតាមទំព័រ** - order_history និង positions_history ទាញតាមទំព័របានពេលទិន្នន័យច្រើន (ប្រើប៉ារ៉ាម៉ែត្រ page និង size)។
* **តម្រងពេល** - order_history ប្រើម៉ោងបិទ; positions_history ប្រើម៉ោងបើក។
* **តម្លៃ tick** - ត្រូវការពេលគណនា P/L ក្នុងមួយ pip/tick; គុណនឹងចលនា pip និងទំហំ lot។
* **ទំហំកិច្ចសន្យា** - ជាធម្មតា 100,000 សម្រាប់គូ forex ធំ, 100 សម្រាប់លោហៈ (ប្រែតាម symbol)។

---

## 🟢 កូដខ្លីៗ

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Get count of open positions
data = await account.positions_total()
print(f"Open positions: {data.total_positions}")
```

```python
# Get all open orders and positions
data = await account.opened_orders()

print(f"Pending orders: {len(data.opened_orders)}")
print(f"Open positions: {len(data.position_infos)}")

# Show positions
for pos in data.position_infos:
    print(f"Position #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Get just ticket IDs (lightweight)
data = await account.opened_orders_tickets()

print(f"Order tickets: {data.opened_orders_tickets}")
print(f"Position tickets: {data.opened_position_tickets}")
```

```python
# Get last 7 days order history
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Total orders: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Deal: ${item.history_deal.profit:.2f}")
```

```python
# Get closed positions from last 30 days
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Closed positions: {len(data.history_positions)}")
print(f"Total profit: ${total_profit:+.2f}")
```

```python
# Get tick values for symbols
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick Value=${info.TradeTickValue:.2f}, "
          f"Contract Size={info.TradeContractSize:.0f}")
```

```python
# Check if can open new position (position limit)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Position limit reached!")
else:
    print(f"[OK] Can open {max_positions - data.total_positions} more position(s)")
```

```python
# Calculate total floating P/L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Total floating P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Account in drawdown")
```

```python
# Monitor for new positions
async def monitor_positions(interval: float = 5.0):
    """Monitor for position changes"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] New position: #{ticket}")
        for ticket in closed:
            print(f"[-] Closed position: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analyze trading performance
async def analyze_performance(days: int = 30):
    """Analyze trading performance for last N days"""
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

    print(f"\nPerformance (last {days} days):")
    print(f"  Total trades: {total}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Net profit: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Calculate profit per pip for position sizing
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Calculate position size based on risk"""
    # Get tick value
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Assuming 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks per pip

    # Calculate lot size
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Position sizing for {symbol}:")
    print(f"  Risk: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lot size: {lots:.2f}")

    return lots

# Usage:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 មើលផងដែរ

* **ព័ត៌មានគណនី៖** [ទិដ្ឋភាពទូទៅព័ត៌មានគណនី](../1. Account_Information/Account_Information.Overview.md) - យក balance, equity, leverage គណនី
* **ព័ត៌មាន symbol៖** [ទិដ្ឋភាពទូទៅព័ត៌មាន symbol](../2. Symbol_Information/Symbol_Information.Overview.md) - យកតម្លៃ និងប៉ារ៉ាម៉ែត្រ symbol
* **ប្រតិបត្តិការជួញដូរ៖** [ទិដ្ឋភាពទូទៅប្រតិបត្តិការជួញដូរ](../5. Trading_Operations/Trading_Operations.Overview.md) - ដាក់ និងគ្រប់គ្រងការជួញដូរ
