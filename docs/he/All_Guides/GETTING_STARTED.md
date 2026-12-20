# תחילת העבודה עם PyMT5

> **התקנה מהירה וסקירה כללית** — התחילו להפוך את המסחר שלכם לאוטומטי בעזרת PyMT5 (Python for MetaTrader 5) בתוך דקות.

---

## 🎯 מהו PyMT5?

**PyMT5** היא ספריית לקוח ל-Python ברמה תעשייתית, עם טיפוסים מוגדרים, שמאפשרת לעבוד עם מסופי **MetaTrader 5** באמצעות **gRPC** מהיר. היא חוסכת את הצורך בעטיפות DLL מורכבות ב-C++ ומאפשרת לבצע פעולות מסחר ישירות ואמינות באמצעות קוד.

ה-SDK מחולק לשלוש שכבות שאפשר לשלב ביניהן בחופשיות:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC גולמי, שליחה וקבלה של protobuf ושליטה מלאה.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — אובייקטים מטיפוסים מוגדרים וארגומנטים פשוטים.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — פעולות עזר לביצוע בשורה אחת.

ב[מפת הפרויקט](PROJECT_MAP.md) מוסבר כיצד השכבות משתלבות.

### 🌟 היתרונות העיקריים

- **תפוקה גבוהה**: ‏gRPC streaming מובנה לקבלת ticks של מחירים ולביצוע עסקאות בתוך פחות מאלפית שנייה.
- **ארכיטקטורה תלת-שכבתית**: ‏gRPC ברמה נמוכה (`MT5Account`), מתודות wrapper עם טיפוסים מוגדרים (`MT5Service`) ומתודות נוחות ברמה גבוהה (`MT5Sugar`).
- **חיבור עמיד**: התחברות מחדש אוטומטית, השהיה מעריכית בין ניסיונות וחידוש שקוף של הערוץ.
- **כיסוי מלא**: כל ה-API של מסוף MT5 — חשבון, נתוני שוק, מסחר ו-streaming בזמן אמת — זמין בשלוש השכבות.

---

## 📦 התקנה והורדות

יש שתי דרכים להשתמש ב-PyMT5: לקחת **את הפרויקט המוכן שלנו**, או להוריד **רק את קובצי ה-protobuf שנוצרו** ולבנות לקוח משלכם.

### 1 · שימוש בפרויקט שלנו (מומלץ)

הפרויקט המלא שבנינו כולל את שלוש השכבות (`MT5Sugar` / `MT5Service` / `MT5Account`), את עטיפות ה-API עם טיפוסים מוגדרים ואת קובצי ה-stub שנוצרו — כולם כבר מחוברים זה לזה. ה-SDK התלת-שכבתי כלול **במאגר**, לכן שכפלו אותו והתקינו את הלקוח ברמה הנמוכה מתוך `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # התקנת MetaRpcMT5 (MT5Account וקובצי protobuf שנוצרו)
python examples/read_account.py     # הרצה ראשונה לקריאה בלבד
```

כך תקבלו את `MT5Account` (ברמה נמוכה) מחבילת `MetaRpcMT5` המותקנת, **וגם** את `MT5Service` ואת `MT5Sugar` (השכבות הבינונית והגבוהה שבתיקיית `src/pymt5/`) ואת הדוגמאות המוכנות להפעלה שבתיקיית `examples/`.

> 🎓 **חדשים כאן? התחילו עם המאגר המלא (פקודת `git clone` שלמעלה).** זו הדרך הטובה ביותר להתחיל: כל **שלוש השכבות** (`MT5Account` → `MT5Service` → `MT5Sugar`) נמצאות יחד, ויש בהן **דוגמאות מוכנות** שאפשר להריץ וללמוד מהן. התחילו ללמוד כך את ה-SDK; רק אחרי שתרגישו בנוח, שקלו לבנות לקוח משלכם מתוך קובצי ה-proto הגולמיים (אפשרות 2 בהמשך).

> שתי צורות הייבוא נתמכות: `from MetaRpcMT5 import MT5Account` וגם `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · הורדת קובצי ה-proto בלבד ובניית לקוח עצמאי (gRPC גולמי)

**לשימוש מתקדם — אחרי שתכירו את ה-SDK.** דלגו על השכבות שלנו ופנו ישירות ל-gateway באמצעות קובצי ה-stub שנוצרו. הקבצים נמצאים בתיקיית **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, ‏`*_pb2_grpc.py` וקובצי העזר).

**הורידו רק את תיקיית `package/`** (ולא את כל המאגר), למשל:

```bash
# א) הדרך המהירה ביותר — הורדת תיקיית המשנה בלבד (בלי היסטוריית git)
npx degit MetaRPC/PyMT5/package package

# ב) git בלבד — sparse-checkout של package/ בלבד
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

לאחר מכן התקינו לצידה את סביבת הריצה של gRPC ו-protobuf:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

