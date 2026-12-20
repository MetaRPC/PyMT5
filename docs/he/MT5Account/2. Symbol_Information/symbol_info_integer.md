# קבלת מאפיין שלם (integer) לסמל

> **בקשה:** שליפת ערך מאפיין מסוג integer עבור סמל.

**מידע על ה-API:**

* **API ברמה נמוכה:** `MT5Account.symbol_info_integer(...)` 
* **שירות gRPC:** `mt5_term_api.MarketInfo`
* **הגדרת proto:** `SymbolInfoInteger` (ב-`mt5-term-api-market-info.proto`)

### RPC

* **שירות:** `mt5_term_api.MarketInfo`
* **מתודה:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **לקוח ברמה נמוכה (נוצר אוטומטית):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 בקצרה

* **מה זה.** שליפת ערך מאפיין מסוג integer אחד לסמל (DIGITS, SPREAD, TRADE_MODE וכו').
* **למה זה צריך.** מאפיין שלם ספציפי בלי לשלוף את כל נתוני הסמל.
* **מתי להשתמש.** למספר מאפיינים — `symbol_params_many()`. לשאילתה של מאפיין בודד — מתודה זו.

---

## 🎯 מטרה

השתמשו במתודה כדי לשאול מאפייני integer:

* מספר ספרות אחרי הנקודה (digits)
* spread נוכחי ב-points
* מצבי מסחר וביצוע
* חותמות זמן (התחלה, פקיעה)
* פרמטרי נפח
* רמות stops ו-freeze
* הגדרות swap rollover
* מצבי הזמנה ומילוי

---

## 📚 מדריך

להסבר מפורט שורה-אחר-שורה עם דוגמאות, ראו:
**-> [symbol_info_integer — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## חתימת המתודה

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**הודעת בקשה:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**הודעת תשובה:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 קלט

| פרמטר         | סוג                                 | תיאור                                         |
| ------------- | ----------------------------------- | --------------------------------------------- |
| `symbol`      | `str` (חובה)                        | שם הסמל                                       |
| `property`    | `SymbolInfoIntegerProperty` (enum)  | המאפיין לשליפה (DIGITS, SPREAD וכו')          |
| `deadline`    | `datetime` (אופציונלי)              | מועד אחרון לקריאת gRPC (datetime ב-UTC)       |
| `cancellation_event` | `asyncio.Event` (אופציונלי)  | אירוע לביטול הפעולה                           |

---

## ⬆️ פלט — `SymbolInfoIntegerData`

| שדה     | סוג     | סוג Python | תיאור                      |
| ------- | ------- | ---------- | -------------------------- |
| `value` | `int64` | `int`      | ערך המאפיין המבוקש         |

**ערך מוחזר:** המתודה מחזירה אובייקט `SymbolInfoIntegerData`. גשו לערך השלם דרך `.value`.

---

## 🧱 מנויים קשורים (מ-proto)

> **הערה:** בקוד Python השתמשו בנתיב enum המלא ממודול `market_info`.

### `SymbolInfoIntegerProperty`

מוגדר ב-`mt5-term-api-market-info.proto`.

### סטטוס ותצוגה

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | דגל קיום הסמל |
| `SYMBOL_SELECT` | 7 | הסמל נבחר ב-MarketWatch |
| `SYMBOL_VISIBLE` | 8 | הסמל גלוי ב-MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | השהיית מנוי |
| `SYMBOL_CUSTOM` | 3 | דגל סמל מותאם |
| `SYMBOL_BACKGROUND_COLOR` | 4 | צבע רקע |
| `SYMBOL_CHART_MODE` | 5 | מצב גרף |

### סיווג

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | סקטור |
| `SYMBOL_INDUSTRY` | 2 | תעשייה |

### זמן ודיוק

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | זמן הציטוט האחרון |
| `SYMBOL_TIME_MSC` | 16 | זמן הציטוט האחרון במילישניות |
| `SYMBOL_DIGITS` | 17 | ספרות אחרי הנקודה העשרונית |
| `SYMBOL_START_TIME` | 23 | זמן התחלת הסמל |
| `SYMBOL_EXPIRATION_TIME` | 24 | זמן פקיעת הסמל |

### Spread ונפח

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | ערך spread ב-points |
| `SYMBOL_SPREAD_FLOAT` | 18 | דגל spread צף |
| `SYMBOL_VOLUME` | 12 | נפח עסקה אחרונה |
| `SYMBOL_VOLUMEHIGH` | 13 | נפח מקסימלי ליום |
| `SYMBOL_VOLUMELOW` | 14 | נפח מינימלי ליום |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | מספר בקשות מקסימלי ב-DOM |

### נתוני מושב

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | מספר עסקאות במושב הנוכחי |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | מספר הזמנות קנייה |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | מספר הזמנות מכירה |

### מאפייני מסחר

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | מצב חישוב מחיר חוזה |
| `SYMBOL_TRADE_MODE` | 22 | מצב מסחר מותר לסמל |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | מרחק מינימלי ל-stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | מרחק להקפאת פעולות מסחר |
| `SYMBOL_TRADE_EXEMODE` | 27 | מצב ביצוע עסקה |

### מצבי הזמנה ופקיעה

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | דגלי מצבי פקיעה מותרים |
| `SYMBOL_FILLING_MODE` | 32 | דגלי מצבי מילוי מותרים |
| `SYMBOL_ORDER_MODE` | 33 | דגלי סוגי הזמנה מותרים |
| `SYMBOL_ORDER_GTC_MODE` | 34 | מצב פקיעת הזמנות ממתינות GTC |

### Swap ומרווח

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | מודל חישוב swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | יום בשבוע לחיוב swap של 3 ימים |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | חישוב מרווח מגודר לפי הרגל הגדולה |

### אופציות

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | סוג אופציה |
| `SYMBOL_OPTION_RIGHT` | 36 | זכות אופציה (Call/Put) |

**שימוש ב-Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ספרות לסמל
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# בדיקת spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 הערות וטיפים

* **חיבור מחדש אוטומטי:** הגנה מובנית מפני שגיאות gRPC זמניות, עם חיבור מחדש אוטומטי דרך `execute_with_reconnect`.
* **ברירת מחדל ל-timeout:** אם `deadline` הוא `None`, המתודה תמתין ללא הגבלה (או עד timeout בצד השרת).
* **גישה לערך:** לאובייקט `SymbolInfoIntegerData` המוחזר יש שדה `.value` עם המספר השלם.
* **מצבי מסחר:** מאפייני mode מחזירים דגלים שלמים — ראו תיעוד MT5 למשמעות הדגלים.
* **חותמות זמן:** מאפייני TIME ו-TIME_MSC מחזירים Unix timestamps (שניות או מילישניות).
* **יחידות spread:** SYMBOL_SPREAD מחזיר spread ב-points, לא ב-pips.
* **דגלים בוליאניים:** מאפיינים כמו SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE מחזירים 0 או 1.

---

## 🔗 דוגמאות שימוש

### 1) ספרות ו-spread של הסמל

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ספרות (מקומות אחרי הנקודה)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Output: Digits: 5

# spread ב-points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) בדיקה אם הסמל נבחר ב-MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("הסמל ב-MarketWatch")
else:
    print("הסמל לא ב-MarketWatch")
```

### 3) מצב מסחר

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# מיפוי לשמות מצבי מסחר
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Trade mode: {mode_name} (value: {result.value})")
```

### 4) חותמת זמן של הציטוט האחרון

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# timestamp בשניות
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# המרה ל-datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Last quote time: {quote_time}")

# או timestamp במילישניות
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Last quote time (ms precision): {quote_time_msc}")
```

### 5) בדיקת stops level לפני שליחת הזמנה

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Minimum stops level: {stops_level} points")
print(f"SL/TP חייבים להיות לפחות {stops_level} points מהמחיר הנוכחי")
```

### 6) רמת freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze level: {freeze_level} points")
    print(f"לא ניתן לשנות הזמנות כשהמחיר בתוך {freeze_level} points")
else:
    print("לא הוגדרה רמת freeze")
```

### 7) סוגי הזמנה מותרים

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE הוא bitfield
order_flags = result.value

# בדיקת סוגי הזמנה ספציפיים (ערכי דגל לדוגמה)
if order_flags & 1:
    print("הזמנות שוק מותרות")
if order_flags & 2:
    print("הזמנות Limit מותרות")
if order_flags & 4:
    print("הזמנות Stop מותרות")
if order_flags & 8:
    print("הזמנות Stop Limit מותרות")
```

---

## 📚 ראו גם

* [symbol_info_double](./symbol_info_double.md) — מאפייני double
* [symbol_info_string](./symbol_info_string.md) — מאפייני מחרוזת
* [symbol_params_many](./symbol_params_many.md) — כל פרמטרי הסמל בבת אחת
