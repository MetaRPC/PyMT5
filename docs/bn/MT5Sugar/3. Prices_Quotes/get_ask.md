# ASK price সংগ্রহ (`get_ask`)

> **Sugar method:** নির্দিষ্ট symbol-এর বর্তমান ASK price ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_ask(symbol)`
* **যা ফেরত দেয়:** `float` হিসেবে ASK price
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ইনপুট / আউটপুট

| Input | Type | বিবরণ |
|-------|------|-------------|
| `symbol` | `Optional[str]` | ট্রেডিংয়ের symbol (যেমন "EURUSD"); None হলে default_symbol ব্যবহার করে |

| Output | Type | বিবরণ |
|--------|------|-------------|
| `ask` | `float` | বর্তমান ASK price |

---

## 🏛️ মূল কথা

* **এটি কী:** ASK হলো কেনার price; এতে long position খোলা বা short position বন্ধ করা হয়।
* **কেন দরকার:** long position খোলা, short position বন্ধ এবং execution price যাচাই করতে।
* **মনে রাখুন:** ASK সব সময় BID-এর চেয়ে বেশি (spread আপনাকেই দিতে হয়)

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## কখন ব্যবহার করবেন

**long position খুলতে** - ASK price-এ কিনুন

**short position বন্ধ করতে** - short position বন্ধ করার price

**entry cost হিসাব করতে** - ASK + spread

**spread পর্যবেক্ষণ করতে** - ASK - BID

**order যাচাই করতে** - price অনুকূলে আছে কি না যাচাই করতে

---

## 🔗 ব্যবহারের উদাহরণ

### ১) বর্তমান ASK-এ long position খুলুন

```python
ask = await sugar.get_ask("EURUSD")
print(f"ASK-এ long position খোলা হচ্ছে: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# position ASK price-এ খোলে
```

---

### ২) spread-সহ মোট entry cost হিসাব করুন

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"খরচ:   ASK + spread = {ask:.5f}")
```

---

### ৩) অনুকূল ASK price-এর জন্য অপেক্ষা করুন

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"দাম অনুকূলে! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## সংশ্লিষ্ট method

**দামের method:**

* `get_bid()` - BID price (বিক্রির দাম)
* `get_spread()` - point-এ spread
* `get_price_info()` - দামের সম্পূর্ণ তথ্য
* `wait_for_price()` - price update-এর জন্য অপেক্ষা করুন

**দামের সম্পর্ক:**
```python
# যে price-এ BUY করেন সেটিই ASK
ask = await sugar.get_ask("EURUSD")

# যে price-এ SELL করেন সেটিই BID
bid = await sugar.get_bid("EURUSD")

# সব সময় সত্য:
assert ask > bid
```

---

## সাধারণ ভুল

### ১) BID দরকার, কিন্তু ASK ব্যবহার করছেন

```python
# ভুল: long position বন্ধে ASK ব্যবহার করা হচ্ছে
ask = await sugar.get_ask("EURUSD")
# long position ASK-এ নয়, BID-এ বন্ধ হয়!

# সঠিক: long position BID-এ বন্ধ করুন
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### ২) Forgetting spread cost

```python
# ভুল: spread হিসাবের মধ্যে ধরা হয়নি
ask = await sugar.get_ask("EURUSD")
# break-even হতে price-কে spread-এর সমান দূরত্ব যেতে হবে!

# সঠিক: spread হিসাবের মধ্যে ধরুন
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"break-even হতে price-কে {spread_pips:.1f} pips উঠতে হবে")
```

---

## কার্যকর পরামর্শ

1. **long position খুলতে ASK ব্যবহার করুন** - ASK price-এ কিনবেন

2. **short position বন্ধে ASK ব্যবহার করুন** - short position ASK-এ বন্ধ হয়

3. **সব সময় BID-এর চেয়ে বেশি** - ASK = BID + spread

4. **spread আপনার খরচ** - লাভ করতে হলে spread-এর খরচ পুষিয়ে নিতে হবে

5. **`get_price_info()` ব্যবহার করুন** - একসঙ্গে BID ও ASK নিন

---

## 📚 আরও দেখুন

- [get_bid](get_bid.md) - BID price নিন
- [get_spread](get_spread.md) - bid-ask spread নিন
- [get_price_info](get_price_info.md) - একসঙ্গে BID, ASK ও spread নিন
