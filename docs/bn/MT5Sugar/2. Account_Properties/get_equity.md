# অ্যাকাউন্টের Equity দেখুন (`get_equity`)

> **Sugar method:** এক call-এ বর্তমান equity (balance + floating P/L) ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_equity()`
* **ফেরত দেয়:** বর্তমান equity `float` হিসেবে
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_equity(self) -> float
```

---

## ℹ️ ইনপুট / আউটপুট

| Input | Type | বিবরণ |
|-------|------|-------------|
| *None* | - | কোনো parameter লাগে না |

| Output | Type | বিবরণ |
|--------|------|-------------|
| `equity` | `float` | বর্তমান equity (balance + floating profit) |

---

## 🏛️ মূল কথা

* **এটি কী:** খোলা position-এর floating profit/loss-সহ account-এর বর্তমান value।
* **কেন দরকার:** account-এর real-time value জানা, margin level হিসাব এবং risk management-এর জন্য।
* **সূত্র:** Equity = Balance + Floating Profit - Floating Loss

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_equity()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**যা ঘটে:**

1. **Sugar Layer:** সাধারণ async method-টি equity field বের করে
2. **Service Layer:** AccountSummary dataclass ফেরত দেয়
3. **Account Layer:** terminal-এ gRPC call করে
4. **Result:** Balance-এর সঙ্গে সব খোলা position-এর P/L যোগ হয়

**সংশ্লিষ্ট file:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- অ্যাকাউন্ট: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## কখন ব্যবহার করবেন

**Risk management** - margin level ও উপলভ্য অর্থ হিসাব করতে

**Position monitoring** - account-এর real-time value পর্যবেক্ষণ করতে

**Stop-out prevention** - margin call এড়াতে equity পর্যবেক্ষণ করতে

**Performance tracking** - খোলা trade-সহ account-এর মোট value দেখতে

**Before trading** - নতুন position খোলার মতো equity আছে কি না যাচাই করতে

---

## 🔗 ব্যবহারের উদাহরণ

### ১) সাধারণ ব্যবহার

```python
equity = await sugar.get_equity()
print(f"ইকুইটি: ${equity:.2f}")
# Output: ইকুইটি: $10250.50
```

---

### ২) balance ও equity-র তুলনা

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"ব্যালেন্স:      ${balance:.2f}")
print(f"ইকুইটি:       ${equity:.2f}")
print(f"Floating P/L: ${floating_pl:+.2f}")

# Output:
# ব্যালেন্স:      $10000.00
# ইকুইটি:       $10250.50
# Floating P/L: +$250.50
```

---

### ৩) margin level পর্যবেক্ষণ

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"ইকুইটি:        ${equity:.2f}")
    print(f"মার্জিন:        ${margin:.2f}")
    print(f"Margin Level:  {margin_level:.2f}%")

    if margin_level < 100:
        print("সতর্কতা: margin level কম!")
```

---

## সংশ্লিষ্ট method

**Account value-সংক্রান্ত method:**

* `get_balance()` - খোলা position-এর profit/loss বাদে balance
* `get_floating_profit()` — শুধু খোলা position-এর P/L
* `get_margin()` — ব্যবহৃত margin
* `get_margin_level()` - margin level-এর শতকরা হার
* `get_account_info()` — একবারে account-এর সব data

**মূল পার্থক্য:**
```python
# ব্যালেন্স: শুরুতে থাকা অর্থ + বন্ধ করা trade-এর ফল
balance = await sugar.get_balance()

# ইকুইটি: Balance + floating P/L (account-এর বর্তমান চিত্র)
equity = await sugar.get_equity()

# দুইটির পার্থক্যই খোলা position-গুলোর P/L
floating = equity - balance
```

---

## সাধারণ ভুল

### ১) margin check-এ equity-র বদলে balance ব্যবহার

```python
# ভুল: খোলা position-এর ফল balance-এ দেখা যায় না
balance = await sugar.get_balance()
if balance < 1000:
    print("অর্থ অপর্যাপ্ত")  # ভুল হতে পারে!

# সঠিক: account-এর প্রকৃত value equity-তে দেখা যায়
equity = await sugar.get_equity()
if equity < 1000:
    print("অর্থ অপর্যাপ্ত")  # সঠিক যাচাই
```

### ২) floating loss বিবেচনায় না নেওয়া

```python
# ভুল: শুধু balance পরীক্ষা করা হচ্ছে
balance = await sugar.get_balance()
print(f"আমার কাছে ${balance:.2f} আছে")  # position লোকসানে থাকলে বিভ্রান্তিকর

# সঠিক: প্রকৃত অবস্থা জানতে equity পরীক্ষা করুন
equity = await sugar.get_equity()
print(f"প্রকৃত value: ${equity:.2f}")  # প্রকৃত অবস্থা দেখায়
```

---

## কার্যকর পরামর্শ

1. **Equity is reality** - account-এর বর্তমান value জানতে সব সময় equity ব্যবহার করুন

2. **Margin level-এর সূত্র** - (Equity / Margin) * 100

৩. **Stop-out নজরে রাখুন** — margin level নির্ধারিত সীমার নিচে নামলে broker position বন্ধ করে দিতে পারে (সাধারণত ২০–৫০%)

4. **`get_account_info()` ব্যবহার করুন** - একবারে equity, balance ও margin নিন

5. **Track equity changes** - performance বুঝতে সময়ের সঙ্গে equity-র পরিবর্তন দেখুন

---

## 📚 আরও দেখুন

- [get_balance](get_balance.md) — account-এর বর্তমান balance নিন
- [get_floating_profit](get_floating_profit.md) - বর্তমান floating profit/loss দেখুন
- [get_margin_level](get_margin_level.md) - margin level-এর শতকরা হার নিন
