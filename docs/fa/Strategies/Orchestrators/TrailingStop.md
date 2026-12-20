# ارکستریتور Trailing Stop

> مدیریت خودکار stop-loss دنباله‌رو با بستن خودکار هوشمند. موقعیت‌های تست را باز می‌کند، آن‌ها را به‌صورت بلادرنگ پایش می‌کند، و stop-loss را به قیمت نزدیک‌تر می‌کند تا سود را قفل کند — ضمن بریدن موقعیت‌هایی که متوقف می‌مانند یا زیان می‌دهند.

!!! warning "فقط نمایشی — آماده تولید نیست"
    این ارکستریتور ایده استراتژی و فراخوانی‌های API پشت آن را نشان می‌دهد. یک استقرار واقعی به تعیین اندازه موقعیت مناسب، کنترل slippage، لاگ‌گیری، مانیتورینگ و تست گسترده نیاز دارد. آن را فقط روی یک **حساب دمو** اجرا کنید.

→ منبع: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## چه کاری می‌کند

یک stop-loss محافظ را پشت یک موقعیت سودده دنباله‌رو نگه می‌دارد تا وقتی قیمت برگردد، بیشتر سود را حفظ کنید به‌جای آنکه همه آن را پس بدهید. همچنین دو خروج ایمنی را اعمال می‌کند: یک سقف سخت زیان، و یک تایم‌اوت «به‌موقع جواب نداد».

تنها **موقعیت‌هایی را که خودش باز کرده** مدیریت می‌کند (با تیکت ردیابی می‌شوند)، بنابراین بقیه حساب شما را دست‌نخورده می‌گذارد.

## چگونه کار می‌کند

1. به‌صورت خودکار 2 موقعیت تست باز می‌کند (BUY + SELL، هر کدام `0.01` lot).
2. P&L زنده آن‌ها را از طریق `stream_position_profits()` هر ثانیه استریم می‌کند.
3. **بررسی‌های بستن خودکار** (هر به‌روزرسانی):
   - زیان از `max_loss_pips` فراتر رود → فوراً ببند؛
   - سود ظرف `max_wait_minutes` به `activation_profit_pips` نرسد → ببند.
4. **فعال‌سازی دنباله‌روی** (سود ≥ `activation_profit_pips`):
   - stop شروع به دنبال‌کردن قیمت با فاصله `trail_distance_pips` پشت آن می‌کند؛
   - stop فقط در جهت مساعد حرکت می‌کند (هرگز شل نمی‌شود).
5. هر 30 ثانیه یک وضعیت مفصل با تایمرهای شمارش معکوس چاپ می‌کند.
6. برای `duration_minutes` اجرا می‌شود، سپس یک خلاصه با P&L کل چاپ می‌کند.

## پارامترها

| پارامتر | نوع | پیش‌فرض | معنا |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | فاساد تایپ‌دار برای استریم، نرخ‌ها و `modify_order`. |
| `sugar` | `MT5Sugar` | — | هلپرهای سطح بالا (`buy_market`، `close_position`، `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | فاصله نگه‌داشته‌شده بین قیمت و stop پس از فعال‌شدن دنباله‌روی. |
| `activation_profit_pips` | `float` | `30.0` | حداقل سود پیش از روشن‌شدن دنباله‌روی. |
| `update_interval_ms` | `int` | `1000` | هر چند وقت استریم موقعیت گزارش می‌دهد (ms). |
| `symbols` | `list \| None` | `None` | محدود به این نمادها (`None` = همه). |
| `dry_run` | `bool` | `False` | لاگ اقدامات موردنظر بدون تغییر سفارش‌ها. |
| `max_wait_minutes` | `float` | `2.0` | بستن خودکار اگر دنباله‌روی ظرف این مدت هرگز فعال نشود. |
| `max_loss_pips` | `float` | `50.0` | بستن خودکار وقتی زیان از این فراتر رود. |
| `managed_tickets` | `list \| None` | `None` | فقط این تیکت‌ها را مدیریت کن (`None` = هر موقعیت). |

`await start(duration_minutes=3.0, cancellation_event=None)` حلقه را اجرا می‌کند.

## سناریوی نمونه

BUY روی EURUSD در 1.2000 — دنباله 20 pips، فعال‌سازی 30 pips، حداکثر زیان 50 pips، حداکثر انتظار 2 دقیقه.

- **سودده:** قیمت → 1.2040 (+40p) دنباله‌روی را فعال می‌کند، SL روی 1.2020 تنظیم می‌شود. قیمت → 1.2060 (+60p)، SL → 1.2040. قیمت به 1.2038 برمی‌گردد → SL در 1.2040 فعال می‌شود = **+40 pips قفل‌شده**.
- **بدون فعال‌سازی:** قیمت به مدت 2 دقیقه ±10p نوسان می‌کند (هرگز به +30p نمی‌رسد) → بستن خودکار نزدیک سربه‌سر.
- **زیان بزرگ:** قیمت به 1.1950 افت می‌کند (−50p) → بستن خودکار در سقف زیان.

## اجرای آن

```bash
cd examples
python main.py trailing      # یا: trailingstop، یا آیتم منوی [11]
```

## حداقل استفاده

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

## متدهای API استفاده‌شده

- **MT5Service:** `stream_position_profits()` (اصلی)، `get_opened_orders()`، `modify_order()`، `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`، `sell_market()`، `close_position()`، `get_symbol_info()`.

## نکات

- stop را **فقط** در جهت مساعد حرکت می‌دهد — سود را قفل می‌کند، هرگز ریسک را بزرگ‌تر نمی‌کند.
- اندازه pip برای هر نماد محاسبه می‌شود: روی نمادهای 3/5-رقمی، 1 pip = 10 points.
- استریم (1 ثانیه) تاخیر را پایین نگه می‌دارد؛ `Ctrl+C` از طریق رویداد لغو یک خاموش‌شدن تمیز را فعال می‌کند.
- `dry_run=True` هر تغییر/بستن موردنظر را بدون دست‌زدن به حساب لاگ می‌کند — برای تماشای ایمن منطق از آن استفاده کنید.

## همچنین ببینید

- [استراتژی‌ها — مرور کلی اصلی](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [استریم gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
