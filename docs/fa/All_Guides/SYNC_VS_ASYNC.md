# Async در PyMT5 (و چگونه خودتان sync شوید)

> **PyMT5 فقط async است.** هر متد روی `MT5Account`، `MT5Service` و `MT5Sugar` یک coroutine است که آن را `await` می‌کنید — هیچ نوع همگام (synchronous) وجود ندارد. این صفحه توضیح می‌دهد *چرا*، و نشان می‌دهد چگونه اگر پروژه شما به یک رابط همگام نیاز دارد، خودتان API ناهمگام را در آن بپیچید.

---

## چرا async؟

SDK از طریق **gRPC** با ترمینال صحبت می‌کند و حجم کار تقریباً به‌طور کامل انتظار روی شبکه است. `asyncio` با این شکل جور درمی‌آید:

- **استریم پیوسته است.** تیک‌ها، رویدادهای معامله و به‌روزرسانی‌های سود موقعیت به‌صورت یک استریم بی‌پایان می‌رسند. یک async generator (`async for`) به یک thread واحد اجازه می‌دهد آن استریم را مدیریت کند و بین رویدادها پاسخگو بماند — یک فراخوانی مسدودکننده به‌ازای هر به‌روزرسانی برنامه را منجمد می‌کند.
- **فراخوانی‌های زیادی هم‌پوشانی دارند.** نرخ‌ها، سفارش‌ها و خواندن حساب در چندین نماد می‌توانند با `asyncio.gather` به‌طور هم‌زمان صادر شوند به‌جای یکی‌پس‌از‌دیگری، پس رفت‌و‌برگشت‌های آن‌ها هم‌پوشانی می‌کنند.
- **بدون یک thread به‌ازای هر اتصال.** یک event loop واحد هزاران فراخوانی در جریان را بدون استخر thread مالتی‌پلکس می‌کند، که همان چیزی است که برای یک ربات یا سرویس می‌خواهید.
- **با transport جور درمی‌آید.** SDK روی `grpc.aio` (gRPC ناهمگام) ساخته شده، پس یک مدل اجرای واحد و یکدست از بالا تا پایین وجود دارد.

پس SDK به یک مدل — async — متعهد می‌شود به‌جای ارائه دو API موازی.

```python
summary = await service.get_account_summary()   # ✅ آن را await کنید
summary = service.get_account_summary()          # ❌ این یک شیء coroutine است، نه داده
```

### اجرای async از یک اسکریپت معمولی

نیازی به فریم‌ورک ندارید — coroutine ورودی خود را در `asyncio.run(...)` بپیچید:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"موجودی: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

در Jupyter loop از قبل در حال اجراست، پس مستقیماً در یک سلول `await` می‌کنید.

---

## ساخت یک رپر همگام به‌دست خودتان

گاهی *مجبورید* از کد همگام فراخوانی کنید — یک کد قدیمی، یک فریم‌ورک وب همگام، یک اسکریپت ساده REPL، یا کتابخانه‌ای که باید یک API مسدودکننده عرضه کند. می‌توانید PyMT5 را خودتان بپیچید؛ SDK جلوی شما را نمی‌گیرد.

### ⚠️ چرا صرفاً `asyncio.run()` به‌ازای هر فراخوانی نه

`asyncio.run()` هر بار یک **event loop جدید** می‌سازد و پس از آن آن را می‌بندد. کانال gRPC در SDK به loopی که روی آن ساخته شده گره خورده است، پس **نمی‌توانید** تحت یک `asyncio.run()` متصل شوید و سپس همان `account` را تحت یک `asyncio.run()` بعدی دوباره استفاده کنید — فراخوانی دوم روی یک loop متفاوت اجرا می‌شود و کانال می‌شکند.

بنابراین `asyncio.run()` فقط برای یک coroutine **تنها و خودبسنده** مناسب است که متصل می‌شود، کار می‌کند و همه را در یک رفت قطع می‌کند:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # اتصال + خواندن + قطع، یک‌باره

balance = get_balance_once()
```

### ✅ الگوی قابل‌استفاده مجدد: یک loop پایدار در یک thread پس‌زمینه

برای اینکه یک‌بار متصل شوید و سپس **بسیاری** فراخوانی همگام انجام دهید، یک event loop واحد را در یک daemon thread اجرا کنید و coroutineها را با `run_coroutine_threadsafe` به آن ارسال کنید. همه‌چیز — از جمله اتصال — روی همان یک loop اجرا می‌شود، پس کانال معتبر می‌ماند:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """هدایت API ناهمگام PyMT5 از کد همگام از طریق یک loop پس‌زمینه واحد."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """یک coroutine را به loop پس‌زمینه ارسال کن و برای نتیجه‌اش مسدود شو."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- استفاده: همگام به‌نظر می‌رسد، SDK زیر آن async می‌ماند ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # اتصال روی loop پس‌زمینه
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # فراخوانی مسدودکننده
print(f"موجودی: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # یک فراخوانی مسدودکننده دیگر
print(f"باز شد #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

هر `mt5.run(...)` تا پایان coroutine مسدود می‌شود و مقدارش را بازمی‌گرداند (یا استثنایش را دوباره پرتاب می‌کند)، پس بقیه کد شما می‌تواند همگام ساده باشد.

### چه زمانی ارزشش را دارد — و چه زمانی ندارد

- **ارزشش را دارد:** یک اسکریپت یک‌باره، کد چسب درون یک برنامه همگام، یا عرضه یک کمک‌کننده مسدودکننده کوچک به همکارانی که از `asyncio` استفاده نمی‌کنند.
- **برای استریم از آن صرف‌نظر کنید.** استریم‌ها generatorهای `async for` هستند؛ عبور دادن اجباری آن‌ها از یک facade همگام به‌معنای مسدود کردن فراخواننده در هر رویداد است، که هدف را از بین می‌برد. استریم‌ها را در کد async مصرف کنید.
- **برای هم‌زمانی حساس به کارایی از آن صرف‌نظر کنید.** برد async هم‌پوشانی فراخوانی‌هاست؛ یک رپر همگام دوباره آن‌ها را سریالی می‌کند. اگر به توان عملیاتی نیاز دارید، async بنویسید.

---

## خلاصه

- SDK **فقط async است** — همه‌چیز را `await` کنید؛ هیچ متد sync برای فراخوانی وجود ندارد.
- آن را از یک اسکریپت با **`asyncio.run(main())`** اجرا کنید؛ درون یک برنامه async یا Jupyter مستقیماً `await` کنید.
- به یک رابط مسدودکننده نیاز دارید؟ خودتان بسازید: `asyncio.run()` برای یک فراخوانی تنها و خودبسنده، یا یک **رپر loop پس‌زمینه پایدار** (`run_coroutine_threadsafe`) تا یک‌بار متصل شوید و بسیاری فراخوانی sync انجام دهید.
- **کار استریم و هم‌زمانی بالا را در async نگه دارید** — مدل برای همین است.

## همچنین ببینید

- [آغاز به کار](GETTING_STARTED.md) — نصب و اولین اتصال.
- [استریم gRPC](GRPC_STREAM_MANAGEMENT.md) — اشتراک‌ها، لغو، اتصال مجدد.
- [اولین پروژه شما](Your_First_Project.md) — یک اسکریپت کامل قابل‌اجرا.
