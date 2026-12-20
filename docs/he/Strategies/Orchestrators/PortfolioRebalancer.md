# אורקסטרטור Portfolio Rebalancer

> שומר תיק רב-סימבולים על משקלי יעד. מחשב נפח פוזיציות מ-equity החשבון, עוקב אחר חלקו של כל סימבול, ומבצע מסחר כשההקצאה זזה מעבר לסף.

!!! warning "הדגמה בלבד — לא מוכן ל-production"
    האורקסטרטור מציג את רעיון האסטרטגיה ואת קריאות ה-API שמאחוריו. פריסה אמיתית דורשת גודל פוזיציה, שליטה ב-slippage, לוגים, מוניטורינג ובדיקות מקיפות. הריצו רק ב**חשבון דמו**.

→ קוד מקור: [`examples/4_orchestrators/15_portfolio_rebalancer`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## מה זה עושה

מחזיק הקצאת יעד על כמה סימבולים (למשל EURUSD 40% / GBPUSD 30% / USDJPY 30%). מחשב את הנפח הנכון לכל יעד לפי ה-equity הנוכחי, פותח פוזיציות, ואז עוקב אחר חלק כל סימבול ב-equity. כשסימבול סוטה מעבר ל-`rebalance_threshold`, מבצע איזון — מקטין overweight ומוסיף ל-underweight.

## איך זה עובד

1. קורא equity ומחשב נפחים לפי אחוזי היעד.
   *(למשל equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. פותח את פוזיציות התיק (אחת לכל יעד).
3. מזרים רווח/הפסד דרך `stream_position_profits()` ומחשב מחדש את החלק הנוכחי של כל סימבול.
4. כשסטייה של סימבול חורגת מ-`rebalance_threshold`, מפעיל rebalance — מצמצם overweight ומוסיף ל-underweight.
5. רץ `duration_minutes`, ואז סוגר את כל פוזיציות התיק ביציאה.

## פרמטרים

| פרמטר | טיפוס | ברירת מחדל | משמעות |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | סטרימינג וציטוטים. |
| `sugar` | `MT5Sugar` | — | מידע חשבון, פוזיציות, סימבול, פתיחה/סגירה. |
| `targets` | `list[PortfolioTarget]` | — | הקצאת יעד (למטה). |
| `rebalance_threshold` | `float` | `5.0` | סטייה מינימלית (%) שמפעילה איזון. |
| `check_interval_ms` | `int` | `5000` | תדירות בדיקת הקצאה (ms). |
| `dry_run` | `bool` | `False` | לרשום איזונים בלי לבצע. |

שדות `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` או `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` מפעיל את הלולאה.

## תרחיש לדוגמה

יעד EURUSD 40% / GBPUSD 30% / USDJPY 30%. אחרי תנועת מחיר: EURUSD זז ל-50% (+10%), GBPUSD ו-USDJPY ל-25% כל אחד (−5%). איזון → מצמצמים EURUSD, מוסיפים ל-GBPUSD ו-USDJPY → חזרה ל-40/30/30.

## הרצה

```bash
cd examples
python main.py rebalancer    # או: portfolio, או פריט תפריט [15]
```

## שימוש מינימלי

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget מוגדר במודול האורקסטרטור

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## מתודות API בשימוש

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (סגירת פוזיציות דרך `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## הערות

- נפחים מחושבים מ-equity ואחוזי היעד, כך שפוזיציות דמו יכולות להיות גדולות (לעתים 0.5–1.0 lot כל אחת); חל תקרת בטיחות של 5.0 lots.
- הדמו **תואם DEMO**: משתמש בהערכת מרג'ין פשוטה (≈ $6,000 ל-lot) ומדלג על `order_check()` / `order_calc_margin()`.
- כל פוזיציות התיק נסגרות אוטומטית בסיום הריצה.

## ראו גם

- [אסטרטגיות — סקירה כללית](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)