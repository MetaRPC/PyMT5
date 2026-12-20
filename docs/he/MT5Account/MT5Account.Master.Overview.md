# MT5Account — סקירה ראשית

> עמוד אחד **להתמצאות מהירה**: מה נמצא איפה, איך לבחור את ה-API הנכון, וקישורי קפיצה לכל **סקירה** ו**מפרט מתודה** בערכת התיעוד הזו.

---

## 🚦 מתחילים כאן — סקירות לפי פרק

* **[1. מידע חשבון — סקירה](./1.%20Account_Information/Account_Information.Overview.md)**
  יתרה/equity/מרג'ין/מינוף — תמונת מצב מלאה או מאפיין בודד.

* **[2. מידע סימבול — סקירה](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  ציטוטים, מאפייני סימבול, כללי מסחר, ניהול Market Watch.

* **[3. פוזיציות והזמנות — סקירה](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  פוזיציות פתוחות, הזמנות תלויות, עסקאות היסטוריות, היסטוריית הזמנות.

* **[4. עומק שוק (DOM) — סקירה](./4.%20Market_Depth/Market_Depth.Overview.md)**
  ציטוטי Level II, ספר פקודות, מנוי לעומק שוק.

* **[5. פעולות מסחר — סקירה](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  ביצוע הזמנות, ניהול פוזיציות, חישובי מרג'ין, אימות עסקה.

* **[6. מתודות סטרימינג — סקירה](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  סטרימים בזמן אמת: ticks, עסקאות, עדכוני רווח, יומן טרנזקציות.

---

## 🧭 איך לבחור API

| אם אתם צריכים... | לכו ל... | מתודות טיפוסיות |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| תמונת מצב חשבון | מידע חשבון | `account_summary()`, `account_info_double()`, `account_info_integer()` |
| ציטוטים ומאפייני סימבול | מידע סימבול | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()` |
| פוזיציות והזמנות נוכחיות | פוזיציות והזמנות | `positions_total()`, `opened_orders()`, `opened_orders_tickets()` |
| עסקאות היסטוריות | פוזיציות והזמנות | `order_history()`, `positions_history()` |
| ערכי tick לחישוב רווח/הפסד | פוזיציות והזמנות | `tick_value_with_size()` |
| Level II / ספר פקודות | עומק שוק (DOM) | `market_book_add()`, `market_book_get()`, `market_book_release()` |
| פעולות מסחר | פעולות מסחר | `order_send()`, `order_modify()`, `order_close()` |
| חישובים לפני מסחר | פעולות מסחר | `order_calc_margin()`, `order_check()` |
| עדכונים בזמן אמת | מתודות סטרימינג | `on_symbol_tick()`, `on_trade()`, `on_position_profit()` |

---

## 🔌 דפוס שימוש (Python async/await)

כל מתודה עובדת ב-async, עם gRPC מתחת למכסה המנוע:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # יצירת MT5Account עם create() — מומלץ
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # התחברות לטרמינל MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # קריאת מתודת async — account_summary() מומלץ
        summary = await account.account_summary()
        print(f"יתרה: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # תמיד לסגור את החיבור
        await account.channel.close()

asyncio.run(main())
```

---

לכל המתודות אותו מבנה:

* **Async/Await:** מתודות request-response הן `async` — קוראים עם `await`. מתודות סטרימינג מחזירות async generators וצורכים אותן ב-`async for` (לא `await`)
* **חיבור מחדש אוטומטי:** קריאות RPC רגילות משתמשות ב-wrapper `execute_with_reconnect`; סטרימינג משתמש ב-`execute_stream_with_reconnect`
* **הודעות Protobuf:** Request/Response משתמשים במבני protobuf מתחת למכסה
* **קודי החזרה:** פעולות מסחר מחזירות קוד סטטוס (10009 = הצלחה)
* **סטרימינג:** `async for` לצריכת עדכונים בזמן אמת

**חותמות זמן:** Unix timestamps (שניות מאז epoch) או אובייקטי `datetime`.

**סטרימינג:** מחזיר async generators — לולאת `async for` לקבלת עדכונים.

---

# 📚 אינדקס מלא — כל מפרטי המתודות

---

## 📄 1. מידע חשבון

* **סקירה:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### תמונת מצב מלאה

* [account_summary.md](./1.%20Account_Information/account_summary.md) — כל מידע החשבון בבת אחת (יתרה, equity, מרג'ין וכו׳)

### מאפיינים בודדים

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) — ערך double בודד (יתרה, equity, מרג'ין, רווח וכו׳)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) — ערך integer בודד (login, מינוף, מגבלת הזמנות וכו׳)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) — ערך string בודד (שם, שרת, מטבע, חברה)

---

## 📊 2. מידע סימבול

* **סקירה:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### ניהול סימבולים

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) — מספר הסימבולים הזמינים
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) — בדיקה אם סימבול קיים בפלטפורמה
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) — שם סימבול לפי אינדקס
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) — הוספה/הסרה מ-Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) — בדיקה אם נתוני הסימבול מסונכרנים

