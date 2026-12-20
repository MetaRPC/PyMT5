# ASK ဈေး ယူ (`get_ask`)

> **Sugar မက်သဒ်:** symbol တစ်ခုရဲ့ လက်ရှိ ASK ဈေး ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_ask(symbol)`
* **ပြန်လာတဲ့ တန်ဖိုး:** ASK ဈေး၊ `float` အနေနဲ့
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ထည့်သွင်းချက် / ပြန်လာတဲ့ တန်ဖိုး

| ထည့်သွင်းချက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| `symbol` | `Optional[str]` | အရောင်းအဝယ် symbol (ဥပမာ "EURUSD")။ None ဆိုရင် default_symbol သုံးတယ် |

| ပြန်လာတဲ့ တန်ဖိုး | အမျိုးအစား | ဖော်ပြချက် |
|--------|------|-------------|
| `ask` | `float` | လက်ရှိ ASK ဈေး |

---

## 🏛️ အဓိက အချက်

* **ဘာလဲ:** ASK ဈေး — ဝယ်လို့ရတဲ့ ဈေး (long ဖွင့် / short ပိတ်)။
* **ဘာကြောင့် လိုသလဲ:** long position ဖွင့်၊ short position ပိတ်၊ အရောင်းအဝယ် ဖြစ်တဲ့ ဈေး စစ်။
* **မှတ်ထား:** ASK က BID ထက် အမြဲ ကြီးတယ် (spread ကို ပေးရတယ်)

---

## ⚡ အတွင်းပိုင်း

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

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ဘယ်အချိန် သုံးမလဲ

**long position ဖွင့်** — ASK ဈေး နဲ့ ဝယ်

**short position ပိတ်** — short ရဲ့ ထွက်ဈေး

**ဝင်ကုန်ကျ တွက်** — ASK + spread

**spread စောင့်ကြည့်** — ASK - BID

**order စစ်ဆေး** — ဈေး သင့်တော်မှု စစ်

---

## 🔗 ဥပမာ

### ဥပမာ 1) လက်ရှိ ASK မှာ long position ဖွင့်

```python
ask = await sugar.get_ask("EURUSD")
print(f"ASK မှာ long ဖွင့်မယ်: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# position က ASK ဈေး မှာ ဖွင့်တယ်
```

---

### ဥပမာ 2) spread ပါတဲ့ ဝင်ကုန်ကျ စုစုပေါင်း တွက်

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"ကုန်ကျ:   ASK + spread = {ask:.5f}")
```

---

### ဥပမာ 3) သင့်တော်တဲ့ ASK ဈေး ကို စောင့်

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"ဈေး ကောင်းတယ်! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## ဆက်စပ် မက်သဒ်

**ဈေး မက်သဒ်:**

* `get_bid()` - BID ဈေး (ရောင်းဈေး)
* `get_spread()` - point နဲ့ spread
* `get_price_info()` - ဈေး ဒေတာ အစုံ
* `wait_for_price()` - ဈေး အပ်ဒိတ် ကို စောင့်

**ဈေး ဆက်စပ်ပုံ:**
```python
# ASK = ဝယ်တဲ့ ဈေး
ask = await sugar.get_ask("EURUSD")

# BID = ရောင်းတဲ့ ဈေး
bid = await sugar.get_bid("EURUSD")

# အမြဲ မှန်တယ်:
assert ask > bid
```

---

## အဖြစ်များတဲ့ အမှား

### 1) BID လိုချိန် ASK သုံးမိ

```python
# အမှား: long ပိတ်ဖို့ ASK သုံးမိ
ask = await sugar.get_ask("EURUSD")
# long position က BID မှာ ပိတ်တယ်၊ ASK မဟုတ်

# မှန်: long ကို BID မှာ ပိတ်
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) spread ကုန်ကျ ကို မေ့

```python
# အမှား: spread ကုန်ကျ ကို မထည့်
ask = await sugar.get_ask("EURUSD")
# အရှုံးအမြတ် မရှိဖို့ ဈေး က spread လောက် ရွေ့ရမယ်

# မှန်: spread ကို ထည့်တွက်
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"အရှုံးအမြတ် မရှိဖို့ pip {spread_pips:.1f} လိုတယ်")
```

---

## အကြံပြုချက်

1. **long ဖွင့်ဖို့ ASK** — ASK ဈေး နဲ့ ဝယ်တယ်

2. **short ပိတ်ဖို့ ASK** — short ထွက်တာ ASK

3. **BID ထက် အမြဲ မြင့်** — ASK = BID + spread

4. **spread က ကုန်ကျ** — အမြတ် ရဖို့ spread ကို ကျော်ရတယ်

5. **`get_price_info()` သုံး** — BID နဲ့ ASK ကို အတူ ယူ

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_bid](get_bid.md) - BID ဈေး ယူ
- [get_spread](get_spread.md) - bid-ask spread ယူ
- [get_price_info](get_price_info.md) - BID၊ ASK၊ spread ကို အတူ ယူ
