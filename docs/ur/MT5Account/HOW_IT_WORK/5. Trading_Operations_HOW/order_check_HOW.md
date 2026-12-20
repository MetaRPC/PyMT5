## order_check — یہ کیسے کام کرتا ہے۔

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ اصل میں سرور کو بھیجنے سے پہلے **تجارتی درخواست پر عمل آوری** کی تصدیق کرنے کے لیے کم درجے کا میتھڈ `order_check()` کیسے استعمال کیا جائے۔

یہ میتھڈ *پری ٹریڈ توثیق* مرحلے پر استعمال ہوتا ہے اور ایک اہم سوال کا جواب دیتا ہے:

> "کیا موجودہ حالات میں سرور اس وقت ایسی تجارت کو قبول کرے گا؟"

اہم: `order_check()` **ٹریڈ نہیں کھولتا**اور**اکاؤنٹ کی حالت نہیں بدلتا**۔ یہ خصوصی طور پر تصدیق کے لیے استعمال ہوتا ہے۔

---

## میتھڈ کا دستخط

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData

```

اہم نکات:

* میتھڈ async کرونس ہے۔
* تقریباً مکمل تجارتی درخواست قبول کرتا ہے۔
* سرور سائیڈ کی توثیق کرتا ہے۔
* آرڈر نہیں بناتا اور فنڈز ریزرو نہیں کرتا

---

## 🧩 کوڈ کی مثال — متعدد جلدوں کی جانچ کرنا```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Checking volumes for EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )

```

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ ممکنہ جلدوں کے ذریعے تکرار کرنا```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

```

یہاں صارف کوڈ:

* ممکنہ پوزیشن کے سائز کی وضاحت کرتا ہے۔
*پہلے سے معلوم نہیں کون قابل قبول ہیں۔
* توثیقی ٹول کے طور پر `order_check()` استعمال کرتا ہے۔

---

### 2️⃣ تجارتی درخواست کی تشکیل```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY

```

اہم:

* درخواست کا ڈھانچہ ایک حقیقی ترتیب سے میل کھاتا ہے۔
* تمام اہم پیرامیٹرز سیٹ ہیں۔
*یہ ایک *منصوبہ بند* ہے، اصل تجارت نہیں۔

---

### 3️⃣ سرور سائیڈ آرڈر کی توثیق```python
result = await account.order_check(request)

```

اس مرحلے پر سرور چیک کرتا ہے:

* پیرامیٹر کی درستگی
* فنڈ کی کفایت
* بروکر ٹریڈنگ پابندیاں
* مارکیٹ کے موجودہ حالات
* عمل درآمد کا امکان (بھرنا، انحراف)

اکاؤنٹ کی حالت میں کوئی تبدیلی نہیں ہوتی ہے۔

---

### 4️⃣ توثیق کے نتائج کا تجزیہ کرنا```python
result.mql_trade_check_result.returned_code

```

تشریح:

* `0` — آرڈر پر عملدرآمد کیا جا سکتا ہے۔
* غیر صفر قدر - آرڈر کو مسترد کردیا جائے گا۔

اضافی طور پر واپس:

* حسابی مارجن
* تجارت کے بعد مفت مارجن
* ٹیکسٹ تبصرہ مسترد ہونے کی وجہ بیان کرتا ہے۔

---

### 5️⃣ قابل قبول حجم کی حد کی شناخت کرنا

حجم کے ذریعے تکرار کرکے، صارف کوڈ:

* زیادہ سے زیادہ قابل قبول حجم تلاش کرتا ہے۔
* دیکھتا ہے کہ مسترد کہاں سے شروع ہوتا ہے۔
* حد کی صحیح وجہ مل جاتی ہے۔

حقیقی تجارت سے پہلے یہ آخری مرحلہ ہے۔

---

## کم درجے کے میتھڈ کار کا کردار

ذمہ داری کی واضح حد:

**`order_check()`**:

* سرور پر تجارتی درخواست کی توثیق کرتا ہے۔
* تکنیکی توثیق کا نتیجہ واپس کرتا ہے۔
* تجارتی فیصلے نہیں کرتا ہے۔

**صارف کوڈ**:

* تجارتی پیرامیٹرز بناتا ہے۔
* جلدوں کے ذریعے اعادہ ہوتا ہے۔
* نتیجہ کی تشریح کرتا ہے۔
* فیصلہ کرتا ہے کہ آیا آرڈر بھیجنا ہے۔

---

## خلاصہ

یہ مثال ٹریڈنگ سے پہلے آخری محفوظ قدم کی وضاحت کرتی ہے:

> **عمل درآمد کی جانچ پڑتال کریں → نتیجہ کا تجزیہ کریں → فیصلہ کریں**

`order_check()` میتھڈ سخت پری ٹریڈ توثیق کے لیے ڈیزائن کیا گیا ہے اور اسے **`order_send()`** سے پہلے استعمال کیا جانا چاہیے، خاص طور پر جب متحرک طور پر حجم کا انتخاب ہو اور خودکار ٹریڈنگ میں ہو۔