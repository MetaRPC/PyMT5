## tick_value_with_size — یہ کیسے کام کرتا ہے۔

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ کس طرح کم سطح کے asynchronous میتھڈ `tick_value_with_size()` کا استعمال کرتے ہوئے **کسی آلے کی ٹک ویلیو اور ٹک سائز** حاصل کریں اور اس ڈیٹا کو**قابل قبول اسٹاپ لاس فاصلے کا حساب لگانے کے لیے استعمال کریں۔

یہ میتھڈ انسٹرومنٹ مارکیٹ پیرامیٹرز کے ماخذ کے طور پر استعمال کیا جاتا ہے، جبکہ تمام خطرے کے حساب کتاب صارف کوڈ کی طرف سے کیے جاتے ہیں۔

---

## میتھڈ کا دستخط

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):

```

اہم نکات:

* میتھڈ asyncکرونس ہے اور اسے `await` کے ساتھ پکارا جاتا ہے
* سمبلوں کی فہرست قبول کرتا ہے (چاہے صرف ایک کی ضرورت ہو)
* ٹک ویلیو اور ٹک سائز کے پیرامیٹرز واپس کرتا ہے۔
* کوئی خطرہ یا SL حساب نہیں کرتا ہے۔

---

## 🧩 کوڈ کی مثال — سٹاپ لاس کے فاصلے کا حساب لگانا```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calculate maximum SL distance for given max loss"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calculate pips allowed
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss Calculation for {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Max Loss: ${max_loss:.2f}")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")
    print(f"  Max SL distance: {max_pips:.1f} pips")

    return max_pips

```

یہ مثال مارکیٹ کے ڈیٹا کی بنیاد پر صارف کی سطح کے اسٹاپ لاس پیرامیٹر کے مکمل حساب کتاب کو ظاہر کرتی ہے۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ انسٹرومنٹ ٹک پیرامیٹرز حاصل کرنا```python
data = await account.tick_value_with_size(symbols=[symbol])

```

اس مرحلے پر:

* ایک async ہارونس درخواست کی جاتی ہے۔
* سرور آلے کے پیرامیٹرز واپس کرتا ہے۔
* ڈیٹا ایک `symbol_tick_size_infos` فہرست کے طور پر آتا ہے۔

میتھڈ یہ نہیں جانتا کہ ان اقدار کو کس طرح استعمال کیا جائے گا۔

---

### 2️⃣ سمبل ڈیٹا کی دستیابی کی جانچ کرنا```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")

```

یہ صارف کی سطح کا تحفظ ہے:

* چیک کرتا ہے کہ آیا سرور نے ڈیٹا واپس کیا۔
* اگر ڈیٹا غائب ہو تو حساب بند کر دیتا ہے۔

---

### 3️⃣ سمبل ڈیٹا نکالنا```python
info = data.symbol_tick_size_infos[0]

```

ہر عنصر پر مشتمل ہے:

* `TradeTickValue` — ایک ٹک کی قدر
* ٹک سائز اور معاہدے کے پیرامیٹرز

صارف منتخب کرتا ہے کہ کن فیلڈز کو استعمال کرنا ہے۔

---

### 4️⃣ پِپ ویلیو کا حساب لگانا```python
profit_per_pip = info.TradeTickValue * 10 * lots

```

کاروباری منطق یہاں سے شروع ہوتی ہے:

* ٹک ویلیو کو چھوٹا کیا گیا ہے۔
* لاٹ میں پوزیشن والیوم کا حساب ہے۔
* پائپ سائز کے بارے میں ایک مفروضہ استعمال کیا جاتا ہے۔

API اس حساب کو انجام نہیں دیتا ہے۔

---

### 5️⃣ قابل قبول اسٹاپ لاس فاصلے کا حساب لگانا```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

```

اس مرحلے پر:

* زیادہ سے زیادہ قابل قبول نقصان کو پیپس میں تبدیل کیا جاتا ہے۔
* صفر سے تقسیم کے خلاف تحفظ شامل کیا گیا ہے۔

یہ مکمل طور پر صارف کی سطح کا فیصلہ ہے۔

---

### 6️⃣ آؤٹ پٹ اور نتیجہ کی واپسی.

```python
return max_pips

```

فنکشن پہلے سے تشریح شدہ قدر واپس کرتا ہے، جو تجارتی فیصلوں میں استعمال کے لیے تیار ہے۔

---

## کم درجے کے میتھڈ کار کا کردار

ذمہ داری کی واضح حد:

**`tick_value_with_size()`**:

* ٹک ویلیو اور سائز کے پیرامیٹرز واپس کرتا ہے۔
* پوزیشن والیوم نہیں جانتا
* قابل قبول خطرہ نہیں جانتا
* اسٹاپ لاس کا حساب نہیں لگاتا

**صارف کوڈ**:

* حجم اور خطرہ کا تعین کرتا ہے۔
* تمام حسابات انجام دیتا ہے۔
* تجارتی فیصلے کرتا ہے۔

---

## خلاصہ

یہ مثال ایک بنیادی خطرے کے پیٹرن کی وضاحت کرتی ہے:

> **مارکیٹ کے پیرامیٹرز حاصل کریں → خطرے کا حساب لگائیں → تجارتی سطحوں کا تعین کریں**

`tick_value_with_size()` میتھڈ سورس ڈیٹا فراہم کرتا ہے، جب کہ تمام رسک مینجمنٹ منطق کو صارف کی طرف سے لاگو کیا جاتا ہے۔