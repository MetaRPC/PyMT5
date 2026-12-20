# واژه‌نامه PyMT5

> اصطلاحات و مفاهیم خاص پروژه. این واژه‌نامه معماری PyMT5، اجزا و اصطلاحات اتوماسیون معاملات را که در سراسر کدبیس استفاده می‌شوند پوشش می‌دهد.

---

## 🏗️ اصطلاحات معماری

### معماری سه‌لایه

الگوی طراحی اصلی PyMT5 با سه سطح انتزاع:

- **لایه 1 (MT5Account):** ارتباط gRPC سطح‌پایین با ترمینال MT5
- **لایه 2 (MT5Service):** متدهای رپر با dataclassها و تایپ‌های Python
- **لایه 3 (MT5Sugar):** متدهای راحتی سطح‌بالا با الگوهای آماده

---

### MT5Account

**🔹 لایه 1 - API سطح‌پایین**

لایه پایه که دسترسی مستقیم به ترمینال MT5 را از طریق پروتکل gRPC فراهم می‌کند.

**ویژگی‌های کلیدی:**

- فراخوانی‌های خام gRPC به ترمینال MT5
- تاب‌آوری اتصال داخلی با اتصال مجدد خودکار
- کار با objectهای Request/Response پروتوباف
- کنترل کامل، حداکثر پیچیدگی
- **۴۳ متد async** که همه عملیات MT5 را پوشش می‌دهد
- بازگرداندن objectهای Data پروتوباف
- اتصال مجدد خودکار با backoff نمایی
- مدیریت session با ردیابی UUID

**چه زمانی استفاده شود:** کاربران پیشرفته‌ای که به کنترل دانه‌ریز نیاز دارند، یکپارچه‌سازی‌های سفارشی، ساخت رپرهای سفارشی.

**محل:** `package/MetaRpcMT5/mt5_account.py` (~1900 خط) — کلاسی که توسط `MetaRpcMT5` export می‌شود

**مستندات:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 لایه 2 - API رپرها**

لایه میانی که امضاهای متد ساده‌شده بدون پیچیدگی proto را فراهم می‌کند.

**ویژگی‌های کلیدی:**

- بازگرداندن تایپ‌های تمیز Python (float, int, str, datetime)
- باز کردن خودکار رپرهای .data پروتوباف
- تبدیل Timestamp به objectهای datetime
- تبدیل تایپ (proto به اولیه‌ها/dataclassهای Python)
- نام‌های متد ساده‌شده
- بدون نرمال‌سازی خودکار (شما دقت را کنترل می‌کنید)
- **۳۷ متد** برای سناریوهای رایج
- هدف اصلی: لایه میان‌افزار معماری برای MT5Sugar

**توزیع ارزش:**

- ✅ **۱۱ متد با ارزش HIGH/VERY HIGH** - تجمیع چند فراخوانی RPC، باز کردن پیچیده پروتوباف، تبدیل‌های datetime

- ⚪ **۲۵ متد با ارزش NONE/LOW** - عبور مستقیم یا استخراج ساده تک‌فیلدی

**چه زمانی استفاده شود:** ساخت استراتژی‌های سفارشی که به کنترل بیشتر از Sugar اما پیچیدگی کمتر از MT5Account نیاز دارند.

**محل:** `src/pymt5/mt5_service.py` (بیش از 1200 خط)

**مستندات:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 لایه 3 - API راحتی**

API سطح‌بالا برای عملیات معاملاتی رایج.

**ویژگی‌های کلیدی:**

- پراپرتی‌ها برای دسترسی فوری (`await sugar.balance`)
- پشتیبانی از context manager (`async with MT5Sugar(service) as sugar`)
- Enumها به‌جای اعداد جادویی (`Period.TODAY`, `OrderType.BUY`)
- متدهای یکپارچه با پیش‌فرض‌های هوشمند
- عملیات تک‌خطی
- راهنمایی تایپ در همه‌جا
- ساده‌ترین API، مدیریت حالت‌های لبه‌ای
- **بهترین نقطه شروع** برای ۹۵٪ موارد استفاده
- **۶۲ متد + ۷ پراپرتی = ۶۹ در مجموع**

**ویژگی‌های کلیدی:**

