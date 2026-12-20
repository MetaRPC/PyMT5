# קבלת מאפיין מחרוזת (string) לסמל

> **בקשה:** שליפת ערך מאפיין מסוג מחרוזת עבור סמל.

**מידע על ה-API:**

* **API ברמה נמוכה:** `MT5Account.symbol_info_string(...)` 
* **שירות gRPC:** `mt5_term_api.MarketInfo`
* **הגדרת proto:** `SymbolInfoString` (ב-`mt5-term-api-market-info.proto`)

### RPC

* **שירות:** `mt5_term_api.MarketInfo`
* **מתודה:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **לקוח ברמה נמוכה (נוצר אוטומטית):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 בקצרה

* **מה זה.** שליפת ערך מאפיין מסוג מחרוזת אחד לסמל (DESCRIPTION, CURRENCY_BASE, PATH וכו').
* **למה זה צריך.** מאפייני טקסט ספציפיים — קודי מטבע, תיאורים ומטא-נתונים — בלי לשלוף את כל נתוני הסמל.
* **מתי להשתמש.** למספר מאפיינים — `symbol_params_many()`. לשאילתה של מאפיין בודד — מתודה זו.

---

## 🎯 מטרה

השתמשו במתודה כדי לשאול מאפייני מחרוזת:

* תיאור הסמל ושמות תצוגה
* קודי מטבע (base, profit, margin)
* נתיב הסמל וסיווג בעץ הסמלים
* שם בורסה וקוד ISIN
* נוסחה למסחר בסמלים מותאמים ומטא-נתונים נוספים
* בנק מזין ומדינה

---

## 📚 מדריך

להסבר מפורט שורה-אחר-שורה עם דוגמאות, ראו:
**-> [symbol_info_string — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## חתימת המתודה

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**הודעת בקשה:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**הודעת תשובה:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 קלט

| פרמטר         | סוג                               | תיאור                                    |
| ------------- | --------------------------------- | ---------------------------------------- |
| `symbol`      | `str` (חובה)                      | שם הסמל                                  |
| `property`    | `SymbolInfoStringProperty` (enum) | המאפיין לשליפה (DESCRIPTION, PATH וכו') |
| `deadline`    | `datetime` (אופציונלי)            | מועד אחרון לקריאת gRPC (datetime ב-UTC)  |
| `cancellation_event` | `asyncio.Event` (אופציונלי) | אירוע לביטול הפעולה                      |

---

## ⬆️ פלט — `SymbolInfoStringData`

| שדה     | סוג      | סוג Python | תיאור                    |
| ------- | -------- | ---------- | ------------------------ |
| `value` | `string` | `str`      | ערך המאפיין המבוקש       |

**ערך מוחזר:** המתודה מחזירה אובייקט `SymbolInfoStringData`. המחרוזת המבוקשת נמצאת בשדה `.value`.

---

## 🧱 מנויים קשורים (מ-proto)

> **הערה:** בקוד Python השתמשו בנתיב enum המלא ממודול `market_info`.

### `SymbolInfoStringProperty`

מוגדר ב-`mt5-term-api-market-info.proto`.

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | בסיס הסמל |
| `SYMBOL_CATEGORY` | 1 | קטגוריית הסמל |
| `SYMBOL_COUNTRY` | 2 | מדינת הסמל |
| `SYMBOL_SECTOR_NAME` | 3 | שם מגזר |
| `SYMBOL_INDUSTRY_NAME` | 4 | שם תעשייה |
| `SYMBOL_CURRENCY_BASE` | 5 | מטבע בסיס |
| `SYMBOL_CURRENCY_PROFIT` | 6 | מטבע רווח |
| `SYMBOL_CURRENCY_MARGIN` | 7 | מטבע מרווח |
| `SYMBOL_BANK` | 8 | בנק מזין (feeder) |
| `SYMBOL_DESCRIPTION` | 9 | תיאור הסמל |
| `SYMBOL_EXCHANGE` | 10 | שם בורסה |
| `SYMBOL_FORMULA` | 11 | נוסחה לסמלים מותאמים |
| `SYMBOL_ISIN` | 12 | קוד ISIN |
| `SYMBOL_PAGE` | 13 | כתובת דף אינטרנט |
| `SYMBOL_PATH` | 14 | נתיב הסמל בעץ הסמלים |

**שימוש ב-Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# שליפת תיאור הסמל
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Description: {desc.value}")

# קודי מטבע של הזוג
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Pair: {base.value}/{profit.value}")
```

---

## 🧩 הערות וטיפים

* **חיבור מחדש אוטומטי:** הגנה מובנית מפני שגיאות gRPC זמניות, עם חיבור מחדש אוטומטי דרך `execute_with_reconnect`.
* **ברירת מחדל ל-timeout:** אם `deadline` הוא `None`, המתודה תמתין ללא הגבלה (או עד timeout בצד השרת).
* **גישה לערך:** אובייקט `SymbolInfoStringData` שמוחזר מכיל את המחרוזת בשדה `.value`.
* **מאפייני מטבע:** CURRENCY_BASE, CURRENCY_PROFIT ו-CURRENCY_MARGIN חיוניים לחישובי מרווח ורווח.
* **פורמט נתיב:** SYMBOL_PATH משתמש במפריד backslash (למשל `"Forex\\Majors\\EURUSD"`).
* **ערכים ריקים:** חלק מהמאפיינים עלולים להחזיר מחרוזת ריקה אם הברוקר לא הגדיר אותם.
* **קודי ISIN:** זמינים בדרך כלל לניירות ערך כמו מניות ואגרות חוב.

---

## 🔗 דוגמאות שימוש

### 1) תיאור הסמל

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Description: {result.value}")  # Output: Description: Euro vs US Dollar
```

### 2) שלישיית מטבעות (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD Currencies:")
print(f"  Base: {base.value}")      # XAU (Gold)
print(f"  Profit: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) נתיב הסמל ופירוק היררכיה

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbol Path: {path}")
print(f"Hierarchy: {' > '.join(folders)}")
# Output: Hierarchy: Forex > Majors > EURUSD
```

### 4) קוד ISIN למניות

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN not available")
```

### 5) שם בורסה

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Exchange: {result.value}")
```

### 6) הצגת מטא-נתוני סמל

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """הצגת מטא-נתוני מחרוזת מקיפים לסמל"""

    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symbol Metadata: {symbol}")
    print(f"  Description: {desc.value}")
    print(f"  Path: {path.value}")
    print(f"  Base Currency: {base_curr.value}")
    print(f"  Profit Currency: {profit_curr.value}")

await display_symbol_metadata(account, "EURUSD")
```

### 7) שליפה עם timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Description: {result.value}")
except Exception as e:
    print(f"Timeout or error: {e}")
```

---

## 📚 ראו גם

* [symbol_info_double](./symbol_info_double.md) — מאפייני double
* [symbol_info_integer](./symbol_info_integer.md) — מאפייני integer
* [symbol_params_many](./symbol_params_many.md) — כל פרמטרי הסמל בקריאה אחת