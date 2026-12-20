# MT5Service — סקירת API ברמה בינונית

---

## ⚠️ הבנה חשובה

**MT5Service הוא שכבת ביניים ארכיטקטונית** — בין MT5Account (gRPC/protobuf) ל-MT5Sugar (לוגיקה עסקית).

### ארכיטקטורה תלת-שכבתית:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ לוגיקה עסקית, דפוסים מוכנים, פעולות בשורה אחת            │
└────────────────────┬─────────────────────────────────────┘
                     │  משתמש במתודות Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← אתם כאן                        │
│ מפרק protobuf ל-dataclasses                              │
│ (חלק מהמתודות מוסיפות ערך, חלקן מעבר ישיר)              │
└────────────────────┬─────────────────────────────────────┘
                     │  קורא למתודות Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ קריאות gRPC ישירות, מחזיר אובייקטי protobuf Data        │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     טרמינל MT5
```

### מבחן מציאות לערך

**לא לכל מתודות MT5Service יש אותו ערך:**

- ✅ **ערך גבוה/גבוה מאוד** — פירוק protobuf מורכב + המרה ל-dataclass

- ⚪ **ערך בינוני/נמוך** — שליפת שדה protobuf פשוטה

- ⚪ **ללא ערך** — מעבר ישיר (`return await account.method()` או `yield data`)

**תובנה מרכזית:** MT5Service קיים בעיקר **לצרכי הארכיטקטורה של MT5Sugar**. בשימוש ישיר, העריכו את ערך העיבוד האמיתי של כל מתודה.

---

## ניווט מהיר — סקירות לפי פרק

### [1. מידע חשבון](./1.%20Account_Information.md)

**4 מתודות** — יתרה/equity/מרג'ין/מינוף

- ✅ 1 ערך גבוה: `get_account_summary()` — מאגד 5 קריאות RPC + המרת datetime

- ⚪ 3 ללא ערך: עטיפות מעבר ישיר לעקביות ארכיטקטונית

### [2. מידע סימבול](./2.%20Symbol_Information.md)

**13 מתודות** — מאפייני סימבול, ציטוטים, תנאי מסחר

- ✅ 9 מתודות עם ערך — MT5Account מחזיר protobuf Data שצריך פירוק (מגבוה מאוד עד נמוך)
- ⚪ 4 ללא ערך — מעבר ישיר לעקביות ארכיטקטונית

### [3. פוזיציות והזמנות](./3.%20Positions_Orders.md)

**5 מתודות** — פוזיציות פתוחות, הזמנות תלויות, היסטוריה

- ✅ 1 ערך בינוני: `get_opened_tickets()` — המרת protobuf repeated לרשימות Python

- ⚪ 1 ערך נמוך: פירוק פשוט

- ⚪ 3 ללא ערך: מעבר ישיר

### [4. עומק שוק](./4.%20Market_Depth.md)

**3 מתודות** — ציטוטי Level II, ספר פקודות (DOM)

- ✅ 1 ערך גבוה: `get_market_depth()` — המרה ל-List[BookInfo]

- ⚪ 2 ערך בינוני: פירוק bool פשוט

### [5. פעולות מסחר](./5.%20Trading_Operations.md)

**6 מתודות** — ביצוע הזמנות, חישובי מרג'ין

- ✅ 1 ערך גבוה מאוד: `check_order()` — שליפת מבנה protobuf מקונן עמוק

- ✅ 2 ערך גבוה: `place_order()`, `modify_order()` — 10 שדות → dataclass

- ⚪ 3 ערך נמוך: שליפת שדה בודד

### [6. מתודות סטרימינג](./6.%20Streaming_Methods.md)

**5 async generators** — ticks, עסקאות, רווחים בזמן אמת

- ✅ 1 ערך גבוה: `stream_ticks()` — המרת datetime + יצירת dataclass

- ⚪ 4 ללא ערך: מעבר ישיר (`yield data`)

---

## כל 36 המתודות — לפי ערך

### ✅ מתודות שכדאי להשתמש בהן ישירות

**ערך גבוה מאוד** (מתודה אחת):

- `check_order()` — שליפת `mql_trade_check_result` מקונן → OrderCheckResult

**ערך גבוה** (7 מתודות):

- `get_account_summary()` — מאגד 5 קריאות RPC + המרת datetime
- `get_symbol_params_many()` — מאגד 17 שדות + פירוק רשימת protobuf
- `get_symbol_tick()` — Unix timestamp → datetime + 8 שדות
- `get_symbol_session_quote()` — 2× protobuf Timestamp → datetime
- `get_symbol_session_trade()` — 2× protobuf Timestamp → datetime
- `place_order()` — 10 שדות protobuf → OrderResult dataclass
- `modify_order()` — 10 שדות protobuf → OrderResult dataclass
- `get_market_depth()` — protobuf repeated → List[BookInfo] dataclass
- `stream_ticks()` — protobuf Timestamp → datetime + SymbolTick dataclass

**ערך בינוני** (3 מתודות):

- `get_symbol_margin_rate()` — פירוק protobuf + dataclass
- `get_opened_tickets()` — protobuf repeated → רשימות Python
- `subscribe_market_depth()` — שליפת `data.opened_successfully`
- `unsubscribe_market_depth()` — שליפת `data.closed_successfully`

### ⚪ מתודות עם ערך מינימלי או ללא ערך

**ערך נמוך** (8 מתודות) — שליפת שדה בודד:

- `get_symbols_total()` — `data.total`
- `get_symbol_double()` — `data.value`
- `get_symbol_integer()` — `data.value`
- `get_symbol_string()` — `data.value`
- `get_positions_total()` — `data.total_positions`
- `close_order()` — `data.returned_code`
- `calculate_margin()` — `data.margin`
- `calculate_profit()` — `data.profit`

**ללא ערך** (18 מתודות) — מעבר ישיר:

- `get_account_double()` — קורא ל-`account.account_info_double()`
- `get_account_integer()` — קורא ל-`account.account_info_integer()`
- `get_account_string()` — קורא ל-`account.account_info_string()`
- `symbol_exist()` — קורא ל-`account.symbol_exist()`
- `get_symbol_name()` — קורא ל-`account.symbol_name()`
- `symbol_select()` — קורא ל-`account.symbol_select()`
- `is_symbol_synchronized()` — קורא ל-`account.symbol_is_synchronized()`
- `get_opened_orders()` — קורא ל-`account.opened_orders()`
- `get_order_history()` — קורא ל-`account.order_history()`
- `get_positions_history()` — קורא ל-`account.positions_history()`
- `stream_trade_updates()` — רק `yield data`
- `stream_position_profits()` — רק `yield data`
- `stream_opened_tickets()` — רק `yield data`
- `stream_transactions()` — רק `yield data`

---

## מתי MT5Service ומתי MT5Account

### השתמשו ב-MT5Service כש:

- ✅ המתודה מוסיפה ערך משמעותי (גבוה/גבוה מאוד מהרשימה)
- ✅ צריך API נקי יותר מ-protobuf (המרת datetime, dataclasses)
- ✅ עובדים עם MT5Sugar (דרישה ארכיטקטונית)

### השתמשו ישירות ב-MT5Account כש:

- למתודה אין ערך / ערך נמוך (מעבר ישיר או פירוק פשוט)
- צריך שליטה מלאה על מבני protobuf
- ביצועים קריטיים (להימנע משכבה נוספת)
- המתודה לא קיימת ב-MT5Service

**גישה ל-MT5Account מתוך MT5Service:**

```python
account = service.get_account()
# עכשיו קוראים למתודות ברמה נמוכה ישירות
```

---

## דפוס שימוש

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # לקוח gRPC ברמה נמוכה
from pymt5.mt5_service import MT5Service  # עטיפה ברמה בינונית
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. יצירת MT5Account
    account = MT5Account(
        user=12345678,  # מספר login ב-MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()  # UUID אופציונלי למופע טרמינל
    )

    # 2. התחברות לשרת MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    # 3. עטיפה ב-MT5Service
    service = MT5Service(account)

    # 4. מתודות בעלות ערך גבוה
    summary = await service.get_account_summary()
    print(f"יתרה: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. למתודות ללא ערך — שקלו Account ישירות
    # במקום: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # ישירות: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. ניתוק
    await account.disconnect()

asyncio.run(main())
```

