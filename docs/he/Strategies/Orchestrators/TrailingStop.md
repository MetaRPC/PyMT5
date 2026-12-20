# אורקסטרטור Trailing Stop

> ניהול אוטומטי של stop-loss נגרר עם סגירה חכמה. פותח פוזיציות בדיקה, עוקב בזמן אמת, ומזיז את ה-SL קרוב יותר למחיר כדי לנעול רווח — ובמקביל חותך פוזיציות שמתקעות או מפסידות.

!!! warning "הדגמה בלבד — לא מוכן ל-production"
    האורקסטרטור מציג את רעיון האסטרטגיה ואת קריאות ה-API שמאחוריו. פריסה אמיתית דורשת גודל פוזיציה נכון, טיפול ב-slippage, לוגים, מוניטורינג ובדיקות מקיפות. הריצו רק ב**חשבון דמו**.

→ קוד מקור: [`examples/4_orchestrators/11_trailing_stop`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## מה זה עושה

שומר stop-loss מגן שנגרר מאחורי פוזיציה מרוויחה, כך שכשהמחיר הופך כיוון — אתם שומרים את רוב הרווח במקום לוותר על הכל. בנוסף מופעלים שני יציאות בטיחות: תקרת הפסד קשיחה, ו-timeout של «לא הסתדר בזמן».

מנהל **רק את הפוזיציות שפתח בעצמו** (לפי ticket), ולא נוגע בשאר החשבון.

## איך זה עובד

1. פותח אוטומטית 2 פוזיציות בדיקה (BUY + SELL, `0.01` lot כל אחת).
2. מזרים רווח/הפסד חי דרך `stream_position_profits()` כל שנייה.
3. **בדיקות סגירה אוטומטית** (בכל עדכון):
   - הפסד עולה על `max_loss_pips` → סגירה מיידית;
   - הרווח לא הגיע ל-`activation_profit_pips` תוך `max_wait_minutes` → סגירה.
4. **הפעלת trailing** (רווח ≥ `activation_profit_pips`):
   - ה-SL מתחיל לעקוב אחרי המחיר במרחק `trail_distance_pips` מאחוריו;
   - ה-SL זז רק בכיוון הרוווחי (לעולם לא «מרפה»).
5. מדפיס סטטוס מפורט עם טיימרי ספירה לאחור כל 30 שניות.
6. רץ `duration_minutes`, ואז מסכם עם רווח/הפסד כולל.

## פרמטרים

| פרמטר | טיפוס | ברירת מחדל | משמעות |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Facade לסטרימינג, ציטוטים ו-`modify_order`. |
| `sugar` | `MT5Sugar` | — | עזרים (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | מרחק בין מחיר ל-SL כשה-trailing פעיל. |
| `activation_profit_pips` | `float` | `30.0` | רווח מינימלי לפני שה-trailing נדלק. |
| `update_interval_ms` | `int` | `1000` | תדירות דיווח הסטרים (ms). |
| `symbols` | `list \| None` | `None` | להגביל לסימבולים אלה (`None` = הכל). |
| `dry_run` | `bool` | `False` | לרשום פעולות מתוכננות בלי לשנות הזמנות. |
| `max_wait_minutes` | `float` | `2.0` | סגירה אם trailing לא הופעל בזמן הזה. |
| `max_loss_pips` | `float` | `50.0` | סגירה כשההפסד חוצה את זה. |
| `managed_tickets` | `list \| None` | `None` | לנהל רק tickets אלה (`None` = כל הפוזיציות). |

`await start(duration_minutes=3.0, cancellation_event=None)` מפעיל את הלולאה.

## תרחיש לדוגמה

BUY ב-EURUSD ב-1.2000 — trail 20 pips, הפעלה ב-30 pips, הפסד מקסימלי 50 pips, המתנה מקסימלית 2 דקות.

- **רווחי:** מחיר → 1.2040 (+40p) מפעיל trailing, SL ב-1.2020. מחיר → 1.2060 (+60p), SL → 1.2040. מחיר חוזר ל-1.2038 → SL ב-1.2040 נפעל = **+40 pips ננעלו**.
- **בלי הפעלה:** מחיר מתנדנד ±10p במשך 2 דקות (לא מגיע ל-+30p) → סגירה סביב break-even.
- **הפסד גדול:** מחיר יורד ל-1.1950 (−50p) → סגירה בתקרת ההפסד.

## הרצה

```bash
cd examples
python main.py trailing      # או: trailingstop, או פריט תפריט [11]
```

## שימוש מינימלי

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## מתודות API בשימוש

- **MT5Service:** `stream_position_profits()` (ליבה), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## הערות

- ה-SL זז **רק** בכיוון הרוווחי — נועל רווח, לא מרחיב סיכון.
- גודל pip נגזר לפי סימבול: ב-3/5 ספרות, pip אחד = 10 points.
- סטרימינג (1 ש׳) שומר על השהיה נמוכה; `Ctrl+C` מפעיל כיבוי מסודר דרך אירוע הביטול.
- `dry_run=True` רושם כל modify/close מתוכנן בלי לגעת בחשבון — לצפייה בטוחה בלוגיקה.

## ראו גם

- [אסטרטגיות — סקירה כללית](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)