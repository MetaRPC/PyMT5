## account_summary — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ کم سطح کے async میتھڈ `account_summary()` سے **ٹریڈنگ اکاؤنٹ کا خلاصہ** کیسے حاصل کریں۔

`account_info_*` میتھڈز ایک مخصوص ویلیو لوٹاتے ہیں؛ `account_summary()` اس وقت ہے جب **ایک ساتھ متعدد متعلقہ اکاؤنٹ پیرامیٹرز** چاہی ہوں۔

میتھڈ **ایک درخواست** کرتا ہے اور پہلے سے جمع اکاؤنٹ اسٹیٹ کا آبجیکٹ لوٹاتا ہے۔

---

## میتھڈ کا دستخط

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

اہم نکات:

* میتھڈ asynchronous ہے؛ `await` کے ساتھ کال کریں
* `deadline` اور `cancellation_event` execution کا وقت کنٹرول کرتے ہیں
* `property_id` نہیں لیتا — **قدروں کا سیٹ** لوٹاتا ہے، ایک فیلڈ نہیں

---

## 🧩 کوڈ کی مثال — ٹریڈنگ خطرے کا اندازہ

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # خطرے کے عناصر
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # خطرے کی درجہ بندی
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # موجودہ نقصان
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risk Assessment: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Balance: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

یہاں `account_summary()` موجودہ اکاؤنٹ اسٹیٹ لینے اور پھر ٹریڈنگ خطرے کا اندازہ لگانے کے لیے ہے۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ اکاؤنٹ خلاصہ حاصل کرنا

```python
summary = await account.account_summary()
```

ایک async کال؛ مکمل اکاؤنٹ اسٹیٹ مانگی جاتی ہے۔

* نتیجہ `summary` آبجیکٹ
* الگ الگ فیلڈز کے لیے دوبارہ API کال کی ضرورت نہیں

اس کے بعد تمام ڈیٹا مقامی طور پر دستیاب ہے۔

---

### 2️⃣ خلاصے سے اقدار نکالنا

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

یہاں سرور سے رابطہ نہیں — عام Python attributes۔

---

### 3️⃣ leverage سے ابتدائی خطرے کا اندازہ

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

صرف leverage استعمال؛ حدیں آپ کی ایپلیکیشن منطق ہیں، API کا حصہ نہیں۔

---

### 4️⃣ موجودہ نقصان کی اضافی جانچ

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

equity اور balance کا موازنہ؛ نقصان حد سے بڑا ہو تو خطرہ بڑھ جاتا ہے۔

---

### 5️⃣ آؤٹ پُٹ اور واپسی

```python
print(f"Risk Assessment: {risk}")
...
return risk
```

آخری درجہ بندی پرنٹ ہوتی ہے اور string واپس ملتی ہے۔

---

## خلاصہ

`account_summary()` **اکاؤنٹ اسٹیٹ snapshot** کا ذریعہ ہے۔

ایک API کال متعلقہ پیرامیٹرز دیتی ہے؛ اس کے بعد تجزیہ مقامی طور پر ہوتا ہے، بغیر اضافی سرور درخواستوں کے۔