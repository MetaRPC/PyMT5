# ارکستریتور متعادل‌ساز سبد (Portfolio Rebalancer)

> یک سبد چند-نمادی را در وزن‌های هدف آن نگه می‌دارد. اندازه موقعیت‌ها را از Equity حساب تعیین می‌کند، سهم هر نماد را پایش می‌کند، و هرگاه تخصیص‌ها از یک آستانه عبور کنند معامله می‌کند تا آن‌ها را بازگرداند.

!!! warning "فقط نمایشی — آماده تولید نیست"
    این ارکستریتور ایده استراتژی و فراخوانی‌های API پشت آن را نشان می‌دهد. یک استقرار واقعی به تعیین اندازه موقعیت مناسب، کنترل slippage، لاگ‌گیری، مانیتورینگ و تست گسترده نیاز دارد. آن را فقط روی یک **حساب دمو** اجرا کنید.

→ منبع: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## چه کاری می‌کند

یک تخصیص هدف را میان چند نماد حفظ می‌کند (مثلاً EURUSD 40% / GBPUSD 30% / USDJPY 30%). حجم درست هر هدف را از Equity فعلی محاسبه می‌کند، موقعیت‌ها را باز می‌کند، سپس سهم هر نماد از Equity را پایش می‌کند. وقتی یک نماد فراتر از `rebalance_threshold` منحرف شود، معامله می‌کند تا اهداف را بازگرداند.

## چگونه کار می‌کند

1. Equity حساب را می‌خواند و حجم هر نماد را از درصدهای هدف محاسبه می‌کند.
   *(مثلاً Equity 9,600$ → EURUSD 40% ≈ 0.64 lot، GBPUSD 30% ≈ 0.48 lot)*
2. موقعیت‌های سبد را باز می‌کند (یکی به ازای هر هدف).
3. P&L را از طریق `stream_position_profits()` استریم می‌کند و سهم فعلی هر نماد را دوباره محاسبه می‌کند.
4. وقتی انحراف هر نمادی از `rebalance_threshold` فراتر رود، یک بازمتعادل‌سازی را فعال می‌کند — کاهش نمادهای پُروزن، افزودن به نمادهای کم‌وزن.
5. برای `duration_minutes` اجرا می‌شود، سپس هنگام خروج همه موقعیت‌های سبد را می‌بندد.

## پارامترها

| پارامتر | نوع | پیش‌فرض | معنا |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | استریم و نرخ‌ها. |
| `sugar` | `MT5Sugar` | — | اطلاعات حساب، موقعیت‌ها، اطلاعات نماد، باز/بسته کردن. |
| `targets` | `list[PortfolioTarget]` | — | تخصیص هدف (پایین را ببینید). |
| `rebalance_threshold` | `float` | `5.0` | حداقل درصد انحرافی که یک بازمتعادل‌سازی را فعال می‌کند. |
| `check_interval_ms` | `int` | `5000` | هر چند وقت یک‌بار تخصیص دوباره بررسی شود (ms). |
| `dry_run` | `bool` | `False` | لاگ بازمتعادل‌سازی‌ها بدون اجرا. |

فیلدهای `PortfolioTarget`: `symbol: str`، `target_percent: float` (0–100)، `direction: str` (`"BUY"` یا `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` حلقه را اجرا می‌کند.

## سناریوی نمونه

هدف EURUSD 40% / GBPUSD 30% / USDJPY 30%. پس از حرکت قیمت: EURUSD به 50% منحرف می‌شود (+10%)، GBPUSD و USDJPY هر کدام به 25% (−5%). بازمتعادل‌سازی → کاهش EURUSD، افزودن به GBPUSD و USDJPY → بازگشت به 40/30/30.

## اجرای آن

```bash
cd examples
python main.py rebalancer    # یا: portfolio، یا آیتم منوی [15]
```

## حداقل استفاده

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget در ماژول ارکستریتور قرار دارد (15_portfolio_rebalancer.py)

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

## متدهای API استفاده‌شده

- **MT5Service:** `stream_position_profits()`، `get_symbol_tick()`، `close_order()` (بستن موقعیت‌ها از طریق `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`، `get_open_positions()`، `buy_market()` / `sell_market()`.

## نکات

- حجم‌ها از Equity و درصدهای هدف محاسبه می‌شوند، بنابراین موقعیت‌های دمو می‌توانند نسبتاً بزرگ باشند (اغلب هر کدام 0.5–1.0 lot)؛ یک سقف ایمنی 5.0 lots اعمال می‌شود.
- دمو **سازگار با دمو** است: از یک برآورد ساده مارجین (≈ 6,000$ به‌ازای هر lot) استفاده می‌کند و از `order_check()` / `order_calc_margin()` صرف‌نظر می‌کند.
- همه موقعیت‌های سبد هنگام پایان اجرا به‌صورت خودکار بسته می‌شوند.

## همچنین ببینید

- [استراتژی‌ها — مرور کلی اصلی](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
