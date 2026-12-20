## order_history — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد ناهمگام سطح‌پایین `order_history()` برای دریافت **داده‌های تاریخی معاملاتی در یک بازه زمانی مشخص** و انجام **تحلیل سفارشی معاملات** در سمت کلاینت استفاده کنید.

در این سناریو، متد به‌عنوان یک منبع داده خام برای محاسبه موارد زیر استفاده می‌شود:

* تعداد معاملات برنده
* تعداد معاملات بازنده
* نرخ برد
* کل سود و زیان

تمام منطق تحلیلی در کد کاربر پیاده‌سازی می‌شود.

---

## امضای متد

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و با `await` فراخوانی می‌شود
* `from_dt` / `to_dt` بازه زمانی دریافت تاریخچه را تعریف می‌کنند
* `items_per_page=0` صفحه‌بندی را غیرفعال می‌کند و همه داده را یکجا برمی‌گرداند
* این متد رکوردهای تاریخی را بدون هیچ تحلیلی برمی‌گرداند

---

## 🧩 مثال کد — تحلیل معاملات برنده در برابر بازنده

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """تحلیل معاملات برنده در برابر بازنده"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("آمار معاملاتی:")
    print(f"  کل معاملات: {total_trades}")
    print(f"  بردها: {wins} ({win_rate:.1f}%)")
    print(f"  باخت‌ها: {losses}")
    print(f"  سود بردها: ${total_win_profit:.2f}")
    print(f"  سود باخت‌ها: ${total_loss_profit:.2f}")
    print(f"  سود خالص: ${result['net_profit']:+.2f}")

    return result
```

این مثال یک گردش‌کار کامل تحلیل در سطح کاربر را نشان می‌دهد که روی داده‌های تاریخی خام ساخته شده است.

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ فراخوانی متد order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

در این مرحله:

* یک درخواست ناهمگام انجام می‌شود
* سرور همه رکوردهای تاریخی در بازه زمانی داده‌شده را برمی‌گرداند
* هیچ فیلتر، تجمیع یا طبقه‌بندی اعمال نمی‌شود

نتیجه **داده‌های تاریخی خام معاملاتی** را نشان می‌دهد.

---

### 2️⃣ مقداردهی اولیه شمارنده‌ها و انباشتگرها

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

این متغیرها بخشی از منطق کاربر هستند:

* API آمار برد/باخت را ردیابی نمی‌کند
* همه شمارنده‌ها به‌صورت دستی مقداردهی اولیه می‌شوند

---

### 3️⃣ پیمایش رکوردهای تاریخی

```python
for item in data.history_data:
```

`history_data` یک فهرست از رکوردهای تاریخچه است.

هر رکورد ممکن است موجودیت‌های متفاوتی (سفارش‌ها، معاملات و غیره) را نشان دهد، بنابراین کد کاربر باید تصمیم بگیرد چه چیزی را پردازش کند.

---

### 4️⃣ فیلتر فقط معاملات اجراشده

```python
if item.history_deal:
```

در این مثال:

* فقط معاملات اجراشده تحلیل می‌شوند
* رکوردهای بدون معامله رد می‌شوند

این قاعده فیلتر کاملاً توسط کاربر تعریف می‌شود.

---

### 5️⃣ طبقه‌بندی معاملات بر اساس سود

```python
profit = item.history_deal.profit
```

سپس مقدار سود طبقه‌بندی می‌شود:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API تعریف نمی‌کند چه چیزی برد یا باخت محسوب می‌شود.

---

### 6️⃣ محاسبه آمار نهایی

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

تمام محاسبات آماری در کد کاربر انجام می‌شوند، از جمله مدیریت حالت‌های مرزی.

---

### 7️⃣ ساختن شیء نتیجه

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

نتیجه تحلیلی نهایی یک ساختار کاملاً سمت‌کلاینت است.

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`order_history()`**:

* رکوردهای تاریخی معاملاتی را دریافت می‌کند
* بر اساس بازه زمانی فیلتر می‌کند
* از مرتب‌سازی و صفحه‌بندی پشتیبانی می‌کند
* داده را تحلیل یا تجمیع نمی‌کند

**کد کاربر**:

* انتخاب می‌کند کدام رکوردها پردازش شوند
* منطق برد/باخت را تعریف می‌کند
* آمار را محاسبه می‌کند
* خروجی تحلیلی تولید می‌کند

---

## خلاصه

این مثال الگوی استاندارد کار با داده‌های تاریخی را نشان می‌دهد:

> **دریافت تاریخچه خام → فیلتر رکوردها → تحلیل نتایج → ساختن آمار**

متد `order_history()` دسترسی به داده‌های تاریخی را فراهم می‌کند، در حالی که تمام منطق تحلیل و تصمیم‌گیری در سمت کاربر باقی می‌ماند.
