# BID ဈေး ယူ (`get_bid`)

> **Sugar မက်သဒ်:** symbol တစ်ခုရဲ့ လက်ရှိ BID ဈေး ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_bid(symbol)`
* **ပြန်လာတဲ့ တန်ဖိုး:** BID ဈေး၊ `float` အနေနဲ့
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ထည့်သွင်းချက် / ပြန်လာတဲ့ တန်ဖိုး

| ထည့်သွင်းချက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| `symbol` | `Optional[str]` | အရောင်းအဝယ် symbol (ဥပမာ "EURUSD")။ None ဆိုရင် default_symbol သုံးတယ် |

| ပြန်လာတဲ့ တန်ဖိုး | အမျိုးအစား | ဖော်ပြချက် |
|--------|------|-------------|
| `bid` | `float` | လက်ရှိ BID ဈေး |

---

## 🏛️ အဓိက အချက်

* **ဘာလဲ:** BID ဈေး — ရောင်းလို့ရတဲ့ ဈေး (long ပိတ် / short ဖွင့်)။
* **ဘာကြောင့် လိုသလဲ:** လက်ရှိ ဈေးကွက် ဈေး စစ်၊ ဝင်/ထွက် နေရာ တွက်။
* **မှတ်ထား:** BID က ASK ထက် အမြဲ ငယ်တယ် (spread = ASK - BID)

---

## ⚡ အတွင်းပိုင်း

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

**ဘာဖြစ်သလဲ:**

1. **Sugar အလွှာ:** symbol ကို စစ်ပြီး tick ထဲက bid ကို ထုတ်တယ်
2. **Service အလွှာ:** SymbolTick dataclass ကို ပြန်ပေးတယ်
3. **Account အလွှာ:** နောက်ဆုံး tick အတွက် gRPC ခေါ်တယ်
4. **ရလဒ်:** လက်ရှိ BID ဈေး

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ဘယ်အချိန် သုံးမလဲ

**long position ပိတ်** — BID ဈေး နဲ့ ရောင်း

**short position ဖွင့်** — short ရဲ့ ဝင်ဈေး

**ဈေး စောင့်ကြည့်** — လက်ရှိ ဈေးကွက် ဈေး ကို ခြေရာခံ

**spread တွက်** — BID နဲ့ ASK နှိုင်း

**order စစ်ဆေး** — ဈေး သင့်တော်မှု စစ်

---

## 🔗 ဥပမာ

### ဥပမာ 1) လက်ရှိ BID ဈေး ယူ

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### ဥပမာ 2) long မပိတ်ခင် ဈေး သင့်တော်မှု စစ်

```python
# 1.08000 မှာ long position ရှိတယ်
entry_price = 1.08000
target_profit = 50  # pip

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"ပစ်မှတ် ရောက်ပြီ! အမြတ်: pip {profit_pips:.1f}")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"စောင့်နေတယ်... လက်ရှိ အမြတ်: pip {profit_pips:.1f}")
```

---

### ဥပမာ 3) spread တွက်

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # pip ပြောင်း

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"spread: pip {spread:.1f}")
```

---

## ဆက်စပ် မက်သဒ်

**ဈေး မက်သဒ်:**

* `get_ask()` - ASK ဈေး (ဝယ်ဈေး)
* `get_spread()` - point နဲ့ spread
* `get_price_info()` - ဈေး ဒေတာ အစုံ (BID၊ ASK၊ spread၊ အချိန်)
* `wait_for_price()` - ဈေး အပ်ဒိတ် ကို စောင့်

**BID နဲ့ ASK:**

```python
# BID = ရောင်းတဲ့ ဈေး (long ပိတ်၊ short ဖွင့်)
bid = await sugar.get_bid("EURUSD")

# ASK = ဝယ်တဲ့ ဈေး (long ဖွင့်၊ short ပိတ်)
ask = await sugar.get_ask("EURUSD")

# spread = broker ကြေး
spread = ask - bid
```

---

## အဖြစ်များတဲ့ အမှား

### 1) ASK လိုချိန် BID သုံးမိ

```python
# အမှား: long ဖွင့်ဖို့ BID သုံးမိ
bid = await sugar.get_bid("EURUSD")
# long position က ASK မှာ ဖွင့်တယ်၊ BID မဟုတ်

# မှန်: long ဖွင့်ဖို့ ASK သုံး
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) symbol မပေး

```python
# အမှား: default symbol မထား
sugar = MT5Sugar(service)  # default_symbol မရှိ
bid = await sugar.get_bid()  # ValueError ပစ်တယ်

# မှန်: symbol ပေး၊ ဒါမှမဟုတ် default ထား
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # အလုပ်လုပ်တယ်
# ဒါမှမဟုတ်
bid = await sugar.get_bid("EURUSD")  # အမြဲ အလုပ်လုပ်တယ်
```

---

## အကြံပြုချက်

1. **long ပိတ်ဖို့ BID** — BID ဈေး နဲ့ ရောင်းတယ်

2. **short ဖွင့်ဖို့ BID** — short ဝင်တာ BID

3. **ASK ထက် အမြဲ နိမ့်** — BID + spread = ASK

4. **`get_price_info()` သုံး** — BID၊ ASK၊ spread ကို တစ်ခါတည်း ယူ

5. **ချက်ချင်း ရောက်လာတဲ့ အပ်ဒိတ်** — ဈေး က tick တိုင်း ပြောင်းတယ်

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_ask](get_ask.md) - ASK ဈေး ယူ
- [get_spread](get_spread.md) - bid-ask spread ယူ
- [get_price_info](get_price_info.md) - BID၊ ASK၊ spread ကို အတူ ယူ
