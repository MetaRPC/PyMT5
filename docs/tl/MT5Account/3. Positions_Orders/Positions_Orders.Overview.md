# MT5Account - Posisyon at Order - Pangkalahatang-ideya

> Pamahalaan ang mga bukas na posisyon, pending order, at makasaysayang data ng trading. I-query ang tick value at suriin ang performance.

## 📁 Ano ang matatagpuan dito

* **[positions_total](./positions_total.md)** — **bilang lang** ng bukas na posisyon (magaan na check).
* **[opened_orders](./opened_orders.md)** — **kumpletong detalye** ng lahat ng pending order at bukas na posisyon.
* **[opened_orders_tickets](./opened_orders_tickets.md)** — **ticket ID lang** ng bukas na order/posisyon (mas magaan kaysa buong detalye).
* **[order_history](./order_history.md)** — **makasaysayang order at deal** sa loob ng saklaw ng oras, may pagination.
* **[positions_history](./positions_history.md)** — **makasaysayang saradong posisyon**, na-filter ayon sa oras ng pagbukas.
* **[tick_value_with_size](./tick_value_with_size.md)** — **tick value at contract size** para sa maraming simbolo (para sa kalkulasyon ng P/L).

---

## 📚 Mga tutorial hakbang-hakbang

Gusto mo ng detalyadong paliwanag at breakdown ng code nang linya-linya? Tingnan ang mga gabay na ito:

* **[positions_total - Paano ito gumagana](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Paano ito gumagana](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Paano ito gumagana](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Paano ito gumagana](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Paano ito gumagana](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Paano ito gumagana](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Sa madaling salita

* **positions_total** — **mabilis na bilang** kung ilan ang bukas na posisyon (walang detalye).
* **opened_orders** — kunin ang **buong snapshot** ng lahat ng pending order at bukas na posisyon.
* **opened_orders_tickets** — kunin ang **ticket ID lang** (mas efficient kaysa buong detalye).
* **order_history** — kunin ang **nakaraang order/deal** sa loob ng saklaw ng petsa.
* **positions_history** — kunin ang **mga saradong posisyon** na may data ng tubo/lugi.
* **tick_value_with_size** — kunin ang **tick value** para kalkulahin ang tubo bawat pip.

> Praktikal na tuntunin: kailangan mo **ng bilang lang** — `positions_total()`; **ticket ID** — `opened_orders_tickets()`; **buong detalye** — `opened_orders()`; **kasaysayan** — `order_history()` o `positions_history()`.

---

## Mabilisang pagpili

| Kung kailangan mo ng                                          | Gamitin ang                       | Nagbabalik                    | Pangunahing input                          |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Bilang ng bukas na posisyon                              | `positions_total`         | PositionsTotalData (count) | *(wala)*                            |
| Kumpletong detalye ng bukas na order/posisyon                | `opened_orders`           | OpenedOrdersData (lists)   | Sort mode (opsyonal)                |
| Ticket ID lang ng mga bukas na item                      | `opened_orders_tickets`   | Lists of ticket IDs        | *(wala)*                            |
| Makasaysayang order sa saklaw ng oras                  | `order_history`           | OrdersHistoryData          | from_dt, to_dt, sort mode, page     |
| Makasaysayang saradong posisyon                          | `positions_history`       | PositionsHistoryData       | sort_type, open time range, page    |
| Tick value at contract size                       | `tick_value_with_size`    | TickValueWithSizeData      | List ng pangalan ng simbolo                |

---

## ℹ️ Mga cross-reference at abiso

* **positions_total** — pinakamabilis na paraan para alamin kung may posisyon (bilang lang, walang detalye).
* **opened_orders vs opened_orders_tickets** — gamitin ang tickets version para mas magaang payload kapag ticket ID lang ang kailangan.
* **order_history vs positions_history** — kumukuha ang order_history ng order/deal; kumukuha ang positions_history ng saradong posisyon.
* **Pagination** — may pagination ang order_history at positions_history para sa malalaking dataset (gamitin ang page at size).
* **Filter sa oras** — close time ang ginagamit ng order_history; open time ang ginagamit ng positions_history.
* **Tick value** — kailangan para kalkulahin ang P/L bawat pip/tick; i-multiply sa galaw ng pip at laki ng lot.
* **Contract size** — karaniwang 100,000 para sa major forex pairs, 100 para sa metals (nag-iiba ayon sa simbolo).

---

## 🟢 Maikling snippet ng code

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

## 📚 Tingnan din

* **Impormasyon ng account:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - kunin ang balance, equity, leverage ng account
* **Impormasyon ng simbolo:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - kunin ang presyo at parameter ng simbolo
* **Mga operasyon sa trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - mag-place at pamahalaan ang mga trade
