## market_book_release — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

`market_book_release()` method-টি একটি symbol-এর Depth of Market (DOM)-এর কাজ **স্পষ্টভাবে বন্ধ করার** জন্য তৈরি।

এটি data নেওয়া বা market analysis-এর জন্য নয়; **resource হিসেবে DOM-এর lifecycle ঠিকভাবে পরিচালনার** জন্য।

order book নিয়ে কাজ শেষ হলে **সব সময়** এই method call করতে হবে।

---

## market_book_release কেন দরকার

DOM **একবারের request নয়**; এটি একটি active resource:

* `market_book_add()` call করে এটি খোলা হয়;
* server ও terminal এটি চালু রাখে;
* resource ব্যবহার করে;
* নির্দিষ্ট সময় ধরে সক্রিয় থাকে।

system-কে **স্পষ্টভাবে জানাতে** `market_book_release()` দরকার যে:

> "এই order book আর দরকার নেই, resource মুক্ত করা যেতে পারে।"

এই call না করলে DOM সক্রিয় বলে গণ্য হয়।

---

## Method signature

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous;
* আগে থেকে তৈরি connection-এর মধ্যে কাজ করে;
* market data ফেরত দেয় না;
* server-এর সঙ্গে connection বন্ধ করে না।

---

## 🧩 কোডের উদাহরণ — context manager দিয়ে নিশ্চিতভাবে unsubscribe

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

এই উদাহরণে `market_book_release()` ব্যবহারের সঠিক পদ্ধতি দেখানো হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ DOM খোলা

```python
await account.market_book_add(symbol)
```

DOM active state-এ যায়:

* terminal order book ধরে রাখা শুরু করে;
* `market_book_get()` দিয়ে data পাওয়া যায়।

---

### 2️⃣ context-এর মধ্যে order book ব্যবহার

```python
yield
```

এই block-এ:

* DOM খোলা থাকবে বলে নিশ্চিত করা হয়;
* নিরাপদে এর state চাওয়া যায়;
* user code যেভাবেই শেষ হোক, cleanup চলে।

---

### 3️⃣ স্বয়ংক্রিয়ভাবে unsubscribe

```python
await account.market_book_release(symbol)
```

এই code **সব সময়** চলে:

* স্বাভাবিকভাবে বের হলে;
* `return` হলে;
* exception হলে।

resource ঠিকভাবে মুক্ত হবে—এটি তার গুরুত্বপূর্ণ নিশ্চয়তা।

---

## market_book_release কী করে এবং কী করে না

**যা করে:**

* symbol-এর DOM বন্ধ করে;
* terminal ও server-এর resource মুক্ত করে;
* order book subscription বন্ধ করে।

**যা করে না:**

* connection বন্ধ করে না;
* trading session শেষ করে না;
* অন্য symbol-এ প্রভাব ফেলে না;
* data ফেরত দেয় না।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`market_book_release()`-এর কাজ:**

* DOM lifecycle পরিচালনা করা;
* resource ব্যবহার শেষ করা।

**user code-এর কাজ:**

* DOM আর কখন দরকার নেই তা ঠিক করা;
* release call নিশ্চিত করা;
* architecture নির্ধারণ করা (`try/finally`, context manager ইত্যাদি)।

---

## সারসংক্ষেপ

`market_book_release()` method-টি একটি নির্দিষ্ট কাজের জন্য তৈরি:

> **order book-এর কাজ স্পষ্টভাবে ও নিরাপদে বন্ধ করা**

এটি ঐচ্ছিক নয়; DOM নিয়ে যেকোনো কাজে একে **অবশ্যক ধাপ** হিসেবে ধরতে হবে।

সঠিক ব্যবহারের ধাপ:

> **DOM খোলা → কাজ করা → সব সময় resource release করা**