- `buy_market(symbol, volume)` - یک خط برای باز کردن یک موقعیت
- `calculate_position_size(symbol, risk_percent, sl_pips)` - محاسبه خودکار حجم بر اساس ریسک
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - باز کردن با SL/TP بر حسب pips
- `get_balance()`, `get_equity()` - متدهای async برای اطلاعات حساب
- `close_all_positions()` - خروج اضطراری

**چه زمانی استفاده شود:** توسعه سریع، نمونه‌سازی، استراتژی‌های ساده، اسکریپت‌های سریع.

**محل:** `src/pymt5/mt5_sugar.py` (بیش از 2100 خط)

**مستندات:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 مفاهیم خاص Python

### الگوی Async/Await
مدل برنامه‌نویسی ناهمگام داخلی Python.

**همه متدها در PyMT5 از نوع async هستند:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # ساخت و اتصال
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # برای همه عملیات async باید از 'await' استفاده کرد
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# اجرای تابع async
asyncio.run(main())
```

**چرا async؟**

- I/O غیرمسدودکننده برای فراخوانی‌های gRPC
- عملکرد بهتر برای عملیات متعدد
- می‌تواند داده استریمی را به‌طور کارآمد مدیریت کند
- الگوی استاندارد Python برای عملیات شبکه

**مستندات:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclassها
کانتینرهای داده ساختارمند Python.

**MT5Service از dataclassها برای ساختارهای داده تمیز استفاده می‌کند:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # شماره لاگین حساب
    balance: float                                  # موجودی حساب
    equity: float                                   # Equity (موجودی + P&L شناور)
    user_name: str                                  # نام مشتری
    leverage: int                                   # اهرم حساب (مثلاً 100)
    trade_mode: Any                                 # حالت معامله (دمو/واقعی/مسابقه)
    company_name: str                               # نام شرکت کارگزار
    currency: str                                   # ارز واریز
    server_time: Optional[datetime]                 # زمان سرور
    utc_timezone_shift_minutes: int                 # اختلاف منطقه زمانی UTC
    credit: float                                   # تسهیلات اعتبار
    margin: float                                   # مارجین استفاده‌شده
    free_margin: float                              # مارجین آزاد
    margin_level: float                             # سطح مارجین ٪
    profit: float                                   # P&L شناور

# استفاده
summary = await service.get_account_summary()
print(f"موجودی: {summary.balance}")  # دسترسی تمیز به صفت
print(f"زمان: {summary.server_time}")  # از قبل object از نوع datetime
```

**مزایا:**

- راهنمایی تایپ برای تکمیل خودکار IDE
- دسترسی تمیز به صفت (بدون کلیدهای dict)
- __repr__ و __eq__ خودکار
- تغییرناپذیر با frozen=True

---

### مولدهای Async
روش Python برای استریم داده به‌صورت ناهمگام.

**متدهای استریم مولدهای async بازمی‌گردانند:**
```python
# استریم یک مولد async بازمی‌گرداند
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"زمان: {tick.time}")

    # هر زمان می‌توان break کرد
    if some_condition:
        break

# پاکسازی خودکار هنگام خروج از حلقه
```

**قوانین حیاتی:**

- برای مصرف داده از `async for` استفاده کنید
- مولد هنگام break خودکار متوقف می‌شود
- نیازی به پاکسازی دستی نیست
- می‌توان از `async with` برای استریم محدوده‌دار استفاده کرد

**مثال با تایم‌اوت:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("تایم‌اوت پردازش")
```

---

### ➕ پراپرتی‌ها
صفت‌های محاسبه‌شده Python که مانند فیلدهای ساده به نظر می‌رسند.

**MT5Sugar از پراپرتی‌ها برای دسترسی فوری استفاده می‌کند:**

```python
# پراپرتی‌ها - نیازی به پرانتز نیست!
balance = await sugar.balance       # نه sugar.get_balance()
equity = await sugar.equity         # نه sugar.get_equity()
margin = await sugar.margin         # نه sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# همه پراپرتی‌های async هستند
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**مزایا:**

- سینتکس تمیزتر
- شبیه دسترسی به صفت به نظر می‌رسد
- همچنان در پشت‌صحنه async است
- بهتر برای اسکریپت‌های سریع

