## پوزیشنز_ہسٹری - یہ کیسے کام کرتا ہے۔

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ کس طرح کم سطح کے asynchronous میتھڈ `positions_history()` کا استعمال کرتے ہوئے **مقررہ مدت کے لیے بند پوزیشنز کی سرگزشت** بازیافت کریں اور اسے**ایک بیرونی فارمیٹ (CSV) میں ڈیٹا ایکسپورٹ کرنے کے لیے استعمال کریں۔

اس منظر نامے میں، میتھڈ تاریخی ڈیٹا کے ایک ذریعہ کے طور پر کام کرتا ہے، جبکہ تمام فارمیٹنگ، کیلکولیشن، اور رزلٹ سیونگ لاجک کو یوزر کوڈ سائیڈ پر لاگو کیا جاتا ہے۔

---

## میتھڈ کا دستخط

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):

```

اہم نکات:

* میتھڈ asyncکرونس ہے اور اسے `await` کے ساتھ پکارا جاتا ہے
* `open_from` / `open_to` پوزیشن کھولنے کے وقت کی حد کی وضاحت کریں۔
* `سائز=0` کا مطلب ہے کہ تمام ریکارڈ ایک ہی جواب میں لوٹائے جاتے ہیں۔
* میتھڈ بغیر کسی جمع کے صرف تاریخی ڈیٹا واپس کرتا ہے۔

---

## 🧩 کوڈ کی مثال — CSV میں پوزیشن کی تاریخ برآمد کرنا```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Export closed positions to CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Exported {len(data.history_positions)} positions to {filename}")

```

یہ مثال ایک مکمل صارف کی سطح کے ڈیٹا ایکسپورٹ کے منظر نامے کو ظاہر کرتی ہے جو کم سطح کے میتھڈ کار کے اوپر بنایا گیا ہے۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ پوزیشنز_ہسٹری میتھڈ کو کال کرنا```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)

```

اس مرحلے پر:

* سرور سے ایک async گھناؤنی درخواست کی گئی ہے۔
* سرور کھلنے کے وقت کے ذریعہ تاریخی پوزیشنز کو فلٹر کرتا ہے۔
* ڈیٹا کو 'ہسٹری_پوزیشنز' کی فہرست کے طور پر واپس کیا جاتا ہے۔

یہ میتھڈ کوئی حساب کتاب نہیں کرتا یا ڈیٹا میں ترمیم نہیں کرتا۔

---

### 2️⃣ CSV فائل کی تیاری```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)

```

یہ مکمل طور پر صارف کی منطق ہے:

* فارمیٹ سلیکشن (CSV)
* انکوڈنگ
* ڈیٹا لکھنے کا میتھڈ

API اس عمل میں حصہ نہیں لیتا ہے۔

---

### 3️⃣ ہیڈر لکھنا```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])

```

کالم ہیڈر:

* صارف کی وضاحت کردہ ہیں۔
* فیلڈز کے منتخب سیٹ کی عکاسی کریں۔

---

### 4️⃣ تاریخی مقامات کے ذریعے تکرار```python
for pos in data.history_positions:

```

ہر 'pos' عنصر ایک بند پوزیشن کی نمائندگی کرتا ہے اور اس پر مشتمل ہے:

* شناخت کنندگان
* افتتاحی اور اختتامی قیمتیں۔
* مالیاتی پیمائش

---

### 5️⃣ وقت کی تبدیلی```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()

```

وقت کی قدریں:

* protobuf فارمیٹ میں پہنچیں۔
* کو آسان فارمیٹنگ کے لیے 'تاریخ کے وقت' میں تبدیل کیا جاتا ہے۔

---

### 6️⃣ صارف کا حساب```python
total = pos.profit - pos.commission + pos.swap

```

حتمی پوزیشن کے نتائج کا حساب لگانا:

* کلائنٹ کی طرف سے کارکردگی کا مظاہرہ کیا
* API مجموعی قدروں کا حساب نہیں لگاتا ہے۔

---

### 7️⃣ CSV پر ایک قطار لکھنا```python
writer.writerow([...])

```

اس مرحلے پر:

* مطلوبہ پوزیشن والے فیلڈز منتخب کیے گئے ہیں۔
* ڈیٹا کو سٹرنگ فارمیٹ میں تبدیل کیا جاتا ہے۔
* ایک CSV فائل کی قطار بنتی ہے۔

---

## کم درجے کے میتھڈ کار کا کردار

ذمہ داری کی واضح حد:

**`positions_history()`**:

* مخصوص فلٹرز کی بنیاد پر پوزیشن کی تاریخ واپس کرتا ہے۔
* چھانٹنا اور ٹائم فلٹرنگ کرتا ہے۔
* ڈیٹا کا تجزیہ یا فارمیٹ نہیں کرتا ہے۔

**صارف کوڈ**:

* ایکسپورٹ فارمیٹ کی وضاحت کرتا ہے۔
* حساب کرتا ہے۔
* ڈیٹا آؤٹ پٹ کا انتظام کرتا ہے۔

---

## خلاصہ

یہ مثال تاریخی اعداد و شمار کے ساتھ کام کرنے کے معیاری نمونے کی وضاحت کرتی ہے:

> **تاریخ بازیافت کریں → ڈیٹا کو تبدیل کریں → بیرونی فارمیٹ میں محفوظ کریں**

`positions_history()` میتھڈ تاریخی پوزیشنز تک رسائی فراہم کرتا ہے، جب کہ تمام ایکسپورٹ اور ڈیٹا پروسیسنگ منطق کو صارف کی جانب سے مکمل طور پر لاگو کیا جاتا ہے۔