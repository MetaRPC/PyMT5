## order_check — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে server-এ পাঠানোর আগে **trade request execute করা যাবে কি না যাচাই** করতে low-level method `order_check()` ব্যবহার দেখানো হয়েছে।

trade পাঠানোর আগের *pre-trade validation* ধাপে method-টি এই প্রশ্নের উত্তর দেয়:

> "বর্তমান পরিস্থিতিতে server কি এই trade গ্রহণ করবে?"

মনে রাখুন: `order_check()` **trade খোলে না** বা **account state বদলায় না**; এটি শুধু যাচাইয়ের জন্য।

---

## Method signature

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

মূল বিষয়গুলো:

* method-টি asynchronous;
* প্রায় সম্পূর্ণ trade request নেয়;
* server side-এ validation করে;
* order তৈরি বা fund reserve করে না।

---

## 🧩 কোডের উদাহরণ — একাধিক volume পরীক্ষা

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("EURUSD BUY-এর volume পরীক্ষা:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ সম্ভাব্য volume পরীক্ষা

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

এখানে user code:

* সম্ভাব্য position size নির্ধারণ করে;
* কোনটি গ্রহণযোগ্য তা আগে থেকে জানে না;
* যাচাইয়ের tool হিসেবে `order_check()` ব্যবহার করে।

---

### 2️⃣ Trade request তৈরি

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

মনে রাখুন:

* request structure বাস্তব order-এর মতো;
* গুরুত্বপূর্ণ parameter-গুলো নির্দিষ্ট করা হয়;
* এটি *পরিকল্পিত* trade, বাস্তব trade নয়।

---

### 3️⃣ Server side-এ order যাচাই

```python
result = await account.order_check(request)
```

এই ধাপে server পরীক্ষা করে:

* parameter সঠিক কি না;
* পর্যাপ্ত fund আছে কি না;
* broker-এর trading restriction;
* বর্তমান market condition;
* execution সম্ভব কি না (filling, deviation)।

account state বদলায় না।

---

### 4️⃣ Validation result বিশ্লেষণ

```python
result.mql_trade_check_result.returned_code
```

এর অর্থ:

* `0` — order execute করা যাবে;
* শূন্য নয় এমন value — order reject হবে।

এ ছাড়াও ফেরত আসে:

* হিসাব করা margin;
* trade-এর পর free margin;
* reject হওয়ার কারণ জানানো text comment।

---

### 5️⃣ গ্রহণযোগ্য volume-এর সীমা নির্ধারণ

বিভিন্ন volume পরীক্ষা করে user code:

* সর্বোচ্চ গ্রহণযোগ্য volume খুঁজে পায়;
* কোন volume থেকে reject হচ্ছে তা দেখে;
* সীমাবদ্ধতার নির্দিষ্ট কারণ পায়।

বাস্তব trade করার আগে এটিই শেষ ধাপ।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`order_check()`-এর কাজ:**

* server-এ trade request validate করা;
* validation-এর technical result ফেরত দেওয়া;
* trading-এর সিদ্ধান্ত না নেওয়া।

**user code-এর কাজ:**

* trade parameter তৈরি করা;
* বিভিন্ন volume পরীক্ষা করা;
* result-এর অর্থ বোঝা;
* order পাঠানো হবে কি না ঠিক করা।

---

## সারসংক্ষেপ

এই উদাহরণে trade করার আগে শেষ নিরাপদ ধাপ দেখানো হয়েছে:

> **execute করা যাবে কি না যাচাই → result বিশ্লেষণ → সিদ্ধান্ত**

`order_check()` কঠোর pre-trade validation-এর জন্য তৈরি। dynamicভাবে volume বাছাই এবং automated trading-এ এটি **`order_send()`-এর আগে** ব্যবহার করুন।