---

### Context Managerها
الگوی Python برای پاکسازی خودکار resource.

**MT5Sugar از async with پشتیبانی می‌کند:**
```python
# ساخت استک کامل
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# استفاده از sugar با context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# پاکسازی پس از اتمام
await account.disconnect()
```

**چرا context managerها؟**

- ساختار کد تمیزتر
- الگوی استاندارد Python
- استفاده محدوده‌دار از resource

**مهم: پاکسازی دستی لازم است**

پس از اتمام `await account.disconnect()` را فراخوانی کنید. این کار اتصال پایدار gRPC (`account.channel`) را می‌بندد و resourceها را آزاد می‌کند:

- بستن اتصال پایدار gRPC
- آزاد کردن resourceهای شبکه
- جلوگیری از نشت اتصال
- اجتناب از errorهای DEADLINE_EXCEEDED هنگام خروج

بدون `disconnect()`، اتصال باز می‌ماند و ممکن است باعث نشت resource یا errorها هنگام خاموش شدن برنامه شود.

**الگوی توصیه‌شده با پاکسازی صحیح:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # اینجا کار کنید
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # همیشه پاکسازی کنید
```

---

## 📦 مفاهیم فنی

### نرمال‌سازی خودکار
تنظیم خودکار پارامترهای معاملاتی مطابق الزامات کارگزار.

**چه چیزهایی نرمال‌سازی می‌شوند:**

- **حجم‌ها:** گرد شده به گام حجم کارگزار (مثلاً 0.01 lot)
- **نرخ‌ها:** گرد شده به tick size/digits نماد (مثلاً 5 رقم اعشار برای EURUSD)
- **Stop Loss / Take Profit:** تنظیم شده به دقت نماد

**کجا:** خود ترمینال MT5 نرمال‌سازی را مدیریت می‌کند (هم MT5Service و هم MT5Sugar بهره می‌برند)

**مثال:**
```python
# شما پاس می‌دهید: volume=0.0234
# ترمینال نرمال‌سازی می‌کند به: volume=0.02 (اگر گام کارگزار 0.01 باشد)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**نرمال‌سازی دستی در صورت نیاز:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت گام حجم
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# گرد کردن به گام
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# نتیجه: 0.02

# دریافت digits نماد برای نرمال‌سازی نرخ
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# گرد کردن نرخ به digits
price = 1.09876543
normalized_price = round(price, digits)
# نتیجه: 1.09877 (برای کارگزار 5-رقمی)
```

---

### محاسبه حجم مبتنی بر ریسک

محاسبه اندازه موقعیت بر اساس ریسک دلاری به‌جای اندازه lot ثابت.

**فرمول:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**پارامترها:**

- `risk_amount` - مقدار دلاری که حاضرید ریسک کنید (مثلاً $50)
- `stop_loss_pips` - فاصله تا SL بر حسب pips (مثلاً 20 pips)
- نتیجه: اندازه lot که دقیقاً $50 ریسک می‌کند اگر SL فعال شود

**متدها (MT5Sugar):**

```python
# محاسبه حجم برای ریسک مشخص
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# ریسک 2% با SL برابر 50 pip

# خرید با محاسبه مبتنی بر ریسک
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**مورد استفاده:** مدیریت ریسک یکنواخت در تمام معاملات.

---

### Points در برابر Pips
**Point:** کوچک‌ترین حرکت نرخ برای یک نماد (1 tick).

**Pip:** واحد سنتی فارکس (0.0001 برای اکثر جفت‌ها).

**رابطه:**

- **کارگزاران 5-رقمی:** 1 pip = 10 points (EURUSD: از 1.10000 تا 1.10010 = 1 pip)
- **کارگزاران 3-رقمی:** 1 pip = 1 point (USDJPY: از 110.00 تا 110.01 = 1 pip)

**در PyMT5:** همه APIها برای یکنواختی از **points** استفاده می‌کنند.

**تبدیل:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت اندازه point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 برای کارگزار 5-رقمی

