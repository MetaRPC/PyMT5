# MT5Account - Positions और Orders - Overview

> खुली positions, pending orders और trading history manage करें। tick values देखें और trading performance का विश्लेषण करें।

## 📁 इस समूह में क्या है

* **[positions_total](./positions_total.md)** - खुली positions की **केवल संख्या** (हल्की जाँच)।
* **[opened_orders](./opened_orders.md)** - सभी pending orders और खुली positions की **पूरी जानकारी**।
* **[opened_orders_tickets](./opened_orders_tickets.md)** - खुले orders/positions के **केवल ticket IDs** (पूरी जानकारी से कम data)।
* **[order_history](./order_history.md)** - pagination के साथ समय-सीमा के भीतर **पुराने orders और deals**।
* **[positions_history](./positions_history.md)** - खुलने के समय के आधार पर filter की गई **पुरानी बंद positions**।
* **[tick_value_with_size](./tick_value_with_size.md)** - कई symbols के **tick values और contract sizes** (P/L की गणना के लिए)।

---

## 📚 चरण-दर-चरण ट्यूटोरियल

हर पंक्ति के code की विस्तृत व्याख्या चाहिए? ये guides देखें:

* **[positions_total - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 आसान शब्दों में

* **positions_total** - खुली positions की **संख्या** जल्दी बताए; उनका विवरण नहीं देता।
* **opened_orders** - सभी pending orders और खुली positions की **पूरी जानकारी** देता है।
* **opened_orders_tickets** - केवल **ticket IDs** देता है (पूरे विवरण की तुलना में कम data)।
* **order_history** - तय तारीख़ों के बीच के **पुराने orders/deals** प्राप्त करें।
* **positions_history** - profit/loss data के साथ **बंद positions** प्राप्त करें।
* **tick_value_with_size** - हर pip का profit निकालने के लिए **tick value** प्राप्त करें।

> सामान्य नियम: केवल **संख्या** चाहिए तो `positions_total()`; **ticket IDs** चाहिए तो `opened_orders_tickets()`; **पूरा विवरण** चाहिए तो `opened_orders()`; और **history** चाहिए तो `order_history()` या `positions_history()` इस्तेमाल करें।

---

## जल्दी चुनें

| ज़रूरत                                          | इस्तेमाल करें                       | लौटने वाला data                    | मुख्य inputs                          |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| खुली positions की संख्या                              | `positions_total`         | PositionsTotalData (count) | *(none)*                            |
| खुले orders/positions का पूरा विवरण                | `opened_orders`           | OpenedOrdersData (सूचियाँ)   | sort mode (वैकल्पिक)                |
| खुले items के केवल ticket IDs                      | `opened_orders_tickets`   | ticket IDs की सूचियाँ        | *(none)*                            |
| समय-सीमा के भीतर पुराने orders                  | `order_history`           | OrdersHistoryData          | from_dt, to_dt, sort mode, page     |
| पुराने बंद positions                          | `positions_history`       | PositionsHistoryData       | sort_type, खुलने के समय की सीमा, page    |
| Tick values और contract sizes                       | `tick_value_with_size`    | TickValueWithSizeData      | symbol names की सूची                |

---

## ℹ️ संबंधित जानकारी और ध्यान देने योग्य बातें

* **positions_total** - खुली positions का पता लगाने का सबसे तेज़ तरीका; यह केवल संख्या देता है।
* **opened_orders और opened_orders_tickets** - केवल IDs चाहिए हों तो कम payload के लिए tickets वाला method इस्तेमाल करें।
* **order_history vs positions_history** - order_history orders/deals देता है; positions_history बंद positions देता है।
* **Pagination** - order_history और positions_history बड़े data के लिए pagination support करते हैं (page और size parameters इस्तेमाल करें)।
* **Time filters** - order_history बंद होने का समय इस्तेमाल करता है; positions_history खुलने का समय।
* **Tick value** - हर pip/tick का P/L निकालने के लिए ज़रूरी; इसे pip movement और lot size से गुणा करें।
* **Contract size** - प्रमुख Forex pairs के लिए आमतौर पर 100,000 और metals के लिए 100 होता है; यह symbol के अनुसार बदलता है।

---

## 🟢 छोटे उदाहरण

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# प्राप्त करें: खुली positions की संख्या
data = await account.positions_total()
print(f"खुली positions: {data.total_positions}")
```

```python
# प्राप्त करें: सभी खुले orders और positions
data = await account.opened_orders()

print(f"Pending orders की संख्या: {len(data.opened_orders)}")
print(f"खुली positions: {len(data.position_infos)}")

# दिखाएँ: positions
for pos in data.position_infos:
    print(f"position #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# प्राप्त करें: केवल ticket IDs (कम data)
data = await account.opened_orders_tickets()

print(f"orders के ticket IDs: {data.opened_orders_tickets}")
print(f"positions के ticket IDs: {data.opened_position_tickets}")
```

```python
# प्राप्त करें: last 7 days order history
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"कुल orders: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"deal: ${item.history_deal.profit:.2f}")
```

```python
# प्राप्त करें: closed positions from last 30 days
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"बंद positions: {len(data.history_positions)}")
print(f"कुल profit: ${total_profit:+.2f}")
```

```python
# प्राप्त करें: tick values for symbols
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: tick value=${info.TradeTickValue:.2f}, "
          f"Contract Size={info.TradeContractSize:.0f}")
```

```python
# जाँचें: if can open new position (position limit)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] position limit पूरी हो गई!")
else:
    print(f"[OK] {max_positions - data.total_positions} और position(s) खोल सकते हैं")
```

```python
# गणना करें: total floating P/L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"कुल floating P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] account drawdown में है")
```

```python
# निगरानी करें: for new positions
async def monitor_positions(interval: float = 5.0):
    """positions में होने वाले बदलावों पर नज़र रखें।"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] नई position: #{ticket}")
        for ticket in closed:
            print(f"[-] position बंद हुई: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# विश्लेषण करें: trading performance
async def analyze_performance(days: int = 30):
    """पिछले N दिनों के trading प्रदर्शन का विश्लेषण करें।"""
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

    print(f"\nपिछले {days} दिनों का प्रदर्शन:")
    print(f"  कुल trades: {total}")
    print(f"  जीतें: {wins} ({win_rate:.1f}%)")
    print(f"  हार: {losses}")
    print(f"  शुद्ध profit: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# गणना करें: profit per pip for position sizing
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """जोखिम के आधार पर position size की गणना करें।"""
    # प्राप्त करें: tick value
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # मान लें कि volume 1 lot है
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks per pip

    # गणना करें: lot size
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"{symbol} के लिए position size:")
    print(f"  जोखिम: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  lot size: {lots:.2f}")

    return lots

# इस्तेमाल:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 यह भी देखें

* **खाते की जानकारी:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - balance, equity और leverage देखें
* **Symbol की जानकारी:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - symbol की prices और parameters देखें
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - trades दें और manage करें
