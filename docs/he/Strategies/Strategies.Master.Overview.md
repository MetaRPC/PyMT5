# אסטרטגיות — סקירה כללית

> עמוד אחד להתמצאות מהירה: אילו אורקסטרטורים מגיעים עם ה-SDK של PyMT5, איך לבחור, איך להריץ, וקישורים לכל מפרטי האסטרטגיה.

---

!!! warning "למטרות לימוד והדגמה בלבד"
    כל אורקסטרטור כאן הוא **דוגמת הדגמה** שמציגה את ה-API של PyMT5 ומשמשת כתבנית לבניית אסטרטגיות משלכם. אלה **לא** מערכות מסחר מוכנות ל-production: ניתוח השוק מפושט, בקרת הסיכון מינימלית, ולוגיקת הביצוע בסיסית (בלי טיפול ב-slippage, בלי זיהוי תנאים נגדיים).

    **השתמשו רק בחשבונות דמו.** לפני כל מסחר אמיתי: הבינו כל שורה, עשו backtest, forward-test ארוך בדמו, הוסיפו ניהול סיכון אמיתי, ומוניטורינג/התראות. מסחר כרוך בסיכון משמעותי להפסד; האחריות על ההחלטות שלכם.

---

## האורקסטרטורים

כל חמשתם נמצאים ב-[`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) ורצים מתפריט אינטראקטיבי (`examples/main.py`).

| # | אסטרטגיה | מה זה עושה | מתאים ל | הרצה |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | מושך את ה-SL אחרי פוזיציה מרוויחה; סוגר אוטומטית עסקאות תקועות או מפסידות. | לתת לרווח לרוץ בבטחה | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | מוסיף נפח ברמות מחיר — פירמידה או מיצוע — תחת תקרת נפח. | הגדלת פוזיציה בהדרגה עם התנועה | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | רשת הזמנות תלויות שמתמלאות ומשתלשלות מחדש. | שוקי טווח / תנודתיות | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | שומר חשבון; סוגר הכל כשנפרץ מגבלה. | הגנה על החשבון | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | שומר הקצאות מרובות-סימבולים על משקלי יעד. | תיק רב-סימבולים | `python main.py rebalancer` |

## בחירה לפי מטרה

- **להגן על פוזיציה פתוחה שמרוויחה** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **לבנות פוזיציה גדולה יותר שלב אחר שלב** → [Position Scaler](Orchestrators/PositionScaler.md)
- **לסחור טווח צדדי אוטומטית** → [Grid Trader](Orchestrators/GridTrader.md)
- **לאכוף מגבלות סיכון ברמת החשבון** → [Risk Manager](Orchestrators/RiskManager.md)
- **להחזיק כמה סימבולים במשקלים קבועים** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## איך אורקסטרטור יושב על ה-SDK

האורקסטרטורים יושבים מעל ה-API התלת-שכבתי — מחלקות Python רגילות שמנהלות את `MT5Service` ו-`MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  לולאת async, סטרימינג של רווח/הפסד בפוזיציות, החלטות, מסחר
        ▼
MT5Sugar      עזרים ברמה גבוהה  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    facade עם טיפוסים        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC ברמה נמוכה
```

כל אורקסטרטור הוא **async**, עוקב אחר פוזיציות דרך מתודת streaming (בעיקר `stream_position_profits()`), ונסגר בצורה מסודרת ב-`Ctrl+C` באמצעות אירוע ביטול. ראו [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) למודל הסטרימינג.

## דפוס הרצה נפוץ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) התחברות
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) הגדרה והרצת אורקסטרטור
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) ניתוק
    await account.disconnect()

asyncio.run(main())
```

הדרך המהירה ביותר לנסות כל אחד מהם היא התפריט:

```bash
cd examples
python main.py              # תפריט אינטראקטיבי
python main.py trailing     # או הרצה ישירה: trailing / scaler / grid / risk / rebalancer
```

## התנהגות משותפת

- **בטוח לדמו:** כל הדוגמה פותחת פוזיציות בדיקה קטנות משלה וסוגרת **רק אותן** ביציאה.
- **Pips מול points:** גודל ה-pip נגזר לפי סימבול (בסימבולים ב-3/5 ספרות, pip אחד = 10 points).
- **Dry run:** רוב האורקסטרטורים מקבלים `dry_run=True` כדי לרשום בלוג עסקאות מתוכננות בלי לגעת בחשבון.
- **עצירה מסודרת:** `Ctrl+C` מבטל את הסטרים ומנקה הזמנות תלויות/פוזיציות.

---

## תיעוד קשור

- [MT5Account — סקירה כללית](../MT5Account/MT5Account.Master.Overview.md) — API של gRPC ברמה נמוכה.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — מתודות wrapper עם טיפוסים.
- [MT5Sugar — סקירה כללית](../MT5Sugar/MT5Sugar.Master.Overview.md) — עזרים ברמה גבוהה.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — מנויים וביטול.
- [Sync מול Async](../All_Guides/SYNC_VS_ASYNC.md) — דפוסי async.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — כתיבת אסטרטגיה משלכם.

## קפיצה מהירה

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)