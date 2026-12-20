# Balance property (`balance`)

> **Async property:** `get_balance()`-এর বিকল্প syntax।

**API-এর তথ্য:**

* **Property:** `await sugar.balance`
* **ফেরত দেয়:** বর্তমান balance `float` হিসেবে
* **স্তর:** উচ্চ (MT5Sugar)

---

## Property signature

```python
@property
async def balance(self) -> float
```

---

## ℹ️ ইনপুট / আউটপুট

| Input | Type | বিবরণ |
|-------|------|-------------|
| *None* | - | কোনো parameter লাগে না |

| Output | Type | বিবরণ |
|--------|------|-------------|
| `balance` | `float` | account-এর বর্তমান balance |

---

## 🏛️ মূল কথা

* **এটি কী:** balance পেতে Python property syntax।
* **কেন ব্যবহার করবেন:** `get_balance()`-এর তুলনায় পরিষ্কার ও Python-ধাঁচের syntax।
* **পার্থক্য:** `await sugar.balance` ও `await sugar.get_balance()`—দুটির কাজ একই।

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
await sugar.balance
    ↓ internally calls
sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**যা ঘটে:**

1. **Property:** `get_balance()` method-এ পাঠায়
2. **Same chain:** সরাসরি `get_balance()` call করার মতোই

**সংশ্লিষ্ট file:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## কখন ব্যবহার করবেন

**পরিষ্কার syntax** — property style পছন্দ হলে

**দ্রুত access** — balance check-এর জন্য ছোট code

**Python-ধাঁচের code** — আরও স্বাভাবিক Python syntax

---

## 🔗 ব্যবহারের উদাহরণ

### ১) property ও method syntax-এর তুলনা

```python
# property ব্যবহার (আরও পরিষ্কার)
balance = await sugar.balance
print(f"ব্যালেন্স: ${balance:.2f}")

# method ব্যবহার (প্রচলিত)
balance = await sugar.get_balance()
print(f"ব্যালেন্স: ${balance:.2f}")

# দুটির কাজ একই
```

---

### ২) expression-এ ব্যবহার

```python
# property syntax দেখতে আরও পরিষ্কার
if await sugar.balance < 1000:
    print("ব্যালেন্স কম")

# method syntax-এর তুলনায়
if await sugar.get_balance() < 1000:
    print("ব্যালেন্স কম")
```

---

### ৩) একসঙ্গে একাধিক property ব্যবহার

```python
# property ব্যবহার করলে code আরও গোছানো থাকে
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"ব্যালেন্স: ${balance:.2f}")
print(f"ইকুইটি:  ${equity:.2f}")
print(f"লাভ:  ${profit:+.2f}")
```

---

## সংশ্লিষ্ট property

**অন্যান্য async property:**

* `equity` — বর্তমান equity
* `margin` — ব্যবহৃত margin
* `free_margin` — free margin
* `margin_level` — margin level %
* `profit` — floating profit/loss

**সমতুল্য method:**

* `get_balance()` — একই result, ভিন্ন syntax
* `get_account_info()` — একবারে account-এর সব data নিন

---

## সাধারণ ভুল

### ১) await দিতে ভুলে যাওয়া

```python
# ভুল: await দেওয়া হয়নি
balance = sugar.balance  # Returns coroutine!

# সঠিক: property-তে সব সময় await দিন
balance = await sugar.balance
```

### ২) property set করার চেষ্টা

```python
# ভুল: property শুধু পড়ার জন্য
sugar.balance = 10000  # Not allowed!

# property শুধু value পড়ার জন্য
balance = await sugar.balance  # Correct
```

---

## কার্যকর পরামর্শ

1. **নিজের পছন্দমতো syntax বেছে নিন** - property ও method—দুটিই একইভাবে কাজ করে

2. **এটিও async** - method-এর মতো property-ও await করতে হয়

3. **শুধু পড়ার জন্য** - property দিয়ে value set করা যায় না

4. **IDE support** - IDE-র auto-completion-এ property দেখা যায়

5. **`get_account_info()` ব্যবহার করুন** - একাধিক value পেতে আরও কার্যকর

---

## 📚 আরও দেখুন

- [get_balance](get_balance.md) — method syntax-এ balance নিন
- [get_equity](get_equity.md) — equity নিন (balance + floating P/L)
