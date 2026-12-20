# Spread সংগ্রহ (`get_spread`)

> **Sugar method:** বর্তমান spread (ASK - BID) price unit-এ ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_spread(symbol)`
* **ফেরত দেয়:** spread `float` হিসেবে (price unit-এ, pips-এ)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ইনপুট / আউটপুট

| Input | Type | বিবরণ |
|-------|------|-------------|
| `symbol` | `Optional[str]` | ট্রেডিংয়ের symbol (যেমন "EURUSD"); None হলে default_symbol ব্যবহার করে |

| Output | Type | বিবরণ |
|--------|------|-------------|
| `spread` | `float` | বর্তমান spread (ASK - BID), price unit-এ |

---

## 🏛️ মূল কথা

* **এটি কী:** Spread = ASK - BID; প্রতিটি trade-এ broker-এর নেওয়া খরচ।
* **কেন দরকার:** ট্রেডিংয়ের খরচ যাচাই করুন এবং কম spread-এর সময় বেছে নিন।
* **সূত্র:** Spread (pips) = (ASK - BID) × 10000 (EURUSD-এর ক্ষেত্রে)

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**হিসাব:** Sugar layer `tick.ask - tick.bid` হিসাব করে

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## কখন ব্যবহার করবেন

**খরচ বিশ্লেষণ** - ট্রেডিং খরচ বুঝতে

**trade করার সময় বেছে নিতে** - কম spread-এর সময় বেছে নিতে

**broker তুলনা করতে** - execution-এর খরচ তুলনা করতে

**Scalping** - স্বল্পমেয়াদি strategy-র জন্য গুরুত্বপূর্ণ

**Risk calculation** - P/L হিসাবের সময় spread বিবেচনায় নিতে

---

## 🔗 ব্যবহারের উদাহরণ

### ১) বর্তমান spread পরীক্ষা করুন

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Convert to pips

print(f"EURUSD spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### ২) trade করার আগে spread কম হওয়া পর্যন্ত অপেক্ষা করুন

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"spread ভালো: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"spread অনেক বেশি: {spread_pips:.1f} pips— অপেক্ষা করছি")
```

---

### ৩) break-even price হিসাব করুন

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# ASK-এ কেনার পর break-even হতে price-কে spread পরিমাণ বাড়তে হবে
breakeven = ask + spread

print(f"Entry (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Break-even:   {breakeven:.5f}")
print(f"লাভ করতে price-কে {spread * 10000:.1f} pips উঠতে হবে")
```

---

## সংশ্লিষ্ট method

**দামের method:**

* `get_bid()` - BID price
* `get_ask()` - ASK price
* `get_price_info()` - দামের সম্পূর্ণ তথ্য including spread
* `get_symbol_info()` - সাধারণ spread-সহ symbol-এর parameter

**নিজে হিসাব করতে:**

```python
# method নিজেই এই হিসাব করে দেয়:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# অথবা সরাসরি get_spread() ব্যবহার করুন
spread = await sugar.get_spread("EURUSD")
```

---

## সাধারণ ভুল

### ১) price unit ও pips গুলিয়ে ফেলা

```python
# ভুল: spread pips-এ নয়, price unit-এ দেওয়া হয়
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Wrong! Shows 0.00012, not 1.2

# সঠিক: pips-এ রূপান্তর করুন
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### ২) লাভের হিসাবের সময় spread বিবেচনায় না নেওয়া

```python
# ভুল: spread উপেক্ষা করা হচ্ছে
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Doesn't account for spread!

# সঠিক: spread ইতিমধ্যেই হিসাবের মধ্যে রয়েছে
# ASK-এ কিনে BID-এ বিক্রি করলে spread স্বয়ংক্রিয়ভাবে খরচ হিসেবে যুক্ত হয়
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Includes spread cost
```

---

## কার্যকর পরামর্শ

১. **সময়ভেদে বদলায়** — liquidity কম থাকলে (news বা market খোলা/বন্ধের সময়) spread বাড়ে

২. **কম spread ভালো** — EURUSD-এ সাধারণত ০.৫–২ pips

৩. **চোখে না পড়া খরচ** — প্রতিটি trade-এ entry ও exit—দুই সময়েই spread দিতে হয়

৪. **Scalping-এর জন্য ক্ষতিকর** — বেশি spread স্বল্পমেয়াদি trade-কে অলাভজনক করে

৫. **`get_price_info()` ব্যবহার করুন** — এক call-এ BID, ASK ও spread নিন

---

## 📚 আরও দেখুন

- [get_bid](get_bid.md) - BID price নিন
- [get_ask](get_ask.md) - ASK price নিন
- [get_price_info](get_price_info.md) - একসঙ্গে BID, ASK ও spread নিন
