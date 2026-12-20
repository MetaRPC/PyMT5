# استراتژی‌ها — مرور کلی اصلی

> یک صفحه برای جهت‌گیری سریع: کدام ارکستریتورها همراه PyMT5 SDK ارائه می‌شوند، چگونه یکی را انتخاب کنید، چگونه آن را اجرا کنید، و لینک به مشخصات هر استراتژی.

---

!!! warning "صرفاً برای مقاصد آموزشی و نمایشی"
    هر ارکستریتور اینجا یک **نمونه نمایشی** است که API مربوط به PyMT5 را به نمایش می‌گذارد و به‌عنوان قالبی برای ساخت استراتژی‌های خودتان عمل می‌کند. این‌ها سیستم‌های معاملاتی آماده تولید **نیستند**: تحلیل بازار ساده‌سازی شده، کنترل‌های ریسک حداقلی است، و منطق اجرا پایه‌ای است (بدون مدیریت slippage، بدون تشخیص شرایط نامساعد).

    **فقط از حساب‌های دمو استفاده کنید.** پیش از هر اجرای زنده: هر خط را درک کنید، بک‌تست بگیرید، مدت طولانی روی دمو فوروارد-تست کنید، مدیریت ریسک واقعی اضافه کنید، و مانیتورینگ/هشداردهی اضافه کنید. معامله‌گری ریسک قابل‌توجهی برای زیان دارد؛ شما مسئول تصمیمات خودتان هستید.

---

## ارکستریتورها

هر پنج مورد در [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) قرار دارند و از منوی تعاملی (`examples/main.py`) اجرا می‌شوند.

| # | استراتژی | چه کاری می‌کند | بهترین برای | اجرا |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | stop-loss را پشت یک معامله برنده دنبال می‌کند؛ معاملات متوقف‌مانده/زیان‌ده را خودکار می‌بندد. | گذاشتن سود برای رشد ایمن | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | در سطوح حجم اضافه می‌کند — هرمی‌سازی یا میانگین‌گیری — زیر یک سقف حجمی. | افزایش تدریجی در یک حرکت | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | شبکه‌ای از سفارش‌های معلق که با پر شدن سطوح، آن‌ها را دوباره می‌کارد. | بازارهای رنج/نوسانی | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | نگهبان کل‌حساب؛ وقتی یک محدودیت نقض شود همه چیز را می‌بندد. | محافظت از حساب | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | تخصیص‌های چند-نمادی را در وزن‌های هدف نگه می‌دارد. | سبدهای چند-نمادی | `python main.py rebalancer` |

## بر اساس هدف یکی را انتخاب کنید

- **محافظت از یک معامله برنده باز** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **ساخت گام‌به‌گام یک موقعیت بزرگ‌تر** → [Position Scaler](Orchestrators/PositionScaler.md)
- **معامله خودکار یک محدوده افقی** → [Grid Trader](Orchestrators/GridTrader.md)
- **اعمال محدودیت‌های ریسک در سطح حساب** → [Risk Manager](Orchestrators/RiskManager.md)
- **نگه‌داشتن چند نماد با وزن‌های ثابت** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## چگونه یک ارکستریتور با SDK تطبیق می‌یابد

ارکستریتورها بر فراز API سه‌لایه قرار می‌گیرند — آن‌ها کلاس‌های ساده پایتون هستند که `MT5Service` و `MT5Sugar` را هدایت می‌کنند:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  حلقه async، استریم P&L موقعیت‌ها، تصمیم‌گیری، معامله
        ▼
MT5Sugar      هلپرهای سطح بالا  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    فاساد تایپ‌دار        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC سطح پایین
```

هر ارکستریتور **async** است، موقعیت‌ها را از طریق یک متد استریم (بیشتر `stream_position_profits()`) مانیتور می‌کند، و با `Ctrl+C` از طریق یک رویداد لغو (cancellation event) به‌صورت تمیز خاموش می‌شود. برای مدل استریم به [استریم gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) مراجعه کنید.

## الگوی اجرای مشترک

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) اتصال
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) پیکربندی + اجرای یک ارکستریتور
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) قطع اتصال
    await account.disconnect()

asyncio.run(main())
```

سریع‌ترین راه برای امتحان هر کدام، منو است:

```bash
cd examples
python main.py              # منوی تعاملی
python main.py trailing     # یا اجرای مستقیم یکی: trailing / scaler / grid / risk / rebalancer
```

## رفتار مشترک

- **ایمن برای دمو:** هر دمو موقعیت‌های تست کوچک خودش را باز می‌کند و هنگام خروج **فقط همان‌ها** را می‌بندد.
- **pips در برابر points:** اندازه pip برای هر نماد محاسبه می‌شود (روی نمادهای 3/5-رقمی، 1 pip = 10 points).
- **اجرای آزمایشی (dry run):** بیشتر ارکستریتورها `dry_run=True` را می‌پذیرند تا معاملات موردنظر را بدون دست‌زدن به حساب لاگ کنند.
- **توقف تمیز:** `Ctrl+C` استریم را لغو می‌کند و سفارش‌ها/موقعیت‌های معلق را پاک‌سازی می‌کند.

---

## مستندات مرتبط

- [MT5Account — مرور کلی اصلی](../MT5Account/MT5Account.Master.Overview.md) — API سطح پایین gRPC.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — متدهای رپر تایپ‌دار.
- [MT5Sugar — مرور کلی اصلی](../MT5Sugar/MT5Sugar.Master.Overview.md) — هلپرهای سطح بالا.
- [استریم gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — اشتراک‌ها و لغو.
- [همگام در برابر ناهمگام](../All_Guides/SYNC_VS_ASYNC.md) — الگوهای async.
- [سندباکس UserCode](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — استراتژی خودتان را بنویسید.

## پرش سریع

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
