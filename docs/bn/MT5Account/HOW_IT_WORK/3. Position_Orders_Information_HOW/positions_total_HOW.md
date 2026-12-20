## positions_total — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `positions_total()` দিয়ে account-এ **বর্তমানে কতটি position খোলা আছে** তা জেনে নির্দিষ্ট target value-এর সঙ্গে তুলনা করা হয়েছে।

risk management ও trading state নিয়ন্ত্রণে এ ধরনের কাজ সাধারণ:

* position-এর সর্বোচ্চ সংখ্যা সীমিত করা;
* নির্দিষ্ট সংখ্যক trade বজায় রাখা;
* account-এ অতিরিক্ত চাপ পড়ছে কি না নিয়ন্ত্রণ করা।

method-টি শুধু প্রকৃত বর্তমান state জানার উৎস হিসেবে ব্যবহার করা হয়।

---

## Method signature

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* filter বা parameter নেয় না;
* **শুধু খোলা position-এর সংখ্যা** ফেরত দেয়;
* কোনো check বা তুলনা করে না।

---

## 🧩 কোডের উদাহরণ — position-এর সংখ্যা target value-এর সঙ্গে তুলনা

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] target ঠিক পূরণ হয়েছে: {current}টি position")
    elif difference > 0:
        print(f"[INFO] target-এর চেয়ে {abs(difference)}টি বেশি ({current}/{target_positions})")
    else:
        print(f"[INFO] target-এর চেয়ে {abs(difference)}টি কম ({current}/{target_positions})")

    return result
```

এই উদাহরণে trading state-কে নির্দিষ্ট limit-এর সঙ্গে মিলিয়ে ব্যবহারিক check করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ বর্তমান position-এর সংখ্যা জানা

```python
data = await account.positions_total()
current = data.total_positions
```

এই ধাপে:

* একটি asynchronous request পাঠানো হয়;
* server **খোলা** position-এর সংখ্যা ফেরত দেয়;
* অতিরিক্ত কোনো তথ্য পাঠানো হয় না।

method-টি history নয়, বর্তমান state ফেরত দেয়।

---

### 2️⃣ Target value-এর সঙ্গে তুলনা

```python
difference = current - target_positions
```

এখান থেকে user logic শুরু হয়:

* target value থেকে পার্থক্য হিসাব করা হয়;
* positive value মানে limit ছাড়িয়ে গেছে;
* negative value মানে position-এর সংখ্যা কম।

---

### 3️⃣ Status তৈরি

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

status পুরোপুরি user code-এ নির্ধারিত হয়:

* `exact` — বর্তমান সংখ্যা target-এর সমান;
* `above` — প্রয়োজনের চেয়ে বেশি position;
* `below` — প্রয়োজনের চেয়ে কম position।

API result-এর অর্থ ব্যাখ্যা করে না।

---

### 4️⃣ Result অনুযায়ী ব্যবস্থা

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

এই ধাপে:

* সিদ্ধান্ত নেওয়া হয়;
* log লেখা হয়;
* দরকার হলে এখানে trading logic রাখা যায় (position বন্ধ/খোলা)।

---

### 5️⃣ একত্র করা result ফেরত

```python
return result
```

function-টি আগে থেকে ব্যাখ্যা করা state-সহ structure ফেরত দেয়।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`positions_total()`-এর কাজ:**

* শুধু খোলা position-এর সংখ্যা ফেরত দেওয়া;
* "target" বা "limit" বলতে কী বোঝায় তা না জানা;
* সিদ্ধান্ত না নেওয়া।

**user code-এর কাজ:**

* target value নির্ধারণ করা;
* বর্তমান state-এর সঙ্গে target তুলনা করা;
* result-এর অর্থ বোঝা;
* পরবর্তী action নেওয়া।

---

## সারসংক্ষেপ

এই উদাহরণে state নিয়ন্ত্রণের সহজ কিন্তু গুরুত্বপূর্ণ ধাপ দেখানো হয়েছে:

> **বর্তমান value নেওয়া → target-এর সঙ্গে তুলনা → সিদ্ধান্ত**

`positions_total()` account-এর প্রকৃত state জানায়; নিয়ন্ত্রণ ও পরিচালনার সব logic user code-এ থাকে।
