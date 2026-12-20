## tick_value_with_size — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `tick_value_with_size()` နဲ့ **symbol တစ်ခု ရဲ့ tick တန်ဖိုး နဲ့ tick အရွယ်** ယူပြီး၊ အဲဒီ ဒေတာ နဲ့ သတ်မှတ်ထားတဲ့ အများဆုံး အရှုံး အတွက် **လက်ခံနိုင်တဲ့ Stop Loss အကွာအဝေး** တွက်ပုံ ကို ပြတယ်။

မက်သဒ် ကို symbol ဈေးကွက် ပါရာမီတာ ရဲ့ အရင်းအမြစ် အနေနဲ့ သုံးတယ်။ အန္တရာယ် တွက်ချက်မှု အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ လုပ်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* symbol စာရင်း လက်ခံတယ် (တစ်ခု ပဲ လိုရင်တောင်)
* tick တန်ဖိုး နဲ့ tick အရွယ် ပါရာမီတာ ပြန်တယ်
* အန္တရာယ် သို့မဟုတ် SL တွက်ချက်မှု မလုပ်ဘူး

---

## 🧩 ကုဒ် ဥပမာ — Stop Loss အကွာအဝေး တွက်ခြင်း

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """ပေးထားတဲ့ အရှုံး အများဆုံး အတွက် SL အကွာအဝေး အများဆုံး တွက်တယ်။"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"symbol {symbol} မတွေ့ဘူး")

    info = data.symbol_tick_size_infos[0]

    # ခွင့်ပြုတဲ့ pip တွက်
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol} ရဲ့ SL တွက်ချက်:")
    print(f"  volume: {lots} lots")
    print(f"  အရှုံး အများဆုံး: ${max_loss:.2f}")
    print(f"  pip တစ်ခု အမြတ်: ${profit_per_pip:.2f}")
    print(f"  SL အကွာအဝေး အများဆုံး: {max_pips:.1f} pips")

    return max_pips
```

ဒီ ဥပမာ က ဈေးကွက် ဒေတာ အပေါ် မူတည်ပြီး အသုံးပြုသူ ဘက် မှာ Stop Loss ပါရာမီတာ အပြည့် တွက်ပုံ ကို ပြတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ symbol ရဲ့ tick ပါရာမီတာ ယူခြင်း

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* server က symbol ပါရာမီတာ ပြန်တယ်
* ဒေတာ က `symbol_tick_size_infos` စာရင်း အနေနဲ့ ရောက်တယ်

မက်သဒ် က ဒီ တန်ဖိုး တွေ ကို ဘယ်လို သုံးမလဲ မသိဘူး။

---

### 2️⃣ symbol ဒေတာ ရှိမရှိ စစ်ခြင်း

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"symbol {symbol} မတွေ့ဘူး")
```

ဒါ က အသုံးပြုသူ ဘက် က ကာကွယ်မှု။

* server က ဒေတာ ပြန်မပြန် စစ်တယ်
* ဒေတာ မရှိရင် တွက်ချက်မှု ရပ်တယ်

---

### 3️⃣ symbol ဒေတာ ထုတ်ခြင်း

```python
info = data.symbol_tick_size_infos[0]
```

အရာ တစ်ခုစီ မှာ ပါတာ:

* `TradeTickValue` — tick တစ်ခု ရဲ့ တန်ဖိုး
* tick အရွယ် နဲ့ contract ပါရာမီတာ

ဘယ် အကွက် သုံးမလဲ အသုံးပြုသူ က ရွေးတယ်။

---

### 4️⃣ pip တန်ဖိုး တွက်ခြင်း

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

တွက်ချက် ဆုံးဖြတ်ချက် က ဒီမှာ စတယ်။

* tick တန်ဖိုး ကို ချဲ့တယ်
* position ပမာဏ ကို lot နဲ့ ထည့်တွက်တယ်
* pip အရွယ် အကြောင်း ယူဆချက် သုံးတယ်

API က ဒီ တွက်ချက်မှု မလုပ်ဘူး။

---

### 5️⃣ လက်ခံနိုင်တဲ့ Stop Loss အကွာအဝေး တွက်ခြင်း

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

ဒီ အဆင့် မှာ:

* လက်ခံနိုင်တဲ့ အများဆုံး အရှုံး ကို pip အဖြစ် ပြောင်းတယ်
* သုည နဲ့ စားတာ ကာကွယ်ချက် ထည့်တယ်

ဒါ က အသုံးပြုသူ ဘက် ဆုံးဖြတ်ချက် အကုန်။

---

### 6️⃣ ထုတ်ပြပြီး ရလဒ် ပြန်ခြင်း

```python
return max_pips
```

function က အဓိပ္ပာယ် ဖော်ပြီးသား တန်ဖိုး ပြန်တယ်။ အရောင်းအဝယ် ဆုံးဖြတ်ချက် မှာ သုံးဖို့ အဆင်သင့်။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`tick_value_with_size()`**:

* tick တန်ဖိုး နဲ့ အရွယ် ပါရာမီတာ ပြန်တယ်
* position ပမာဏ မသိဘူး
* လက်ခံနိုင်တဲ့ အန္တရာယ် မသိဘူး
* Stop Loss မတွက်ဘူး

**အသုံးပြုသူ ကုဒ်**:

* ပမာဏ နဲ့ အန္တရာယ် သတ်မှတ်တယ်
* တွက်ချက်မှု အားလုံး လုပ်တယ်
* အရောင်းအဝယ် ဆုံးဖြတ်ချက် ချတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က အခြေခံ အန္တရာယ် ပုံစံ ကို ပြတယ်။

> **ဈေးကွက် ပါရာမီတာ ယူ → အန္တရာယ် တွက် → အရောင်းအဝယ် အဆင့် သတ်မှတ်**

`tick_value_with_size()` မက်သဒ် က အရင်း ဒေတာ ပေးတယ်။ အန္တရာယ် စီမံမှု ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ဘက် မှာ ရေးထားတယ်။
