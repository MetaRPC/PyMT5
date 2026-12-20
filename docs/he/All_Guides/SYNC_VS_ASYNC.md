# ‏Async ב-PyMT5 (ואיך ליצור בעצמכם ממשק sync)

> **PyMT5 פועלת ב-async בלבד.** כל המתודות של `MT5Account`,‏ `MT5Service` ו-`MT5Sugar` הן coroutine שיש לקרוא להן עם `await` — אין גרסאות סינכרוניות. בעמוד הזה מוסבר *למה*, ואיך לעטוף בעצמכם את ה-API האסינכרוני בממשק סינכרוני אם הפרויקט שלכם זקוק לכך.

---

## למה async?

ה-SDK מתקשרת עם המסוף דרך **gRPC**, ורוב זמן העבודה עובר בהמתנה לרשת. `asyncio` מתאימה בדיוק לסוג כזה של עבודה:

- **Streaming נמשך ברציפות.** עדכוני ticks, אירועי מסחר ורווחי פוזיציות מגיעים כזרם שאינו מסתיים. generator אסינכרוני (`async for`) מאפשר ל-thread יחיד לטפל בזרם ולהישאר זמין בין אירועים — קריאה חוסמת לכל עדכון הייתה מקפיאה את התוכנית.
- **קריאות רבות מתבצעות במקביל.** אפשר לשלוח בקשות להצעות מחיר, לפקודות ולנתוני חשבון בכמה סימבולים במקביל באמצעות `asyncio.gather` במקום זו אחר זו, כך שזמני ההמתנה לתשובות חופפים.
- **אין צורך ב-thread לכל חיבור.** event loop יחיד מנהל אלפי קריאות פעילות בלי thread pool — בדיוק מה שנדרש לבוט או לשירות.
- **המודל תואם לתעבורה.** ה-SDK מבוססת על `grpc.aio` (gRPC אסינכרוני), ולכן היא משתמשת במודל ביצוע אחיד לכל אורכה.

לכן ה-SDK מתמקדת במודל אחד — async — במקום לספק שני ממשקי API מקבילים.

```python
summary = await service.get_account_summary()   # ✅ יש להשתמש ב-await
summary = service.get_account_summary()          # ❌ זהו אובייקט coroutine, לא נתונים
```

### הפעלת async מתוך סקריפט רגיל

אין צורך במסגרת עבודה — עטפו את coroutine הראשית ב-`asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"יתרה: {summary.balance}, הון עצמי: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

ב-Jupyter ה-event loop כבר פועל, לכן אפשר להשתמש ב-`await` ישירות בתא.

---

## בניית עטיפת sync משלכם

לפעמים *חייבים* לקרוא ל-SDK מתוך קוד סינכרוני — למשל בפרויקט ישן, במסגרת web סינכרונית, בסקריפט REPL פשוט או בספרייה שצריכה לספק API חוסם. אפשר לעטוף את PyMT5 בעצמכם; ה-SDK לא מונעת זאת.

### ⚠️ למה לא לקרוא ל-`asyncio.run()` בכל פעם

`asyncio.run()` יוצרת event loop חדש בכל קריאה וסוגרת אותו בסופה. ערוץ ה-gRPC של ה-SDK קשור ל-loop שבו נוצר, לכן **אי אפשר** להתחבר באמצעות `asyncio.run()` אחת ואז להשתמש באותו `account` בקריאה מאוחרת ונפרדת ל-`asyncio.run()` — הקריאה השנייה תפעל ב-loop אחר והערוץ יפסיק לעבוד.

לכן `asyncio.run()` מתאימה רק ל-coroutine **בודדת ועצמאית**, שמתחברת, מבצעת את העבודה ומתנתקת באותה הרצה:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # התחברות + קריאה + ניתוק, בפעולה אחת

balance = get_balance_once()
```

### ✅ תבנית לשימוש חוזר: loop קבוע ב-thread ברקע

כדי להתחבר פעם אחת ואז לבצע **קריאות סינכרוניות רבות**, הפעילו event loop יחיד ב-daemon thread ושלחו אליו coroutines באמצעות `run_coroutine_threadsafe`. כל הפעולות — כולל ההתחברות — פועלות באותו loop, ולכן הערוץ נשאר תקין:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """הפעלת ה-API האסינכרוני של PyMT5 מתוך קוד סינכרוני באמצעות loop יחיד ברקע."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """שליחת coroutine ל-loop ברקע והמתנה לתוצאה שלה."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- שימוש: הקוד נראה סינכרוני, אבל ה-SDK נשארת אסינכרונית מתחת לפני השטח ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # התחברות על ה-loop שברקע
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # קריאה חוסמת
print(f"יתרה: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # קריאה חוסמת נוספת
print(f"נפתחה עסקה מס׳ {ticket}")

mt5.run(account.disconnect())
mt5.close()
```

כל קריאה ל-`mt5.run(...)` חוסמת את המשך הקוד עד לסיום ה-coroutine ומחזירה את הערך שלה (או מעלה מחדש את החריגה שלה), כך ששאר הקוד יכול להיות סינכרוני רגיל.

### מתי זה כדאי — ומתי לא

- **כדאי:** בסקריפט חד-פעמי, בקוד שמחבר רכיבים בתוך אפליקציה סינכרונית או כשצריך לספק לעמיתים פעולת עזר חוסמת קטנה בלי שימוש ב-`asyncio`.
- **אל תשתמשו בזה ל-streaming.** Streams הם generators של `async for`; העברתם דרך facade סינכרונית תחסום את הקוד הקורא בכל אירוע ותבטל את היתרון. צרכו streams בקוד async.
- **אל תשתמשו בזה לעבודה מקבילית שרגישה לביצועים.** היתרון של async הוא חפיפה בין קריאות; עטיפת sync תחזיר אותן לביצוע סדרתי. כשנדרשת תפוקה גבוהה, כתבו קוד async.

---

## סיכום

- ה-SDK פועלת **ב-async בלבד** — השתמשו ב-`await` בכל הקריאות; אין מתודות sync.
- הריצו אותה מתוך סקריפט באמצעות **`asyncio.run(main())`**; באפליקציית async או ב-Jupyter השתמשו ישירות ב-`await`.
- זקוקים לממשק חוסם? בנו אותו בעצמכם: `asyncio.run()` לקריאה עצמאית אחת, או **עטיפה עם loop קבוע ברקע** (`run_coroutine_threadsafe`) כדי להתחבר פעם אחת ולבצע קריאות רבות.
- השאירו **streaming ועבודה עם מקביליות גבוהה בקוד async** — לשם כך המודל הזה נועד.

## לקריאה נוספת

- [תחילת העבודה](GETTING_STARTED.md) — התקנה והתחברות ראשונה.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — הרשמה, ביטול והתחברות מחדש.
- [הפרויקט הראשון שלכם](Your_First_Project.md) — סקריפט מלא שאפשר להריץ.
