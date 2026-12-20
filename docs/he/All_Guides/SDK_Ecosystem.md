# משפחת ה-SDK של MetaRPC

> איפה PyMT5 נמצא במפה — ואיך הוא עובד יחד עם **מעתיק העסקאות** ([PyCopier](https://github.com/MetaRPC/PyCopier)) כדי לשקף אסטרטגיה בין חשבונות.

ל-MetaRPC יש שתי משפחות של SDK. שתיהן משתמשות ב**אותו מפתח API של בעל החשבון**, באותה תשתית **gRPC-over-TLS** אל `*.mrpc.pro`, באותו פורטל [mrpc.pro](https://mrpc.pro/explorer/mt5-client) ובאותה הצטרפות לדמו — אבל התפקיד שלהן שונה.

| משפחה | תפקיד | נקודת קצה | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | לעבוד מול **חשבון מסחר אחד** — חיבור, קריאה, מסחר ו-streaming | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (וגם גרסאות MT4) |
| **Copier SDKs** | לשכפל עסקאות **בין** חשבונות (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 הוא Terminal SDK.** כשאתם רוצים *לשכפל* את מה שקורה בחשבון אחד לאחרים — עוברים ל-Copier SDK; ב-Python זה **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## הקשר בין PyMT5 ל-PyCopier

|  | **PyMT5** (ה-SDK הזה) | **PyCopier** |
| --- | --- | --- |
| היקף | חשבון אחד | זוג master → follower |
| עושה | `quick_connect`, מחירים, `buy_market_with_sltp`, streams | `start` · `list` · `pause` · `remove` למעתיק |
| נקודת קצה | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| חושב ב | ticks, positions, orders | גודל סיכון, השהיה/חידוש, לוגי העתקה |
| סגנון | **async** (`await`) | **async** (`await`) |

**במשפט אחד:** ב-PyMT5 העסקאות *נוצרות ונצפות* בחשבון; ב-PyCopier הן *מופצות* לחשבונות העוקבים.

שניהם native ל-`asyncio`, ולכן מתאימים לאותו event loop — אפשר לנהל את ה-master עם PyMT5 ולפתוח מעתיק עם PyCopier מאותו `async def main()`.

---

## איך המעתיק מחבר חשבונות

המעתיק רושם **שני** חשבונות — `master` ו-`slave` — כל אחד כ-`pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| שדה | משמעות |
| ----- | ------- |
| `type` | נתיב החשבון — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), וגם וריאנטים `*_MTAPI` / `*_MRPC`. הפריסה חייבת לאפשר את הנתיב. |
| `user` | login (int) |
| `password` | סיסמת החשבון |
| `server` | שרת/אשכול הברוקר |
| `id` | מזהה טרמינל/סשן מחובר — **נדרש רק ל-`CT` / `TL`**; ב-MT5 משאירים ריק והמעתיק מתחבר לפי credentials. אם כן מעבירים — שומרים על הפורמט המדויק. |

> אין ב-PyCopier עוזר GUID-bridge (בניגוד לכמה SDK אחים). ב-MT4/MT5 המעתיק מחבר את ה-master וה-slave בעצמו מ-`user` / `password` / `server` — **לא** מעבירים לו handle של סשן PyMT5.

---

## התקנת PyCopier

PyCopier מותקן **מהמקור** (בלי הורדת runtime נפרד), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

ואז:

```python
from pycopier import CopierService, StartRequest, Account
```

### מפתח הבעלים (`user_key`)

המעתיק מאמת עם **מפתח ה-API של הבעלים**, שמועבר כ-`user_key` (נשלח ב-metadata של gRPC כ-`apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` אופציונלי וברירת המחדל היא `user_key`.
- **`TRIAL לא מתקבל`** אצל המעתיק — נדרש מפתח בעלים אמיתי (ASCII להדפסה, בלי רווחים). `CopierService.start` עם TRIAL/מפתח ריק מעלה `ValueError`, לא `ok=False`.

---

## מקצה לקצה: אסטרטגיה על ה-master והעתקה ל-follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # מפתח בעלים — TRIAL לא מתקבל במעתיק

async def main():
    # 1 · לנהל את חשבון ה-MASTER עם PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... ליצור/לצפות בעסקאות על ה-master כרגיל, למשל:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · להפעיל מעתיק: MASTER -> FOLLOWER (PyCopier, על copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # או "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # מחרוזת עשרונית — lots או מכפיל
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier start failed: {rep.error}")
    print(f"copier #{rep.copier_id} running")

    # 3 · ניהול
    await svc.pause(rep.copier_id, True)    # השהיה
    await svc.pause(rep.copier_id, False)   # חידוש (אין resume() נפרד — pause(id, False))
    # await svc.remove(rep.copier_id)       # פירוק
    await svc.close()

asyncio.run(main())
```

### אותו דבר עם הבונה השטוח (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # או .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## פעולות הליבה של המעתיק

כל המתודות הן **async** ומחזירות אובייקטי תשובה פשוטים:

| קריאה | מחזיר | הערות |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | מתחיל העתקה master → slave; timeout ~180 שניות |
| `await svc.list()` | `ListReply(ok, copiers, error)` | כל `CopierSummary`: `id`, `type`/`user`/`server` של master/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` משהה, `paused=False` מחדש |
| `await svc.remove(copier_id)` | `SimpleReply` | מסיר את המעתיק |
| `async for log in svc.stream_trade_logs(copier_id)` | stream של `TradeLog` | אירועי העתקה בזמן אמת |
| `await svc.close()` | — | סוגר את ערוץ הלקוח |

### קביעת גודל לפי סיכון (`risk_type`)

| `risk_type` | משמעות `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (ברירת מחדל) | מכפיל את ה-lot של ה-master |
| `FixedLot` | תמיד לפתוח כל כך lots על ה-follower |
| `FixedBalanceMultiplier` | לפי יחס יתרות (עם `fixed_master_balance` במכנה) |

(עוד שתי מדיניות sizing קיימות אך לא מתועדות כאן.)

---

## מלכודות נפוצות

- **`start` / `list` / `pause` / `remove` הופכים שגיאות gRPC ל-`ok=False`**, אבל שגיאות *קונפיגורציה* (מפתח ריק/TRIAL/לא תקין) מעלות exception — לטפל בשניהם.
- **סגירת הלקוח לא עוצרת מעתיק בצד השרת.** קוראים `remove()` כדי לפרק; `close()` סוגר רק את הערוץ המקומי.
- **חיוב עלול לחסום חידוש** — `pause(id, False)` עלול להחזיר `ok=False` עם `pause_reason`.
- ה-wrapper חושף את נתיבי ה**ליבה** (`start` / `list` / `pause` / `remove` + stream לוגים), לא כל מסלולי ה-REST של השירות.

---

### ראו גם

- **[PyCopier ב-GitHub](https://github.com/MetaRPC/PyCopier)** — קוד, דוגמאות (`examples/list.py`, `examples/sizing_preview.py`) ורפרנס.
- [תחילת העבודה](./GETTING_STARTED.md) · [הפרויקט הראשון שלכם](./Your_First_Project.md) — צד PyMT5 (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — מפתח הבעלים וה-protos הגולמיים.