# ব্যবহৃত Margin দেখুন (`get_margin`)

> **Sugar method:** এক লাইনে বর্তমানে ব্যবহৃত margin (আটকে থাকা অর্থ) ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_margin()`
* **ফেরত দেয়:** ব্যবহৃত margin `float` হিসেবে
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_margin(self) -> float
```

---

## ℹ️ ইনপুট / আউটপুট

| Input | Type | বিবরণ |
|-------|------|-------------|
| *None* | - | কোনো parameter লাগে না |

| Output | Type | বিবরণ |
|--------|------|-------------|
| `margin` | `float` | বর্তমানে ব্যবহৃত margin |

---

## 🏛️ মূল কথা

* **এটি কী:** সব খোলা position-এ আটকে থাকা margin-এর যোগফল।
* **কেন দরকার:** নতুন trade-এর আগে উপলভ্য margin পরীক্ষা এবং margin level হিসাব করতে।
* **সূত্র:** বর্তমান খোলা position ধরে রাখতে প্রয়োজনীয় মোট margin।

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**যা ঘটে:**

১. **Sugar Layer:** ACCOUNT_MARGIN constant দিয়ে service-এ call করে
2. **Service Layer:** margin-এর property_id দিয়ে account call করে
3. **Account Layer:** নির্দিষ্ট property enum-সহ gRPC call করে
4. **Result:** ব্যবহৃত margin `float` হিসেবে ফেরত দেয়

**সংশ্লিষ্ট file:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- অ্যাকাউন্ট: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## কখন ব্যবহার করবেন

**Before trading** - নতুন position-এর জন্য free margin আছে কি না পরীক্ষা করুন

**Risk management** - account-এর আকারের তুলনায় margin ব্যবহার পর্যবেক্ষণ করুন

**Margin level calculation** - (Equity / Margin) * 100 হিসাব করুন

**Position sizing** - margin-এর সীমা অতিক্রম না করা নিশ্চিত করুন

**Multiple positions** - মোট কত margin ব্যবহৃত হচ্ছে তা দেখুন

---

## 🔗 ব্যবহারের উদাহরণ

### ১) সাধারণ ব্যবহার

```python
margin = await sugar.get_margin()
print(f"ব্যবহৃত Margin: ${margin:.2f}")
# Output: ব্যবহৃত Margin: $500.00
```

---

### ২) trade-এর আগে উপলভ্য margin পরীক্ষা

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"ইকুইটি:        ${equity:.2f}")
print(f"ব্যবহৃত Margin:   ${margin:.2f}")
print(f"অবশিষ্ট Margin:   ${free_margin:.2f}")

if free_margin < 100:
    print("trade করার জন্য free margin যথেষ্ট নয়")
```

---

### ৩) margin level হিসাব

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < 200:
        print("সতর্কতা: margin level কম")
    elif margin_level < 100:
        print("বিপদ: stop-out-এর ঝুঁকি!")
else:
    print("কোনো খোলা position নেই")
```

---

## সংশ্লিষ্ট method

**Margin-সংক্রান্ত method:**

* `get_free_margin()` — trading-এর জন্য উপলভ্য margin
* `get_margin_level()` - margin level-এর শতকরা হার
* `get_equity()` - Current account value
* `calculate_required_margin()` — পরিকল্পিত trade-এর margin হিসাব করুন
* `get_account_info()` — margin-সহ account-এর সব data

**Margin হিসাব:**

```python
# হাতে হিসাব করুন
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# অথবা নির্দিষ্ট method ব্যবহার করুন
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## সাধারণ ভুল

### ১) margin ও balance গুলিয়ে ফেলা

```python
# ভুল: margin আর balance এক নয়
margin = await sugar.get_margin()
print(f"আমার ${margin:.2f} margin আছে")  # এই অর্থ আটকে আছে, ব্যবহারযোগ্য নয়!

# সঠিক: balance বা equity ব্যবহার করুন
balance = await sugar.get_balance()
print(f"ব্যালেন্স: ${balance:.2f}")
```

### ২) trade করার আগে margin পরীক্ষা না করা

```python
# ভুল: margin পরীক্ষা না করে trade খোলা হচ্ছে
ticket = await sugar.buy_market("EURUSD", 1.0)  # Might fail!

# সঠিক: আগে free margin যাচাই করুন
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("margin যথেষ্ট নয়")
```

---

## কার্যকর পরামর্শ

১. **শূন্য margin = কোনো position খোলা নেই** — কোনো position খোলা না থাকলে margin শূন্য থাকে

২. **leverage অনুযায়ী margin বদলায়** — leverage কম হলে বেশি margin লাগে

3. **Watch margin level** - নিরাপত্তার জন্য margin level 200%-এর ওপরে রাখুন

4. **Use get_free_margin()** - equity থেকে margin বিয়োগ করে হিসাব করার চেয়ে সহজ

5. **Calculate before trading** - trade পরিকল্পনার জন্য `calculate_required_margin()` ব্যবহার করুন

---

## 📚 আরও দেখুন

- [get_free_margin](get_free_margin.md) - trade করার জন্য উপলভ্য margin নিন
- [get_margin_level](get_margin_level.md) - margin level-এর শতকরা হার নিন
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — trade-এর জন্য প্রয়োজনীয় margin হিসাব করুন
