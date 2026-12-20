## order_close — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level method `order_close()` দিয়ে **আগে থেকে খোলা trading position সত্যিই বন্ধ** করা দেখানো হয়েছে।

হিসাব ও validation method-এর মতো নয়, `order_close()` একটি **বাস্তব trading operation** শুরু করে, যা:

* account state বদলায়;
* position বন্ধ করে;
* আর্থিক ফলাফল স্থির করে।

position আগে থেকে খোলা এবং তার `ticket` জানা থাকলে এই method ব্যবহার হয়।

---

## Method signature

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

মূল বিষয়গুলো:

* method-টি asynchronous;
* trading operation execute করে;
* নির্দিষ্ট ticket নিয়ে কাজ করে;
* execution result ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — সম্পূর্ণ position বন্ধ করা

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = close position completely
    slippage=20      # maximum acceptable slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] position বন্ধ হয়েছে")
else:
    print(f"[FAILED] code: {result.returned_code}")
    print(f"বিবরণ: {result.returned_code_description}")
```

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Position ticket নির্দিষ্ট করা

```python
ticket=123456
```

ticket দিয়ে নির্দিষ্ট position চেনা যায়:

* method-টি নিজে position খোঁজে না;
* position আছে কি না আগে পরীক্ষা করে না;
* সঠিক ticket দেওয়ার দায়িত্ব user-এর।

ticket ভুল হলে server error ফেরত দেয়।

---

### 2️⃣ `volume = 0` দিয়ে পুরো position বন্ধ

```python
volume=0
```

এই parameter-এর বৈশিষ্ট্য:

* `0` মানে **পুরো position বন্ধ**;
* বর্তমান position volume server নিজেই নির্ধারণ করে;
* প্রকৃত size জানা দরকার হয় না।

`volume > 0` দিলে **আংশিক close** হবে।

---

### 3️⃣ Slippage নিয়ন্ত্রণ

```python
slippage=20
```

এই parameter নির্ধারণ করে:

* সর্বোচ্চ গ্রহণযোগ্য price deviation;
* প্রতিকূল execution থেকে সুরক্ষা;
* trading constraint, API logic নয়।

price গ্রহণযোগ্য সীমার বাইরে চলে গেলে close request reject হতে পারে।

---

### 4️⃣ Trading operation execute

```python
result = await account.order_close(request)
```

এই ধাপে:

* server-এ trading command পাঠানো হয়;
* market price-এ position বন্ধের চেষ্টা হয়;
* account state বদলাতে পারে।

trading result-এ প্রভাব ফেলে বলে এটি একটি **ঝুঁকিপূর্ণ operation**।

---

### 5️⃣ Execution result পরীক্ষা

```python
result.returned_code
```

return code operation-এর ফল জানায়:

* `10009` — সফল execution;
* অন্য যেকোনো value — rejection।

rejection-এর কারণের text description-ও ফেরত আসে।

result পরীক্ষা করা method-টির সঠিক ব্যবহারের আবশ্যিক অংশ।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`order_close()`-এর কাজ:**

* position বন্ধের command পাঠানো;
* server-এ execute করার চেষ্টা করা;
* technical result ফেরত দেওয়া;

**user code-এর কাজ:**

* কোন position বন্ধ হবে তা বেছে নেওয়া;
* close volume নির্ধারণ করা;
* গ্রহণযোগ্য slippage নির্ধারণ করা;
* result বিশ্লেষণ করা;
* পরবর্তী সিদ্ধান্ত নেওয়া।

---

## সারসংক্ষেপ

`order_close()` method **নিয়ন্ত্রিতভাবে নির্দিষ্ট position বন্ধ** করতে ব্যবহৃত হয়।

সঠিক ব্যবহারের ধাপ:

> **request তৈরি → পাঠানো → result পরীক্ষা → পরবর্তী ব্যবস্থা**

automated trading system, risk management ও market exit strategy তৈরির এটি একটি মৌলিক building block।
