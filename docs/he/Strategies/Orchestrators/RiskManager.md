# אורקסטרטור Risk Manager

> שומר חשבון בזמן אמת: עוקב אחר בריאות החשבון ו**סוגר הכל** ברגע שנפרצת מגבלת סיכון — drawdown, הפסד יומי, רמת מרג'ין או מספר פוזיציות.

!!! warning "הדגמה בלבד — לא מוכן ל-production"
    האורקסטרטור מציג את רעיון האסטרטגיה ואת קריאות ה-API שמאחוריו. פריסה אמיתית דורשת ניהול סיכון מקיף, טיפול בשגיאות, לוגים, מוניטורינג ובדיקות מקיפות. הריצו רק ב**חשבון דמו**.

→ קוד מקור: [`examples/4_orchestrators/14_risk_manager`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## מה זה עושה

שומר את יתרת ההתחלה, ואז עוקב בזמן אמת אחר **כל** הפוזיציות הפתוחות. אם נחצה סף מוגדר, סוגר את כל הפוזיציות בבת אחת כדי להגן על החשבון מ-drawdown בלתי מבוקר, קריאות מרג'ין ומינוף יתר. בניגוד לאורקסטרטורים האחרים, הוא רואה את כל החשבון ולא מנהל אסטרטגיה יחידה.

## איך זה עובד

1. פותח 2 פוזיציות בדיקה (BUY + SELL, `0.01` lot) לצורך הדמו.
2. שומר את יתרת החשבון הראשונית.
3. מזרים רווח/הפסד לכל הפוזיציות דרך `stream_position_profits()`.
4. כל ~10 שניות מדפיס: drawdown נוכחי, רווח/הפסד יומי ב-%, רמת מרג'ין, מספר פוזיציות פתוחות, רווח/הפסד כולל.
5. **הגנה אוטומטית** — סוגר הכל אם נפרצה מגבלה:
   - drawdown > `max_drawdown_percent`;
   - הפסד יומי > `max_daily_loss_percent`;
   - רמת מרג'ין < `min_margin_level`;
   - פוזיציות פתוחות > `max_positions`.
6. רושם כל הפרה וסגירה, ואז מדפיס דוח סיכון סופי. פוזיציות הבדיקה מתנקות ביציאה.

## פרמטרים

ה-constructor מקבל `service` ואופציונלית `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

שדות `RiskLimits`:

| שדה | טיפוס | ברירת מחדל | משמעות |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | סגירת הכל אם ה-equity יורד כל כך מהיתרה ההתחלתית. |
| `max_daily_loss_percent` | `float` | `5.0` | סגירת הכל אם ההפסד של היום חורג. |
| `min_margin_level` | `float` | `150.0` | סגירת הכל אם רמת המרג'ין יורדת מתחת לזה (%). |
| `max_positions` | `int` | `10` | סגירת הכל אם יש יותר פוזיציות פתוחות. |
| `max_risk_per_trade_percent` | `float` | `2.0` | שמור לגודל עתידי לפי עסקה. |

`await start(duration_minutes=3.0)` מפעיל את המוניטור. (רשומת התפריט קוראת ל-wrapper `run_risk_manager_example()` של המודול.)

## תרחישים לדוגמה

- **Drawdown:** התחלה $10,000, תקרה 10%. Equity → $8,900 (−11%) → סגירת כל 3 הפוזיציות.
- **הפסד יומי:** תקרה 5% ($500). היום −$550 (−5.5%) → סגירת הכל.
- **מניעת margin call:** רמת מרג'ין 140% < 150% → סגירה לשחרור מרג'ין.
- **מגבלת פוזיציות:** 12 פתוחות > 10 → סגירת הכל.

## הרצה

```bash
cd examples
python main.py risk          # או: riskmanager, או פריט תפריט [14]
```

## שימוש מינימלי

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits מוגדר במודול האורקסטרטור

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # יותר מרחב
        max_daily_loss_percent=3.0,  # תקרה יומית הדוקה יותר
        min_margin_level=200.0,      # חיץ מרג'ין גבוה יותר
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## מתודות API בשימוש

- **MT5Service:** `stream_position_profits()` (ליבה), `get_opened_orders()`, `get_account_summary()`, `close_order()` (סגירה מרובה בהפרה, דרך `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — רק ב-helper של הדמו שפותח פוזיציות בדיקה (האורקסטרטור עצמו מקבל רק `service`).

## הערות

- הגנה ברמת כל החשבון — פועל על **כל** פוזיציה פתוחה, לא רק על מה שהוא פתח (מלבד ניקוי פוזיציות הבדיקה שלו).
- הספים נבדקים בכל עדכון סטרים, כך שהפרה מובילה לסגירה כמעט מיידית.
- אפשר לשלב עם כל אורקסטרטור אחר ב-runner משלכם כרשת בטיחות.

## ראו גם

- [אסטרטגיות — סקירה כללית](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)