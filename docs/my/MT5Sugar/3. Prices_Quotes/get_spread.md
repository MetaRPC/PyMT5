# spread ယူ (`get_spread`)

> **Sugar မက်သဒ်:** လက်ရှိ spread (ASK - BID) ကို ဈေး ယူနစ် နဲ့ ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_spread(symbol)`
* **ပြန်လာတဲ့ တန်ဖိုး:** spread၊ `float` အနေနဲ့ (ဈေး ယူနစ်၊ pip မဟုတ်)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ထည့်သွင်းချက် / ပြန်လာတဲ့ တန်ဖိုး

| ထည့်သွင်းချက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| `symbol` | `Optional[str]` | အရောင်းအဝယ် symbol (ဥပမာ "EURUSD")။ None ဆိုရင် default_symbol သုံးတယ် |

| ပြန်လာတဲ့ တန်ဖိုး | အမျိုးအစား | ဖော်ပြချက် |
|--------|------|-------------|
| `spread` | `float` | လက်ရှိ spread (ASK - BID)၊ ဈေး ယူနစ် နဲ့ |

---

## 🏛️ အဓိက အချက်

* **ဘာလဲ:** spread = ASK - BID၊ အရောင်းအဝယ် တစ်ခုချင်းအတွက် broker ကြေး။
* **ဘာကြောင့် လိုသလဲ:** အရောင်းအဝယ် ကုန်ကျ စစ်၊ spread နည်းတဲ့ အချိန် ရွေး။
* **ပုံသေနည်း:** spread (pip) = (ASK - BID) × 10000 (EURUSD အတွက်)

---

## ⚡ အတွင်းပိုင်း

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

**တွက်ချက်မှု:** Sugar အလွှာ က `tick.ask - tick.bid` ကို တွက်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ဘယ်အချိန် သုံးမလဲ

**ကုန်ကျ စိစစ်** — အရောင်းအဝယ် ကြေး ကို နားလည်

**အရောင်းအဝယ် အချိန်** — spread နည်းတဲ့ အချိန် ရွေး

**broker နှိုင်းယှဉ်** — အကောင်အထည် ကုန်ကျ နှိုင်း

**scalping** — ကာလတို နည်း အတွက် အရေးကြီး

**အန္တရာယ် တွက်** — spread ကို အမြတ်/အရှုံး ထဲ ထည့်

---

## 🔗 ဥပမာ

### ဥပမာ 1) လက်ရှိ spread စစ်

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # pip ပြောင်း

print(f"EURUSD spread: {spread:.5f}")
print(f"spread (pip): {spread_pips:.1f}")
# Output: spread (pip): 1.2
```

---

### ဥပမာ 2) အရောင်းအဝယ် မလုပ်ခင် spread နည်းတာ ကို စောင့်

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"spread ကောင်းတယ်: pip {spread_pips:.1f}")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"spread ကျယ်လွန်းတယ်: pip {spread_pips:.1f} - စောင့်မယ်")
```

---

### ဥပမာ 3) အရှုံးအမြတ် မရှိတဲ့ ဈေး တွက်

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# ASK မှာ ဝယ်ပြီးရင် အရှုံးအမြတ် မရှိဖို့ ဈေး က spread လောက် တက်ရမယ်
breakeven = ask + spread

print(f"အဝင် (ASK):  {ask:.5f}")
print(f"spread:       {spread:.5f}")
print(f"အရှုံးအမြတ် မရှိ:   {breakeven:.5f}")
print(f"အမြတ်ရဖို့ pip {spread * 10000:.1f} ရွေ့ရမယ်")
```

---

## ဆက်စပ် မက်သဒ်

**ဈေး မက်သဒ်:**

* `get_bid()` - BID ဈေး
* `get_ask()` - ASK ဈေး
* `get_price_info()` - spread အပါအဝင် ဈေး ဒေတာ အစုံ
* `get_symbol_info()` - ပုံမှန် spread အပါအဝင် symbol ပါရာမီတာ

**ကိုယ်တိုင် တွက်:**

```python
# မက်သဒ် က ဒါကို အလိုအလျောက် ပြန်ပေးတယ်:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# ဒါမှမဟုတ် get_spread() ကို တိုက်ရိုက် သုံး:
spread = await sugar.get_spread("EURUSD")
```

---

## အဖြစ်များတဲ့ အမှား

### 1) ဈေး ယူနစ် နဲ့ pip ရောထွေး

```python
# အမှား: spread က ဈေး ယူနစ်၊ pip မဟုတ်
spread = await sugar.get_spread("EURUSD")
print(f"spread: {spread} pip")  # မှား။ 0.00012 ပြတယ်၊ 1.2 မဟုတ်

# မှန်: pip ပြောင်း
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"spread: pip {spread_pips:.1f}")
```

### 2) အမြတ် တွက်ချက် မှာ spread မထည့်

```python
# အမှား: spread ကို မထည့်
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # spread ကို မထည့်ဘူး

# မှန်: spread ပါပြီးသား
# ASK မှာ ဝယ်၊ BID မှာ ရောင်းရင် spread က အလိုအလျောက် ကုန်ကျ
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # spread ကုန်ကျ ပါပြီး
```

---

## အကြံပြုချက်

1. **အချိန် အလိုက် ပြောင်း** — အရောင်းအဝယ် ပါးတဲ့ အချိန် (သတင်း၊ ဈေးကွက် ဖွင့်/ပိတ်) မှာ spread တက်တယ်

2. **နည်းတာ ပိုကောင်း** — EURUSD ရဲ့ ပုံမှန် spread: 0.5-2 pip

3. **မမြင်ရတဲ့ ကုန်ကျ** — spread ကို အရောင်းအဝယ် တိုင်း၊ ဝင်ရော ထွက်ရော ပေးရတယ်

4. **scalping အတွက် အဟန့်** — spread ကြီးရင် ကာလတို အရောင်းအဝယ် အမြတ် မထွက်

5. **`get_price_info()` သုံး** — BID၊ ASK၊ spread ကို ခေါ်ဆို တစ်ခုတည်း နဲ့ ယူ

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_bid](get_bid.md) - BID ဈေး ယူ
- [get_ask](get_ask.md) - ASK ဈေး ယူ
- [get_price_info](get_price_info.md) - BID၊ ASK၊ spread ကို အတူ ယူ
