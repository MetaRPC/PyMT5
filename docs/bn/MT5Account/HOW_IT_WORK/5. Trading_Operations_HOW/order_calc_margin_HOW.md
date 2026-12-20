## order_calc_margin — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level method `order_calc_margin()` দিয়ে **নির্ধারিত risk অনুযায়ী গ্রহণযোগ্য position size অনুমান** করা দেখানো হয়েছে।

মনে রাখুন: এই উদাহরণে **কোনো trading operation করা হয় না**। method-টি শুধু হিসাবের জন্য, action হিসেবে নয়।

উদাহরণটির মূল লক্ষ্য:

> নির্ধারিত account risk না ছাড়িয়ে কত volume-এর position খোলা যায় তা বোঝা।

---

## Method signature

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

মূল বিষয়গুলো:

* method-টি asynchronous;
* trade খোলে না;
* fund reserve করে না;
* account state বদলায় না;
* শুধু হিসাব করা margin value ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — risk অনুযায়ী position size

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Calculate position size based on risk percentage"""

    # account summary-এর তথ্য নিন
    summary = await account.account_summary()

    # অর্থের অঙ্কে সর্বোচ্চ গ্রহণযোগ্য risk
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"{symbol}-এর risk অনুযায়ী position size:")
    print(f"  account balance: ${summary.account_balance:,.2f}")
    print(f"  risk: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # কয়েকটি সম্ভাব্য volume পরীক্ষা করুন
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'volume':<10} {'margin':<15} {'balance-এর %':<15}")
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

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Account balance নেওয়া

```python
summary = await account.account_summary()
```

এই ধাপে:

* account-এর বর্তমান balance নেওয়া হয়;
* risk হিসাবের ভিত্তি হিসেবে এটি ব্যবহার হয়।

এটি source data, trading operation নয়।

---

### 2️⃣ Percentage risk-কে অর্থের অঙ্কে রূপান্তর

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

উদাহরণ:

* balance = $10,000;
* risk = 2%;
* গ্রহণযোগ্য risk = $200।

এটি **সম্পূর্ণ user business logic**; API-এর অংশ নয়।

---

### 3️⃣ কাল্পনিক trade তৈরি

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

মনে রাখুন:

* trade-টি **খোলা হয় না**;
* parameter শুধু হিসাবের কাজে লাগে;
* `open_price` কাল্পনিক value হতে পারে।

request-টি *পরিকল্পিত* operation বর্ণনা করে, বাস্তব নয়।

---

### 4️⃣ প্রয়োজনীয় margin হিসাব

```python
result = await account.order_calc_margin(request)
```

এই ধাপে:

* server margin হিসাব করে;
* account setting, symbol ও order type বিবেচনায় নেওয়া হয়;
* `result.margin` নামে একটি number ফেরত আসে।

এই প্রক্রিয়ায় account state বদলায় না।

---

### 5️⃣ গ্রহণযোগ্য risk-এর সঙ্গে তুলনা

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

এখানে user code:

* হিসাব করা margin গ্রহণযোগ্য risk-এর সঙ্গে তুলনা করে;
* এই volume গ্রহণযোগ্য কি না সিদ্ধান্ত নেয়।

এই ধাপে API অংশ নেয় না।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`order_calc_margin()`-এর কাজ:**

* server side-এ margin হিসাব করা;
* কোনো position না খোলা;
* account-এ প্রভাব না ফেলা।

**user code-এর কাজ:**

* risk নির্ধারণ করা;
* volume বেছে নেওয়া;
* result-এর অর্থ বোঝা;
* trading-এর সিদ্ধান্ত নেওয়া।

---

## সারসংক্ষেপ

এই উদাহরণে নিরাপদ ও সঠিক ধাপ দেখানো হয়েছে:

> **trade পরিকল্পনা → margin হিসাব → risk মূল্যায়ন → সিদ্ধান্ত**

`order_calc_margin()` পরিকল্পনার ধাপের জন্য; trade খোলার **আগে** এটি ব্যবহার করুন।

এতে account state ঝুঁকিতে না ফেলেই তথ্যভিত্তিক সিদ্ধান্ত নেওয়া যায়।
