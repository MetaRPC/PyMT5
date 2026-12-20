# اولین پروژه شما در ۱۰ دقیقه (Python)

> **شروع سریع عملی** - یک اسکریپت کوچک و کامل PyMT5 بسازید: متصل شوید، یک نرخ بخوانید، با اندازه‌گیری ریسک معامله کنید و گزارش دهید.

---

## گام ۰: کلید API خود را به‌دست آورید

برای اتصال به نقاط پایانی MetaRPC (`mt5.mrpc.pro:443`)، کلید API خود را به‌دست آورید:

1. به‌رایگان در [https://mrpc.pro/signup](https://mrpc.pro/signup) ثبت‌نام کنید.
2. توکن API خود را در داشبورد خود در [https://mrpc.pro/my](https://mrpc.pro/my) تولید کنید.
3. توکن را دم‌دست نگه دارید — آن را از طریق متغیر محیطی `MRPC_API_KEY` تأمین کنید (یا مقدار تحت‌اللفظی `TRIAL` را برای نگاه اول بدون کلید ارسال کنید).

متغیر را پیش از اجرای اسکریپت در shell خود تنظیم کنید:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

همچنین به یک حساب **demo** از MT5 نیاز دارید (login / password / server، مثلاً `MetaQuotes-Demo`) — برای ساخت یکی [MT5 برای مبتدیان](MT5_For_Beginners.md) را ببینید.

---

## گام ۱: پروژه خود را راه‌اندازی کنید

SDK سه‌لایه (`MT5Account` → `MT5Service` → `MT5Sugar`) همراه با مخزن ارائه می‌شود، پس آن را کلون کنید و کلاینت سطح‌پایین را نصب کنید:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

`main.py` را در ریشه مخزن بسازید. هر فراخوانی ناهمگام است، پس کل اسکریپت درون `asyncio.run(...)` اجرا می‌شود.

---

## گام ۲: اتصال

PyMT5 در **سه لایه** سازمان یافته است که می‌توانید آزادانه با هم ترکیب کنید — `MT5Account` سطح‌پایین (gRPC خام)، `MT5Service` میان‌رده (اشیاء typed) و `MT5Sugar` سطح‌بالا (کمک‌کننده‌های تک‌خطی). این پروژه لایه دوست‌داشتنی **Sugar** را هدایت می‌کند که دو لایه دیگر را می‌پیچد:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # کلاینت سطح‌پایین را بساز (شناسه نشست به‌طور خودکار تولید و پیوست می‌شود).
    account = MT5Account(
        user=591129415,                  # login شما در MT5
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # آدرس gateway در MetaRPC
    )

    # آن را در Service + Sugar بپیچ، با یک نماد پیش‌فرض برای هر کمک‌کننده.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # با نام کارگزار/cluster متصل شو (از اعتبارنامه‌های بالا استفاده می‌کند).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("متصل شد؟", sugar.is_connected())
```

> ترجیح می‌دهید رازها را hard-code نکنید؟ `user` / `password` را از متغیرهای محیطی بخوانید، و کلید API خود را از طریق `MRPC_API_KEY` ارسال کنید (یا `TRIAL` برای یک تست سریع بدون کلید). [آغاز به کار → کلید API](GETTING_STARTED.md) را ببینید.

---

## گام ۳: به بازار نگاه کنید

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` یک `PriceInfo` با `.bid`، `.ask`، `.spread` (ask − bid، در واحد قیمت) و `.time` بازمی‌گرداند.

---

## گام ۴: معامله با اندازه‌گیری ریسک

بگذارید SDK موقعیت را برای شما اندازه‌گیری کند — ریسک ۱٪ از موجودی روی یک stop بیست‌پیپی، با یک هدف چهل‌پیپی:

```python
    # اندازه‌گیری یک معامله: ریسک ۱٪ از موجودی روی یک stop بیست‌پیپی.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # بررسی پیش‌از‌پرواز قبل از ارسال هر چیزی به کارگزار.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"نمی‌توان معامله کرد: {reason}")

    # BUY مارکت با SL/TP بیان‌شده به پیپ.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"باز شد #{ticket} با {lots} lots")
```

`can_open_position()` یک tuple به‌شکل `(can_open, reason)` بازمی‌گرداند؛ `buy_market_with_pips()` **ticket موقعیت** را بازمی‌گرداند.

---

## گام ۵: مدیریت و گزارش

```python
    print("موقعیت‌های باز:", await sugar.count_open_positions())
    print("P/L شناور:", await sugar.get_total_profit())

    # برای دمو مرتب کن — هر چیزی را که باز کردیم ببند.
    await sugar.close_all_positions()

    # خلاصه روزانه، مستقیماً از تاریخچه موقعیت‌ها.
    stats = await sugar.get_daily_stats()
    print(f"امروز: {stats.deals_count} معامله، خالص {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` بازمی‌گرداند چند موقعیت بست؛ `get_daily_stats()` یک `DailyStats` با `.deals_count`، `.profit`، `.volume`، `.commission` و `.swap` بازمی‌گرداند.

---

## گام ۶: آن را اجرا کنید

```bash
python main.py
```

باید پرچم اتصال، نرخ زنده، ticket باز‌شده و خلاصه روزانه را ببینید، مثلاً:

```
متصل شد؟ True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
باز شد #123456789 با 0.5 lots
موقعیت‌های باز: 1
P/L شناور: -0.17
امروز: 1 معامله، خالص -0.02
```

---

## 🚀 بعد کجا بروید

تبریک! شما یک حلقه کامل اتصال ← نرخ ← معامله ← گزارش ساختید. بعد:

- استریم قیمت‌های زنده → **[استریم gRPC](GRPC_STREAM_MANAGEMENT.md)**.
- حلقه‌های استراتژی → **[مرور کلی Strategies](../Strategies/Strategies.Master.Overview.md)**.
- هر کمک‌کننده → **[API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 متد + 7 ویژگی).
- API کامل ترمینال → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 متد).
