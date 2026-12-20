# קבלת שיעורי מרווח לסמל

> **בקשה:** שליפת שיעורי מרווח עבור סמל וסוג הוראה.

**מידע על ה-API:**

* **API ברמה נמוכה:** `MT5Account.symbol_info_margin_rate(...)` 
* **שירות gRPC:** `mt5_term_api.MarketInfo`
* **הגדרת proto:** `SymbolInfoMarginRate` (ב-`mt5-term-api-market-info.proto`)

### RPC

* **שירות:** `mt5_term_api.MarketInfo`
* **מתודה:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **לקוח ברמה נמוכה (נוצר אוטומטית):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 בקצרה

* **מה זה.** שליפת שיעורי מרווח ראשוני ותחזוקה עבור סמל וסוג הוראה מסוים.
* **למה זה צריך.** חישוב דרישות מרווח לפני שליחת הוראות והבנת תנאי מינוף.
* **מתי להשתמש.** לפני מסחר — להעריך צורך במרווח, במיוחד עבור סוגי הוראה שונים (BUY/SELL).

---

## 🎯 מטרה

השתמשו במתודה כדי לשאול דרישות מרווח:

* לחשב מרווח נדרש לפני פתיחת פוזיציה
* להבין הבדלים במרווח בין הוראות BUY ל-SELL
* להעריך השפעת מינוף על המרווח
* לאמת שיש מרווח פנוי לפני מסחר
* להשוות דרישות מרווח בין סמלים
* לתכנן גודל פוזיציה לפי מרווח זמין

---

## 📚 מדריך

להסבר מפורט שורה-אחר-שורה עם דוגמאות, ראו:
**-> [symbol_info_margin_rate — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## חתימת המתודה

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**הודעת בקשה:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**הודעת תשובה:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 קלט

| פרמטר         | סוג                      | תיאור                                      |
| ------------- | ------------------------ | ------------------------------------------ |
| `symbol`      | `str` (חובה)             | שם הסמל                                    |
| `order_type`  | `ENUM_ORDER_TYPE` (enum) | סוג הוראה (BUY, SELL וכו')                 |
| `deadline`    | `datetime` (אופציונלי)   | מועד אחרון לקריאת gRPC (datetime ב-UTC)    |
| `cancellation_event` | `asyncio.Event` (אופציונלי) | אירוע לביטול הפעולה                 |

---

## ⬆️ פלט

| שדה                       | סוג      | סוג Python | תיאור                    |
| ------------------------- | -------- | ---------- | ------------------------ |
| `initial_margin_rate`     | `double` | `float`    | שיעור מרווח ראשוני       |
| `maintenance_margin_rate` | `double` | `float`    | שיעור מרווח תחזוקה       |

**ערך מוחזר:** המתודה מחזירה אובייקט `SymbolInfoMarginRateData` עם שדות שיעורי המרווח.

---

## 🧱 מנויים קשורים (מ-proto)

> **הערה:** בקוד Python השתמשו בנתיב enum המלא ממודול `market_info`.

### `ENUM_ORDER_TYPE`

מוגדר ב-`mt5-term-api-market-info.proto`.

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | הוראת שוק קנייה |
| `ORDER_TYPE_SELL` | 1 | הוראת שוק מכירה |
| `ORDER_TYPE_BUY_LIMIT` | 2 | הוראת ממתינה Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | הוראת ממתינה Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | הוראת ממתינה Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | הוראת ממתינה Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | הוראת ממתינה Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | הוראת ממתינה Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | סגירה בהוראה נגדית |

**שימוש ב-Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"שיעור מרווח ראשוני: {rates.initial_margin_rate}")
print(f"שיעור מרווח תחזוקה: {rates.maintenance_margin_rate}")
```

---

## 🧩 הערות וטיפים

* **חיבור מחדש אוטומטי:** הגנה מובנית מפני שגיאות gRPC זמניות, עם חיבור מחדש אוטומטי דרך `execute_with_reconnect`.
* **ברירת מחדל ל-timeout:** אם `deadline` הוא `None`, המתודה תמתין ללא הגבלה (או עד timeout בצד השרת).
* **משמעות שיעורי המרווח:**
  - **שיעור מרווח ראשוני:** השיעור בפתיחת פוזיציה (מוכפל בשווי החוזה)
  - **שיעור מרווח תחזוקה:** השיעור לשמירה על פוזיציה פתוחה
* **הבדלים בין כיוונים:** ל-BUY ול-SELL על אותו סמל עשויים להיות שיעורים שונים.
* **חשבונות hedge:** בחשבונות hedge השיעורים לרוב זהים ל-BUY ול-SELL.
* **חשבונות netting:** בחשבונות netting חישוב המרווח עשוי להשתנות לפי כיוון הפוזיציה.
* **חישוב:** מרווח נדרש = (גודל חוזה × נפח × מחיר) × שיעור מרווח
* **UUID:** מזהה מופע הטרמינל נוצר אוטומטית בשרת אם לא סופק. לבקרה מפורשת (למשל בתרחישי סטרימינג), העבירו `0` לבנאי.

---

## 🔗 דוגמאות שימוש

### 1) שיעורי מרווח להוראת BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"שיעורי מרווח להוראת BUY:")
print(f"  ראשוני: {rates.initial_margin_rate}")
print(f"  תחזוקה: {rates.maintenance_margin_rate}")
```

### 2) השוואה בין שיעורי BUY ל-SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"שיעורי מרווח ל-XAUUSD:")
print(f"  BUY  - ראשוני: {buy_rates.initial_margin_rate}, תחזוקה: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - ראשוני: {sell_rates.initial_margin_rate}, תחזוקה: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  אותם שיעורים בשני הכיוונים (חשבון hedge)")
else:
    print("  שיעורים שונים — בדקו סוג חשבון")
```

### 3) חישוב מרווח נדרש לפני מסחר

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """חישוב מרווח נדרש לפתיחת פוזיציה"""

    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"מרווח נדרש ל-1.0 לוט EURUSD BUY: ${margin:.2f}")
```

### 4) בדיקה שיש מספיק מרווח פנוי

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """בדיקה אם יש מספיק מרווח פנוי לפתיחת פוזיציה"""

    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    if free_margin >= required_margin:
        print(f"[OK] מרווח מספיק:")
        print(f"  נדרש: ${required_margin:.2f}")
        print(f"  זמין: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] מרווח לא מספיק:")
        print(f"  נדרש: ${required_margin:.2f}")
        print(f"  זמין: ${free_margin:.2f}")
        print(f"  חוסר: ${required_margin - free_margin:.2f}")
        return False

if await can_open_position(account, "EURUSD", 2.0):
    print("לפי הערכה זו יש מספיק מרווח פנוי לפתיחת פוזיציה ב-2.0 לוט")
```

### 5) שיעורי מרווח עם timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"שיעורי מרווח התקבלו: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout או שגיאה: {e}")
```

### 6) השוואת דרישות מרווח בין סמלים

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """השוואת דרישות מרווח למספר סמלים"""

    print(f"{'סמל':<10} {'שיעור ראשוני':<15} {'שיעור תחזוקה':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} שגיאה: {e}")

await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 ראו גם

* [symbol_info_double](./symbol_info_double.md) — מאפייני double לסמל (גודל חוזה, מחירים)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) — חישוב מרווח לפרמטרי הוראה ספציפיים
* [account_info_double](../1. Account_Information/account_info_double.md) — מידע מרווח בחשבון