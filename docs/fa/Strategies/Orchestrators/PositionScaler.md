# ارکستریتور مقیاس‌دهنده موقعیت (Position Scaler)

> به یک موقعیت موجود در سطوح قیمتی از پیش تعریف‌شده حجم اضافه می‌کند — یا **هرمی‌سازی** روی یک معامله برنده یا **میانگین‌گیری** روی یک معامله بازنده — ضمن احترام به یک سقف سخت حجم کل.

!!! warning "فقط نمایشی — آماده تولید نیست"
    این ارکستریتور ایده استراتژی و فراخوانی‌های API پشت آن را نشان می‌دهد. یک استقرار واقعی به تعیین اندازه موقعیت مناسب، کنترل slippage، لاگ‌گیری، مانیتورینگ و تست گسترده نیاز دارد. آن را فقط روی یک **حساب دمو** اجرا کنید.

→ منبع: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## چه کاری می‌کند

یک موقعیت پایه واحد را گام‌به‌گام مقیاس می‌دهد. هر بار که قیمت به سطح پیکربندی‌شده بعدی می‌رسد، یک برش از حجم اضافه می‌کند و ثبت می‌کند که آن سطح فعال شده است (بنابراین هرگز روی یک سطح یکسان دوباره اضافه نمی‌کند). قرارگیری کل همیشه به `max_total_volume` محدود می‌شود.

## چگونه کار می‌کند

1. یک موقعیت پایه انتخاب می‌کند (اگر هیچ‌کدام پاس داده نشود، موقعیت‌های تست باز می‌کند) و P&L آن را از طریق `stream_position_profits()` استریم می‌کند.
2. در هر به‌روزرسانی، سود/زیان را بر حسب pips در برابر `scale_levels_pips` پیکربندی‌شده اندازه می‌گیرد.
3. وقتی یک سطح به‌دست می‌آید، `scale_volume_percent` از حجم پایه را اضافه می‌کند — تا زمانی که کل جدید زیر `max_total_volume` بماند و مارجین اجازه دهد.
4. هر سطح **یک‌بار** فعال می‌شود. یک نوار پیشرفت زنده و وضعیت دوره‌ای، حجم کل و تعداد مقیاس‌دهی را نشان می‌دهد.

### دو حالت

- **هرمی‌سازی** (دنبال‌کننده روند): به موقعیت‌های **سودده** در `+30/+60/+90` pips اضافه می‌کند. ریسک کمتر، به یک روند واقعی نیاز دارد.
- **میانگین‌گیری** (بازگشت به میانگین): به موقعیت‌های **زیان‌ده** در `−30/−60/−90` pips اضافه می‌کند. ریسک بالاتر — از محدودیت‌های سختگیرانه استفاده کنید.

## پارامترها

| پارامتر | نوع | پیش‌فرض | معنا |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | استریم، نرخ‌ها، خلاصه حساب. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`، هلپرهای مارجین و نماد، `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` یا `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | سطوح pip که در آن‌ها حجم اضافه شود. |
| `scale_volume_percent` | `float` | `50.0` | درصد حجم پایه که در هر سطح اضافه می‌شود. |
| `max_total_volume` | `float` | `0.50` | سقف سخت روی حجم ترکیبی (lots). |
| `update_interval_ms` | `int` | `1000` | بازه استریم موقعیت (ms). |
| `dry_run` | `bool` | `False` | شبیه‌سازی افزودن‌ها بدون اجرا. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` حلقه را اجرا می‌کند. اگر `base_ticket` حذف شود، دمو موقعیت‌های تست خودش را باز می‌کند.

## سناریوی نمونه (هرمی‌سازی)

BUY روی EURUSD در 1.2000، حجم پایه `0.10`، سطوح `+30/+60/+90`، افزودن 50% (`0.05`) در هر سطح، سقف `0.30`:

- قیمت → 1.2030 (+30p) → افزودن 0.05 → کل 0.15
- قیمت → 1.2060 (+60p) → افزودن 0.05 → کل 0.20
- قیمت → 1.2090 (+90p) → افزودن 0.05 → کل 0.25

## اجرای آن

```bash
cd examples
python main.py scaler        # یا: positionscaler، یا آیتم منوی [12]
```

## حداقل استفاده

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType در ماژول ارکستریتور قرار دارد (12_position_scaler.py)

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

## متدهای API استفاده‌شده

- **MT5Service:** `stream_position_profits()` (اصلی)، `get_opened_orders()`، `get_symbol_tick()`، `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`، `calculate_required_margin()`، `get_account_info()`، `get_symbol_info()`، `close_position()`.

## نکات

- همیشه به `max_total_volume` احترام می‌گذارد، و پیش از افزودن، مارجین آزاد را بررسی می‌کند.
- **میانگین‌گیری** به معاملات بازنده اضافه می‌کند — این حالت پرریسک‌تر است؛ `max_total_volume` را محدود نگه دارید.
- دمو 2 موقعیت تست کوچک باز می‌کند، اولی را به‌عنوان پایه و دومی را به‌عنوان پشتیبان استفاده می‌کند، و هنگام خروج **فقط** موقعیت‌های تست خودش را می‌بندد.

## همچنین ببینید

- [استراتژی‌ها — مرور کلی اصلی](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
