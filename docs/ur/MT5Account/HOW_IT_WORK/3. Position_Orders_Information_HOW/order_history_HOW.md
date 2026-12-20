## آرڈر_ہسٹری - یہ کیسے کام کرتا ہے۔

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ کس طرح کم سطح کے asynchronous میتھڈ `order_history()` کو استعمال کرنے کے لیے **ایک مقررہ وقت کی حد کے لیے تاریخی تجارتی ڈیٹا کو بازیافت کیا جائے**اور کلائنٹ کی جانب سے**اپنی مرضی کے مطابق تجارتی تجزیہ** انجام دیں۔

اس منظر نامے میں، میتھڈ کار کو شمار کرنے کے لیے خام ڈیٹا ماخذ کے طور پر استعمال کیا جاتا ہے:

* جیتنے والے تجارت کی تعداد
* کھونے والے تجارت کی تعداد
* جیت کی شرح
* کل نفع اور نقصان

تمام تجزیاتی منطق صارف کوڈ میں لاگو ہوتی ہے۔

---

## میتھڈ کا دستخط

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

اہم نکات:

* میتھڈ async ہے ہے اور اسے `await` کے ساتھ کہا جاتا ہے۔
* `from_dt` / `to_dt` تاریخ کی بازیافت کے لئے وقت کی حد کی وضاحت کریں
* `items_per_page=0` صفحہ بندی کو غیر فعال کر دیتا ہے اور ایک ساتھ تمام ڈیٹا لوٹاتا ہے۔
* یہ میتھڈ بغیر کسی تجزیہ کے تاریخی ریکارڈ واپس کرتا ہے۔

---

## 🧩 کوڈ کی مثال — جیتنا بمقابلہ ہارنا ٹریڈز تجزیہ```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyze winning vs losing trades"""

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

    print("Trading Statistics:")
    print(f"  Total trades: {total_trades}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Win profit: ${total_win_profit:.2f}")
    print(f"  Loss profit: ${total_loss_profit:.2f}")
    print(f"  Net profit: ${result['net_profit']:+.2f}")

    return result

```

یہ مثال خام تاریخی اعداد و شمار کے اوپری حصے پر بنائے گئے صارف کی سطح کے مکمل تجزیے کے ورک فلو کو ظاہر کرتی ہے۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ آرڈر_ہسٹری میتھڈ کو کال کرنا```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)

```

اس مرحلے پر:

* ایک async ہارونس درخواست کی جاتی ہے۔
* سرور دیے گئے وقت کی حد کے اندر تمام تاریخی ریکارڈ واپس کرتا ہے۔
* کوئی فلٹرنگ، جمع، یا درجہ بندی لاگو نہیں کی جاتی ہے۔

نتیجہ ** خام تاریخی تجارتی ڈیٹا** کی نمائندگی کرتا ہے۔

---

### 2️⃣ کاؤنٹرز اور جمع کرنے والوں کو شروع کرنا```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0

```

یہ متغیرات صارف کی منطق کا حصہ ہیں:

* API جیت/ہار کے اعدادوشمار کو ٹریک نہیں کرتا ہے۔
* تمام کاؤنٹرز دستی طور پر شروع کیے گئے ہیں۔

---

### 3️⃣ تاریخی ریکارڈ کے ذریعے تکرار```python
for item in data.history_data:

`history_data`_ڈیٹا` تاریخ کے ریکارڈز کی فہرست ہے۔

ہر ریکارڈ مختلف اداروں (آرڈرز، ڈیلز وغیرہ) کی نمائندگی کر سکتا ہے، اس لیے صارف کوڈ کو یہ فیصلہ کرنا چاہیے کہ کیا کارروائی کرنی ہے۔

---

### 4️⃣ صرف ڈیلز کو فلٹر کرنا```python
if item.history_deal:

```

اس مثال میں:

* صرف عملدرآمد شدہ سودوں کا تجزیہ کیا جاتا ہے۔
* بغیر کسی معاہدے کے ریکارڈز کو چھوڑ دیا جاتا ہے۔

فلٹرنگ کا یہ اصول مکمل طور پر صارف کی طرف سے متعین ہے۔

---

### 5️⃣ منافع کے لحاظ سے تجارت کی درجہ بندی کرنا```python
profit = item.history_deal.profit

```

منافع کی قیمت پھر درجہ بندی کی جاتی ہے:```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit

```

API اس بات کی وضاحت نہیں کرتا ہے کہ جیت یا ہار کیا ہے۔

---

### 6️⃣ حتمی اعدادوشمار کا حساب لگانا```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

```

تمام شماریاتی حسابات صارف کوڈ میں کیے جاتے ہیں، بشمول ایج کیس ہینڈلنگ۔

---

### 7️⃣ رزلٹ آبجیکٹ بنانا```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}

```

حتمی تجزیاتی نتیجہ ایک خالص کلائنٹ سائیڈ تعمیر ہے۔

---

## کم درجے کے میتھڈ کار کا کردار

ذمہ داری کی واضح حد:

**`order_history()`**:

* تاریخی تجارتی ریکارڈ بازیافت کرتا ہے۔
* وقت کی حد کے لحاظ سے فلٹر
* چھانٹنے اور صفحہ بندی کی حمایت کرتا ہے۔
* ڈیٹا کا تجزیہ یا جمع نہیں کرتا ہے۔

**صارف کوڈ**:

* منتخب کرتا ہے کہ کون سے ریکارڈ پر کارروائی کرنی ہے۔
* جیت / ہار کی منطق کی وضاحت کرتا ہے۔
* شماریات کا حساب لگاتا ہے۔
* تجزیاتی پیداوار پیدا کرتا ہے۔

---

## خلاصہ

یہ مثال تاریخی اعداد و شمار کے ساتھ کام کرنے کے معیاری نمونے کی وضاحت کرتی ہے:

> **خام تاریخ بازیافت کریں → فلٹر ریکارڈز → نتائج کا تجزیہ کریں → اعدادوشمار بنائیں**

`order_history()` میتھڈ تاریخی ڈیٹا تک رسائی فراہم کرتا ہے، جبکہ تمام تجزیاتی اور فیصلہ سازی کی منطق صارف کی طرف رہتی ہے۔