---

## אינדקס מתודות מלא

### 1. מידע חשבון (4 מתודות)

**סקירה:** [Account_Information.md](./1.%20Account_Information.md)

| מתודה | ערך | מה היא עושה |
|--------|-------|--------------|
| `get_account_summary()` | ✅ גבוה | מאגד 5 קריאות RPC + המרת datetime |
| `get_account_double()` | ⚪ ללא | מעבר: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ ללא | מעבר: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ ללא | מעבר: `return await account.account_info_string()` |

---

### 2. מידע סימבול (13 מתודות)

**סקירה:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| מתודה | ערך | מה היא עושה |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ גבוה מאוד | מאגד 17 שדות + פירוק רשימת protobuf |
| `get_symbol_tick()` | ✅ גבוה | Unix timestamp → datetime + 8 שדות |
| `get_symbol_session_quote()` | ✅ גבוה | 2× protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ גבוה | 2× protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ בינוני | פירוק protobuf + dataclass |
| `get_symbols_total()` | ⚪ נמוך | שליפת `data.total` |
| `get_symbol_double()` | ⚪ נמוך | שליפת `data.value` |
| `get_symbol_integer()` | ⚪ נמוך | שליפת `data.value` |
| `get_symbol_string()` | ⚪ נמוך | שליפת `data.value` |
| `symbol_exist()` | ⚪ ללא | מעבר: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ ללא | מעבר: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ ללא | מעבר: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ ללא | מעבר: `return await account.symbol_is_synchronized()` |

