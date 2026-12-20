## order_calc_profit — یہ کیسے کام کرتا ہے۔

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ **تجارت کو انجام دینے سے پہلے ممکنہ منافع یا نقصان کا حساب لگانے کے لیے کس طرح کم درجے کا میتھڈ `order_calc_profit()` استعمال کرنا ہے۔

اہم: اس مثال میں **کوئی تجارتی آپریشن نہیں کیا جاتا**۔ یہ میتھڈ صرف حساب کے لیے استعمال کیا جاتا ہے — ایک کیلکولیٹر کے طور پر، عمل کے طور پر نہیں۔

مثال کا بنیادی کام:

> پوزیشن کھولنے سے پہلے تجارتی عملداری کا اندازہ لگانے کے لیے رسک/انعام کے تناسب کا حساب لگائیں۔

---

## میتھڈ کا دستخط

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData

```

اہم نکات:

* میتھڈ async کرونس ہے۔
* تجارت نہیں کھولتا
* فنڈز محفوظ نہیں کرتا ہے۔
* اکاؤنٹ کی حالت کو تبدیل نہیں کرتا ہے۔
* صرف حسابی منافع/نقصان کی قیمت لوٹاتا ہے۔

---

## 🧩 کوڈ کی مثال — رسک/انعام کا حساب```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # 50 pips SL
        take_profit = 1.10100  # 100 pips TP

        # Calculate potential loss (hitting SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calculate potential profit (hitting TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Entry: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R Ratio: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())

```

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ کنکشن اور سیٹ اپ```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)

```

اس مرحلے پر:

* MT5Account مثال کنکشن کی اسناد کے ساتھ بنائی گئی ہے۔
* میٹا ٹریڈر 5 ٹرمینل سے کنکشن gRPC کے ذریعے قائم کیا گیا ہے
* بیس چارٹ کی سمبل ابتدا کے لیے مخصوص کی گئی ہے۔

یہ کسی بھی آپریشن سے پہلے ضروری کنکشن کا معیاری میتھڈ کار ہے۔

---

### 2️⃣ تجارتی پیرامیٹرز کی وضاحت کرنا```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP

```

یہاں:

* داخلہ قیمت کی وضاحت کی گئی ہے (منصوبہ بند افتتاحی قیمت)
* سٹاپ نقصان کی سطح اندراج کے نیچے 50 pips مقرر کی گئی ہے۔
* ٹیک پرافٹ لیول داخلے کے اوپر 100 پِپس مقرر ہے۔

یہ منصوبہ بندی کے مقاصد کے لیے ** فرضی اقدار** ہیں۔ ابھی تک کوئی تجارت نہیں کھلی ہے۔

---

### 3️⃣ ممکنہ نقصان کا حساب لگانا (خطرہ)```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)

```

سمجھنے کے لئے اہم:

**تجارت** نہیں کھولی گئی**
* ہم حساب لگاتے ہیں کہ اگر سٹاپ کا نقصان ہوتا ہے تو کیا ہوگا۔
* `open_price=entry` اور `close_price=stop_loss` بدترین صورت حال کی تقلید کرتے ہیں
* `abs()` استعمال کیا جاتا ہے کیونکہ نقصان منفی قدر لوٹاتا ہے۔

درخواست ایک *منصوبہ بندی* کی وضاحت کرتی ہے، نہ کہ حقیقی آپریشن۔

---

### 4️⃣ ممکنہ منافع کا حساب لگانا (انعام)```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit

```

اس مرحلے پر:

* سرور منافع کا حساب لگاتا ہے اگر ٹیک پرافٹ مارا جاتا ہے۔
* ایک جیسے تجارتی پیرامیٹرز (سمبل، حجم، آرڈر کی قسم)
* صرف `close_price` میں فرق ہے — اب یہ ٹیک پرافٹ لیول ہے۔
* نتیجہ مثبت قدر ہے جو ممکنہ فائدہ کی نمائندگی کرتا ہے۔

اس عمل میں اکاؤنٹ کی کوئی حالت تبدیل نہیں ہوتی ہے۔

---

### 5️⃣ رسک/انعام کے تناسب کا حساب لگانا```python
rr_ratio = reward / risk

```

یہاں صارف کوڈ:

* ممکنہ انعام کو ممکنہ خطرے سے تقسیم کرتا ہے۔
* رسک/انعام کا تناسب پیدا کرتا ہے۔
* مثال: اگر انعام=$100 اور خطرہ=$50، R:R = 2.0 (یا 1:2)

API اس مرحلے میں حصہ نہیں لیتا ہے - یہ خالص کاروباری منطق ہے۔

---

### 6️⃣ نتائج دکھانا```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  Entry: {entry}")
print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
print(f"  R:R Ratio: 1:{rr_ratio:.2f}")

```آؤٹ پٹ مثال:

```
[RISK/REWARD ANALYSIS]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R Ratio: 1:2.00

```

یہ تاجر کو ظاہر کرتا ہے کہ ہر $1 خطرے میں پڑنے پر، وہ $2 حاصل کر سکتے ہیں - ایک سازگار 1:2 رسک/انعام کا تناسب۔

---

## کم درجے کے میتھڈ کار کا کردار

ذمہ داری کی واضح حد:

**`order_calc_profit()`**:

* سرور سائیڈ منافع کا حساب لگاتا ہے۔
* سمبل کی خصوصیات، لاٹ سائز، اور قیمت کی نقل و حرکت کو مدنظر رکھتا ہے۔
*کچھ نہیں کھلتا
* اکاؤنٹ کو متاثر نہیں کرتا ہے۔

**صارف کوڈ**:

* داخلے، نقصان کو روکنے، اور منافع کی سطح کی وضاحت کرتا ہے۔
* دو حساب لگاتا ہے (خطرہ اور انعام)
* نتیجہ کی تشریح کرتا ہے۔
* R:R تناسب کی بنیاد پر تجارتی فیصلے کرتا ہے۔

---

## خلاصہ

یہ مثال پیشہ ورانہ تجارتی پیٹرن کی وضاحت کرتی ہے:

> **منصوبہ تجارت → خطرے کا حساب لگائیں → انعام کا حساب لگائیں → تناسب کا اندازہ کریں → فیصلہ کریں**

`order_calc_profit()` میتھڈ بالکل منصوبہ بندی کے مرحلے کے لیے ہے اور اسے **تجارت کھولنے سے پہلے** استعمال کیا جانا چاہیے، بعد میں نہیں۔

یہ اکاؤنٹ کی حالت کو خطرے میں ڈالے بغیر باخبر فیصلے کرنے کی اجازت دیتا ہے۔

**عام استعمال کے معاملات:**

* تجارت میں داخل ہونے سے پہلے رسک/انعام کے تناسب کا حساب لگائیں۔
* اس بات کا تعین کریں کہ آیا تجارتی سیٹ اپ آپ کے تجارتی قواعد پر پورا اترتا ہے (مثال کے طور پر، کم از کم 1:2 R:R)
* مختلف لاٹ سائزز کے لیے پائپ ویلیو کا حساب لگائیں۔
* مختلف سمبلوں میں منافع کا موازنہ کریں۔
* متوقع منافع/نقصان کی بنیاد پر باہر نکلنے کی آرڈرت عملی بنائیں