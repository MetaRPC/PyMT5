## market_book_add / market_book_get / market_book_release — এগুলো কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে Depth of Market (DOM) ব্যবহারের **সম্পূর্ণ lifecycle** দেখানো হয়েছে:

1. একটি symbol-এর DOM-এ subscribe করা;
2. নির্দিষ্ট বিরতিতে order book-এর বর্তমান state নেওয়া;
3. order level দেখানো;
4. নিয়মমতো subscription বন্ধ করা।

এখানে DOM সময়ের সঙ্গে update হওয়া **live market state** হিসেবে ব্যবহৃত; low-level method-গুলো data source ও control operation হিসেবে কাজ করে।

---

## ব্যবহৃত method-গুলো

এই উদাহরণে তিনটি low-level method ব্যবহার করা হয়েছে:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

এগুলোর কাজ:

* `market_book_add` — DOM খোলে এবং subscription নিবন্ধন করে;
* `market_book_get` — order book-এর বর্তমান snapshot ফেরত দেয়;
* `market_book_release` — DOM বন্ধ করে এবং resource ছেড়ে দেয়।

---

## 🧩 কোডের উদাহরণ — DOM-এ subscribe করে পর্যবেক্ষণ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Subscribe and monitor DOM for specified duration"""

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
        # 1. DOM-এ subscribe করুন
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} DOM-এ subscribe করা যায়নি")
            return

        print(f"[SUBSCRIBED] {duration} সেকেন্ড ধরে {symbol} DOM পর্যবেক্ষণ করা হচ্ছে\n")

        start_time = asyncio.get_event_loop().time()

        # 2. নির্দিষ্ট বিরতিতে DOM snapshot পড়ুন
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # screen পরিষ্কার করুন

            print(f"=== {symbol} বাজারের গভীরতা ===")
            print(f"মোট level: {len(dom_data.mql_book_infos)}\n")

            print(f"{'type':<10} {'price':<15} {'volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. DOM থেকে unsubscribe করুন
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} DOM পর্যবেক্ষণ বন্ধ হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ DOM-এ subscribe করা

```python
result = await account.market_book_add(symbol)
```

এই ধাপে:

* terminal symbol-টির order book খোলে;
* server DOM state ধরে রাখা শুরু করে;
* operation সফল হয়েছে কি না, সেই flag ফেরত আসে।

এই ধাপ ছাড়া `market_book_get` কাজ করবে না।

---

### 2️⃣ পর্যবেক্ষণের loop

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

loop-টি:

* নির্দিষ্ট সময় ধরে চলে;
* নিয়মিত DOM-এর বর্তমান state চায়;
* history সংরক্ষণ করে না—শুধু বর্তমান snapshot রাখে।

---

### 3️⃣ Order book-এর বর্তমান state নেওয়া

```python
dom_data = await account.market_book_get(symbol)
```

method-টি ফেরত দেয়:

* order level-এর একটি list;
* প্রতিটি level-এ price, volume ও type থাকে।

এটি **এই মুহূর্তের market state-এর snapshot**।

---

### 4️⃣ Level দেখানো

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

user code:

* কয়টি level দেখানো হবে তা বেছে নেয়;
* order type (BUY / SELL)-এর অর্থ নির্ধারণ করে;
* output-এর format ঠিক করে।

data কীভাবে দেখানো হবে, API তা ঠিক করে না।

---

### 5️⃣ Subscription বন্ধ করা

```python
await account.market_book_release(symbol)
```

মনে রাখুন:

* DOM স্পষ্টভাবে বন্ধ করতে হয়;
* এতে server ও terminal-এর resource মুক্ত হয়;
* তা না হলে subscription চালু থেকে যায়।

---

## Low-level method-গুলোর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`market_book_add`-এর কাজ:**

* DOM খোলা;
* subscription নিবন্ধন করা।

**`market_book_get`-এর কাজ:**

* order book-এর বর্তমান snapshot ফেরত দেওয়া;
* data stream না করা।

**`market_book_release`-এর কাজ:**

* DOM বন্ধ করা;
* resource মুক্ত করা।

**user code-এর কাজ:**

* polling কত ঘন ঘন হবে তা নির্ধারণ করা;
* data format করা;
* কতক্ষণ market পর্যবেক্ষণ করা হবে তা ঠিক করা।

---

## সারসংক্ষেপ

এই উদাহরণে DOM ব্যবহারের প্রচলিত ধাপ দেখানো হয়েছে:

> **subscribe → নিয়মিত state নেওয়া → process → নিয়মমতো unsubscribe**

low-level method DOM ব্যবহারের নিয়ন্ত্রণ করে; পর্যবেক্ষণ ও data ব্যবহারের সব logic user code-এ থাকে।
