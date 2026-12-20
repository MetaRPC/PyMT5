# מנוי לעומק שוק (DOM)

> **בקשה:** מנוי לעדכוני Depth of Market (ספר הפקודות) לסימבול.

**מידע על ה-API:**

* **Python API:** `MT5Account.market_book_add(...)`
* **שירות gRPC:** `mt5_term_api.MarketInfo`
* **הגדרת Proto:** `MarketBookAdd` (ב-`mt5-term-api-market-info.proto`)
* **Enums במתודה זו:** אין enums (תוצאת bool פשוטה)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **לקוח ברמה נמוכה (generated):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Opens the Depth of Market (DOM) for a symbol and subscribes to updates.

        Returns:
            MarketBookAddData: Subscription result.
        """
```

**הודעת Request:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 קלט

| פרמטר                | סוג                            | תיאור                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | שם סימבול (למשל `"EURUSD"`)                   |
| `deadline`           | `Optional[datetime]`           | מועד אחרון לפעולה (אופציונלי)                 |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event לביטול הבקשה (אופציונלי)               |

---

## ⬆️ פלט

מחזיר אובייקט `MarketBookAddData`.

**שדות MarketBookAddData:**

| שדה                   | סוג    | תיאור                                 |
| --------------------- | ------ | ------------------------------------- |
| `opened_successfully` | `bool` | `True` אם המנוי הצליח                 |

---

## 💬 עיקרי הדברים

* **מה זה.** מנוי לנתוני שוק Level 2 (ספר פקודות) לסימבול.
* **למה זה צריך.** חובה לפני קריאה ל-`market_book_get` כדי לשלוף נתוני DOM.
* **מנוי חד-פעמי.** קריאה אחת לכל סימבול, ואז `market_book_get` לשליפת הנתונים.

---

## 🎯 שימושים

כדאי להשתמש כדי:

* להירשם לעדכוני עומק שוק (DOM)
* לאפשר גישה לנתוני Level 2 לסימבול
* להכין ניתוח ספר פקודות
* לנטר רמות נזילות Bid/Ask
* לנתח מיקרו-מבנה שוק

---

## 📚 מדריך

להסבר שורה-אחר-שורה עם דוגמאות, ראו:
**[market_book_add — איך זה עובד](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 הערות וטיפים

* **חיבור מחדש אוטומטי:** לכל מתודות `MT5Account` יש הגנה מפני שגיאות gRPC זמניות וחיבור מחדש אוטומטי דרך `execute_with_reconnect`.
* **נדרש מנוי:** חובה לקרוא למתודה זו לפני `market_book_get`.
* **סימבול ב-Market Watch:** לפני מנוי ודאו שהסימבול מופיע ב-Market Watch.
* **תמיכת ברוקר:** לא כל הברוקרים מספקים נתוני DOM.
* **ניקוי משאבים:** בסיום קראו ל-`market_book_release` כדי לבטל מנוי.
* **מנוי יחיד:** מספיק מנוי אחד לכל סימבול.
* **בדיקת הצלחה:** ודאו תמיד ש-`opened_successfully == True`.

---

## 🔗 דוגמאות שימוש

### 1) מנוי ל-DOM של EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # מנוי ל-DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Subscribed to EURUSD DOM")
        else:
            print(f"[FAILED] Could not subscribe to DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) מנוי ואימות

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # קודם: ודאו שהסימבול ב-Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbol {symbol} selected in Market Watch")

        # מנוי ל-DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Successfully subscribed to {symbol} DOM")

            # אימות באמצעות שליפת DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM has {len(dom_data.mql_book_infos)} levels")
        else:
            print(f"[2] Failed to subscribe to DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) מנוי למספר סימבולים

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM subscribed")
            else:
                print(f"[FAIL] {symbol} - Could not subscribe")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) מנוי עם טיפול בשגיאות

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # מנוי ל-DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Subscribed to {symbol} DOM")
            return True
        else:
            print(f"[WARNING] Subscription returned false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Unexpected error: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) בדיקת תמיכת DOM אצל הברוקר

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Checking DOM support for symbols:\n")
        print(f"{'Symbol':<10} {'DOM Support':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # ניסיון שליפת DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'YES ('+str(len(dom_data.mql_book_infos))+' levels)':<15}")
                    else:
                        print(f"{symbol:<10} {'NO DATA':<15}")

                    # ניקוי
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NOT SUPPORTED':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) מנוי ומעקב אחר DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Subscribe and monitor DOM for specified duration"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # מנוי ל-DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Could not subscribe to {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Monitoring {symbol} DOM for {duration} seconds\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # שליפת מצב DOM נוכחי
            dom_data = await account.market_book_get(symbol)

            # ניקוי מסך
            print("\033[2J\033[H")

            print(f"=== {symbol} Market Depth ===")
            print(f"Total levels: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # הצגת 10 הרמות הראשונות
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # עדכון כל שנייה

        # ביטול מנוי בסיום
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Stopped monitoring {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 ראו גם

* [MarketBookGet](./market_book_get.md) — שליפת נתוני DOM נוכחיים
* [MarketBookRelease](./market_book_release.md) — ביטול מנוי מ-DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) — הוספת סימבול ל-Market Watch