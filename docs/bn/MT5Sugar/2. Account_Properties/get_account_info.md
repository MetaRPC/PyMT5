# Account info সংগ্রহ (`get_account_info`)

> **Sugar method:** account-এর সম্পূর্ণ তথ্য structured dataclass হিসেবে ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_account_info()`
* **ফেরত দেয়:** 10টি field-সহ `AccountInfo` dataclass
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ ইনপুট / আউটপুট

| Input | Type | বিবরণ |
|-------|------|-------------|
| *None* | - | কোনো parameter লাগে না |

| Output | Type | বিবরণ |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | account-এর সম্পূর্ণ তথ্য |

**AccountInfo-এর field:**

- `login` (`int`) — account number
- `balance` (`float`) — account balance
- `equity` (`float`) — বর্তমান equity
- `profit` (`float`) — floating P/L
- `margin` (`float`) — ব্যবহৃত margin
- `free_margin` (`float`) — free margin
- `margin_level` (`float`) — margin level %
- `leverage` (`int`) — account leverage
- `currency` (`str`) — account-এর currency
- `company` (`str`) — broker-এর নাম

---

## 🏛️ মূল কথা

* **এটি কী:** একটি method-এই account-এর সব data পাওয়া যায়।
* **কেন দরকার:** ১০টির বেশি আলাদা method call করার চেয়ে এটি কার্যকর।
* **সুবিধা:** একাধিক request-এর বদলে একটি API call লাগে।

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**যা ঘটে:**

১. **Sugar Layer:** service call করে result `AccountInfo` dataclass-এ মোড়ায়
2. **Service Layer:** ভেতরে 5টি gRPC call করে `AccountSummary` ফেরত দেয়
3. **Account Layer:** `account_summary()` ও 4টি `account_info_double()` call-এর result একত্র করে
4. **Result:** একটি dataclass-এ account-এর সম্পূর্ণ snapshot

**সংশ্লিষ্ট file:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- অ্যাকাউন্ট: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## কখন ব্যবহার করবেন

**Account dashboard** — account-এর সব metric দেখাতে

**Risk check** — একসঙ্গে একাধিক parameter যাচাই

**Logging** — account-এর সম্পূর্ণ state নথিবদ্ধ

**সিদ্ধান্ত নেওয়া** — trading logic-এর জন্য সব data ব্যবহার

**কার্যকারিতা** — একাধিক আলাদা call-এর বদলে ব্যবহার

---

## 🔗 ব্যবহারের উদাহরণ

### ১) একবারে account-এর সব data নিন

```python
info = await sugar.get_account_info()

print(f"অ্যাকাউন্ট:      {info.login}")
print(f"ব্যালেন্স:      ${info.balance:.2f}")
print(f"ইকুইটি:       ${info.equity:.2f}")
print(f"লাভ:       ${info.profit:+.2f}")
print(f"অবশিষ্ট Margin:  ${info.free_margin:.2f}")
print(f"Margin Level: {info.margin_level:.2f}%")
print(f"Leverage:     1:{info.leverage}")
print(f"মুদ্রা:     {info.currency}")
```

---

### ২) কার্যকর ও অকার্যকর পদ্ধতি

```python
# অকার্যকর: ৬টি আলাদা call
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# কার্যকর: ১টি call-এ সব তথ্য
info = await sugar.get_account_info()
# ব্যবহার করুন: info.balance, info.equity, info.margin ইত্যাদি
```

---

### ৩) account health-এর সম্পূর্ণ check

```python
info = await sugar.get_account_info()

print("=" * 50)
print("অ্যাকাউন্টের অবস্থা প্রতিবেদন")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"অ্যাকাউন্ট:       {info.login}")
print(f"মুদ্রা:      {info.currency}")
print(f"Leverage:      1:{info.leverage}")
print("-" * 50)
print(f"ব্যালেন্স:       ${info.balance:>12,.2f}")
print(f"ইকুইটি:        ${info.equity:>12,.2f}")
print(f"লাভ/ক্ষতি:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"ব্যবহৃত Margin:   ${info.margin:>12,.2f}")
print(f"অবশিষ্ট Margin:   ${info.free_margin:>12,.2f}")
print(f"Margin Level:  {info.margin_level:>11.2f}%")
print("=" * 50)

# অবস্থা মূল্যায়ন
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"অবস্থা: {status}")
```

---

## সংশ্লিষ্ট method

**আলাদা getter (কম কার্যকর):**

* `get_balance()` — শুধু balance
* `get_equity()` — শুধু equity
* `get_margin()` — শুধু margin
* `get_free_margin()` — শুধু free margin
* `get_margin_level()` — শুধু margin level
* `get_floating_profit()` — শুধু floating P/L

**সেরা পদ্ধতি:**

```python
# ১–২টি value লাগলে:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# ৩টি বা তার বেশি value লাগলে:
info = await sugar.get_account_info()
# info.balance, info.equity, info.margin ইত্যাদি ব্যবহার করুন
```

---

## সাধারণ ভুল

### ১) একটি call যথেষ্ট হলেও একাধিক call করা

```python
# ভুল - অকার্যকর
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# আলাদা ৪টি gRPC round-trip!

# সঠিক - কার্যকর
info = await sugar.get_account_info()
# ১টি call-এ সব field পাওয়া যায়
```

### ২) dataclass ঠিকভাবে ব্যবহার না করা

```python
# ভুল: আগে থেকেই থাকা তথ্য আবার তৈরি করা
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# info সরাসরি ব্যবহার করুন!

# সঠিক: dataclass যেমন আছে তেমনই ব্যবহার করুন
info = await sugar.get_account_info()
print(f"ব্যালেন্স: ${info.balance:.2f}")
print(f"ইকুইটি: ${info.equity:.2f}")
```

---

## কার্যকর পরামর্শ

১. **Dashboard-এ ব্যবহার করুন** — account-এর সম্পূর্ণ state দেখাতে উপযোগী

২. **কার্যকারিতার জন্য cache করুন** — একাধিক field লাগলে একবার call করে result পুনর্ব্যবহার করুন

৩. **Dataclass-এর সুবিধা** — type hint ও IDE-তে auto-completion

৪. **Margin health পরীক্ষা করুন** — risk পর্যবেক্ষণে `margin_level` ও `free_margin` ব্যবহার করুন

৫. **একটি call-এর সুবিধা** — আলাদা method বারবার call করার চেয়ে কার্যকর

---

## 📚 আরও দেখুন

- [get_balance](get_balance.md) — account-এর বর্তমান balance নিন
- [get_equity](get_equity.md) — equity নিন (balance + floating P/L)
- [get_margin](get_margin.md) — ব্যবহৃত margin নিন
