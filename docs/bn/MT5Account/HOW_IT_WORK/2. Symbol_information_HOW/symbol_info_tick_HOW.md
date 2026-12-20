## symbol_info_tick — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_info_tick()` দিয়ে symbol-এর বর্তমান tick নেওয়া এবং **trade-এর আগে market data নিজস্ব নিয়মে যাচাই** করা দেখানো হয়েছে।

tick হলো সর্বশেষ পাওয়া market information (Bid, Ask, time ইত্যাদি)। শুধু tick পাওয়া মানেই data trading-এর উপযোগী—এ নিশ্চয়তা নেই। তাই উদাহরণে user code-এ data যাচাইও দেখানো হয়েছে।

---

## Method signature

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `symbol` — trading symbol-এর নাম।
* method-টি সর্বশেষ জানা tick-সহ object ফেরত দেয়।
* method-টি data সঠিক কি না যাচাই করে না।

---

## 🧩 কোডের উদাহরণ — trade-এর আগে tick যাচাই

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"অবৈধ price: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"অবৈধ spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick অনেক পুরোনো: {age} সেকেন্ড")
                return False

        print("tick যাচাই সফল হয়েছে")
        return True

    except Exception as e:
        print(f"যাচাইয়ে error: {e}")
        return False
```

এই উদাহরণে **trading operation পাঠানোর আগে** করা একটি সাধারণ safety check দেখানো হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ সর্বশেষ tick নেওয়া

```python
tick = await account.symbol_info_tick(symbol)
```

এই ধাপে:

* একটি asynchronous call করা হয়;
* terminal symbol-এর সর্বশেষ জানা tick ফেরত দেয়;
* `tick` object-এ price ও time থাকে।

method-টি data-কে কোনো ব্যাখ্যা ছাড়াই "as is" ফেরত দেয়।

---

### 2️⃣ Bid ও Ask price পরীক্ষা

```python
if tick.bid <= 0 or tick.ask <= 0:
```

price-গুলো বৈধ কি না পরীক্ষা করা হয়:

* `<= 0` value মানে বৈধ quote নেই;
* এ ধরনের data trading-এ ব্যবহার করা যায় না।

---

### 3️⃣ Spread পরীক্ষা

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

এখানে price-গুলোর যৌক্তিক সামঞ্জস্য পরীক্ষা করা হয়:

* Ask, Bid-এর চেয়ে বেশি হতে হবে;
* spread positive হতে হবে।

---

### 4️⃣ Tick কতটা সাম্প্রতিক তা পরীক্ষা

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

tick-এর সময়ের সঙ্গে বর্তমান সময় তুলনা করা হয়:

* `tick.time_utc` — Unix timestamp;
* tick কত সেকেন্ড পুরোনো, তা হিসাব করা হয়।

---

```python
if age > 10:
```

উদাহরণে নিজস্ব একটি rule ব্যবহার করা হয়েছে:

* 10 সেকেন্ডের বেশি পুরোনো tick-কে trading-এর অনুপযোগী ধরা হয়।

এটি API-এর rule নয়; application code-এর সিদ্ধান্ত।

---

### 5️⃣ যাচাই সফল হলে

```python
print("tick যাচাই সফল হয়েছে")
return True
```

সব check পাস করলে tick-টিকে বৈধ ধরা হয়।

---

### 6️⃣ Error handling

```python
except Exception:
    return False
```

tick আনা বা যাচাই করার সময় error হলে trading বন্ধ রাখা হয়।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`symbol_info_tick()`-এর কাজ:**

* সর্বশেষ tick ফেরত দেওয়া;
* tick সঠিক কি না পরীক্ষা না করা;
* data কতটা সাম্প্রতিক তা যাচাই না করা।

**`validate_tick()`-এর কাজ:**

* price পরীক্ষা করা;
* spread পরীক্ষা করা;
* tick-এর বয়স পরীক্ষা করা;
* trading করা যাবে কি না সিদ্ধান্ত নেওয়া।

---

## সারসংক্ষেপ

এই উদাহরণে low-level API ব্যবহারের মূল ধাপ দেখানো হয়েছে:

> **low-level data → নিজস্ব validation → trading-এর সিদ্ধান্ত**

`symbol_info_tick()` raw market data দেয়; এর ব্যাখ্যা ও validation-এর সব logic user code-এ থাকে।
