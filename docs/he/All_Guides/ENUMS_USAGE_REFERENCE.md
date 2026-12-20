# מדריך שימוש ב-ENUM — MT5Account (Python)

> טבלת חיפוש: באילו מתודות ברמת MT5Account מופיעים ENUM

---

## ✅ סטטיסטיקה בקצרה

| קבוצת מתודות | עם ENUM | סה״כ | אחוז |
|--------------|------------|-------|------------|
| **Account Information** | 4 | 4 | 100% |
| **Symbol Information** | 7 | 13 | 54% |
| **Positions & Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Trading Operations** | 6 | 6 | 100% |
| **Streaming Methods** | 3 | 5 | 60% |
| **סה״כ** | **24** | **37** | **65%** |

---

## 👤 1. Account Information (4 מתודות)

### 4/4 משתמשות ב-ENUM (100%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>סה״כ: ENUM אחד (3 ערכים) | כל נתוני החשבון בקריאה אחת (מומלץ) | - | `MrpcEnumAccountTradeMode` (3 ערכים) — סוג חשבון: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>סה״כ: ENUM אחד (14 ערכים) | מאפייני double (Balance, Equity, Margin וכו׳) | `AccountInfoDoublePropertyType` (14 ערכים): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>סה״כ: ENUM אחד (11 ערכים) | מאפייני int (Login, Leverage וכו׳) | `AccountInfoIntegerPropertyType` (11 ערכים): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>סה״כ: ENUM אחד (4 ערכים) | מאפייני מחרוזת (מטבע, חברה וכו׳) | `AccountInfoStringPropertyType` (4 ערכים): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbol Information (13 מתודות)

### 7/13 משתמשות ב-ENUM (54%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>0 ENUMs | ספירת סימבולים (כולם / נבחרים) | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>0 ENUMs | בדיקה אם סימבול קיים | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>0 ENUMs | שם סימבול לפי אינדקס | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>0 ENUMs | הוספה/הסרה מ-Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>0 ENUMs | סנכרון עם השרת | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>ENUM אחד (60 ערכים) | מאפייני double (Bid, Ask, Point וכו׳) | `SymbolInfoDoubleProperty` (60 ערכים) | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>ENUM אחד (37 ערכים) | מאפייני int (Digits, Spread וכו׳) | `SymbolInfoIntegerProperty` (37 ערכים) | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>ENUM אחד (15 ערכים) | מאפייני מחרוזת (תיאור וכו׳) | `SymbolInfoStringProperty` (15 ערכים) | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>ENUM אחד (9 ערכים) | דרישות מרג׳ין לפי סוג הוראה | `ENUM_ORDER_TYPE` (9 ערכים) | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>0 ENUMs | טיק אחרון עם timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>ENUM אחד (7 ערכים) | שעות סשן quote | `BMT5_ENUM_DAY_OF_WEEK` (7 ערכים) | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>ENUM אחד (7 ערכים) | שעות סשן מסחר | `BMT5_ENUM_DAY_OF_WEEK` (7 ערכים) | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>14 ENUMs | פרמטרים מפורטים למספר סימבולים | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 ערכים) | **13 ENUMs ב-`SymbolParameters`:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions & Orders Information (6 מתודות)

### 3/6 משתמשות ב-ENUM (50%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>0 ENUMs | ספירת פוזיציות פתוחות | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>7 ENUMs | הוראות ופוזיציות פתוחות | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 ערכים) | **6 ENUMs:**<br>**ב-`PositionInfo`:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**ב-`OpenedOrderInfo`:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>0 ENUMs | רק מספרי ticket (קל משקל) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>8 ENUMs | היסטוריית הוראות עם עימוד | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 ערכים) | **7 ENUMs:**<br>**ב-`OrderHistoryData`:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**ב-`DealHistoryData`:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>2 ENUMs | היסטוריית פוזיציות עם P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 ערכים) | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 ערכים) |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>0 ENUMs | ערך וגודל tick לסימבולים | - | - |

---

## 📚 4. Market Depth / DOM (3 מתודות)

### 1/3 משתמשות ב-ENUM (33%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>0 ENUMs | הרשמה לעדכוני Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>0 ENUMs | ביטול הרשמה ל-DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>ENUM אחד (4 ערכים) | צילום מצב עומק שוק | - | `BookType` (4 ערכים): BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading Operations (6 מתודות)

### 6/6 משתמשות ב-ENUM (100%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>2 ENUMs (13 ערכים) | שליחת הוראת שוק או ממתינה | **2 ENUMs:**<br>`TMT5_ENUM_ORDER_TYPE` (9)<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4) | - |
| **order_modify** | **[In: 1, Out: 0]**<br>ENUM אחד (4 ערכים) | שינוי פרמטרי הוראה | `TMT5_ENUM_ORDER_TYPE_TIME` (4) | - |
| **order_close** | **[In: 0, Out: 1]**<br>ENUM אחד (3 ערכים) | סגירת שוק או הוראה ממתינה | - | `MRPC_ORDER_CLOSE_MODE` (3): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>4 ENUMs (23 ערכים) | אימות לפני שליחה | **4 ENUMs ב-`MrpcMqlTradeRequest`:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6)<br>`ENUM_ORDER_TYPE_TF` (9)<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4)<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4) | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>ENUM אחד (9 ערכים) | חישוב מרג׳ין נדרש | `ENUM_ORDER_TYPE_TF` (9) | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>ENUM אחד (9 ערכים) | חישוב רווח/הפסד פוטנציאלי | `ENUM_ORDER_TYPE_TF` (9) | - |

---

## 📡 6. Streaming Methods (5 מתודות)

### 3/5 משתמשות ב-ENUM (60%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>0 ENUMs | stream של טיקים (עדכוני Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>11 ENUMs (75 ערכים) | אירועי מסחר | - | **1 ישיר + 10 במבנים מקוננים:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2) — `OnTradeData.type`<br>2–11. **ב-`event_data`:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>ENUM אחד (2 ערכים) | עדכוני P&L לפוזיציות | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2) — `OnPositionProfitData.type` |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>0 ENUMs | שינויי tickets | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>9 ENUMs (107 ערכים) | אירועי transaction ברמה נמוכה | - | **11 שדות ENUM מ-9 טיפוסים:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2) — `OnTradeTransactionData.type`<br>2–6. **ב-`MqlTradeTransaction`:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4)<br>7–10. **ב-`MqlTradeRequest`:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_TYPE_TIME (4)<br>11. **ב-`MqlTradeResult`:** MqlErrorTradeCode (42 ערכים) |

---

## הערות חשובות

### גישה ל-ENUM ב-Python

הגישה היא דרך מודולי protobuf:

**נכון:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# שימוש ב-ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**לא נכון:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### מקרים מיוחדים

**1. AccountInfoInteger ו-SymbolInfoInteger:**

- חלק מהמאפיינים מחזירים ערכים ש**מייצגים ENUM**, אבל כ-`int64`

- אלה **לא ENUM מטיפוסים**, אלא מספרים בלבד

**2. ReturnedCode:**

- השדה ReturnedCode בפעולות מסחר **אינו ENUM**

- זה `uint32` רגיל — קוד החזרה של הפעולה

---

## ראו גם

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — כל המתודות ברמה נמוכה, לפי קבוצות.
- [מדריך Return Codes](RETURN_CODES_REFERENCE.md) — קודי החזרה במסחר (לא enums).
- [מילון → Enums](GLOSSARY.md) — איך ניגשים ל-enums ממודולי protobuf.