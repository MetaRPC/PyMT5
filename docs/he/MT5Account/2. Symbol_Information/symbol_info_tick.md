# קבלת ה-tick הנוכחי לסמל

> **בקשה:** שליפת נתוני tick נוכחיים לסמל (bid, ask, last, volume, time).

**מידע על ה-API:**

* **API ברמה נמוכה:** `MT5Account.symbol_info_tick(...)` 
* **שירות gRPC:** `mt5_term_api.MarketInfo`
* **הגדרת proto:** `SymbolInfoTick` (ב-`mt5-term-api-market-info.proto`)

### RPC

* **שירות:** `mt5_term_api.MarketInfo`
* **מתודה:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **לקוח ברמה נמוכה (נוצר אוטומטית):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 בקצרה

* **מה זה.** שליפת snapshot של ה-tick האחרון לסמל — מחירי bid/ask, נפח וחותמות זמן.
* **למה זה צריך.** נתוני מחיר בזמן אמת לתצוגה, חישוב spread ובדיקת רעננות לפני מסחר.
* **מתי להשתמש.** לשאילתת tick בודדת. לעדכונים רציפים — סטרימינג `on_symbol_tick()`.

---

## 🎯 מטרה

השתמשו במתודה לקבלת נתוני שוק נוכחיים:

* הצגת bid/ask חיים בממשק
* חישוב spread נוכחי
* בדיקת גיל ה-tick (רעננות)
* מחיר עסקה אחרונה ונפחים
* אימות נתוני שוק לפני שליחת הוראה
* ניטור חותמות זמן לצורך latency

---

## 📚 מדריך

להסבר מפורט שורה-אחר-שורה עם דוגמאות, ראו:
**-> [symbol_info_tick — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## חתימת המתודה

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**הודעת בקשה:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**הודעת תשובה:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 קלט

| פרמטר         | סוג                     | תיאור                                      |
| ------------- | ----------------------- | ------------------------------------------ |
| `symbol`      | `str` (חובה)            | שם הסמל                                    |
| `deadline`    | `datetime` (אופציונלי)  | מועד אחרון לקריאת gRPC (datetime ב-UTC)    |
| `cancellation_event` | `asyncio.Event` (אופציונלי) | אירוע לביטול הפעולה                 |

---

## ⬆️ פלט

| שדה            | סוג      | סוג Python | תיאור |
| -------------- | -------- | ---------- | ----- |
| `time`         | `int64`  | `int`      | זמן ה-tick — Unix באזור זמן שרת הברוקר (שניות) |
| `time_utc`     | `int64`  | `int`      | אותו רגע כ-`time`, מבוטא ב-UTC |
| `bid`          | `double` | `float`    | מחיר bid הטוב ביותר הנוכחי |
| `ask`          | `double` | `float`    | מחיר ask הטוב ביותר הנוכחי |
| `last`         | `double` | `float`    | מחיר עסקה אחרונה (אם רלוונטי) |
| `volume`       | `uint64` | `int`      | נפח tick (מספר ticks) |
| `time_msc`     | `int64`  | `int`      | זמן ה-tick באזור זמן שרת הברוקר (מילישניות) |
| `time_msc_utc` | `int64`  | `int`      | אותו רגע כ-`time_msc`, מבוטא ב-UTC |
| `flags`        | `uint32` | `int`      | מסכת דגלים של tick (דגלי tick ב-MT5) |
| `volume_real`  | `double` | `float`    | נפח אמיתי (אם סופק על ידי הברוקר) |

**ערך מוחזר:** המתודה מחזירה אובייקט `MrpcMqlTick` עם כל שדות ה-tick.

---

## 🧩 הערות וטיפים

* **חיבור מחדש אוטומטי:** הגנה מובנית מפני שגיאות gRPC זמניות, עם חיבור מחדש אוטומטי דרך `execute_with_reconnect`.
* **ברירת מחדל ל-timeout:** אם `deadline` הוא `None`, המתודה תמתין ללא הגבלה (או עד timeout בצד השרת).
* **סנכרון סמל:** הסמל חייב להיות נבחר ומסונכרן לנתונים תקפים. אם bid/ask הם אפס — קראו קודם ל-`symbol_select()` ו-`symbol_is_synchronized()`.
* **שדות זמן:** `time` (שניות) ו-`time_msc` (מילישניות) הם Unix באזור זמן שרת הברוקר. ל-UTC השתמשו ב-`time_utc` / `time_msc_utc`.
* **חישוב spread:** spread = `ask - bid`. מחיר אמצע = `(ask + bid) / 2`.
* **שדות נפח:** `volume` הוא מונה ticks (`uint64`), `volume_real` הוא נפח מסחר אמיתי (`double`).
* **שדה flags:** מסכת ביטים המציינת מאפייני tick (שינוי bid, ask, last, volume).
* **בדיקת רעננות:** השוו את `time` לזמן הנוכחי כדי לזהות נתונים ישנים.
* **אפסים:** אם כל נתוני ה-tick אפסים — ייתכן שהסמל לא מסונכרן או לא ב-Market Watch.

---

## 🔗 דוגמאות שימוש

### 1) bid/ask ו-spread נוכחיים

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"סמל: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  אמצע: {(tick.bid + tick.ask) / 2}")
```

### 2) בדיקת רעננות ה-tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"גיל ה-tick: {age_seconds} שניות")

    if age_seconds > 5:
        print("אזהרה: ייתכן שנתוני ה-tick אינם מעודכנים!")
    else:
        print("נתוני ה-tick עדכניים")
else:
    print("אין זמן tick זמין")
```

### 3) וידוא סנכרון לפני שליפת tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"הסמל {symbol} לא מסונכרן — מוסיפים ל-Market Watch...")

    await account.symbol_select(symbol, True)

    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"מסונכרן: {sync_status.is_synchronized}")

tick = await account.symbol_info_tick(symbol)
print(f"{symbol} — Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) מידע על נפח

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"נפח:")
print(f"  מונה ticks: {tick.volume}")
print(f"  נפח אמיתי: {tick.volume_real}")
print(f"  מחיר עסקה אחרונה: {tick.last}")
```

### 5) המרת חותמות זמן לפורמט קריא

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

tick = await account.symbol_info_tick(symbol="GBPUSD")

if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"זמן tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"זמן tick (ms): {time_msc_dt.isoformat()}")
    print(f"דיוק מילישניות: {tick.time_msc_utc % 1000}ms")
```

### 6) שליפת tick עם timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

cancel_event = asyncio.Event()

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick התקבל: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout או שגיאה: {e}")
```

### 7) אימות tick לפני מסחר

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """אימות שנתוני tick עדכניים ותקפים למסחר"""
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"מחירים לא תקפים: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"spread לא תקף: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"ה-tick ישן מדי: {age} שניות")
                return False

        print(f"אימות tick עבר")
        return True

    except Exception as e:
        print(f"שגיאת אימות: {e}")
        return False

# שימוש
if await validate_tick(account, "EURUSD"):
    print("מוכנים לשלוח הוראה")
else:
    print("אימות tick נכשל — לא ניתן לסחור")
```

---

## 📚 ראו גם

* [symbol_is_synchronized](./symbol_is_synchronized.md) — בדיקת סטטוס סנכרון הסמל
* [symbol_select](./symbol_select.md) — הוספה/הסרה של סמל ב-Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) — מנוי לעדכוני tick בזמן אמת
* [symbol_info_double](./symbol_info_double.md) — מאפייני double לסמל