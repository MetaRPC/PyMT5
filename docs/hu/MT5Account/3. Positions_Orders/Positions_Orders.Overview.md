# MT5Account – Pozíciók és megbízások – Áttekintés

> Nyitott pozíciók, pending megbízások és historikus kereskedési adatok kezelése. Tick értékek lekérdezése és teljesítmény elemzése.

## 📁 Mi található itt

* **[positions_total](./positions_total.md)** – **csak a darabszám** a nyitott pozíciókról (könnyű ellenőrzés).
* **[opened_orders](./opened_orders.md)** – **teljes részletek** minden pending megbízásról és nyitott pozícióról.
* **[opened_orders_tickets](./opened_orders_tickets.md)** – **csak ticket ID-k** (könnyebb, mint a teljes részletek).
* **[order_history](./order_history.md)** – **historikus megbízások és deal-ek** időtartományban, lapozással.
* **[positions_history](./positions_history.md)** – **historikus zárt pozíciók** nyitási idő szerint szűrve.
* **[tick_value_with_size](./tick_value_with_size.md)** – **tick értékek és kontrakt méretek** több szimbólumhoz (P/L számításhoz).

---

## 📚 Lépésről lépésre oktatóanyagok

Részletes magyarázatot és sorról sorra kódbontást keresel? Ezeket a HOW útmutatókat nézd:

* **[positions_total – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Egyszerűen

* **positions_total** – gyors **darabszám**, hány pozíció van nyitva (nincs részlet).
* **opened_orders** – **teljes pillanatkép** minden pending megbízásról és nyitott pozícióról.
* **opened_orders_tickets** – **csak ticket ID-k** (hatékonyabb, mint a teljes részletek).
* **order_history** – **múltbeli megbízások/deal-ek** dátumtartományban.
* **positions_history** – **zárt pozíciók** profit/veszteség adatokkal.
* **tick_value_with_size** – **tick értékek** pipenkénti profit számításhoz.

> Ökölszabály: csak **darabszám** kell → `positions_total()`; **ticket ID-k** → `opened_orders_tickets()`; **teljes részletek** → `opened_orders()`; **történet** → `order_history()` vagy `positions_history()`.

---

## Gyors választás

| Ha kell                                          | Használd                       | Visszatér                    | Kulcs bemenetek                          |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Nyitott pozíciók száma                              | `positions_total`         | PositionsTotalData (count) | *(nincs)*                            |
| Teljes részletek nyitott megbízásokról/pozíciókról                | `opened_orders`           | OpenedOrdersData (listák)   | Sort mód (opcionális)                |
| Csak ticket ID-k                      | `opened_orders_tickets`   | Ticket ID listák        | *(nincs)*                            |
| Historikus megbízások időtartományban                  | `order_history`           | OrdersHistoryData          | from_dt, to_dt, sort mód, page     |
| Historikus zárt pozíciók                          | `positions_history`       | PositionsHistoryData       | sort_type, nyitási idő, page    |
| Tick értékek és kontrakt méretek                       | `tick_value_with_size`    | TickValueWithSizeData      | Szimbólumnevek listája                |

---

## ℹ️ Cross-refek és buktatók

* **positions_total** – leggyorsabb mód ellenőrizni, van-e pozíció (csak darabszám).
* **opened_orders vs opened_orders_tickets** – ticket verzió könnyebb payloadhoz, ha csak ID kell.
* **order_history vs positions_history** – order_history megbízásokat/deal-eket ad; positions_history zárt pozíciókat.
* **Lapozás** – order_history és positions_history támogatja a lapozást nagy adathalmazokhoz (page és size).
* **Időszűrők** – order_history zárási időt használ; positions_history nyitási időt.
* **Tick érték** – kell a P/L pip/tick számításhoz; szorozd pip mozgással és lot mérettel.
* **Kontrakt méret** – általában 100 000 major forex pároknál, 100 fémeknél (szimbólumonként változik).

---

## 🟢 Minimális snippetek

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

## 📚 Lásd még

* **Account Information:** [Account_Information.Overview](../1.%20Account_Information/Account_Information.Overview.md) – egyenleg, equity, leverage
* **Symbol Information:** [Symbol_Information.Overview](../2.%20Symbol_Information/Symbol_Information.Overview.md) – árak és paraméterek
* **Trading Operations:** [Trading_Operations.Overview](../5.%20Trading_Operations/Trading_Operations.Overview.md) – trade-ek helyezése és kezelése
