## order_calc_margin — یہ کیسے کام کرتا ہے۔

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ **مخصوص خطرے کی بنیاد پر قابل قبول پوزیشن کے سائز کا اندازہ لگانے کے لیے کم سطح کا میتھڈ `order_calc_margin()` کیسے استعمال کیا جائے۔

اہم: اس مثال میں **کوئی تجارتی آپریشن نہیں کیا جاتا**۔ یہ میتھڈ صرف حساب کے لیے استعمال کیا جاتا ہے — ایک کیلکولیٹر کے طور پر، عمل کے طور پر نہیں۔

مثال کا بنیادی کام:

> سمجھیں کہ اکاؤنٹ کے مخصوص خطرے سے تجاوز کیے بغیر کس پوزیشن والیوم کو کھولا جا سکتا ہے۔

---

## میتھڈ کا دستخط

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData

```

اہم نکات:

* میتھڈ async کرونس ہے۔
* تجارت نہیں کھولتا
* فنڈز محفوظ نہیں کرتا ہے۔
* اکاؤنٹ کی حالت کو تبدیل نہیں کرتا ہے۔
* صرف حسابی مارجن کی قیمت لوٹاتا ہے۔

---

## 🧩 کوڈ کی مثال — خطرے پر مبنی پوزیشن کا سائز```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Calculate position size based on risk percentage"""

    # Get account summary information
    summary = await account.account_summary()

    # Maximum acceptable risk in money
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Risk-based position sizing for {symbol}:")
    print(f"  Account balance: ${summary.account_balance:,.2f}")
    print(f"  Risk: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Check several possible volumes
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # calculated price
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

```

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ اکاؤنٹ بیلنس حاصل کرنا```python
summary = await account.account_summary()

```

اس مرحلے پر:

* کرنٹ اکاؤنٹ بیلنس حاصل کیا جاتا ہے۔
* یہ خطرے کے حساب کتاب کی بنیاد کے طور پر استعمال ہوتا ہے۔

یہ سورس ڈیٹا ہے، ٹریڈنگ سے متعلق نہیں ہے۔

---

### 2️⃣ خطرے کو فیصد سے پیسے میں تبدیل کرنا```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)

```

مثال:

بیلنس = $10,000
* خطرہ = 2٪
* قابل قبول خطرہ = $200

یہ **خالص صارف کاروباری منطق** ہے، API کا حصہ نہیں ہے۔

---

### 3️⃣ فرضی تجارت کی تشکیل```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)

```

سمجھنے کے لئے اہم:

**تجارت** نہیں کھولی گئی**
* پیرامیٹرز صرف حساب کے لیے استعمال ہوتے ہیں۔
* `open_price` ایک مشروط قدر ہو سکتی ہے۔

درخواست ایک *منصوبہ بندی* کی وضاحت کرتی ہے، نہ کہ حقیقی آپریشن۔

---

### 4️⃣ مطلوبہ مارجن کا حساب لگانا```python
result = await account.order_calc_margin(request)

```

اس مرحلے پر:

* سرور مارجن کا حساب لگاتا ہے۔
* اکاؤنٹ کی ترتیبات، سمبل، اور آرڈر کی قسم کو مدنظر رکھا جاتا ہے۔
* ایک ہی نمبر لوٹا جاتا ہے — `result.margin`

اس عمل میں اکاؤنٹ کی کوئی حالت تبدیل نہیں ہوتی ہے۔

---

### 5️⃣ قابل قبول خطرے کے ساتھ موازنہ کرنا```python
margin_percent = (result.margin / summary.account_balance) * 100

```

یہاں صارف کوڈ:

* قابل قبول خطرے کے ساتھ حسابی مارجن کا موازنہ کرتا ہے۔
* فیصلہ کرتا ہے کہ آیا یہ حجم قابل قبول ہے۔

API اس مرحلے میں حصہ نہیں لیتا ہے۔

---

## کم درجے کے میتھڈ کار کا کردار

ذمہ داری کی واضح حد:

**`order_calc_margin()`**:

* سرور سائیڈ مارجن کیلکولیشن کرتا ہے۔
*کچھ نہیں کھلتا
* اکاؤنٹ کو متاثر نہیں کرتا ہے۔

**صارف کوڈ**:

* خطرے کی وضاحت کرتا ہے۔
* حجم منتخب کرتا ہے۔
* نتیجہ کی تشریح کرتا ہے۔
* تجارتی فیصلے کرتا ہے۔

---

## خلاصہ

یہ مثال ایک محفوظ اور درست نمونہ کی وضاحت کرتی ہے:

> **منصوبہ بندی → مارجن کا حساب → خطرے کا اندازہ → فیصلہ**

`order_calc_margin()` میتھڈ بالکل منصوبہ بندی کے مرحلے کے لیے ہے اور اسے **تجارت کھولنے سے پہلے** استعمال کیا جانا چاہیے، بعد میں نہیں۔

یہ اکاؤنٹ کی حالت کو خطرے میں ڈالے بغیر باخبر فیصلے کرنے کی اجازت دیتا ہے۔