# تبدیل pips به points
pips = 20
points = pips * 10  # برای جفت‌های 5-رقمی
```

**چرا points؟** جهانی در تمام ابزارها (فارکس، فلزات، شاخص‌ها، کریپتو).

---

### متدهای مبتنی بر Pip
متدهای راحتی که برای معامله‌گران فارکس به‌جای points با pips کار می‌کنند.

**متدها (MT5Sugar):**

```python
# سفارش‌های بازار با SL/TP بر حسب pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# یا از نام مستعار استفاده کنید:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# یا از نام مستعار استفاده کنید:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# سفارش‌های معلق با SL/TP بر حسب pips (نیازمند نرخ مطلق)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**مزایا:**

- SL/TP مشخص‌شده بر حسب pips (آشنا برای معامله‌گران فارکس)
- تبدیل خودکار به نرخ‌ها
- errorهای کمتر نسبت به محاسبات دستی

---

### Trailing Stop

Stop Loss پویا که نرخ را در جهت سود دنبال می‌کند.

**چگونه کار می‌کند:**

1. موقعیت با SL اولیه باز می‌شود
2. وقتی سود به آستانه می‌رسد (مثلاً +40 pips)
3. SL به نقطه سربه‌سر یا بهتر منتقل می‌شود
4. SL به دنبال کردن نرخ در فاصله ثابت ادامه می‌دهد
5. با حرکت مطلوب نرخ، سود را قفل می‌کند

**مثال پیاده‌سازی:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # دریافت موقعیت برای بررسی سود
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # دلار
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # برای 5-رقمی

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # فقط SL را بالا ببر (برای موقعیت BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**مورد استفاده:** قفل کردن سود در بازارهای روندی.

---

### Hedging
باز کردن موقعیت مخالف برای قفل کردن سطح جاری سود/زیان.

**چگونه کار می‌کند:**

1. موقعیت اصلی باز است (مثلاً BUY EURUSD 0.1 lot)
2. نرخ خلاف شما حرکت می‌کند (-50 pips)
3. hedge فعال می‌شود: SELL EURUSD 0.1 lot
4. موقعیت خالص = 0 (زیان در -50 pips قفل شد)

**هدف:**

- قفل کردن زیان به‌جای بستن در stop-loss
- محافظت از موقعیت در زمان نوسان/اخبار
- انتظار برای فرصت بهتر خروج

**پیاده‌سازی:**
```python
# موقعیت اصلی
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... نرخ خلاف شما حرکت می‌کند ...

# hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# موقعیت خالص = 0، زیان قفل شد
```

**هشدار:** همه کارگزاران/مقررات hedging را مجاز نمی‌دانند. کارگزاران آمریکایی معمولاً از hedging پشتیبانی نمی‌کنند.

---

### سفارش معلق
سفارشی که وقتی نرخ به سطح مشخص می‌رسد خودکار اجرا می‌شود.

**انواع:**

- **BUY LIMIT:** خرید در نرخ پایین‌تر از جاری (انتظار پولبک، سپس بالا)
- **SELL LIMIT:** فروش در نرخ بالاتر از جاری (انتظار رالی، سپس پایین)
- **BUY STOP:** خرید در نرخ بالاتر از جاری (شکست به بالا)
- **SELL STOP:** فروش در نرخ پایین‌تر از جاری (شکست به پایین)

**متدها (MT5Sugar):**

```python
# buy limit بدون SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# buy limit با SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# sell stop بدون SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# sell stop با SL/TP (بدون متد اختصاصی، از sell_stop + modify استفاده کنید)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 اصطلاحات gRPC و پروتکل

### gRPC

فریم‌ورک RPC (فراخوانی رویه راه دور) با عملکرد بالا که از HTTP/2 استفاده می‌کند.

**در PyMT5:**

- لایه MT5Account درخواست‌های gRPC را به ترمینال MT5 می‌فرستد
- ترمینال سرور gRPC را اجرا می‌کند (پیکربندی‌شده از طریق gateway)
- الگوی Request/Response برای همه عملیات
- Async/await برای فراخوانی‌های غیرمسدودکننده

**راه‌اندازی اتصال:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**مستندات:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - فرمت سریال‌سازی داده مستقل از زبان گوگل.

**در PyMT5:**

- همه متدهای MT5Account از Request/Response پروتوباف استفاده می‌کنند
- تولیدشده از فایل‌های .proto
- سریال‌سازی باینری کارآمد
- ساختارهای پیام تایپ-ایمن

**مثال:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# سطح MT5Account - از قبل response پروتوباف را داخلی باز می‌کند
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# بازمی‌گرداند: float (مثلاً 10000.0)
# نکته: متد داخلی res.data.requested_value را پیش از بازگشت استخراج می‌کند

# سطح MT5Service - همان نتیجه، فقط نام متد متفاوت
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# بازمی‌گرداند: float (مثلاً 10000.0)
```

