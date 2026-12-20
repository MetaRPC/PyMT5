# אורקסטרטור Grid Trading

> מניח רשת של הזמנות stop תלויות במדרגות מחיר קבועות סביב המחיר הנוכחי, ומשתיל מחדש רמה בכל פעם שההזמנה שלה מופעלת ונסגרת — כך שהגריד נשמר לאורך כל הריצה.

!!! warning "הדגמה בלבד — לא מוכן ל-production"
    האורקסטרטור מציג את רעיון האסטרטגיה ואת קריאות ה-API שמאחוריו. פריסה אמיתית דורשת גודל פוזיציה, שליטה ב-slippage, לוגים, מוניטורינג ובדיקות מקיפות. הריצו רק ב**חשבון דמו**.

→ קוד מקור: [`examples/4_orchestrators/13_grid_trader`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## מה זה עושה

בונה גריד של הזמנות תלויות במרווח pip קבוע מעל ומתחת למחיר מרכז, כל אחת עם take-profit ברמה הבאה. כשהזמנות מופעלות ונסגרות ב-TP, מונחת הזמנה חדשה באותה רמה — מתאים לשוקי טווח ותנודה.

## איך זה עובד

1. קורא את המחיר הנוכחי ומחשב רמות גריד סביבו (המרכז).
2. מניח הזמנות תלויות — `BUY_STOP` למעלה ו-`SELL_STOP` למטה בגריד הדו-כיווני.
3. עושה polling ל-tickets של הזמנות/פוזיציות דרך `stream_opened_tickets()`.
4. כשהזמנה ברמה מופעלת ונסגרת ב-TP, מניח הזמנה חדשה באותה רמה.
5. שומר על המבנה במשך `duration_minutes`, ואז מבטל את כל ההזמנות התלויות בכיבוי.

### שני מצבים

- **Hedging** (דו-כיווני): `BUY_STOP` למעלה + `SELL_STOP` למטה — רווח מתנודות לשני הכיוונים.
- **Directional** (חד-כיווני): רק `BUY_STOP` או רק `SELL_STOP` — עוקב אחר טרנד ברור, פחות פעילות.

## פרמטרים

| פרמטר | טיפוס | ברירת מחדל | משמעות |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | שליחת הזמנות, סטרים tickets, ציטוטים. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` ל-point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` או `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | מרווח בין רמות. |
| `levels_above` | `int` | `3` | מספר רמות מעל המרכז. |
| `levels_below` | `int` | `3` | מספר רמות מתחת למרכז. |
| `volume_per_level` | `float` | `0.01` | נפח לכל הזמנה. |
| `take_profit_pips` | `float \| None` | `None` | מרחק TP (`None` → `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | מרווח polling (ms). |
| `dry_run` | `bool` | `False` | סימולציה בלי הזמנות אמיתיות. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` מפעיל את הלולאה.

## גריד לדוגמה

EURUSD, מרכז 1.2000, צעד 20 pips, 3 למעלה / 3 למטה (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

כשה-BUY ב-1.2020 מופעל ונסגר ב-TP (1.2040), מונח `BUY_STOP` חדש חזרה ב-1.2020.

## הרצה

```bash
cd examples
python main.py grid          # או: gridtrading, או פריט תפריט [13]
```

## שימוש מינימלי

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType מוגדר במודול האורקסטרטור

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## מתודות API בשימוש

- **MT5Service:** `stream_opened_tickets()` (ליבה, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## הערות

- עובד הכי טוב ב**שוקי טווח**; טרנד חד-כיווני חזק יפעיל שוב ושוב stops בצד הלא נכון (אז השתמשו ב-`DIRECTIONAL`).
- משתמש ב-`TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` עם `OrderSendRequest`; הזמנות תלויות מבוטלות דרך `close_order()`.
- מעקב tickets מבוסס **polling** (`stream_opened_tickets()`), לא `stream_trade_updates()` מבוסס אירועים.
- כיבוי מסודר מבטל כל הזמנה תלויה שהגריד יצר.

## ראו גם

- [אסטרטגיות — סקירה כללית](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)