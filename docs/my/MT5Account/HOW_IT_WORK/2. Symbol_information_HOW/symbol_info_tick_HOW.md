## symbol_info_tick — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_info_tick()` နဲ့ symbol ရဲ့ လက်ရှိ tick ယူပြီး၊ **အရောင်းအဝယ် မလုပ်ခင် ဈေးကွက် ဒေတာ ကို ကိုယ်ပိုင် စစ်ဆေးပုံ** ကို ပြတယ်။

tick က နောက်ဆုံး ရနိုင်တဲ့ ဈေးကွက် အချက် (bid, ask, အချိန် စသဖြင့်)။ tick တစ်ခုတည်း က အရောင်းအဝယ် အတွက် ဒေတာ သင့်မသင့် မအာမခံဘူး။ ဒါကြောင့် ဥပမာ က ဒီ ဒေတာ ကို အသုံးပြုသူ ဘက် မှာ ဘယ်လို စစ်သလဲ ချက်ချင်း ပြတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* `symbol` — အရောင်းအဝယ် symbol အမည်
* မက်သဒ် က နောက်ဆုံး သိထားတဲ့ tick ပါတဲ့ object ပြန်တယ်
* မက်သဒ် က ဒေတာ မှန်မမှန် မစစ်ဘူး

---

## 🧩 ကုဒ် ဥပမာ — အရောင်းအဝယ် မလုပ်ခင် tick စစ်ခြင်း

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"ဈေး မမှန်ဘူး: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"spread မမှန်ဘူး: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick အရမ်းဟောင်းနေပြီ: {age} စက္ကန့်")
                return False

        print("tick စစ်ဆေးမှု အောင်တယ်")
        return True

    except Exception as e:
        print(f"စစ်ဆေးမှု အမှား: {e}")
        return False
```

ဒီ ဥပမာ က **အရောင်းအဝယ် လုပ်ဆောင်ချက် မပို့ခင်** လုပ်တဲ့ ပုံမှန် လုံခြုံရေး စစ်ချက် ကို ပြတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ နောက်ဆုံး tick ယူခြင်း

```python
tick = await account.symbol_info_tick(symbol)
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* terminal က symbol ရဲ့ နောက်ဆုံး သိထားတဲ့ tick ပြန်တယ်
* `tick` object မှာ ဈေး နဲ့ အချိန် ပါတယ်

မက်သဒ် က ဒေတာ ကို အတိုင်း ပြန်တယ်။ အဓိပ္ပာယ် မဖော်ဘူး။

---

### 2️⃣ bid နဲ့ ask ဈေး စစ်ခြင်း

```python
if tick.bid <= 0 or tick.ask <= 0:
```

သုံးလို့ရတဲ့ ဈေး ရှိမရှိ စစ်တယ်။

* `<= 0` တန်ဖိုး က သုံးလို့ရတဲ့ quote မရှိတာ ကို ပြတယ်
* ဒီလို ဒေတာ ကို အရောင်းအဝယ် အတွက် သုံးလို့ မရဘူး

---

### 3️⃣ spread စစ်ခြင်း

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

ဒီမှာ ဈေး မှန်မမှန် စစ်တယ်။

* ask က bid ထက် ကြီးရမယ်
* spread က အပေါင်း ဖြစ်ရမယ်

---

### 4️⃣ tick လတ်ဆတ်မှု စစ်ခြင်း

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

tick အချိန် ကို လက်ရှိ အချိန် နဲ့ နှိုင်းတယ်။

* `tick.time_utc` — Unix timestamp
* tick သက်တမ်း ကို စက္ကန့် နဲ့ တွက်တယ်

---

```python
if age > 10:
```

ဥပမာ က ကိုယ်ပိုင် စည်းမျဉ်း သုံးတယ်။

* စက္ကန့် 10 ထက် ကြာတဲ့ tick ကို အရောင်းအဝယ် အတွက် မသင့်ဘူး လို့ မှတ်တယ်

ဒါ က API စည်းမျဉ်း မဟုတ်ဘူး။ အသုံးပြုသူ ကုဒ် ရဲ့ ဆုံးဖြတ်ချက်။

---

### 5️⃣ စစ်ဆေးမှု အောင်ခြင်း

```python
print("tick စစ်ဆေးမှု အောင်တယ်")
return True
```

စစ်ချက် အားလုံး အောင်ရင် tick ကို သုံးလို့ရတယ် လို့ မှတ်တယ်။

---

### 6️⃣ အမှား ကိုင်တွယ်ခြင်း

```python
except Exception:
    return False
```

tick ယူတာ သို့မဟုတ် စစ်တာ မှာ အမှား တစ်ခု ဖြစ်ရင် အရောင်းအဝယ် ကို တားတယ်။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`symbol_info_tick()`**:

* နောက်ဆုံး tick ပြန်တယ်
* မှန်မမှန် မစစ်ဘူး
* ဒေတာ လတ်ဆတ်မှု မခန့်မှန်းဘူး

**`validate_tick()`**:

* ဈေး စစ်တယ်
* spread စစ်တယ်
* tick သက်တမ်း စစ်တယ်
* အရောင်းအဝယ် ခွင့်ပြုမလား ဆုံးဖြတ်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် API နဲ့ အလုပ်လုပ်တဲ့ အခြေခံ ပုံစံ ကို ပြတယ်။

> **အနိမ့်အဆင့် ဒေတာ → ကိုယ်ပိုင် စစ်ဆေးမှု → အရောင်းအဝယ် ဆုံးဖြတ်ချက်**

`symbol_info_tick()` မက်သဒ် က အကြမ်း ဈေးကွက် ဒေတာ ပေးတယ်။ အဓိပ္ပာယ် ဖော်တာ နဲ့ စစ်ဆေးတဲ့ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ဘက် မှာ ကျန်တယ်။
