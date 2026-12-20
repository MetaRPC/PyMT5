## opened_orders_tickets — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `opened_orders_tickets()` দিয়ে **identifier (ticket ID) অনুযায়ী trading account-এর state পরিবর্তন** কীভাবে track করতে হয়, তা দেখানো হয়েছে।

বিস্তারিত তথ্য দেওয়া `opened_orders()`-এর বিপরীতে, এই method-টি **কম data-তে পরিবর্তন পর্যবেক্ষণের** জন্য তৈরি:

* নতুন order বা position তৈরি হওয়া;
* আগের order বা position বন্ধ হওয়া।

background-এ পর্যবেক্ষণ ও পরিবর্তনের প্রতিক্রিয়ায় logic চালানোর জন্য এটি বিশেষভাবে উপযোগী।

---

## Method signature

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* filtering parameter নেয় না;
* শুধু identifier (ticket) ফেরত দেয়;
* order বা position-এর বিস্তারিত তথ্য দেয় না।

---

## 🧩 কোডের উদাহরণ — ticket দিয়ে পরিবর্তন পর্যবেক্ষণ

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] নতুন ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] বন্ধ ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

এই উদাহরণে trading state-এর পরিবর্তন track করতে একটি সাধারণ observation loop তৈরি করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ আগের state সংরক্ষণ

```python
previous_tickets = set()
```

* দ্রুত তুলনার জন্য `set` ব্যবহার করা হয়;
* এতে আগের iteration-এর ticket রাখা হয়।

---

### 2️⃣ বর্তমান ticket-এর list নেওয়া

```python
data = await account.opened_orders_tickets()
```

এই ধাপে:

* একটি asynchronous call করা হয়;
* server ফেরত দেয়:

  * `opened_orders_tickets`
  * `opened_position_tickets`

এগুলো numeric identifier-এর দুটি আলাদা list।

---

### 3️⃣ Order ও position একত্র করা

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

এখানে:

* list-দুটি একত্র করা হয়;
* `set`-এ রূপান্তর করা হয়;
* account-এর ticket-গুলোর বর্তমান state তৈরি হয়।

---

### 4️⃣ State তুলনা

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

set-এর সাধারণ operation ব্যবহার করা হয়:

* `new` — শেষ poll-এর পর যোগ হওয়া ticket;
* `closed` — তালিকা থেকে হারিয়ে যাওয়া ticket।

---

### 5️⃣ পরিবর্তনের প্রতিক্রিয়া

```python
for ticket in new:
    print(f"[+] নতুন ticket: #{ticket}")
```

user code:

* কীভাবে প্রতিক্রিয়া জানাবে তা নিজেই ঠিক করে;
* log লিখতে, UI update করতে বা logic চালু করতে পারে।

API method পরিবর্তনের অর্থ ব্যাখ্যা করে না।

---

### 6️⃣ State update

```python
previous_tickets = current_tickets
```

পরের loop iteration-এর জন্য বর্তমান state সংরক্ষণ করা হয়।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`opened_orders_tickets()`-এর কাজ:**

* শুধু order ও position-এর identifier ফেরত দেওয়া;
* price, volume বা profit না দেওয়া;
* সময়ের সঙ্গে পরিবর্তন track না করা।

**`monitor_tickets()`-এর কাজ:**

* polling loop চালানো;
* state তুলনা করা;
* কী যোগ হয়েছে ও কী হারিয়েছে তা নির্ধারণ করা;
* সিদ্ধান্ত নেওয়া।

---

## সারসংক্ষেপ

এই উদাহরণে **কম data-তে state পর্যবেক্ষণের** ধাপ দেখানো হয়েছে:

> **identifier নেওয়া → state তুলনা → পরিবর্তনে প্রতিক্রিয়া**

`opened_orders_tickets()` পরিবর্তন track করার জন্য প্রয়োজনীয় ন্যূনতম data দেয়; পর্যবেক্ষণ ও ব্যাখ্যার সব logic user code-এ থাকে।