אפשר למצוא את קובצי המקור הגולמיים של **`.proto`** (ליצירה מחדש של קובצי stub עבור שפה או גרסה אחרת) ב-[סייר ה-API של MT5 Client](https://mrpc.pro/explorer/mt5-client) → *Download MT5 Protos*.

> ⚠️ **קובצי ה-stub אינם עומדים בפני עצמם — הורידו את כל התיקייה `package/MetaRpcMT5/`, ולא קבצים בודדים.** כל קובץ `*_pb2.py` מייבא קבצים מקבילים ואת תיקיית המשנה `helpers/`. בדרך זו מקבלים **gRPC גולמי ללא ה-SDK התלת-שכבתי** — ראו את [מדריך Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 מפתח API ואימות

כדי להתחבר לנקודות הקצה של MetaRPC בסביבת production (`mt5.mrpc.pro:443`), נדרש מפתח API:

1. **הרשמה**: צרו חשבון בחינם דרך [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **יצירת מפתח API**: בלוח הבקרה של MetaRPC Portal בכתובת [https://mrpc.pro/my](https://mrpc.pro/my), פתחו את **API Keys** כדי ליצור ולהעתיק את אסימון ה-API האישי שלכם.
3. **הגדרת החיבור**: הוסיפו את מפתח ה-API או את האסימון יחד עם כתובת השרת (`mt5.mrpc.pro:443`) להגדרות החיבור, או הגדירו את משתנה הסביבה `MRPC_API_KEY` במקום לשמור את המפתח ישירות בקוד.

> 💡 **`TRIAL` / ללא מפתח.** עדיין אין לכם חשבון? הזינו את הערך המילולי `TRIAL` כמפתח כדי להתחבר ולנסות את השירות. לשימוש רגיל, הירשמו לקבלת מפתח אישי בחינם.

בנוסף תצטרכו חשבון **demo** ב-MT5 (שם משתמש, סיסמה ושרת, למשל `MetaQuotes-Demo`). במדריך [MT5 למתחילים](MT5_For_Beginners.md) מוסבר כיצד ליצור חשבון כזה — בלחיצה אחת תמורת $1 או בחינם דרך מסוף MT5.

### 🆔 מזהה ההפעלה נוצר אוטומטית

אין צורך לקרוא ל-`GetId` או לספק כותרת `id`. בזמן `Connect` או `ConnectEx`, השרת יוצר GUID להפעלת המסוף (`terminalInstanceGuid`), וה-SDK מצרף אותו — יחד עם `APIKey` — באופן אוטומטי לכל בקשה ולכל stream בהמשך.

---

## 🔌 התחברות וקריאת פרטי החשבון

כדי להתחבר ולקרוא את פרטי החשבון, מספיק להשתמש בלקוח ברמה הנמוכה:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"יתרה: {summary.account_balance}, הון עצמי: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 עסקה ראשונה (חשבון demo)

עטפו את החשבון ב-**Sugar** כדי לבצע עסקה בחשבון ה-demo באמצעות קריאה אחת:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # פוזיציית demo קטנה
print("נפתחה עסקה מס׳", ticket)
await sugar.close_position(ticket)
```

מתודות המסחר יוצרות חריגה כאשר הברוקר דוחה בקשה — עטפו אותן ב-`try/except`. לפרטים ראו [קודי החזרה ומודל הטיפול בשגיאות](RETURN_CODES_REFERENCE.md).

---

## 🪜 מעבר לשכבה נמוכה יותר

Sugar עוטפת את Service, ו-Service עוטפת את Account. עברו לשכבה נמוכה יותר כשנחוצה לכם יכולת שהשכבה שמעליה אינה מספקת:

```python
service = sugar.service          # MT5Service — אובייקטים עם טיפוסים מוגדרים
account = service.get_account()  # MT5Account — protobuf גולמי

quote = await service.get_symbol_tick("EURUSD")   # tick עם טיפוסים מוגדרים → ‎.bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # protobuf גולמי מסוג *Data
```

---

## 🗺️ מפת הדרכים לתיעוד

כדי להפיק את המרב מ-PyMT5, מומלץ לקרוא את המדריכים לפי הסדר הבא:

1. **[הפרויקט הראשון שלכם](Your_First_Project.md)** — בנו והפעילו פרויקט עובד בתוך 10 דקות.
2. **[מפת הפרויקט](PROJECT_MAP.md)** — הכירו את שלוש השכבות הארכיטקטוניות ואת זרימת העבודה ביניהן.
3. **[מילון המונחים](GLOSSARY.md)** — מונחים חיוניים של MetaTrader 5 ושל מסחר אלגוריתמי.
4. **[MT5 למתחילים](MT5_For_Beginners.md)** — מדריך שלב אחר שלב להגדרת המסוף ולפתיחת חשבון demo.
5. **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** — הירשמו לעדכוני ticks, עסקאות, DOM ועדכוני פוזיציות.
6. **[קודי החזרה](RETURN_CODES_REFERENCE.md)** — רשימה מלאה של קודי ההחזרה של הברוקר ושל ה-gateway.
7. **[מערכת ה-SDK](SDK_Ecosystem.md)** — כיצד PyMT5 משתלבת עם **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) לשיקוף עסקאות בין חשבונות.
