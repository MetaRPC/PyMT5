## symbol_name — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_name()` দিয়ে index অনুযায়ী **trading symbol-এর নাম নেওয়া** এবং error-handling-সহ নিরাপদে symbol-এর list তৈরি করা দেখানো হয়েছে।

`symbol_name()` method-টি সরল—নির্দিষ্ট index-এর symbol-এর নাম ফেরত দেয়। তবে বাস্তবে এটি প্রায় সব সময় **`symbols_total()`-এর সঙ্গে** এবং loop-এর ভেতরে ব্যবহার করা হয়।

---

## Method signature

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `index` — symbol-এর index (গণনা `0` থেকে শুরু)।
* symbol-এর list কোথা থেকে আসবে, তা `selected` নির্ধারণ করে:

    * `True` — শুধু Market Watch-এর symbol;
    * `False` — সব উপলভ্য symbol।
* method-টি symbol-এর নামসহ object ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — নিরাপদে symbol-এর list নেওয়া

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"index {i}-এর symbol আনতে error: {e}")
                continue

        print(f"মোট {total}টি symbol-এর মধ্যে {len(symbols)}টি সফলভাবে পাওয়া গেছে")

    except Exception as e:
        print(f"symbol-এর সংখ্যা আনতে error: {e}")

    return symbols
```

এই উদাহরণে symbol-এর list ধরে error সামলে এগোনোর একটি নিরাপদ পদ্ধতি দেখানো হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Symbol-এর সংখ্যা জানা

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

এই ধাপে:

* আলাদা low-level call করা হয়;
* server মোট symbol-এর সংখ্যা ফেরত দেয়;
* loop-এর শেষসীমা হিসেবে এই value ব্যবহার হয়।

এই ধাপ ছাড়া `symbol_name()` সঠিকভাবে ব্যবহার করা যায় না।

---

### 2️⃣ Index ধরে এগোনো

```python
for i in range(total):
```

code-টি সম্ভাব্য সব index ধরে এগোয়:

* প্রতিটি index একটি symbol-কে নির্দেশ করে;
* ক্রম server নির্ধারণ করে।

index symbol-এর স্থায়ী identifier নয়।

---

### 3️⃣ Index দিয়ে symbol-এর নাম নেওয়া

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

এই ধাপে:

* একটি asynchronous call করা হয়;
* server নির্দিষ্ট index-এর symbol-এর নাম ফেরত দেয়;
* নামটি `symbol_data.name` field-এ থাকে।

method-টি symbol সম্পর্কে অতিরিক্ত কোনো তথ্য ফেরত দেয় না।

---

### 4️⃣ Local error-handling

```python
except Exception as e:
    print(f"index {i}-এর symbol আনতে error: {e}")
    continue
```

এখানে গুরুত্বপূর্ণ সুরক্ষামূলক logic যোগ করা হয়েছে:

* একটি symbol আনতে error হলেও পুরো process থেমে যায় না;
* সমস্যাযুক্ত index-টি এড়িয়ে যাওয়া হয়;
* loop চলতে থাকে।

বড় symbol list নিয়ে কাজ করার সময় এটি বিশেষভাবে জরুরি।

---

### 5️⃣ Symbol-এর সংখ্যা পেতে error হলে

```python
except Exception as e:
    print(f"symbol-এর সংখ্যা আনতে error: {e}")
```

মোট symbol-এর সংখ্যা আনা না গেলে:

* এরপর loop চালানো সম্ভব নয়;
* function খালি list ফেরত দেয়।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`symbol_name()`-এর কাজ:**

* index অনুযায়ী symbol-এর নাম ফেরত দেওয়া;
* মোট symbol-এর সংখ্যা না জানা;
* list ধরে iteration পরিচালনা না করা;
* iteration-এর error সামলানো না।

**`get_symbols_safe()`-এর কাজ:**

* symbol-এর সংখ্যা আনা;
* loop পরিচালনা করা;
* error সামলানো;
* চূড়ান্ত list তৈরি করা।

---

## সারসংক্ষেপ

এই উদাহরণে index-ভিত্তিক low-level method ব্যবহারের প্রচলিত ধাপ দেখানো হয়েছে:

> **সংখ্যা জানা → iteration → error সামলানো → ফল সংগ্রহ**

`symbol_name()` দিয়ে ন্যূনতম data পাওয়া যায়; iteration ও error-সহনশীলতার সব logic user code-এ থাকে।
