## account_summary — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `account_summary()` ব্যবহার করে **trading account-এর সারসংক্ষেপ** কীভাবে পাওয়া যায়, তা দেখানো হয়েছে।

একটি নির্দিষ্ট value ফেরত দেওয়া `account_info_*` method-গুলোর বিপরীতে, একসঙ্গে **একাধিক সম্পর্কিত account parameter** দরকার হলে `account_summary()` ব্যবহার করা হয়।

method-টি **একটি request** পাঠায় এবং আগে থেকেই একত্র করা account state-এর data-সহ একটি object ফেরত দেয়।

---

## Method signature

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `deadline` ও `cancellation_event` execution-এর সময়সীমা ও বাতিলকরণ নিয়ন্ত্রণ করে।
* method-টি `property_id` নেয় না, কারণ এটি একটি field নয়, **একগুচ্ছ value** ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — trading risk মূল্যায়ন

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # risk-এর উপাদানগুলো হিসাব করুন
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # risk score নির্ধারণ করুন
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # বর্তমান ক্ষতি পরীক্ষা করুন
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risk মূল্যায়ন: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Balance: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

এই উদাহরণে account-এর বর্তমান state পেতে `account_summary()` ব্যবহার করা হয়েছে; এরপর trading risk-এর মাত্রা মূল্যায়ন করা হয়।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Account summary-এর data সংগ্রহ

```python
summary = await account.account_summary()
```

এই ধাপে একটি asynchronous call করা হয়।

* method-টি account-এর সম্পূর্ণ state চায়;
* ফলাফলটি `summary` object;
* আলাদা field পড়তে বারবার API call করার দরকার হয় না।

এই line-এর পর প্রয়োজনীয় সব data localভাবেই পাওয়া যায়।

---

### 2️⃣ Summary থেকে value নেওয়া

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

এখানে server-এর সঙ্গে কোনো যোগাযোগ হয় না।

* `summary` একটি সাধারণ Python object;
* attribute হিসেবে value-গুলো পাওয়া যায়;
* field পড়ার কাজটি localভাবেই হয়।

প্রতিটি line আগে থেকে পাওয়া account state snapshot থেকে দরকারি parameter-টি বের করে।

---

### 3️⃣ Leverage অনুযায়ী প্রাথমিক risk মূল্যায়ন

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

এখান থেকে risk মূল্যায়নের application logic শুরু হয়।

* শুধু leverage value ব্যবহার করা হয়;
* threshold নির্ধারণ করা হয়;
* প্রাথমিক risk level বেছে নেওয়া হয়।

এই threshold-গুলো application-এর নিজস্ব logic-এর অংশ; API কীভাবে কাজ করে তার সঙ্গে এগুলোর সম্পর্ক নেই।

---

### 4️⃣ বর্তমান ক্ষতির অতিরিক্ত যাচাই

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

দ্বিতীয় এই যাচাইটি প্রাথমিক মূল্যায়নকে সম্পূরক করে।

* বর্তমান equity-এর সঙ্গে balance তুলনা করা হয়;
* ক্ষতি নির্ধারিত threshold ছাড়ালে risk level বাড়ানো হয়।

এখানে কোনো বিশেষ নিয়ম ছাড়াই সাধারণ গাণিতিক তুলনা করা হয়েছে।

---

### 5️⃣ Output দেখানো ও result ফেরত

```python
print(f"Risk মূল্যায়ন: {risk}")
...
return risk
```

function-এর শেষে:

* চূড়ান্ত risk মূল্যায়ন দেখানো হয়;
* risk level-এর string value ফেরত দেওয়া হয়।

এরপর এই result দিয়ে কী করা হবে, তা call করা code ঠিক করে।

---

## সারসংক্ষেপ

এই উদাহরণে **account state snapshot** পাওয়ার উৎস হিসেবে `account_summary()` ব্যবহার করা হয়েছে।

একটি API call-এ সম্পর্কিত একগুচ্ছ parameter ফেরত আসে। এরপর অতিরিক্ত server request ছাড়াই analysis ও সিদ্ধান্ত নেওয়ার logic localভাবে চলে।
