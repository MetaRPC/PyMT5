# MT5Account — מידע סימבול — סקירה

> מחירי סימבול, מאפיינים, פרמטרים ותנאי מסחר. שאילתת מאפיין בודד או קבלת נתוני סימבול מלאים.

## 📁 מה נמצא כאן

* **[symbols_total](./symbols_total.md)** — **מספר** הסימבולים הזמינים.
* **[symbol_exist](./symbol_exist.md)** — **בדיקה אם סימבול קיים** בפלטפורמה.
* **[symbol_name](./symbol_name.md)** — **שם סימבול לפי אינדקס**.
* **[symbol_select](./symbol_select.md)** — **הוספה/הסרה** מ-Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** — **בדיקה אם נתוני הסימבול** מסונכרנים.
* **[symbol_info_double](./symbol_info_double.md)** — **מאפיין double בודד** (BID, ASK, POINT וכו׳).
* **[symbol_info_integer](./symbol_info_integer.md)** — **מאפיין integer בודד** (DIGITS, SPREAD וכו׳).
* **[symbol_info_string](./symbol_info_string.md)** — **מאפיין string בודד** (DESCRIPTION, CURRENCY_BASE וכו׳).
* **[symbol_info_tick](./symbol_info_tick.md)** — **נתוני tick נוכחיים** (BID, ASK, volume, time).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** — **שיעורי מרג'ין** לסימבול ולסוג הזמנה.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** — **שעות סשן ציטוט** ליום בשבוע.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** — **שעות סשן מסחר** ליום בשבוע.
* **[symbol_params_many](./symbol_params_many.md)** — **כל פרמטרי הסימבול בבת אחת** (מומלץ כשצריך כמה מאפיינים).

---

## 📚 מדריכים שלב-אחר-שלב

* **[symbols_total — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 במילים פשוטות

* **symbols_total** — כמה סימבולים זמינים (הכל או רק Market Watch).
* **symbol_exist** — האם שם הסימבול תקף.
* **symbol_name** — שם סימבול לפי מיקום באינדקס.
* **symbol_select** — הצגה/הסתרה ב-Market Watch.
* **symbol_is_synchronized** — האם הנתונים מעודכנים.
* **symbol_info_double** — ערך מספרי בודד (מחיר, spread וכו׳).
* **symbol_info_integer** — ערך integer בודד (digits, spread points וכו׳).
* **symbol_info_string** — ערך טקסט בודד (תיאור, מטבע וכו׳).
* **symbol_info_tick** — תמונת מחיר נוכחית.
* **symbol_info_margin_rate** — דרישות מרג'ין.
* **symbol_info_session_quote/trade** — שעות מסחר.
* **symbol_params_many** — כל המאפיינים בקריאה אחת (הכי יעיל).

> כלל אצבע: צריך **כל המאפיינים** — `symbol_params_many()` (מומלץ); **מאפיין בודד** — `symbol_info_*`; **מחיר נוכחי** — `symbol_info_tick()`.

---

## בחירה מהירה

| אם אתם צריכים | השתמשו ב | מחזיר | קלט עיקרי |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| מספר סימבולים | `symbols_total` | SymbolsTotalData (count) | selected_only (bool) |
| בדיקת קיום סימבול | `symbol_exist` | SymbolExistData (bool) | symbol name |
| שם סימבול לפי מיקום | `symbol_name` | SymbolNameData (string) | index, selected |
| הוספה/הסרה מ-Market Watch | `symbol_select` | SymbolSelectData (bool) | symbol, select |
| בדיקת סנכרון נתונים | `symbol_is_synchronized` | SymbolIsSynchronizedData | symbol name |
| ערך double בודד | `symbol_info_double` | SymbolInfoDoubleData | symbol, property enum |
| ערך integer בודד | `symbol_info_integer` | SymbolInfoIntegerData | symbol, property enum |
| ערך string בודד | `symbol_info_string` | SymbolInfoStringData | symbol, property enum |
| tick נוכחי (BID/ASK/volume) | `symbol_info_tick` | MrpcMqlTick | symbol name |
| שיעור מרג'ין | `symbol_info_margin_rate` | SymbolInfoMarginRateData | symbol, order_type |
| שעות סשן ציטוט | `symbol_info_session_quote` | SymbolInfoSessionQuoteData | symbol, day, session_index |
| שעות סשן מסחר | `symbol_info_session_trade` | SymbolInfoSessionTradeData | symbol, day, session_index |
| כל פרמטרי הסימבול (מומלץ) | `symbol_params_many` | SymbolParamsManyData | symbol_name (אופציונלי), pagination |

---

## ℹ️ הפניות ומלכודות נפוצות

* **symbol_params_many** — מומלץ כשצריך כמה מאפיינים (קריאה אחת במקום רבות).
* **BID מול ASK** — BID הוא מחיר המכירה, ASK מחיר הקנייה. Spread = ASK - BID.
* **DIGITS** — ספרות אחרי הנקודה (למשל EURUSD: 5 = 1.12345).
* **SPREAD** — ב-points, לא ב-pips (ב-5 ספרות: pip אחד = 10 points).
* **Market Watch** — הסימבול חייב להיות ב-Market Watch כדי לקבל מחיר.
* **סנכרון** — לפני מסחר בדקו `symbol_is_synchronized()`.
* **שעות סשן** — מוחזרות בשניות מאז חצות (המרה ל-שעה:דקה).
* **נתוני tick** — לתמונת מחיר חיה השתמשו ב-`symbol_info_tick()`.

---

## 🟢 קטעי קוד מינימליים

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# פרמטרי סימבול מלאים (מומלץ)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"גודל חוזה: {info.trade_contract_size}")
```

```python
# tick נוכחי
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# מאפיינים ספציפיים
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# בדיקת קיום סימבול
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD קיים ({'מותאם' if data.is_custom else 'סטנדרטי'})")
```

```python
# כל סימבולי Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"סימבולי Market Watch: {symbols}")
```

```python
# הוספת סימבול ל-Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] הסימבול נוסף ל-Market Watch")
```

```python
# חישוב spread ב-pips
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# כל הסימבולים עם פרמטרים
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"סה״כ סימבולים: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# שיעורי מרג'ין
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"מרג'ין התחלתי: {rates.initial_margin_rate}")
print(f"מרג'ין תחזוקה: {rates.maintenance_margin_rate}")
```

```python
# שעות מסחר
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"מסחר ביום שני: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 ראו גם

* **מידע חשבון:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) — יתרה, equity, מינוף
* **פוזיציות והזמנות:** [Positions_Orders.Overview](../3.%20Positions_Orders/Positions_Orders.Overview.md) — ניהול פוזיציות והזמנות
* **פעולות מסחר:** [Trading_Operations.Overview](../5.%20Trading_Operations/Trading_Operations.Overview.md) — שליחה וניהול עסקאות