**هم MT5Account و هم MT5Service تایپ‌های تمیز Python (float, int, str) بازمی‌گردانند، نه objectهای پروتوباف.**

---

### ℹ️ کدهای بازگشتی

کدهای بازگشتی پروتوباف که موفقیت/شکست عملیات را نشان می‌دهند.

**کدهای رایج:**

- **10009** = موفقیت (TRADE_RETCODE_DONE)
- **10008** = سفارش معلق ثبت شد (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = درخواست رد شد
- **10013** = درخواست نامعتبر
- **10014** = حجم نامعتبر
- **10015** = نرخ نامعتبر
- **10016** = stopهای نامعتبر
- **10018** = بازار بسته است
- **10019** = پول کافی نیست
- **10031** = عدم اتصال به سرور معاملات

**همیشه returned_code را در عملیات معاملاتی بررسی کنید.**

**مثال:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"معامله موفق! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("پول کافی نیست")
else:
    print(f"معامله ناموفق: کد {result.returned_code}")
```

**مستندات:** [مرجع کدهای بازگشتی](RETURN_CODES_REFERENCE.md)

---

### 📡 الگوی استریم
استریم‌های داده بلادرنگ با استفاده از مولدهای async.

**متدهای استریم:**
```python
# استریم داده tick
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # پاکسازی خودکار

# استریم رویدادهای معامله
async for trade_data in account.on_trade():
    print(f"نوع: {trade_data.type}")
    if trade_data.event_data:
        print(f"سفارش‌های جدید: {len(trade_data.event_data.new_orders)}")

# استریم سود موقعیت (هر 500ms یک‌بار poll)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**قوانین حیاتی:**

- برای مصرف استریم از `async for` استفاده کنید
- برای توقف استریم break کنید (پاکسازی خودکار)
- نیازی به پاکسازی دستی نیست
- می‌توان برای محدودیت زمانی از asyncio.timeout استفاده کرد (Python 3.11+)

**با تایم‌اوت:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # حداکثر 60 ثانیه
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 و قبل‌تر - به‌جای آن از asyncio.wait_for استفاده کنید
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**مستندات:** [مدیریت استریم gRPC](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ اصطلاحات معاملاتی

### اصطلاحات معاملاتی پایه

مفاهیم اصلی معاملاتی که هر معامله‌گر باید پیش از کار با MT5 درک کند.

| اصطلاح | توضیح | مثال / جزئیات |
|------|-------------|-------------------|
| **Bid** | نرخی که کارگزار با آن از شما **می‌خرد** (شما با Bid **می‌فروشید**) | EURUSD Bid: 1.10000 |
| **Ask** | نرخی که کارگزار با آن به شما **می‌فروشد** (شما با Ask **می‌خرید**) | EURUSD Ask: 1.10002 |
| **Spread** | تفاوت بین Ask و Bid (کمیسیون کارگزار) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Long / Buy** | باز کردن یک موقعیت BUY (سود وقتی نرخ بالا می‌رود) | خرید EURUSD در 1.10000، بستن در 1.10050 = +50 pips سود |
| **Short / Sell** | باز کردن یک موقعیت SELL (سود وقتی نرخ پایین می‌رود) | فروش EURUSD در 1.10000، بستن در 1.09950 = +50 pips سود |
| **موقعیت** | معامله باز (BUY یا SELL) که می‌تواند به سود یا زیان منجر شود | BUY 0.1 lot EURUSD در 1.10000 (در حال حاضر در سود +$50) |
| **سفارش** | دستور باز کردن یک موقعیت | سفارش بازار (فوری)، سفارش معلق (در نرخ مشخص) |
| **سفارش بازار** | سفارشی که فوراً با نرخ جاری اجرا می‌شود | BUY EURUSD با نرخ Ask جاری |
| **سفارش معلق** | سفارشی که وقتی نرخ به سطح می‌رسد خودکار فعال می‌شود | BUY LIMIT در 1.09950 (وقتی نرخ به آن سطح افت کند) |
| **Lot / Volume** | اندازه موقعیت (1 lot = 100,000 واحد ارز پایه) | 0.01 lot = 1,000 واحد (میکرو lot) |
| **Stop Loss (SL)** | سطح نرخ برای خروج خودکار محدودکننده زیان | SL در 1.09950 زیان را به 50 pips محدود می‌کند |
| **Take Profit (TP)** | سطح نرخ برای خروج خودکار سودگیری | TP در 1.10050 سود 50 pips را قفل می‌کند |
| **Pip** | واحد استاندارد حرکت نرخ (0.0001 برای اکثر فارکس) | EURUSD: از 1.10000 تا 1.10001 = 1 pip |
| **Point** | کوچک‌ترین حرکت نرخ (1 tick) | برای کارگزار 5-رقمی: 1 pip = 10 points |
| **اهرم** | سرمایه قرض‌گرفته‌شده از کارگزار (مثلاً 1:100) | با 1:100، شما $100,000 را با $1,000 مارجین کنترل می‌کنید |
| **مارجین** | وجوه قفل‌شده به‌عنوان وثیقه برای موقعیت‌های باز | باز کردن 1 lot EURUSD با اهرم 1:100 = $1,000 مارجین |
| **مارجین آزاد** | وجوه در دسترس برای باز کردن موقعیت‌های جدید | موجودی $10,000 - مارجین $1,000 = مارجین آزاد $9,000 |
| **موجودی** | وجوه حساب بدون در نظر گرفتن موقعیت‌های باز | واریز اولیه + سود/زیان معاملات بسته‌شده |
| **Equity** | ارزش جاری حساب (موجودی +/- سود/زیان شناور) | موجودی $10,000 + سود شناور $500 = Equity $10,500 |
| **Floating P/L** | سود/زیان تحقق‌نیافته موقعیت‌های باز | موقعیت در حال حاضر در سود +$50 (هنوز بسته نشده) |
| **Margin Level** | نسبت Equity به مارجین (٪) | Equity $10,500 / مارجین $1,000 = 1050% |
| **Margin Call** | هشدار وقتی سطح مارجین زیر آستانه افت می‌کند | کارگزار در سطح مارجین 100% هشدار می‌دهد |
| **Stop Out** | بستن اجباری موقعیت‌ها وقتی سطح مارجین به‌شدت پایین است | کارگزار موقعیت‌ها را در سطح مارجین 50% می‌بندد |
| **Drawdown** | افت از اوج موجودی/Equity | اوج $11,000 تا جاری $10,000 = $1,000 drawdown (9.09%) |
| **Slippage** | تفاوت بین نرخ مورد انتظار و اجراشده | درخواست 1.10000، اجرا در 1.10003 = 3 pips slippage |

**حیاتی برای استفاده از API:**

```python
# دریافت نرخ‌ها
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# دریافت وضعیت حساب
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# باز کردن موقعیت‌ها
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# بستن موقعیت‌ها
await sugar.close_position(buy_ticket)

# تغییر SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### مقدار ریسک
مقدار دلاری که حاضرید در صورت فعال شدن Stop Loss ریسک کنید.

**مثال:** $50 ریسک به ازای هر معامله یعنی اگر SL فعال شود، دقیقاً $50 از دست می‌دهید.

**استفاده‌شده در:**

```python
# محاسبه حجم برای ریسک 2% با SL برابر 50 pip
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# باز کردن با محاسبه مبتنی بر ریسک
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# دقیقاً 2% از موجودی ریسک کن
```

---

### نقطه سربه‌سر (Breakeven)
انتقال Stop Loss به نرخ ورود برای حذف ریسک.

**مثال:**

- ورود: BUY در 1.10000
- نرخ به 1.10050 افزایش می‌یابد (+50 pips سود)
- SL را از 1.09950 به 1.10000 منتقل کنید (سربه‌سر)
- اکنون بدون ریسک: بدترین حالت = سربه‌سر

**پیاده‌سازی:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### معاملات شبکه‌ای (Grid Trading)
استراتژی قرار دادن چندین سفارش معلق در فواصل مساوی بالا و پایین نرخ جاری.

**چگونه کار می‌کند:**

1. سفارش‌های Buy Limit زیر نرخ جاری قرار دهید (مثلاً هر 20 pips)
2. سفارش‌های Sell Limit بالای نرخ جاری قرار دهید (مثلاً هر 20 pips)
3. با نوسان نرخ، سفارش‌ها فعال شده و در TP بسته می‌شوند
4. بهترین عملکرد در بازارهای رنج

**مثال:**
```
نرخ: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**پیاده‌سازی:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # تبدیل pips به points

    # Buy Limit زیر Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit بالای Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**هشدار:** نوسان بالا می‌تواند سفارش‌های زیادی را فعال کند و exposure را افزایش دهد.

---

### Scalping
استراتژی معاملاتی سریع با سودهای کوچک (5-25 pips) و stopهای تنگ (10-20 pips).

**ویژگی‌ها:**

- زمان نگهداری بسیار کوتاه (ثانیه-دقیقه)
- نرخ برد بالا، سود کم به ازای هر معامله
- ریسک:پاداش معمولاً 1:1 تا 1:2
- نیازمند spreadهای پایین

**پیاده‌سازی:**
```python
# scalp با SL برابر 10 pip، TP برابر 15 pip
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### معاملات خبری (News Trading)
قرار دادن سفارش‌ها در هر دو طرف نرخ پیش از رویدادهای مهم خبری.

**چگونه کار می‌کند:**

1. پیش از خبر: Buy Stop بالا + Sell Stop پایین قرار دهید
2. انتشار خبر: نرخ در یک جهت می‌شکند
3. یک سفارش فعال می‌شود، دیگری را لغو کنید
4. جهش نوسان را بگیرید

**مثال:**
```
نرخ جاری: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
خبر -> نرخ به 1.10050 جهش می‌کند -> Buy Stop فعال می‌شود -> Sell Stop را لغو کن
```

**پیاده‌سازی:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... منتظر خبر بمان ...

# نکته: MT5Sugar متد delete_order ندارد
# برای لغو سفارش‌های معلق، از متدهای سطح MT5Service یا MT5Account استفاده کنید
```

**هشدار:** slippage در زمان خبر می‌تواند هر دو سفارش را فعال کند.

---

### محدودیت‌های حجم
محدودیت‌های کارگزار بر اندازه موقعیت.

**دریافت از طریق:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**استفاده برای:** اعتبارسنجی حجم.

**اعتبارسنجی:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # گرد کردن به گام
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 اصطلاحات پیکربندی

### settings.json

مثال‌ها پیکربندی خود را از **`examples/0_common/settings.json`** می‌خوانند — فایل JSON ساده که توسط `load_settings()` در `examples/0_common/demo_helpers.py` بارگذاری می‌شود. در این پروژه هیچ لایه `.env` / متغیر محیطی وجود ندارد.

**فیلدها:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **الزامی** (اعتبارسنجی‌شده توسط `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **اختیاری:** `api_key` — در صورت نبود به متغیر محیطی `MRPC_API_KEY` و سپس به `"TRIAL"` بازمی‌گردد.
- `host`, `port` و `test_volume` برای مرجع نگه داشته می‌شوند اما توسط `load_settings()` / `create_and_connect_mt5()` خوانده **نمی‌شوند**.

`grpc_server` آدرس gateway متا‌RPC است؛ `mt_cluster` نام سرور MT5 است که به `connect_by_server_name()` پاس داده می‌شود.

**استفاده:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # settings.json را می‌خواند
account = await create_and_connect_mt5(config)  # MT5Account را می‌سازد، سپس connect_by_server_name(server_name=config["mt_cluster"])
```

**هشدار:** `settings.json` حاوی اعتبارنامه‌های واقعی است — آن را خارج از git نگه دارید (به `.gitignore` اضافه کنید).

---

## اصطلاحات بین‌مؤلفه‌ای

### عملیات دسته‌ای
اجرای یک اقدام روی چندین موقعیت/سفارش به‌صورت یکجا.

**متدها (MT5Sugar):**
```python
# بستن همه موقعیت‌ها
count = await sugar.close_all_positions()          # همه موقعیت‌ها
count = await sugar.close_all_positions("EURUSD")  # فقط بر اساس نماد
```

**نکته:** برای حذف سفارش‌های معلق، از متدهای سطح MT5Service یا MT5Account استفاده کنید.

**مورد استفاده:** خروج‌های اضطراری، پاکسازی پایان جلسه، بازنشانی استراتژی.

---

### 📝 پرس‌وجوهای تاریخچه
بازیابی سفارش‌ها و موقعیت‌های گذشته برای تحلیل.

**متدها (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# دریافت تاریخچه سفارش
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# دریافت تاریخچه موقعیت
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**مورد استفاده:** تحلیل عملکرد، لاگ معاملات، اعتبارسنجی استراتژی.

---

### پروژه آموزشی

مثال‌ها و هلپرهای PyMT5 مواد آموزشی و نمایش‌های API هستند، نه سیستم‌های معاملاتی تولیدی.

**پیامدها:**

- مطالعه کد و الگوها (بله)
- تغییر برای نیازهای خود (بله)
- تست روی حساب‌های دمو (بله)
- استفاده به‌عنوان قالب برای ساخت استراتژی‌های خود (بله)
- استفاده همان‌طور که هست با پول واقعی (خیر)
- انتظار مدیریت ریسک در سطح تولید (خیر)
- انتظار مدیریت صحیح error برای همه حالت‌های لبه‌ای (خیر)

**به یاد داشته باشید:** این‌ها مثال‌های آموزشی هستند، نه سیستم‌های تولیدی آزموده‌شده در نبرد.

---

## الگوهای خاص Python

### مدیریت استثنا
مکانیزم مدیریت error در Python برای errorهای API.

**استثناهای سفارشی:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"اتصال ناموفق: {e}")
except ApiExceptionMT5 as e:
    print(f"error در API: {e}")
```

**errorهای عملیات معاملاتی:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"موقعیت باز شد: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar اگر returned_code != 10009 باشد RuntimeError پرتاب می‌کند
    print(f"معامله ناموفق: {e}")
except Exception as e:
    print(f"error غیرمنتظره: {e}")
```

---

### راهنمایی تایپ
تایپ استاتیک اختیاری Python برای پشتیبانی بهتر IDE.

**همه کد PyMT5 از راهنمایی تایپ استفاده می‌کند:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """دریافت موجودی حساب."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """باز کردن موقعیت BUY با نرخ بازار.

    Returns:
        int: شماره ticket
    """
    pass
```

**مزایا:**

- تکمیل خودکار IDE
- بررسی استاتیک تایپ (mypy)
- مستندسازی بهتر
- گرفتن errorها پیش از زمان اجرا

---

### 🧱 Enumها
تایپ‌های شمارشی Python برای ثابت‌های نام‌دار.

**PyMT5 به‌جای اعداد جادویی از enumها استفاده می‌کند:**
```python
# enumهای MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# enumهای پروتوباف
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# به‌جای اعداد جادویی
order_type = OrderType.BUY  # نه 0
period = Period.TODAY       # نه 0

# پراپرتی‌های نماد
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # نه 1
)

# پراپرتی‌های حساب
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # نه 0
)
```

**مستندات:** [مرجع استفاده از Enumها](ENUMS_USAGE_REFERENCE.md)

---

## همچنین ببینید

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - مرجع کامل API سطح‌پایین
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - API رپرهای سطح میانی
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - API سطح‌بالای Sugar
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - راهنمای اشتراک‌های استریم
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - مرجع کامل کدهای بازگشتی
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - نحوه نوشتن کد سفارشی
- **[Your First Project](Your_First_Project.md)** - راهنمای راه‌اندازی و شروع سریع
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - همه enumهای در دسترس
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** - کاوش تایپ‌های پروتوباف

---

"ایمن معامله کنید، تمیز کد بزنید، و باشد که توابع async شما همیشه با ظرافت await کنند."