### מאפייני סימבול

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) — מאפיין double בודד (BID, ASK, POINT וכו׳)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) — מאפיין integer בודד (DIGITS, SPREAD וכו׳)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) — מאפיין string בודד (DESCRIPTION, CURRENCY_BASE וכו׳)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) — tick נוכחי (BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) — כל פרמטרי הסימבול בבת אחת (מומלץ)

### תנאי מסחר

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) — שיעורי מרג'ין לסימבול ולסוג הזמנה
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) — שעות סשן ציטוט ליום בשבוע
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) — שעות סשן מסחר ליום בשבוע

---

## 📦 3. פוזיציות והזמנות

* **סקירה:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### פוזיציות והזמנות נוכחיות

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) — מספר פוזיציות פתוחות (קל משקל)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) — פירוט מלא של כל ההזמנות/פוזיציות הפתוחות
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) — מזהי ticket בלבד (payload קטן יותר)

### נתונים היסטוריים

* [order_history.md](./3.%20Positions_Orders/order_history.md) — הזמנות/עסקאות היסטוריות בטווח זמן
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) — פוזיציות סגורות היסטוריות

### חישובים

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) — ערכי tick וגדלי חוזה לחישוב רווח/הפסד

---

## 📈 4. עומק שוק (DOM)

* **סקירה:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### ציטוטי Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) — מנוי לעומק שוק לסימבול
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) — קבלת נתוני ספר הפקודות הנוכחיים
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) — ביטול מנוי לעומק שוק

---

## 🛠 5. פעולות מסחר

* **סקירה:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### ביצוע וניהול הזמנות

* [order_send.md](./5.%20Trading_Operations/order_send.md) — הזמנות שוק או תלויות
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) — שינוי SL/TP או פרמטרי הזמנה
* [order_close.md](./5.%20Trading_Operations/order_close.md) — סגירת פוזיציות (מלאה או חלקית)

### חישובים לפני מסחר

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) — חישוב מרג'ין נדרש לעסקה
* [order_check.md](./5.%20Trading_Operations/order_check.md) — אימות בקשת מסחר לפני ביצוע

---

## 📡 6. מתודות סטרימינג

* **סקירה:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### עדכוני מחיר בזמן אמת

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) — סטרים tick בזמן אמת לסימבולים

### אירועי מסחר

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) — שינויים בפוזיציה/הזמנה (פתיחה, סגירה, שינוי)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) — יומן טרנזקציות מפורט (audit trail מלא)

### מעקב פוזיציות

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) — עדכוני רווח/הפסד תקופתיים
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) — רשימות tickets תקופתיות (קל משקל)

---

## 🎯 ניווט מהיר לפי שימוש

