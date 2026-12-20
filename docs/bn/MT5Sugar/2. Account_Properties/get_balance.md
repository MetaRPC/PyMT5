# অ্যাকাউন্টের Balance দেখুন (`get_balance`)

> **Sugar method:** এক লাইনে account-এর বর্তমান balance ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_balance()`
* **ফেরত দেয়:** বর্তমান balance `float` হিসেবে
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_balance(self) -> float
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

* **এটি কী:** খোলা position-এর ফল হিসাব করার আগের account balance—আপনার account-এ থাকা অর্থ।
* **কেন দরকার:** উপলভ্য অর্থ পরীক্ষা, risk-এর অঙ্ক হিসাব এবং trade-এর আগে যাচাই করতে।
* **সহজ যাচাই:** Balance <= Equity (equity-তে floating P/L-ও অন্তর্ভুক্ত)।

---

## ⚡ ভেতরে কীভাবে কাজ করে

এই method-এ three-tier architecture-এর কাজ দেখানো হয়েছে:

```
MT5Sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**যা ঘটে:**

1. **Sugar Layer:** parameter-ছাড়া সাধারণ async method
২. **Service Layer:** `account_summary()` call করে `AccountSummary` dataclass থেকে `balance` field বের করে
৩. **Account Layer:** MT5 terminal-এ gRPC call করে protobuf Data object ফেরত দেয়
4. **Result:** ব্যবহার-উপযোগী সরাসরি float value

**সংশ্লিষ্ট file:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- অ্যাকাউন্ট: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## কখন ব্যবহার করবেন

**Trade-এর আগে** — যথেষ্ট অর্থ আছে কি না পরীক্ষা

**Risk হিসাব** — balance অনুযায়ী position size হিসাব

**পর্যবেক্ষণ** — account value track

**Report** — account report তৈরি

**যাচাই** — trading-এর জন্য যথেষ্ট অর্থ নিশ্চিত

---

## 🔗 ব্যবহারের উদাহরণ

### ১) সাধারণ ব্যবহার

```python
balance = await sugar.get_balance()
print(f"ব্যালেন্স: ${balance:.2f}")
# Output: ব্যালেন্স: $10000.00
```

---

### ২) trade-এর আগে পরীক্ষা

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("trade করার জন্য ব্যালেন্স যথেষ্ট নয়")
    return

print("ব্যালেন্স যথেষ্ট—trade চালানো হচ্ছে")
```

---

### ৩) risk-এর অঙ্ক হিসাব

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"ব্যালেন্স:     ${balance:.2f}")
print(f"ঝুঁকি (২%):   ${risk_amount:.2f}")

# আরও ভালো: calculate_position_size() ব্যবহার করুন
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot size:    {lot_size:.2f}")
```

---

## সংশ্লিষ্ট method

**Balance-সংক্রান্ত অন্যান্য method:**

* `get_equity()` — balance + floating P/L
* `get_margin()` — ব্যবহৃত margin
* `get_free_margin()` — trading-এর জন্য উপলভ্য margin
* `get_floating_profit()` — বর্তমান floating profit/loss
* `get_account_info()` — একবারে account-এর সব data নিন

**প্রস্তাবিত পদ্ধতি:**

```python
# get_balance, get_equity ইত্যাদি আলাদা call না করে:
account_info = await sugar.get_account_info()
# এখন balance, equity, margin, free_margin, profit ইত্যাদি একসঙ্গে আছে
```

---

## সাধারণ ভুল

### ১) Balance ও Equity গুলিয়ে ফেলা

```python
# ভুল: Equity দরকার, অথচ Balance ব্যবহার করা হচ্ছে
balance = await sugar.get_balance()  # Doesn't include open positions!

# সঠিক: account-এর মোট value জানতে Equity ব্যবহার করুন
equity = await sugar.get_equity()  # Includes floating P/L
```

### ২) await ব্যবহার না করা

```python
# ভুল: await দিতে ভুলে যাওয়া
balance = sugar.get_balance()  # Returns coroutine, not float!

# সঠিক: async method-এ সব সময় await দিন
balance = await sugar.get_balance()
```

---

## কার্যকর পরামর্শ

১. **`get_account_info()` ব্যবহার করুন** — একাধিক method call করার চেয়ে কার্যকর

২. **Risk হিসাবের জন্য balance** — position size নির্ধারণে equity-এর বদলে balance ব্যবহার করুন

৩. **trade-এর আগে পরীক্ষা করুন** — যথেষ্ট balance আছে কি না সব সময় যাচাই করুন

৪. **পরিবর্তন track করুন** — performance মাপতে balance পর্যবেক্ষণ করুন

৫. **Equity-ই বর্তমান চিত্র** — balance অতীতের, equity বর্তমানের

---

## 📚 আরও দেখুন

- [get_equity](get_equity.md) — equity নিন (balance + floating P/L)
- [get_account_info](get_account_info.md) — একবারে account-এর সব data নিন
