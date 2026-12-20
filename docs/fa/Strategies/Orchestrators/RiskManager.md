# ارکستریتور مدیر ریسک (Risk Manager)

> یک نگهبان بلادرنگ حساب: سلامت حساب را پایش می‌کند و لحظه‌ای که هر محدودیت ریسکی نقض شود **همه چیز را می‌بندد** — افت سرمایه (drawdown)، زیان روزانه، سطح مارجین یا تعداد موقعیت‌ها.

!!! warning "فقط نمایشی — آماده تولید نیست"
    این ارکستریتور ایده استراتژی و فراخوانی‌های API پشت آن را نشان می‌دهد. یک استقرار واقعی به مدیریت ریسک جامع، مدیریت error، لاگ‌گیری، مانیتورینگ و تست گسترده نیاز دارد. آن را فقط روی یک **حساب دمو** اجرا کنید.

→ منبع: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## چه کاری می‌کند

موجودی آغازین را ثبت می‌کند، سپس **همه** موقعیت‌های باز را به‌صورت بلادرنگ پایش می‌کند. اگر هر آستانه پیکربندی‌شده‌ای عبور شود، همه موقعیت‌ها را یکجا می‌بندد تا حساب را از افت سرمایه مهارگسیخته، مارجین کال و اهرم بیش‌ازحد محافظت کند. برخلاف ارکستریتورهای دیگر، نگاهی کل‌حساب دارد نه مدیریت یک استراتژی واحد.

## چگونه کار می‌کند

1. برای دمو 2 موقعیت تست (BUY + SELL، `0.01` lot) باز می‌کند.
2. موجودی اولیه حساب را ثبت می‌کند.
3. P&L همه موقعیت‌ها را از طریق `stream_position_profits()` استریم می‌کند.
4. هر ~10 ثانیه چاپ می‌کند: افت سرمایه فعلی، درصد P&L روزانه، سطح مارجین، تعداد موقعیت‌های باز، P&L کل.
5. **محافظت خودکار** — اگر هر محدودیتی نقض شود همه موقعیت‌ها را می‌بندد:
   - افت سرمایه > `max_drawdown_percent`؛
   - زیان روزانه > `max_daily_loss_percent`؛
   - سطح مارجین < `min_margin_level`؛
   - موقعیت‌های باز > `max_positions`.
6. هر نقض و بستن را لاگ می‌کند، سپس یک گزارش ریسک نهایی چاپ می‌کند. موقعیت‌های تست هنگام خروج پاک‌سازی می‌شوند.

## پارامترها

سازنده (constructor) یک `service` و یک `RiskLimits` اختیاری می‌گیرد:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

فیلدهای `RiskLimits`:

| فیلد | نوع | پیش‌فرض | معنا |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | اگر Equity این اندازه از موجودی آغازین افت کند همه را ببند. |
| `max_daily_loss_percent` | `float` | `5.0` | اگر زیان امروز از این فراتر رود همه را ببند. |
| `min_margin_level` | `float` | `150.0` | اگر سطح مارجین زیر این بیفتد همه را ببند (%). |
| `max_positions` | `int` | `10` | اگر موقعیت‌های باز از این فراتر روند همه را ببند. |
| `max_risk_per_trade_percent` | `float` | `2.0` | رزرو شده برای تعیین اندازه هر معامله در آینده. |

`await start(duration_minutes=3.0)` مانیتور را اجرا می‌کند. (ورودی منو رپر `run_risk_manager_example()` ماژول را فرا می‌خواند.)

## سناریوهای نمونه

- **افت سرمایه:** شروع 10,000$، سقف 10%. Equity → 8,900$ (−11%) → بستن هر 3 موقعیت.
- **زیان روزانه:** سقف 5% (500$). امروز −550$ (−5.5%) → بستن همه.
- **پیشگیری از مارجین کال:** سطح مارجین 140% < 150% → بستن برای آزادسازی مارجین.
- **محدودیت موقعیت:** 12 باز > 10 → بستن همه.

## اجرای آن

```bash
cd examples
python main.py risk          # یا: riskmanager، یا آیتم منوی [14]
```

## حداقل استفاده

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits در ماژول ارکستریتور قرار دارد (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # فضای بیشتر
        max_daily_loss_percent=3.0,  # سقف روزانه سختگیرانه‌تر
        min_margin_level=200.0,      # بافر مارجین بالاتر
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## متدهای API استفاده‌شده

- **MT5Service:** `stream_position_profits()` (اصلی)، `get_opened_orders()`، `get_account_summary()`، `close_order()` (بستن انبوه هنگام نقض، از طریق `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — فقط توسط هلپر دمو که موقعیت‌های تست را باز می‌کند استفاده می‌شود (خود ارکستریتور فقط `service` را می‌گیرد).

## نکات

- این یک محافظت کل‌حساب است — روی **هر** موقعیت باز عمل می‌کند، نه فقط آن‌هایی که خودش باز کرده (به‌جز پاک‌سازی دمو از معاملات تست خودش).
- آستانه‌ها در هر به‌روزرسانی استریم بررسی می‌شوند، بنابراین یک نقض یک بستن تقریباً فوری را فعال می‌کند.
- آن را در اجراگر خودتان با هر ارکستریتور دیگری جفت کنید تا یک تور ایمنی اضافه شود.

## همچنین ببینید

- [استراتژی‌ها — مرور کلی اصلی](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
