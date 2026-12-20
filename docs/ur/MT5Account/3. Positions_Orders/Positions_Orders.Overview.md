# MT5Account - پوزیشنز اور آرڈرز - جائزہ

کھلی پوزیشنز، pending آرڈرز، اور تاریخی تجارتی ڈیٹا کا نظم کریں۔ ٹک ویلیوز سے استفسار کریں اور تجارتی کارکردگی کا تجزیہ کریں۔

## 📁 یہاں کیا رہتا ہے۔

* **[positions_total](./positions_total.md)**-**صرف گنتی** کھلی پوزیشنز (ہلکے وزن کی جانچ)۔
* **[opened_orders](./opened_orders.md)**- تمام pending آرڈرز اور کھلی پوزیشنز کی**مکمل تفصیلات**۔
* **[opened_orders_tickets](./opened_orders_tickets.md)**- کھلے ہوئے آرڈرز/پوزیشنز کے**ٹکٹ IDs (مکمل تفصیلات سے ہلکے)۔
* **[order_history](./order_history.md)**-**تاریخی آرڈرز اور ڈیلز** صفحہ بندی کے ساتھ وقت کی حد کے اندر۔
* **[positions_history](./positions_history.md)**-**تاریخی بند پوزیشنیں** کھلے وقت کے مطابق فلٹر کی گئیں۔
* **[tick_value_with_size](./tick_value_with_size.md)**-**ٹک ویلیوز اور کنٹریکٹ سائز** متعدد سمبلوں کے لیے (P/L کیلکولیشن کے لیے)۔

---

## 📚 مرحلہ وار سبق

لائن بہ لائن کوڈ کی خرابی کے ساتھ تفصیلی وضاحت چاہتے ہیں؟ ان گائیڈز کو چیک کریں:

* **[positions_total - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[پوزیشنز_ہسٹری - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 سادہ انگریزی

* **positions_total**- فوری**گنتی** کتنی پوزیشنیں کھلی ہیں (کوئی تفصیلات نہیں)۔
* **opened_orders**- تمام pending آرڈرز اور کھلی پوزیشنز کا**مکمل سنیپ شاٹ** حاصل کریں۔
* **opened_orders_tickets**-**صرف ٹکٹ IDs** حاصل کریں (مکمل تفصیلات سے زیادہ موثر)۔
* **آرڈر_ہسٹری**- تاریخ کی حد کے اندر**پچھلے آرڈرز/ڈیلز** حاصل کریں۔
* **پوزیشنز_ہسٹری**- منافع/نقصان کے ڈیٹا کے ساتھ**بند پوزیشنز** حاصل کریں۔
* **ٹک_ویلیو_وِتھ_سائز**- فی پِپ منافع کا حساب لگانے کے لیے**ٹک ویلیوز** حاصل کریں۔

> انگوٹھے کا اصول: ضرورت ہے **صرف گنتی**- `positions_total()`؛**ٹکٹ IDs**کی ضرورت ہے - `opened_orders_tickets()`؛**مکمل تفصیلات**کی ضرورت ہے - `opened_orders()`؛**تاریخ** - `order_history()` یا `positions_history()` کی ضرورت ہے۔

---

## فوری انتخاب

| اگر آپ کی ضرورت ہے | استعمال کریں | واپسی | کلیدی معلومات |
| ------------------------------------------------------------------ | ------------------------- | --------------------------- | ----------------------------------- |
| کھلی پوزیشنز کی گنتی | `positions_total` | پوزیشنزکل ڈیٹا (گنتی) | *(کوئی نہیں)* |
| اوپن آرڈرز/پوزیشنز کی مکمل تفصیلات | `opened_orders` | OpenedOrdersData (فہرستیں) | ترتیب دیں موڈ (اختیاری) |
| کھولی گئی اشیاء کی صرف ٹکٹ IDs | `opened_orders_tickets` | ٹکٹ IDs کی فہرستیں | *(کوئی نہیں)* |
| وقت کی حد کے اندر تاریخی احکامات | `order_history` | OrdersHistoryData | from_dt, to_dt, sort mode, page |
| تاریخی بند پوزیشنیں | `پوزیشنز_ہسٹری` | PositionsHistoryData | sort_type، کھلے وقت کی حد، صفحہ |
| ٹک اقدار اور معاہدے کے سائز | `tick_value_with_size` | TickValueWithSizeData | سمبل کے ناموں کی فہرست |

---

## ℹ️ کراس ریف اور گٹچز

* **positions_total** - چیک کرنے کا تیز ترین میتھڈ کہ آیا کوئی پوزیشن موجود ہے (صرف گنتی، کوئی تفصیلات نہیں)۔
* **opened_orders بمقابلہ opened_orders_tickets** - ہلکے پے لوڈ کے لیے ٹکٹوں کا ورژن استعمال کریں جب آپ کو صرف IDs کی ضرورت ہو۔
* **آرڈر_ہسٹری بمقابلہ پوزیشن_ہسٹری** - آرڈر_ہسٹری کو آرڈرز/ڈیلز ملتے ہیں۔ پوزیشنز_ہسٹری بند پوزیشن حاصل کرتی ہے۔
* **صفحہ بندی** - آرڈر_ہسٹری اور پوزیشن_ہسٹری بڑے ڈیٹا سیٹس کے لیے صفحہ بندی کی حمایت کرتی ہے (صفحہ اور سائز کے پیرامیٹرز کا استعمال کریں)۔
* **ٹائم فلٹرز** - آرڈر_ہسٹری قریبی وقت کا استعمال کرتی ہے۔ پوزیشنز_ہسٹری کھلے وقت کا استعمال کرتی ہے۔
**ٹک ویلیو** - P/L فی پِپ/ٹک کا حساب لگانے کے لیے درکار ہے۔ پائپ کی حرکت اور لاٹ سائز سے ضرب کریں۔
* **معاہدے کا سائز** - عام طور پر بڑے فاریکس جوڑوں کے لیے 100,000، دھاتوں کے لیے 100 (سمبل کے لحاظ سے مختلف ہوتا ہے)۔

---

## 🟢 کم سے کم ٹکڑے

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

## 📚 یہ بھی دیکھیں

* **اکاؤنٹ کی معلومات:** [اکاؤنٹ_معلومات. جائزہ](../1. Account_Information/Account_Information.Overview.md) - اکاؤنٹ بیلنس، ایکویٹی، لیوریج حاصل کریں
* **سمبل کی معلومات:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - سمبل کی قیمتیں اور پیرامیٹرز حاصل کریں
* **تجارتی آپریشنز:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - تجارت کریں اور ان کا نظم کریں