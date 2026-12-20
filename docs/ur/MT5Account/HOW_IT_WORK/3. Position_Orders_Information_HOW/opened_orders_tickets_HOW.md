## opened_orders_tickets — یہ کیسے کام کرتا ہے۔

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ کس طرح کم سطح کا asynchronous میتھڈ استعمال کرنا ہے `opened_orders_tickets()` **ٹریڈنگ اکاؤنٹ کی حالت میں شناخت کنندگان (ٹکٹ IDs) کے ذریعے ہونے والی تبدیلیوں کو ٹریک کرنے کے لیے**۔

`opened_orders()` کے برعکس، جو تفصیلی معلومات واپس کرتا ہے، یہ میتھڈ **ہلکے وزن میں تبدیلی کی نگرانی** کے لیے ڈیزائن کیا گیا ہے:

* نئے احکامات یا عہدوں کی ظاہری شکل
*موجودہ کو بند کرنا

یہ خاص طور پر پس منظر کی نگرانی اور رد عمل کی منطق کے لیے مفید ہے۔

---

## میتھڈ کا دستخط

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):

```

اہم نکات:

* میتھڈ asyncکرونس ہے اور اسے `await` کے ساتھ پکارا جاتا ہے
* فلٹرنگ پیرامیٹرز کو قبول نہیں کرتا ہے۔
* صرف شناخت کنندگان واپسی (ٹکٹ)
* آرڈرز یا عہدوں کے بارے میں تفصیلی معلومات پر مشتمل نہیں ہے۔

---

## 🧩 کوڈ کی مثال — ٹکٹوں کے ذریعے تبدیلیوں کی نگرانی```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] New ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Closed ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

```

یہ مثال تجارتی حالت کی تبدیلیوں سے باخبر رہنے کے لیے ایک سادہ مشاہداتی لوپ کو نافذ کرتی ہے۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ پچھلی حالت کو اسٹور کرنا```python
previous_tickets = set()

```

* `سیٹ` تیز موازنہ کے لیے استعمال کیا جاتا ہے۔
* یہ پچھلے تکرار سے ٹکٹ اسٹور کرتا ہے۔

---

### 2️⃣ موجودہ ٹکٹ کی فہرست حاصل کرنا```python
data = await account.opened_orders_tickets()

```

اس مرحلے پر:

* ایک async ہارونس کال کی جاتی ہے۔
* سرور واپس آتا ہے:

  * `opened_orders_tickets`
  * `کھلی_پوزیشن_ٹکٹس`

یہ عددی شناخت کنندگان کی دو آزاد فہرستیں ہیں۔

---

### 3️⃣ آرڈرز اور پوزیشنز کو ضم کرنا```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)

```

یہاں:

* فہرستیں ضم کردی گئی ہیں۔
* ایک `سیٹ` میں تبدیل
* اکاؤنٹ ٹکٹوں کی موجودہ حالت بنتی ہے۔

---

### 4️⃣ ریاستوں کا موازنہ کرنا```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets

```

معیاری سیٹ آپریشن منطق استعمال کیا جاتا ہے:

* `نیا` — ٹکٹ جو آخری رائے شماری کے بعد ظاہر ہوئے۔
* `بند` — ٹکٹ جو غائب ہو چکے ہیں۔

---

### 5️⃣ تبدیلیوں پر ردعمل```python
for ticket in new:
    print(f"[+] New ticket: #{ticket}")

```

صارف کوڈ:

* اپنے طور پر فیصلہ کرتا ہے کہ کس طرح کا رد عمل ظاہر کرنا ہے۔
* لاگ ان کرسکتے ہیں، UI کو اپ ڈیٹ کرسکتے ہیں، منطق کو متحرک کرسکتے ہیں۔

API کا میتھڈ تبدیلیوں کی تشریح نہیں کرتا ہے۔

---

### 6️⃣ اپڈیٹنگ اسٹیٹ```python
previous_tickets = current_tickets

```

موجودہ حالت اگلے لوپ تکرار کے لیے محفوظ کی گئی ہے۔

---

## کم درجے کے میتھڈ کار کا کردار

ذمہ داری کی واضح حد:

**`opened_orders_tickets()`**:

* صرف آرڈر اور پوزیشن شناخت کنندگان واپس کرتا ہے۔
* قیمتیں، حجم، یا منافع پر مشتمل نہیں ہے۔
* وقت کے ساتھ تبدیلیوں کو ٹریک نہیں کرتا ہے۔

**`monitor_tickets()`**:

* پولنگ لوپ کو لاگو کرتا ہے۔
* ریاستوں کا موازنہ کرتا ہے۔
* اس بات کا تعین کرتا ہے کہ کیا ظاہر ہوا اور کیا غائب ہوگیا۔
*فیصلے کرتا ہے۔

---

## خلاصہ

یہ مثال **ہلکے وزن والی حالت کی نگرانی** کے پیٹرن کو ظاہر کرتی ہے:

> **شناخت کنندگان حاصل کریں → ریاستوں کا موازنہ کریں → تبدیلیوں پر ردعمل دیں**

`opened_orders_tickets()` میتھڈ تبدیلیوں کو ٹریک کرنے کے لیے ڈیٹا کا کم از کم سیٹ فراہم کرتا ہے، جب کہ تمام مانیٹرنگ اور تشریحی منطق صارف کوڈ کی طرف لاگو ہوتی ہے۔