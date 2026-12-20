## symbol_params_many — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد ناهمگام سطح‌پایین `symbol_params_many()` برای دریافت **پارامترهای همه نمادها** با استفاده از بارگذاری صفحه‌بندی‌شده استفاده کنید.

متد `symbol_params_many()` برای دریافت دسته‌ای اطلاعات چند نماد به‌صورت یکجا طراحی شده است. از آنجا که تعداد نمادها می‌تواند زیاد باشد، API از **صفحه‌بندی** استفاده می‌کند.

---

## امضای متد

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و با `await` فراخوانی می‌شود
* پارامترهای request از طریق یک شیء `SymbolParamsManyRequest` ارسال می‌شوند
* تنظیمات صفحه‌بندی در request مشخص می‌شوند
* این متد در هر فراخوانی یک صفحه از داده برمی‌گرداند

---

## 🧩 مثال کد — پیمایش همه صفحات

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"صفحه {page_number}: {len(data.symbol_infos)} نماد دریافت شد")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"کل نمادهای دریافت‌شده: {len(all_symbols)}")
    return all_symbols
```

در این مثال، از متد `symbol_params_many()` داخل یک حلقه برای دریافت متوالی همه صفحات استفاده می‌شود.

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ مقداردهی اولیه پارامترهای صفحه‌بندی

```python
page_number = 0
items_per_page = 100
```

* `page_number` شماره صفحه را مشخص می‌کند (شماره‌گذاری از `0` شروع می‌شود)
* `items_per_page` حداکثر تعداد نمادها در هر صفحه را تعیین می‌کند

اندازه صفحه توسط کاربر بر اساس تعادل بین سرعت و حجم داده انتخاب می‌شود.

---

### 2️⃣ ساختن request

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

در هر مرحله از حلقه:

* یک شیء request جدید ایجاد می‌شود
* پارامترهای صفحه جاری در آن تنظیم می‌شوند

این متد وضعیت صفحه‌بندی را ذخیره نمی‌کند — تمام مدیریت صفحه در سمت کد کاربر است.

---

### 3️⃣ دریافت یک صفحه از داده

```python
data = await account.symbol_params_many(request)
```

در این مرحله:

* یک فراخوانی ناهمگام انجام می‌شود
* سرور یک صفحه از نمادها را برمی‌گرداند
* پاسخ شامل موارد زیر است:

  * فهرست پارامترهای نماد برای صفحه جاری
  * تعداد کل نمادها (`symbols_total`)

---

### 4️⃣ انباشت نتایج

```python
all_symbols.extend(data.symbol_infos)
```

داده دریافت‌شده به فهرست کلی افزوده می‌شود.

API صفحات را به‌صورت خودکار تجمیع نمی‌کند — این کار به‌صورت دستی در کد کاربر انجام می‌شود.

---

### 5️⃣ شرایط خروج از حلقه

```python
if len(all_symbols) >= data.symbols_total:
    break
```

حلقه زمانی خاتمه می‌یابد که:

* تعداد نمادهای جمع‌آوری‌شده به تعداد کل برسد

---

```python
if len(data.symbol_infos) == 0:
    break
```

بررسی ایمنی اضافی:

* اگر سرور یک صفحه خالی برگرداند
* درخواست‌های بیشتر بی‌معنا هستند

---

### 6️⃣ رفتن به صفحه بعد

```python
page_number += 1
```

پس از پردازش صفحه جاری، شماره افزایش می‌یابد و حلقه ادامه می‌یابد.

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`symbol_params_many()`**:

* یک صفحه از پارامترهای نماد را برمی‌گرداند
* تعداد کل نمادها را گزارش می‌دهد
* صفحه‌بندی را مدیریت نمی‌کند
* داده را تجمیع نمی‌کند

**`get_all_symbols()`**:

* شماره صفحات را مدیریت می‌کند
* نتایج را انباشت می‌کند
* شرایط خاتمه را تعیین می‌کند
* فهرست نهایی را می‌سازد

---

## خلاصه

این مثال الگوی استاندارد کار با متدهای سطح‌پایین صفحه‌بندی‌شده را نشان می‌دهد:

> **درخواست صفحه → پردازش داده → بررسی شرایط → درخواست صفحه بعد**

متد `symbol_params_many()` دسترسی به داده را به‌صورت صفحه‌به‌صفحه فراهم می‌کند، در حالی که تمام منطق پیمایش و تجمیع در سمت کد کاربر پیاده‌سازی می‌شود.
