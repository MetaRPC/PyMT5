## order_send — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে result সামলানো ও retry logic-সহ server-এ **বাস্তব trading order পাঠাতে** low-level method `order_send()` ব্যবহার দেখানো হয়েছে।

`order_send()` পুরো trading chain-এর গুরুত্বপূর্ণ ধাপ:

* এর আগে হিসাব ও check করা হয়;
* এর পর account state বদলাতে পারে।

এখানেই trading-এর সিদ্ধান্ত বাস্তব action হয়।

---

## Method signature

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

মূল বিষয়গুলো:

* method-টি asynchronous;
* বাস্তব trading operation execute করে;
* server-এ order পাঠায়;
* execution result ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — retry logic-সহ order পাঠানো

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order with retry",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] {attempt}-তম চেষ্টায় order execute হয়েছে")
        print(f"deal: #{result.deal}, price: {result.price}")
        break
    else:
        print(f"[FAILED] code: {result.returned_code}")
        print(f"কারণ: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Trading request তৈরি

```python
request = OrderSendRequest(...)
```

এই ধাপে:

* সম্পূর্ণ trading order তৈরি করা হয়;
* দরকারি সব parameter নির্দিষ্ট করা হয়;
* request-এ ভবিষ্যৎ trade-এর সব বিবরণ থাকে।

বাস্তব trading-এও এই একই object ব্যবহার হয়।

---

### 2️⃣ Server-এ order পাঠানো

```python
result = await account.order_send(request)
```

প্রতিটি call-এ:

* trading server-এ request পাঠানো হয়;
* server order execute করার চেষ্টা করে;
* execution result ফেরত আসে।

মনে রাখুন: exception না হওয়া মানেই **সফলতা নয়**।

---

### 3️⃣ Execution result পরীক্ষা

```python
result.returned_code
```

return code operation-এর ফল জানায়:

* `10009` — order সফলভাবে execute হয়েছে;
* অন্য যেকোনো value — rejection।

এ ছাড়াও server ফেরত দেয়:

* deal number (`deal`);
* execution price (`price`);
* reject হওয়ার কারণের text description।

---

### 4️⃣ Retry logic

```python
for attempt in range(...)
```

Retry logic **পুরোপুরি user code-এ** থাকে:

* API স্বয়ংক্রিয়ভাবে retry করে না;
* কতবার চেষ্টা হবে user ঠিক করেন;
* চেষ্টাগুলোর মাঝে বিরতি রাখা হয়।

এতে পরিবর্তনশীল market condition-এর সঙ্গে মানিয়ে নেওয়া যায়।

---

### 5️⃣ Loop শেষ হওয়া

loop শেষ হয়:

* order সফলভাবে execute হলে;
* অথবা সব চেষ্টা শেষ হলে।

দুই ক্ষেত্রেই operation-এর ফল user code-এর কাছে স্পষ্ট থাকে।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`order_send()`-এর কাজ:**

* trading order পাঠানো;
* server-এ execute করার চেষ্টা করা;
* technical result ফেরত দেওয়া;
* সফলতার নিশ্চয়তা না দেওয়া;
* retry না করা।

**user code-এর কাজ:**

* trading-এর সিদ্ধান্ত তৈরি করা;
* retry strategy নির্ধারণ করা;
* result বিশ্লেষণ করা;
* বারবার request পাঠানোর risk সামলানো।

---

## সারসংক্ষেপ

`order_send()` trading chain-এর শেষ ধাপ:

> **হিসাব → validation → পাঠানো → result**

সঠিক ব্যবহারের জন্য:

* `returned_code` পরীক্ষা করা;
* rejection সামলানো;
* retry-এর সংখ্যা বুঝেশুনে নিয়ন্ত্রণ করা।

এই পদ্ধতিতে বাস্তব market condition-এ trading system আরও নির্ভরযোগ্য ও পূর্বানুমেয় হয়।
