# চলমান Profit দেখুন (`get_floating_profit`)

> **Sugar method:** সব খোলা position-এর মোট unrealized P/L ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_floating_profit()`
* **ফেরত দেয়:** Floating profit/loss `float` হিসেবে
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ ইনপুট / আউটপুট

| Input | Type | বিবরণ |
|-------|------|-------------|
| *None* | - | কোনো parameter লাগে না |

| Output | Type | বিবরণ |
|--------|------|-------------|
| `profit` | `float` | মোট floating profit (ধনাত্মক) বা loss (ঋণাত্মক) |

---

## 🏛️ মূল কথা

* **এটি কী:** সব খোলা position-এর unrealized profit/loss-এর যোগফল।
* **কেন দরকার:** position বন্ধ না করেই real-time performance দেখুন।
* **সূত্র:** Floating P/L = Equity - Balance

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**যা ঘটে:**

১. **Sugar Layer:** ACCOUNT_PROFIT constant দিয়ে service-এ call করে
2. **Service Layer:** account থেকে profit property চায়
3. **Account Layer:** terminal-এ gRPC call করে
4. **Result:** সব খোলা position-এর P/L-এর যোগফল; প্রতি tick-এ update হয়

**সংশ্লিষ্ট file:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- অ্যাকাউন্ট: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## কখন ব্যবহার করবেন

**Performance tracking** - position বন্ধ না করে profit পর্যবেক্ষণ করতে

**Risk management** - loss নির্ধারিত সীমা ছাড়িয়েছে কি না দেখতে

**Take profit decisions** - লাভে থাকা position কখন বন্ধ করবেন তা ঠিক করতে

**Stop loss monitoring** - loss গ্রহণযোগ্য সীমায় আছে কি না দেখতে

**Dashboard display** - account-এর real-time P/L দেখাতে

---

## 🔗 ব্যবহারের উদাহরণ

### ১) floating P/L-এর সাধারণ check

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"লাভ: +${profit:.2f}")
else:
    print(f"ক্ষতি: ${profit:.2f}")

# Output: লাভ: +$125.50
```

---

### ২) balance-এর সঙ্গে performance তুলনা

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# যাচাই করুন: equity = balance + floating_pl হওয়ার কথা
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"শুরুর ব্যালেন্স: ${balance:.2f}")
print(f"Floating P/L:     ${floating_pl:+.2f}")
print(f"বর্তমান ইকুইটি:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"রিটার্ন:           {profit_percent:+.2f}%")
```

---

### ৩) Risk management—loss limit ছাড়ালে position বন্ধ

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"ব্যালেন্স:      ${balance:.2f}")
print(f"Floating P/L: ${floating_pl:+.2f}")
print(f"সর্বোচ্চ ক্ষতি:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("loss limit ছাড়িয়েছে—সব position বন্ধ করা হচ্ছে")
    await sugar.close_all_positions()
```

---

## সংশ্লিষ্ট method

**P/L track করার method:**

* `get_balance()` - প্রাথমিক মূলধন + বন্ধ করা trade-এর ফল
* `get_equity()` — balance + floating P/L
* `get_total_profit()` - get_floating_profit()-এর alias
* `get_profit_by_symbol()` - P/L for specific symbol
* `get_profit()` - নির্দিষ্ট সময়ের historical profit

**P/L-এর সম্পর্ক:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# এই দুটির অর্থ একই:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## সাধারণ ভুল

### ১) floating profit ও realized profit গুলিয়ে ফেলা

```python
# ভুল: floating profit এখনও realized profit নয়
floating_pl = await sugar.get_floating_profit()
print(f"আমার ${floating_pl:.2f} লাভ হয়েছে")  # এখনও realized হয়নি!

# সঠিক: position বন্ধ হলেই profit realized হয়
balance_before = await sugar.get_balance()
# ... close positions ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"বাস্তবায়িত Profit: ${realized_profit:.2f}")
```

### ২) negative value সামলাতে না পারা

```python
# ভুল: profit সব সময় positive ধরে নেওয়া
profit = await sugar.get_floating_profit()
print(f"লাভ: ${profit:.2f}")  # negative হলে বিভ্রান্তিকর!

# সঠিক: positive বা negative sign স্পষ্ট করে দেখান
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"লাভ: +${profit:.2f}")
else:
    print(f"ক্ষতি: ${profit:.2f}")
```

---

## কার্যকর পরামর্শ

১. **real-time update** — প্রতিটি price tick-এর সঙ্গে floating P/L বদলায়

২. **বন্ধ না করা পর্যন্ত realized নয়** — position বন্ধের আগে floating profit কমে বা হারিয়ে যেতে পারে

3. **Use for monitoring** - পর্যবেক্ষণ করুন, তবে একে একমাত্র সিদ্ধান্তের ভিত্তি করবেন না

৪. **Equity-এর সূত্র** — সব সময়: Equity = Balance + Floating P/L

5. **Symbol-specific tracking** - নির্দিষ্ট symbol-এর জন্য `get_profit_by_symbol()` ব্যবহার করুন

---

## 📚 আরও দেখুন

- [get_equity](get_equity.md) — equity নিন (balance + floating P/L)
- [get_balance](get_balance.md) — account-এর বর্তমান balance নিন
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - নির্দিষ্ট symbol-এর profit নিন
