# 🗺️ מפת הפרויקט PyMT5

> הפרויקט כולו מוצג כעץ מוערת ומקושר. **הקישורים מובילים לדפי סקירה של חלקים, ולא לדפים של מתודות בודדות** — פתחו דף סקירה כדי לעבור ממנו למתודות.

---

## 🧱 שלוש השכבות

PyMT5 בנויה משלוש שכבות נפרדות. אפשר להתחיל לכתוב את הקוד בכל אחת מהן.

| שכבה | מקור | מה היא עושה | סקירה |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | שכבת נוחות מעל Service: חישוב גודל פוזיציה לפי סיכון, נרמול מחיר ונפח, עזרי היסט לפי points, וסגירה או ביטול של כמה פקודות יחד. | [סקירה של MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | facade עם טיפוסים מוגדרים: חתימות פשוטות שמחזירות נתוני Python מוכנים (ללא proto גולמי). זו השכבה שבה משתמש רוב הקוד. | [סקירה של MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC ברמה נמוכה: בקשות ותשובות proto, חיבור וניהול session, התחברות מחדש אוטומטית ו-streaming. כל השכבות האחרות בנויות עליה. | [סקירה של MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
הקוד שלכם  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → מסוף MT5
```

---

## 🌳 עץ המאגר

- **`PyMT5/`** — תיקיית השורש של המאגר (דוגמאות ופרויקט demo; ה-SDK עצמו הוא חבילת `pymt5` שאפשר לייבא)
  - **`src/pymt5/`** — החבילה שמייבאים בקוד
    - `mt5_service.py` — קוד המקור של **שכבה 2** → [סקירה של MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — קוד המקור של **שכבה 3** → [סקירה של MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — שכבת gRPC ברמה נמוכה
    - `mt5_account.py` — קוד המקור של **שכבה 1** → [סקירה של MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, עזרי חיבור וניסיון חוזר
    - `*_pb2.py` / `*_pb2_grpc.py` — קובצי stub שנוצרו עבור gRPC / protobuf (מפרט הפרוטוקול הגולמי)
  - **`examples/`** — דוגמאות שאפשר להריץ (התפריט הממוספר), מופעלות מתוך `main.py`
    - `main.py` — תפריט אינטראקטיבי / מפעיל CLI → [תחילת העבודה](GETTING_STARTED.md)
    - **`0_common/`** — עזרים משותפים (`demo_helpers.py`, `progress_bar.py`) וגם `settings.json` (פרטי הגישה שלכם ל-MT5) · protobuf inspector (16) → [מדריך Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — דוגמאות `01`–`03` → [סקירה של MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — דוגמאות `04`–`05` → [סקירה של MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — דוגמאות `06`–`10` → [סקירה של MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — דוגמאות `11`–`15` → [סקירה של Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — דוגמה `17` → [מדריך UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — אתר התיעוד הזה (ראו את המפה למטה)
  - **`tests/`** — בדיקות יחידה
  - `mkdocs.yml` — הגדרות אתר התיעוד · `.github/workflows/` — תהליכי CI

---

## 📚 עץ התיעוד

- **`docs/`**
  - [דף הבית](../index.md) — עמוד הכניסה
  - **`All_Guides/`** — מדריכים (תחילת העבודה, הפרויקט הראשון שלכם, מילון מונחים, Sync vs Async, ‏gRPC Streaming, ‏ENUMs, קודי החזרה ועוד); אפשר לעיין בהם בתפריט הניווט משמאל או ב[אתר התיעוד](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — תיעוד gRPC ברמה נמוכה → [סקירה](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(בתיקייה מופיעים דפים לכל מתודה)*
  - **`MT5Service/`** — תיעוד facade עם טיפוסים מוגדרים → [סקירה](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(בתיקייה מופיעים דפים לכל מתודה)*
  - **`MT5Sugar/`** — תיעוד API נוח לשימוש → [סקירה](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(בתיקייה מופיעים דפים לכל מתודה)*
  - **`Strategies/`** — חמשת ה-orchestrators → [סקירה](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(בתיקייה מופיע דף לכל אסטרטגיה)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — קובצי מדיה ועיצוב האתר

> בתיקיות `MT5Account/`,‏ `MT5Service/`,‏ `MT5Sugar/` ו-`Strategies/` נמצאים דפים לכל מתודה או אסטרטגיה. מפת הפרויקט מקשרת בכוונה רק לדפי **הסקירה** — כל דף סקירה הוא שער לדפים המפורטים של אותה שכבה.

---

## 🎯 באיזו שכבה כדאי להשתמש?

- **רוב אפליקציות המסחר → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** חישוב גודל פוזיציה לפי סיכון ונרמול אוטומטי עוזרים למנוע דחייה בגלל מחיר שאינו תואם להצעת השוק או נפח לא תקין.
- **ביצוע מותאם אישית → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** השתמשו בקריאות עם טיפוסים מוגדרים כשאתם מנהלים בעצמכם את חישוב הגודל והנרמול.
- **שליטה ברמת הפרוטוקול → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** מבני proto גולמיים ו-streams.
