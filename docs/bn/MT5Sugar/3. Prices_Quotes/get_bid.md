# BID price সংগ্রহ (`get_bid`)

> **Sugar method:** নির্দিষ্ট symbol-এর বর্তমান BID price ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_bid(symbol)`
* **যা ফেরত দেয়:** `float` হিসেবে BID price
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ইনপুট / আউটপুট

| Input | Type | বিবরণ |
|-------|------|-------------|
| `symbol` | `Optional[str]` | ট্রেডিংয়ের symbol (যেমন "EURUSD"); None হলে default_symbol ব্যবহার করে |

| Output | Type | বিবরণ |
|--------|------|-------------|
| `bid` | `float` | বর্তমান BID price |

---

## 🏛️ মূল কথা

* **এটি কী:** BID হলো বিক্রির price; এতে long position বন্ধ বা short position খোলা হয়।
* **কেন দরকার:** বর্তমান market price দেখতে এবং entry/exit point হিসাব করতে।
* **মনে রাখুন:** BID সব সময় ASK-এর চেয়ে কম (spread = ASK - BID)

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**যা ঘটে:**

১. **Sugar Layer:** symbol যাচাই করে tick থেকে bid field সংগ্রহ করে
২. **Service Layer:** SymbolTick dataclass ফেরত দেয়
৩. **Account Layer:** সর্বশেষ tick পেতে gRPC call করে
৪. **ফল:** বর্তমান BID price

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## কখন ব্যবহার করবেন

**long position বন্ধ করতে** - BID price-এ বিক্রি করুন

**short position খুলতে** - short position-এর entry price

**price পর্যবেক্ষণ করতে** - বর্তমান market price অনুসরণ করতে

**spread হিসাব করতে** - BID ও ASK তুলনা করতে

**order যাচাই করতে** - price অনুকূলে আছে কি না পরীক্ষা করতে

---

## 🔗 ব্যবহারের উদাহরণ

### ১) বর্তমান BID price সংগ্রহ

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD-এর BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### ২) price অনুকূলে আছে কি না পরীক্ষা করতে before closing long

```python
# 1.08000 দামে একটি long position খোলা আছে
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"লক্ষ্য পূরণ হয়েছে! লাভ: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"অপেক্ষা করছি... বর্তমান লাভ: {profit_pips:.1f} pips")
```

---

### ৩) spread হিসাব করুন

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Convert to pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## সংশ্লিষ্ট method

**দামের method:**

* `get_ask()` - ASK price (কেনার দাম)
* `get_spread()` - point-এ spread
* `get_price_info()` - দামের সম্পূর্ণ তথ্য (BID, ASK, spread, time)
* `wait_for_price()` - price update-এর জন্য অপেক্ষা করুন

**BID ও ASK-এর তুলনা:**

```python
# যে price-এ SELL করেন সেটিই BID (long বন্ধ বা short খোলা)
bid = await sugar.get_bid("EURUSD")

# যে price-এ BUY করেন সেটিই ASK (long খোলা বা short বন্ধ)
ask = await sugar.get_ask("EURUSD")

# Spread হলো broker-এর commission
spread = ask - bid
```

---

## সাধারণ ভুল

### ১) ASK দরকার, কিন্তু BID ব্যবহার করছেন

```python
# ভুল: long position খুলতে BID ব্যবহার করা হচ্ছে
bid = await sugar.get_bid("EURUSD")
# long position BID-এ নয়, ASK-এ খোলে!

# সঠিক: long position খুলতে ASK ব্যবহার করুন
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### ২) Not specifying symbol

```python
# ভুল: default symbol set করা নেই
sugar = MT5Sugar(service)  # No default_symbol
bid = await sugar.get_bid()  # ValueError!

# সঠিক: symbol উল্লেখ করুন অথবা default set করুন
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Works
# অথবা
bid = await sugar.get_bid("EURUSD")  # Always works
```

---

## কার্যকর পরামর্শ

1. **long position বন্ধে BID ব্যবহার করুন** - BID price-এ বিক্রি করবেন

2. **short position খুলতে BID ব্যবহার করুন** - short position BID-এ খোলে

3. **সব সময় ASK-এর চেয়ে কম** - BID + spread = ASK

4. **`get_price_info()` ব্যবহার করুন** - একসঙ্গে BID, ASK ও spread নিন

5. **real-time-এ update হয়** - প্রতি tick-এ price বদলায়

---

## 📚 আরও দেখুন

- [get_ask](get_ask.md) - ASK price নিন
- [get_spread](get_spread.md) - bid-ask spread নিন
- [get_price_info](get_price_info.md) - একসঙ্গে BID, ASK ও spread নিন