| אני רוצה... | השתמשו במתודה |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **מידע חשבון** | |
| תמונת מצב חשבון מלאה | [account_summary](./1.%20Account_Information/account_summary.md) |
| יתרת חשבון | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| equity חשבון | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| מינוף חשבון | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| מטבע חשבון | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **פוזיציות והזמנות** | |
| מספר פוזיציות פתוחות | [positions_total](./3.%20Positions_Orders/positions_total.md) |
| כל ההזמנות/פוזיציות הפתוחות | [opened_orders](./3.%20Positions_Orders/opened_orders.md) |
| מזהי ticket בלבד | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md) |
| היסטוריית הזמנות | [order_history](./3.%20Positions_Orders/order_history.md) |
| היסטוריית פוזיציות סגורות | [positions_history](./3.%20Positions_Orders/positions_history.md) |
| ערכי tick לחישוב רווח/הפסד | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md) |
| **עומק שוק** | |
| מנוי לציטוטי Level II | [market_book_add](./4.%20Market_Depth/market_book_add.md) |
| נתוני ספר פקודות | [market_book_get](./4.%20Market_Depth/market_book_get.md) |
| ביטול Level II | [market_book_release](./4.%20Market_Depth/market_book_release.md) |
| **פעולות מסחר** | |
| פתיחת פוזיציית BUY בשוק | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0) |
| פתיחת פוזיציית SELL בשוק | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1) |
| הזמנת BUY LIMIT | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2) |
| הזמנת SELL LIMIT | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3) |
| הזמנת BUY STOP | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4) |
| הזמנת SELL STOP | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5) |
| שינוי SL/TP של פוזיציה | [order_modify](./5.%20Trading_Operations/order_modify.md) |
| סגירת פוזיציה | [order_close](./5.%20Trading_Operations/order_close.md) |
| חישוב מרג'ין לפני מסחר | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md) |
| אימות עסקה לפני ביצוע | [order_check](./5.%20Trading_Operations/order_check.md) |
| **מנויים בזמן אמת** | |
| סטרימינג מחירים חיים | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md) |
| מעקב אירועי מסחר | [on_trade](./6.%20Streaming_Methods/on_trade.md) |
| מעקב שינויי רווח | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md) |
| מעקב שינויי tickets | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| יומן טרנזקציות מפורט | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md) |

---

## 💡 מושגי מפתח

### קודי החזרה (פעולות מסחר)

* **10009** = הצלחה / DONE
* **10004** = Requote
* **10006** = הבקשה נדחתה
* **10013** = בקשה לא תקינה
* **10014** = נפח לא תקין
* **10015** = מחיר לא תקין
* **10016** = stops לא תקינים
* **10018** = השוק סגור
* **10019** = אין מספיק כסף
* **10031** = אין חיבור לשרת המסחר

תמיד בדקו את שדה `returned_code` בתוצאות פעולות מסחר.

---

## הערות חשובות

* **בדקו קודי החזרה:** כל פעולת מסחר מחזירה קוד סטטוס (10009 = הצלחה)
* **אמתו פרמטרים:** השתמשו ב-`order_check()` לפני `order_send()`
* **טיפול בחריגות:** שגיאות רשת/פרוטוקול אפשריות
* **הקשר async:** כל המתודות נקראות בתוך הקשר async
* **ניקוי סטרימים:** בטלו סטרימים כראוי עם `cancellation_event`
* **חותמות זמן:** לא כל הזמנים הם UTC. שדות `*_utc` (למשל `time_utc`, `time_msc_utc`) הם UTC; `time`/`time_msc` בשעון שרת הברוקר, ושעות סשן מסחר לפי הסשן. בדקו את סוג כל שדה.
* **מגבלות ברוקר:** לא כל הברוקרים תומכים בכל התכונות (DOM, hedging וכו׳)
* **חיבור מחדש אוטומטי:** לכל המתודות לוגיקת חיבור מחדש מובנית

---

«סחרו בזהירות, כתבו קוד נקי, ושהסטרימים ה-async שלכם תמיד יזרמו חלק.»