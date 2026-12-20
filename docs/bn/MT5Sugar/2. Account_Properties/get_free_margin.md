# Free Margin দেখুন (`get_free_margin`)

> **Sugar method:** এক লাইনে নতুন position-এর জন্য উপলভ্য margin ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_free_margin()`
* **ফেরত দেয়:** Free margin `float` হিসেবে
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ ইনপুট / আউটপুট

| Input | Type | বিবরণ |
|-------|------|-------------|
| *None* | - | কোনো parameter লাগে না |

| Output | Type | বিবরণ |
|--------|------|-------------|
| `free_margin` | `float` | trade করার জন্য উপলভ্য margin |

---

## 🏛️ মূল কথা

* **এটি কী:** Equity থেকে ব্যবহৃত margin বাদ দিলে নতুন position খোলার জন্য যে অর্থ থাকে।
* **কেন দরকার:** trade খোলার আগে যথেষ্ট margin আছে কি না যাচাই করুন।
* **সূত্র:** Free Margin = Equity - Used Margin

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**যা ঘটে:**

১. **Sugar Layer:** ACCOUNT_MARGIN_FREE constant দিয়ে service-এ call করে
2. **Service Layer:** account থেকে নির্দিষ্ট property চায়
3. **Account Layer:** property enum-সহ gRPC call করে
4. **Result:** MT5-এ হিসাব করা উপলভ্য margin ফেরত দেয়

**সংশ্লিষ্ট file:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- অ্যাকাউন্ট: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## কখন ব্যবহার করবেন

**Before trading** - নতুন position খোলার আগে সব সময় পরীক্ষা করুন

**Position sizing** - সর্বোচ্চ নিরাপদ volume হিসাব করতে

**Risk management** - পর্যাপ্ত margin buffer আছে কি না নিশ্চিত করতে

**Multiple orders** - পরিকল্পিত trade-গুলোর জন্য margin যথেষ্ট কি না যাচাই করতে

**ব্যর্থতা ঠেকাতে** — "not enough money" error এড়াতে

---

## 🔗 ব্যবহারের উদাহরণ

### ১) position খোলার আগে পরীক্ষা

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("trade করার জন্য margin যথেষ্ট নয়")
    return

# এবার এগোনো নিরাপদ
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### ২) সর্বোচ্চ position size হিসাব

```python
free_margin = await sugar.get_free_margin()
# ধরে নিন, ১ lot-এর জন্য প্রায় ১০০০ margin লাগে
max_lots = free_margin / 1000

print(f"অবশিষ্ট Margin:  ${free_margin:.2f}")
print(f"সর্বোচ্চ Lots:     {max_lots:.2f}")

# আরও ভালো: calculate_position_size() ব্যবহার করুন
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### ৩) margin-এর অবস্থা পর্যবেক্ষণ

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"ইকুইটি:       ${equity:.2f}")
print(f"ব্যবহৃত Margin:  ${margin:.2f}")
print(f"অবশিষ্ট Margin:  ${free_margin:.2f}")
print(f"Margin Level: {margin_level:.0f}%")

if free_margin < 500:
    print("সতর্কতা: free margin কম!")
```

---

## সংশ্লিষ্ট method

**Margin-সংক্রান্ত method:**

* `get_margin()` - বর্তমানে ব্যবহৃত margin
* `get_equity()` - Total account value
* `get_margin_level()` - margin level-এর শতকরা হার
* `calculate_required_margin()` — পরিকল্পিত trade-এর margin হিসাব করুন
* `can_open_position()` — trade করা সম্ভব কি না যাচাই করুন

**Margin যাচাইয়ের ধাপ:**
```python
# হাতে পরীক্ষা করুন
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # trade করা নিরাপদ
    pass

# অথবা helper ব্যবহার করুন
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## সাধারণ ভুল

### ১) trade করার আগে margin পরীক্ষা না করা

```python
# ভুল: margin check না করেই trade করা হচ্ছে
ticket = await sugar.buy_market("EURUSD", 1.0)  # Might fail!

# সঠিক: আগে free margin যাচাই করুন
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Rough estimate
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### ২) পুরোনো margin value ব্যবহার

```python
# ভুল: একবার পরীক্ষা করে সেই value বারবার ব্যবহার করা
free_margin = await sugar.get_free_margin()
# ... later ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Margin might have changed!

# সঠিক: প্রতিটি trade-এর আগে পরীক্ষা করুন
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## কার্যকর পরামর্শ

1. **Always check** - free margin যাচাই না করে trade করবেন না

2. **Use calculate_required_margin()** - আনুমানিক হিসাবের চেয়ে বেশি নির্ভুল

3. **Keep buffer** - free margin-এর পুরোটা ব্যবহার করবেন না (নিরাপত্তার জন্য ২০–৩০% রেখে দিন)

৪. **Margin-এর পরিবর্তন** — প্রতিটি price tick-এ free margin update হয়

5. **Use can_open_position()** - margin check-এর সঙ্গে অন্য validation-ও করে

---

## 📚 আরও দেখুন

- [get_margin](get_margin.md) — ব্যবহৃত margin নিন
- [get_margin_level](get_margin_level.md) - margin level-এর শতকরা হার নিন
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — trade-এর জন্য প্রয়োজনীয় margin হিসাব করুন
