# MT5Account — פוזיציות והזמנות — סקירה

> ניהול פוזיציות פתוחות, הזמנות תלויות ונתוני מסחר היסטוריים. שאילתת tick value וניתוח ביצועים.

## 📁 מה נמצא כאן

* **[positions_total](./positions_total.md)** — **ספירה בלבד** של פוזיציות פתוחות (בדיקה קלה).
* **[opened_orders](./opened_orders.md)** — **פירוט מלא** של כל ההזמנות והפוזיציות הפתוחות.
* **[opened_orders_tickets](./opened_orders_tickets.md)** — **מזהי ticket בלבד** (payload קטן יותר מפירוט מלא).
* **[order_history](./order_history.md)** — **הזמנות ועסקאות היסטוריות** בטווח זמן, עם עימוד.
* **[positions_history](./positions_history.md)** — **פוזיציות סגורות היסטוריות** לפי זמן פתיחה.
* **[tick_value_with_size](./tick_value_with_size.md)** — **tick value וגודל חוזה** לכמה סימבולים (לחישוב רווח/הפסד).

---

## 📚 מדריכים שלב-אחר-שלב

* **[positions_total — איך זה עובד](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders — איך זה עובד](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets — איך זה עובד](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history — איך זה עובד](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history — איך זה עובד](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size — איך זה עובד](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 במילים פשוטות

* **positions_total** — **ספירה מהירה** כמה פוזיציות פתוחות (בלי פירוט).
* **opened_orders** — **תמונת מצב מלאה** של הזמנות ופוזיציות פתוחות.
* **opened_orders_tickets** — רק **מזהי ticket** (יעיל יותר מפירוט מלא).
* **order_history** — **הזמנות/עסקאות בעבר** בטווח תאריכים.
* **positions_history** — **פוזיציות סגורות** עם נתוני רווח/הפסד.
* **tick_value_with_size** — **tick value** לחישוב רווח לכל pip.

> כלל אצבע: רק **ספירה** — `positions_total()`; צריך **ticket IDs** — `opened_orders_tickets()`; **פירוט מלא** — `opened_orders()`; **היסטוריה** — `order_history()` או `positions_history()`.

---

## בחירה מהירה

| אם אתם צריכים | השתמשו ב | מחזיר | קלט עיקרי |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| ספירת פוזיציות פתוחות | `positions_total` | PositionsTotalData (count) | *(אין)* |
| פירוט מלא הזמנות/פוזיציות פתוחות | `opened_orders` | OpenedOrdersData (list) | מצב מיון (אופציונלי) |
| מזהי ticket בלבד | `opened_orders_tickets` | רשימת ticket IDs | *(אין)* |
| היסטוריית הזמנות בטווח זמן | `order_history` | OrdersHistoryData | from_dt, to_dt, sort_mode, page |
| פוזיציות סגורות היסטוריות | `positions_history` | PositionsHistoryData | sort_type, טווח פתיחה, page |
| tick value וגודל חוזה | `tick_value_with_size` | TickValueWithSizeData | רשימת שמות סימבולים |

---

## ℹ️ הפניות ומלכודות נפוצות

* **positions_total** — הדרך המהירה ביותר לבדוק אם יש פוזיציות (ספירה בלבד).
* **opened_orders מול opened_orders_tickets** — כשצריך רק מזהים, השתמשו ב-tickets ל-payload קל יותר.
* **order_history מול positions_history** — order_history מחזיר הזמנות/עסקאות; positions_history פוזיציות סגורות.
* **עימוד** — order_history ו-positions_history תומכים בעימוד לנתונים גדולים (page ו-size).
* **סינון זמן** — order_history לפי זמן סגירה; positions_history לפי זמן פתיחה.
* **tick value** — נדרש לחישוב רווח/הפסד לכל pip/tick; הכפילו בשינוי pip ובגודל lot.
* **גודל חוזה** — פורקס ראשי לרוב 100,000; מתכות 100 (תלוי סימבול).

---

## 🟢 קטעי קוד מינימליים

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# ספירת פוזיציות פתוחות
data = await account.positions_total()
print(f"פוזיציות פתוחות: {data.total_positions}")
```

```python
# כל ההזמנות והפוזיציות הפתוחות
data = await account.opened_orders()

print(f"הזמנות תלויות: {len(data.opened_orders)}")
print(f"פוזיציות פתוחות: {len(data.position_infos)}")

for pos in data.position_infos:
    print(f"פוזיציה #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# מזהי ticket בלבד (קל)
data = await account.opened_orders_tickets()

print(f"Tickets הזמנות: {data.opened_orders_tickets}")
print(f"Tickets פוזיציות: {data.opened_position_tickets}")
```

```python
# היסטוריית הזמנות — 7 ימים אחרונים
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"סה״כ הזמנות: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"עסקה: ${item.history_deal.profit:.2f}")
```

```python
# פוזיציות סגורות — 30 ימים אחרונים
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"פוזיציות סגורות: {len(data.history_positions)}")
print(f"רווח כולל: ${total_profit:+.2f}")
```

```python
# tick value לסימבולים
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick Value=${info.TradeTickValue:.2f}, "
          f"גודל חוזה={info.TradeContractSize:.0f}")
```

```python
# האם אפשר לפתוח פוזיציה חדשה (מגבלת מספר)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[אזהרה] הגעתם למגבלת פוזיציות!")
else:
    print(f"[OK] אפשר לפתוח עוד {max_positions - data.total_positions} פוזיציות")
```

```python
# סיכום רווח/הפסד צף
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"רווח/הפסד צף כולל: ${total_profit:+.2f}")

if total_profit < 0:
    print("[אזהרה] החשבון ב-drawdown")
```

```python
# מעקב פוזיציות חדשות
async def monitor_positions(interval: float = 5.0):
    """מעקב שינויי פוזיציות"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] פוזיציה חדשה: #{ticket}")
        for ticket in closed:
            print(f"[-] פוזיציה נסגרה: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# ניתוח ביצועי מסחר
async def analyze_performance(days: int = 30):
    """ניתוח ביצועים ב-N ימים אחרונים"""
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

    print(f"\nביצועים ({days} ימים אחרונים):")
    print(f"  סה״כ עסקאות: {total}")
    print(f"  רווחיות: {wins} ({win_rate:.1f}%)")
    print(f"  הפסדיות: {losses}")
    print(f"  רווח נקי: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# רווח לכל pip לחישוב גודל פוזיציה
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """חישוב גודל פוזיציה לפי סיכון"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"סימבול לא נמצא: {symbol}")

    info = data.symbol_tick_size_infos[0]

    profit_per_pip = info.TradeTickValue * 10  # 10 ticks לכל pip

    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"גודל פוזיציה עבור {symbol}:")
    print(f"  סיכון: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lot size: {lots:.2f}")

    return lots

# שימוש:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 ראו גם

* **מידע חשבון:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md)
* **מידע סימבול:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md)
* **פעולות מסחר:** [Trading_Operations.Overview](../5.%20Trading_Operations/Trading_Operations.Overview.md)