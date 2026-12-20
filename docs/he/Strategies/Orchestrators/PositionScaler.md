# אורקסטרטור Position Scaler

> מוסיף נפח לפוזיציה קיימת ברמות מחיר מוגדרות מראש — **פירמידה** לתוך מנצח או **מיצוע** לתוך מפסיד — תוך כיבוד תקרת נפח כוללת קשיחה.

!!! warning "הדגמה בלבד — לא מוכן ל-production"
    האורקסטרטור מציג את רעיון האסטרטגיה ואת קריאות ה-API שמאחוריו. פריסה אמיתית דורשת גודל פוזיציה, שליטה ב-slippage, לוגים, מוניטורינג ובדיקות מקיפות. הריצו רק ב**חשבון דמו**.

→ קוד מקור: [`examples/4_orchestrators/12_position_scaler`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## מה זה עושה

מגדיל פוזיציית בס אחת בשלבים. בכל פעם שהמחיר מגיע לרמה הבאה בהגדרה, מוסיף פרוסת נפח ומסמן שהרמה כבר הופעלה (בלי כפילות באותה רמה). החשיפה הכוללת תמיד מוגבלת ל-`max_total_volume`.

## איך זה עובד

1. בוחר פוזיציית בס (פותח פוזיציות בדיקה אם לא הועבר ticket) ומזרים את הרווח/הפסד שלה דרך `stream_position_profits()`.
2. בכל עדכון מודד רווח/הפסד ב-pips מול `scale_levels_pips`.
3. כשנגעת ברמה, מוסיף `scale_volume_percent` מהנפח הבסיסי — כל עוד הסכום החדש מתחת ל-`max_total_volume` והמרג'ין מאפשר.
4. כל רמה מופעלת **פעם אחת**. פס התקדמות חי וסטטוס תקופתי מציגים נפח כולל ומספר הוספות.

### שני מצבים

- **Pyramiding** (עוקב מגמה): מוסיף לפוזיציות **מרוויחות** ב-+30/+60/+90 pips. סיכון נמוך יותר, דורש טרנד אמיתי.
- **Averaging** (חזרה לממוצע): מוסיף לפוזיציות **מפסידות** ב-−30/−60/−90 pips. סיכון גבוה יותר — הגבילו מגבלות.

## פרמטרים

| פרמטר | טיפוס | ברירת מחדל | משמעות |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | סטרימינג, ציטוטים, סיכום חשבון. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, עזרי מרג'ין וסימבול, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` או `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | רמות pip להוספת נפח. |
| `scale_volume_percent` | `float` | `50.0` | אחוז מהנפח הבסיסי בכל רמה. |
| `max_total_volume` | `float` | `0.50` | תקרה קשיחה על נפח משולב (lots). |
| `update_interval_ms` | `int` | `1000` | מרווח סטרים פוזיציה (ms). |
| `dry_run` | `bool` | `False` | לסמלץ הוספות בלי ביצוע. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` מפעיל את הלולאה. אם `base_ticket` לא הועבר, הדמו פותח פוזיציות בדיקה משלו.

## תרחיש לדוגמה (pyramiding)

BUY EURUSD ב-1.2000, נפח בס `0.10`, רמות `+30/+60/+90`, הוספה 50% (`0.05`) לרמה, תקרה `0.30`:

- מחיר → 1.2030 (+30p) → הוספת 0.05 → סה״כ 0.15
- מחיר → 1.2060 (+60p) → הוספת 0.05 → סה״כ 0.20
- מחיר → 1.2090 (+90p) → הוספת 0.05 → סה״כ 0.25

## הרצה

```bash
cd examples
python main.py scaler        # או: positionscaler, או פריט תפריט [12]
```

## שימוש מינימלי

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType מוגדר במודול האורקסטרטור

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## מתודות API בשימוש

- **MT5Service:** `stream_position_profits()` (ליבה), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## הערות

- תמיד מכבד `max_total_volume`, ובודק מרג'ין פנוי לפני הוספה.
- **Averaging** מוסיף למפסידים — מצב בסיכון גבוה יותר; שמרו על `max_total_volume` צמוד.
- הדמו פותח 2 פוזיציות בדיקה קטנות, משתמש בראשונה כבס ובשנייה כגיבוי, וסוגר **רק** את פוזיציות הבדיקה שלו ביציאה.

## ראו גם

- [אסטרטגיות — סקירה כללית](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)