---

### 3. פוזיציות והזמנות (5 מתודות)

**סקירה:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| מתודה | ערך | מה היא עושה |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ בינוני | protobuf repeated → רשימות Python |
| `get_positions_total()` | ⚪ נמוך | שליפת `data.total_positions` |
| `get_opened_orders()` | ⚪ ללא | מעבר: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ ללא | מעבר: `return await account.order_history()` |
| `get_positions_history()` | ⚪ ללא | מעבר: `return await account.positions_history()` |

---

### 4. עומק שוק (3 מתודות)

**סקירה:** [Market_Depth.md](./4.%20Market_Depth.md)

| מתודה | ערך | מה היא עושה |
|--------|-------|--------------|
| `get_market_depth()` | ✅ גבוה | protobuf repeated → List[BookInfo] dataclass |
| `subscribe_market_depth()` | ⚪ בינוני | שליפת `data.opened_successfully` |
| `unsubscribe_market_depth()` | ⚪ בינוני | שליפת `data.closed_successfully` |

---

### 5. פעולות מסחר (6 מתודות)

**סקירה:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| מתודה | ערך | מה היא עושה |
|--------|-------|--------------|
| `check_order()` | ✅ גבוה מאוד | `mql_trade_check_result` מקונן → OrderCheckResult (8 שדות) |
| `place_order()` | ✅ גבוה | 10 שדות protobuf → OrderResult dataclass |
| `modify_order()` | ✅ גבוה | 10 שדות protobuf → OrderResult dataclass |
| `close_order()` | ⚪ נמוך | `data.returned_code` → int |
| `calculate_margin()` | ⚪ נמוך | `data.margin` → float |
| `calculate_profit()` | ⚪ נמוך | `data.profit` → float |

---

### 6. מתודות סטרימינג (5 async generators)

**סקירה:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| מתודה | ערך | מה היא עושה |
|--------|-------|--------------|
| `stream_ticks()` | ✅ גבוה | protobuf Timestamp → datetime + SymbolTick dataclass (8 שדות) |
| `stream_trade_updates()` | ⚪ ללא | מעבר: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ ללא | מעבר: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ ללא | מעבר: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ ללא | מעבר: `async for data in account.on_trade_transaction(): yield data` |

---

## שיטות מומלצות

### 1. מתודות בעלות ערך גבוה

```python
# טוב — מתודות עם ערך אמיתי
summary = await service.get_account_summary()  # מאגד 5 קריאות RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # 17 שדות
result = await service.check_order(request)  # פירוק protobuf מקונן

# לשקול — למתודות ללא ערך, Account ישירות
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# במקום: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. אימות פעולות מסחר

```python
# תמיד check_order() לפני place_order() — ערך גבוה מאוד!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"הצלחה! הזמנה: {result.order}")
```

### 3. טיפול בשגיאות

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"שגיאה: {e}")
```

### 4. אירוע ביטול לסטרימים

```python
import asyncio

cancel_event = asyncio.Event()

# stream_ticks() בעל ערך גבוה
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time כבר datetime!
    if should_stop:
        cancel_event.set()
```

---


**בחרו לפי ערך העיבוד האמיתי, לא רק לפי רמת ה-API!**