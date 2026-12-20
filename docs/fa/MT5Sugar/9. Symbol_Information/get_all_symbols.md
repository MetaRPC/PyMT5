# دریافت تمام نمادها (`get_all_symbols`)

> **متد Sugar:** فهرست کامل تمام نمادهای معاملاتی در دسترس را برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_all_symbols()`
* **مقدار بازگشتی:** فهرستی از نام نمادها (رشته‌ها)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 پارامترهای ورودی

به پارامتری نیاز نیست.

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `List[str]` | فهرست نام تمام نمادهای در دسترس (مثلاً ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- فهرست کامل تمام نمادهای در دسترس در کارگزار را واکشی می‌کند
- از واکشی دسته‌ای بهینه همراه با صفحه‌بندی استفاده می‌کند
- 100 نماد در هر صفحه برمی‌گرداند
- کارآمدتر از پرس‌وجوهای تک‌نمادی

**رفتارهای کلیدی:**

- صفحه‌بندی را به‌طور خودکار مدیریت می‌کند
- تمام نمادها را برمی‌گرداند (نه فقط نمادهای قابل مشاهده)
- 100 نماد در هر درخواست واکشی می‌کند
- می‌تواند صدها نماد برگرداند
- تنها نام نمادها را برمی‌گرداند (نه اطلاعات کامل)

---

## ⚡ پشت صحنه

```
MT5Sugar.get_all_symbols()
    ↓ با صفحه‌بندی حلقه می‌زند (100 در هر صفحه)
    ↓ فراخوانی
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ فراخوانی
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ ترمینال MT5
    ↓ نام نمادها را از SymbolParams استخراج می‌کند
```

**زنجیره فراخوانی:**

1. Sugar حلقه صفحه‌بندی را آغاز می‌کند (page=1, size=100)
2. Sugar متد Service.get_symbol_params_many() را بدون فیلتر فراخوانی می‌کند
3. Service به Account.symbol_params_many() ارجاع می‌دهد
4. Account درخواست gRPC را به ترمینال می‌فرستد
5. Sugar نام را از هر SymbolParams استخراج می‌کند
6. صفحه‌بندی را تا واکشی تمام نمادها ادامه می‌دهد
7. فهرست کامل نام نمادها را برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## زمان استفاده

**از `get_all_symbols()` استفاده کنید وقتی:**

- ساختن رابط کاربری انتخاب نماد
- پویش تمام نمادها برای یافتن فرصت‌ها
- اعتبارسنجی فهرست نمادها
- کشف ابزارهای در دسترس
- قابلیت‌های تکمیل خودکار نماد

**استفاده نکنید وقتی:**

- تنها به نمادهای مشخص نیاز دارید (آن‌ها را به‌صورت ثابت بنویسید)
- تنها به جفت‌های forex نیاز دارید (از رویکرد فیلترشده استفاده کنید)
- به اطلاعات کامل نماد نیاز دارید (از `get_symbol_info()` استفاده کنید)
- بررسی وجود یک نماد (از `is_symbol_available()` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: فهرست کردن تمام نمادهای در دسترس

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت تمام نمادها
    symbols = await sugar.get_all_symbols()

    print(f"مجموع نمادهای در دسترس: {len(symbols)}")
    print(f"10 نماد نخست: {symbols[:10]}")

# خروجی:
# مجموع نمادهای در دسترس: 358
# 10 نماد نخست: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### مثال ۲: یافتن تنها جفت‌های Forex

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت تمام نمادها
    all_symbols = await sugar.get_all_symbols()

    # کدهای رایج ارز forex
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # فیلتر جفت‌های forex (هر دو ارز در فهرست رایج)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"جفت‌های Forex: {len(forex_pairs)}")
    print(forex_pairs)

# خروجی:
# جفت‌های Forex: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### مثال ۳: جست‌وجوی نمادهای مشخص

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت تمام نمادها
    all_symbols = await sugar.get_all_symbols()

    # یافتن نمادهای طلا
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"نمادهای طلا: {gold_symbols}")

    # یافتن جفت‌های EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"جفت‌های EUR ({len(eur_pairs)}): {eur_pairs}")

    # یافتن رمزارز
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"رمزارز: {crypto}")
```

---

## اشتباهات رایج

**اشتباه ۱: انتظار نتایج مرتب‌شده**
```python
# نمادها ممکن است به ترتیب الفبایی نباشند
symbols = await sugar.get_all_symbols()
# ترتیب به پاسخ کارگزار بستگی دارد
```

**راه‌حل:** در صورت نیاز به‌صورت دستی مرتب کنید
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**اشتباه ۲: کش نکردن نتایج**
```python
# واکشی مکرر تمام نمادها کند است
for i in range(10):
    symbols = await sugar.get_all_symbols()  # کند!
    # کاری با نمادها انجام بده
```

**راه‌حل:** فهرست را کش کنید
```python
# یک‌بار واکشی کن
symbols_cache = await sugar.get_all_symbols()

# از فهرست کش‌شده استفاده کن
for i in range(10):
    # از symbols_cache استفاده کن
    pass
```

**اشتباه ۳: فرض اینکه تمام نمادها قابل معامله‌اند**
```python
# ممکن است تمام نمادها در حال حاضر قابل معامله نباشند
symbols = await sugar.get_all_symbols()

# برخی ممکن است غیرفعال یا محدود باشند
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # ممکن است شکست بخورد!
```

**راه‌حل:** ابتدا بررسی کنید که نماد قابل معامله است
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # بررسی در دسترس بودن
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # اکنون معامله ایمن است
        pass
```

---

## نکات حرفه‌ای

**نکته ۱: کش نمادها با TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """دریافت نمادها با کش یک‌ساعته."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# استفاده
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**نکته ۲: گروه‌بندی نمادها بر پایه نوع**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """گروه‌بندی نمادها در دسته‌ها."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # احتمالاً forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} نماد")
```

**نکته ۳: ساختن تکمیل خودکار نماد**
```python
async def autocomplete_symbol(prefix: str):
    """تکمیل خودکار نام نمادها."""
    all_symbols = await sugar.get_all_symbols()

    # یافتن تطبیق‌ها
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # بازگرداندن 10 تطبیق برتر

# استفاده
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 همچنین ببینید

- [get_symbol_info](get_symbol_info.md) - دریافت پارامترهای کامل نماد
- [is_symbol_available](is_symbol_available.md) - بررسی وجود نماد
- [get_symbol_digits](get_symbol_digits.md) - دریافت تعداد ارقام اعشار نماد
