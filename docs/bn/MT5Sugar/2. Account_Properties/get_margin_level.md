# Margin Level দেখুন (`get_margin_level`)

> **Sugar method:** এক লাইনে margin level-এর শতকরা হার (Equity/Margin × 100) ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_margin_level()`
* **ফেরত দেয়:** Margin level `float` হিসেবে (percentage)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ ইনপুট / আউটপুট

| Input | Type | বিবরণ |
|-------|------|-------------|
| *None* | - | কোনো parameter লাগে না |

| Output | Type | বিবরণ |
|--------|------|-------------|
| `margin_level` | `float` | margin level-এর শতকরা হার |

---

## 🏛️ মূল কথা

* **এটি কী:** ব্যবহৃত margin-এর তুলনায় equity-র অনুপাত, শতকরা হারে প্রকাশিত।
* **কেন দরকার:** account-এর অবস্থা পর্যবেক্ষণ ও margin call এড়াতে।
* **সূত্র:** Margin Level = (Equity / Used Margin) × 100

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**যা ঘটে:**

১. **Sugar Layer:** ACCOUNT_MARGIN_LEVEL constant দিয়ে service-এ call করে
2. **Service Layer:** margin level property চায়
3. **Account Layer:** terminal-এ gRPC call করে
4. **Result:** MT5 থেকে পাওয়া আগে থেকেই হিসাব করা margin level

**সংশ্লিষ্ট file:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- অ্যাকাউন্ট: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## কখন ব্যবহার করবেন

**Risk monitoring** - account নিরাপদ আছে কি না নিয়মিত পরীক্ষা করুন

**Stop-out prevention** - জোর করে position বন্ধ হয়ে যাওয়া ঠেকাতে

**Position management** - কখন position বন্ধ বা কমাবেন তা ঠিক করতে

**Trading limits** - margin level-এর সর্বনিম্ন সীমা নির্ধারণ করতে

**Automated system** — margin level অনুযায়ী alert বা action চালাতে

---

## 🔗 ব্যবহারের উদাহরণ

### ১) margin level-এর সাধারণ check

```python
margin_level = await sugar.get_margin_level()
print(f"Margin Level: {margin_level:.2f}%")

if margin_level < 200:
    print("সতর্কতা: margin level কম")
# Output: Margin Level: 450.00%
```

---

### ২) risk অনুযায়ী position পরিচালনা

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("জরুরি: stop-out আসন্ন!")
    # লোকসানে থাকা position বন্ধ করুন
    await sugar.close_all_positions()
elif margin_level < 200:
    print("সতর্কতা: exposure কমান")
    # position-এর ৫০% বন্ধ করুন
elif margin_level > 500:
    print("trade করা নিরাপদ")
```

---

### ৩) margin-এর পূর্ণ dashboard

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("মার্জিনের অবস্থা dashboard")
print("=" * 40)
print(f"ইকুইটি:        ${equity:>10,.2f}")
print(f"ব্যবহৃত Margin:   ${margin:>10,.2f}")
print(f"অবশিষ্ট Margin:   ${free_margin:>10,.2f}")
print(f"Margin Level:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"অবস্থা: {status}")
```

---

## সংশ্লিষ্ট method

**Margin বিশ্লেষণের method:**

* `get_equity()` - Total account value
* `get_margin()` — ব্যবহৃত margin
* `get_free_margin()` - Available margin
* `get_balance()` - Account balance
* `get_account_info()` — একবারে account-এর সব data

**Margin level বোঝা:**
```python
# হাতে হিসাব করুন
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# অথবা MT5 থেকে সরাসরি নিন
margin_level = await sugar.get_margin_level()

# দুটির value মিলে যাওয়ার কথা
```

---

## সাধারণ ভুল

### ১) margin level-এর বিভিন্ন সীমা না বোঝা

```python
# ভুল: broker-এর নির্ধারিত সীমা না জানা
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("position বন্ধ করতে হবে")  # তখন অনেক দেরি হয়ে যাবে!

# সঠিক: আগেভাগে ব্যবস্থা নিন
if margin_level < 200:
    print("এখনই exposure কমান")
elif margin_level < 100:
    print("জরুরি: এখনই position বন্ধ করুন")
```

### ২) margin শূন্য হওয়ার পরিস্থিতি উপেক্ষা

```python
# ভুল: position না থাকলে শূন্য দিয়ে ভাগ হবে
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Error if margin = 0!

# সঠিক: get_margin_level() ব্যবহার করুন অথবা আগে পরীক্ষা করুন
margin_level = await sugar.get_margin_level()
# অথবা check করে নিজে হিসাব করুন:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## কার্যকর পরামর্শ

1. **Broker thresholds** - stop-out-এর সাধারণ সীমা ২০–৫০%, margin call-এর ৮০–১০০%

2. **Monitor continuously** - live trading-এ কয়েক মিনিট পরপর পরীক্ষা করুন

3. **Set alerts** - 200%, 150% ও 100%-এ warning দিন

4. **Act early** - margin call-এর অপেক্ষা করবেন না—200%-এ position কমান

৫. **শূন্য = কোনো position খোলা নেই** — কোনো position খোলা না থাকলে margin level শূন্য থাকে

---

## 📚 আরও দেখুন

- [get_margin](get_margin.md) — ব্যবহৃত margin নিন
- [get_free_margin](get_free_margin.md) - trade করার জন্য উপলভ্য margin নিন
- [get_equity](get_equity.md) — equity নিন (balance + floating P/L)
