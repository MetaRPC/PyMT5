# ارکستریتور معامله‌گری Grid

> شبکه‌ای از سفارش‌های معلق stop را در گام‌های قیمتی ثابت پیرامون قیمت فعلی قرار می‌دهد، سپس هرگاه سفارش یک سطح فعال و بسته شود آن سطح را دوباره می‌کارد — شبکه را برای تمام مدت اجرا دست‌نخورده نگه می‌دارد.

!!! warning "فقط نمایشی — آماده تولید نیست"
    این ارکستریتور ایده استراتژی و فراخوانی‌های API پشت آن را نشان می‌دهد. یک استقرار واقعی به تعیین اندازه موقعیت مناسب، کنترل slippage، لاگ‌گیری، مانیتورینگ و تست گسترده نیاز دارد. آن را فقط روی یک **حساب دمو** اجرا کنید.

→ منبع: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## چه کاری می‌کند

شبکه‌ای از سفارش‌های معلق را در یک گام pip ثابت بالاتر و پایین‌تر از یک قیمت مرکزی می‌سازد، هر کدام با یک take-profit که روی سطح بعدی تنظیم شده است. هنگامی که سفارش‌های فعال‌شده در TP خود بسته می‌شوند، یک سفارش تازه دوباره در همان سطح قرار می‌دهد تا شبکه به کار ادامه دهد — ایده‌آل برای بازارهای رنج و نوسانی.

## چگونه کار می‌کند

1. قیمت فعلی را می‌خواند و سطوح شبکه را پیرامون آن (مرکز) محاسبه می‌کند.
2. سفارش‌های معلق را قرار می‌دهد — `BUY_STOP` در بالا و `SELL_STOP` در پایین برای یک شبکه هجینگ.
3. تیکت‌های سفارش/موقعیت را از طریق `stream_opened_tickets()` پایش می‌کند.
4. وقتی سفارش یک سطح فعال و با TP بسته می‌شود، یک سفارش جدید دوباره در همان سطح قرار می‌دهد.
5. ساختار را برای `duration_minutes` حفظ می‌کند، سپس هنگام خاموش‌شدن همه سفارش‌های معلق را لغو می‌کند.

### دو حالت

- **هجینگ** (دوطرفه): `BUY_STOP` در بالا + `SELL_STOP` در پایین — از نوسانات در هر دو جهت سود می‌برد.
- **جهت‌دار** (یک‌طرفه): فقط `BUY_STOP` یا فقط `SELL_STOP` — یک روند مشخص را دنبال می‌کند، فعالیت کمتر.

## پارامترها

| پارامتر | نوع | پیش‌فرض | معنا |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | قرار دادن سفارش، استریم تیکت، نرخ‌ها. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` برای point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` یا `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | فاصله بین سطوح. |
| `levels_above` | `int` | `3` | تعداد سطوح بالای مرکز. |
| `levels_below` | `int` | `3` | تعداد سطوح پایین مرکز. |
| `volume_per_level` | `float` | `0.01` | حجم هر سفارش. |
| `take_profit_pips` | `float \| None` | `None` | فاصله TP (`None` → استفاده از `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | بازه پایش (ms). |
| `dry_run` | `bool` | `False` | شبیه‌سازی بدون قرار دادن سفارش واقعی. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` حلقه را اجرا می‌کند.

## نمونه شبکه

EURUSD، مرکز 1.2000، گام 20 pips، 3 بالا / 3 پایین (هجینگ):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

وقتی BUY در 1.2020 فعال و در TP خود (1.2040) بسته می‌شود، یک `BUY_STOP` جدید دوباره در 1.2020 قرار می‌گیرد.

## اجرای آن

```bash
cd examples
python main.py grid          # یا: gridtrading، یا آیتم منوی [13]
```

## حداقل استفاده

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType در ماژول ارکستریتور قرار دارد (13_grid_trader.py)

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

## متدهای API استفاده‌شده

- **MT5Service:** `stream_opened_tickets()` (اصلی، پایش)، `place_order()`، `close_order()`، `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`، `get_balance()`، `get_price_info()`.

## نکات

- در بازارهای **رنج** بهترین عملکرد را دارد؛ یک روند قوی یک‌طرفه مدام به stopها در سمت اشتباه برخورد می‌کند (در آن صورت از `DIRECTIONAL` استفاده کنید).
- از `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` با `OrderSendRequest` استفاده می‌کند؛ سفارش‌های معلق از طریق `close_order()` لغو می‌شوند.
- ردیابی تیکت **مبتنی بر پایش** است (`stream_opened_tickets()`)، نه `stream_trade_updates()` مبتنی بر رویداد.
- خاموش‌شدن تمیز هر سفارش معلقی را که شبکه ایجاد کرده لغو می‌کند.

## همچنین ببینید

- [استراتژی‌ها — مرور کلی اصلی](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [استریم gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
