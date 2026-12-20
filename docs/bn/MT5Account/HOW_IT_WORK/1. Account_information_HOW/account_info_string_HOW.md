## account_info_string — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `account_info_string()` দিয়ে trading account-এর **string property** কীভাবে পাওয়া যায়, তা দেখানো হয়েছে।

MetaTrader-এ string হিসেবে থাকা value চাইতে এই method ব্যবহার করা হয়—যেমন server-এর নাম, account-এর নাম, deposit currency এবং অন্যান্য text parameter।

method-টি **একটি request** পাঠায় এবং **একটি string value (`str`)** ফেরত দেয়।

---

## Method signature

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `property_id` দিয়ে **কোন string property** চাওয়া হবে তা নির্দিষ্ট হয়।
* `deadline` ও `cancellation_event` execution-এর সময়সীমা ও বাতিলকরণ নিয়ন্ত্রণ করে।
* ফলাফল সাধারণ Python string (`str`) হিসেবে ফেরত আসে।

---

## 🧩 কোডের উদাহরণ — server connection যাচাই

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] {server}-এ connected হয়েছে, প্রত্যাশিত server: {expected_server}")
        return False

    print(f"[OK] নিশ্চিত করা হয়েছে: {server}-এ connected")
    return True
```

এই উদাহরণে server-এর নাম পেতে `account_info_string()` ব্যবহার করা হয়েছে, তারপর account-টি প্রত্যাশিত trading environment-এ connected কি না যাচাই করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ String property চাওয়া

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

এই ধাপে account-এর একটি string property চাওয়া হয়।

* `ACCOUNT_SERVER` দিয়ে **কোন value আনতে হবে** তা নির্দিষ্ট হয়।
* method-টি asynchronousভাবে response-এর জন্য অপেক্ষা করে।
* ফলাফল সাধারণ Python string।

এখানে যা করা হয় না:

* string-এর content validation করা হয় না;
* বড় হাতের/ছোট হাতের অক্ষর একরকম করা হয় না;
* value-টির অর্থ ব্যাখ্যা করা হয় না।

method-টি terminal থেকে পাওয়া text value-টি সরাসরি ফেরত দেয়।

---

### 2️⃣ পাওয়া string নিয়ে কাজ

```python
if server.lower() != expected_server.lower():
```

value পাওয়ার পর application-এর logic শুরু হয়।

এই উদাহরণে:

* `server` — terminal থেকে পাওয়া প্রকৃত server-এর নাম;
* `expected_server` — user বা strategy-তে প্রত্যাশিত server-এর নাম।

তুলনার সময় বড় হাতের/ছোট হাতের অক্ষরের পার্থক্য এড়াতে দুই value-ই lowercase করা হয়।

---

### 3️⃣ যাচাইয়ের ফল অনুযায়ী ব্যবস্থা

```python
print(f"[WARNING] {server}-এর সঙ্গে সংযোগ হয়েছে; প্রত্যাশিত server ছিল {expected_server}")
return False
```

server-এর নাম না মিললে:

* warning দেখানো হয়;
* function `False` ফেরত দেয়।

এটি application code-এর নেওয়া সিদ্ধান্ত। `account_info_string()` method নিজে:

* কোন server-কে সঠিক ধরা হবে তা জানে না;
* connection বৈধ কি না, সে বিষয়ে কোনো সিদ্ধান্ত নেয় না।

---

```python
print(f"[OK] {server}-এর সঙ্গে সংযোগ নিশ্চিত হয়েছে")
return True
```

server-এর নাম মিলে গেলে:

* নিশ্চিত হওয়ার বার্তা দেখানো হয়;
* function `True` ফেরত দেয়।

---

## সারসংক্ষেপ

এই উদাহরণে account-এর string parameter পাওয়ার সহজ উৎস হিসেবে `account_info_string()` ব্যবহার করা হয়েছে।

method-টি একটি string value ফেরত দেয়; যাচাইয়ের logic এবং ফল অনুযায়ী ব্যবস্থা নেওয়ার পুরো দায়িত্ব call করা code-এর।
