## symbol_is_synchronized — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_is_synchronized()` နဲ့ **symbol သုံးဖို့ အဆင်သင့် ဖြစ်မဖြစ်** သိပုံ၊ နဲ့ အဲဒီ အပေါ် မူတည်ပြီး symbol က server နဲ့ တိုက်ဆိုင်တာ ကို ဘယ်လို စောင့်ပုံ ကို ပြတယ်။

symbol တိုက်ဆိုင်မှု ဆိုတာ:

* terminal က ကိရိယာ အတွက် ဒေတာ ဖွင့်ပြီးပြီ
* symbol က quote၊ session၊ tick ယူဖို့ ရပြီ

တိုက်ဆိုင်မှု မပြီးခင် ဈေးကွက် မက်သဒ် အများ က ဗလာ သို့မဟုတ် မမှန်တဲ့ ဒေတာ ပြန်နိုင်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* `symbol` — အရောင်းအဝယ် symbol အမည်
* မက်သဒ် က တိုက်ဆိုင်မှု အလံ ပါတဲ့ object ပြန်တယ်
* မက်သဒ် က တိုက်ဆိုင်မှု မစတင်ဘူး။ လက်ရှိ အခြေအနေ ကို ပဲ ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — symbol တိုက်ဆိုင်မှု စောင့်ခြင်း

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} sync ပြီးပြီးသား")
        return True

    print(f"ရွေးနေတယ် {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} sync ပြီးပြီ၊ ကြိုးစားချက် {attempt + 1}")
            return True

        print(f"ကြိုးစားချက် {attempt + 1}/{max_retries}: ဆက်စောင့်နေတယ်...")

    print(f"{symbol} sync မအောင်မြင်နိုင်၊ ကြိုးစားချက် {max_retries} ခု ပြီး")
    return False
```

ဒီ ဥပမာ က ပုံမှန် ပုံစံ ကို ပြတယ်။ **စစ် → စတင် → စောင့် → ပြန်စစ်**။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ လက်ရှိ တိုက်ဆိုင်မှု အခြေအနေ စစ်ခြင်း

```python
result = await account.symbol_is_synchronized(symbol)
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* server က symbol တိုက်ဆိုင်ပြီးမပြီး ပြန်တယ်
* ရလဒ် က `result.synchronized` အကွက် မှာ ရှိတယ်

တန်ဖိုး က `True` ဆိုရင် ထပ် အလုပ် မလိုဘူး။

---

### 2️⃣ terminal မှာ symbol ရွေးခြင်း

```python
await account.symbol_select(symbol, True)
```

symbol မတိုက်ဆိုင်သေးရင်:

* Market Watch ထဲ ရွေးထည့်တယ်
* ဒါ က symbol အတွက် ဒေတာ ဖွင့်တဲ့ လုပ်ငန်းစဉ် ကို စတယ်

အရေးကြီးတာ: တိုက်ဆိုင်မှု က ချက်ချင်း မပြီးဘူး။

---

### 3️⃣ စောင့်ပြီး ထပ်စစ်ခြင်း

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

ကြန့်ကြာချိန် တိုးပြီး စောင့်တယ်။

* ပထမ ကြိုးပမ်း — စက္ကန့် 0.5 ကြာမှ
* ပြီးရင် ကြန့်ကြာချိန် က တဖြည်းဖြည်း တိုးတယ်

ဒါကြောင့် server က ဒေတာ ဖွင့်တာ ပြီးအောင် အချိန် ရတယ်။

---

### 4️⃣ စောင့်ပြီးနောက် ရလဒ် စစ်ခြင်း

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

ရပ်တန့်မှု တစ်ခုချင်း ပြီးရင်:

* ပြန်စစ်တယ်
* တိုက်ဆိုင်မှု ပြီးရင် function က `True` ပြန်တယ်

---

### 5️⃣ တိုက်ဆိုင်မှု မအောင်တာ ကိုင်တွယ်ခြင်း

```python
print(f"{symbol} sync မအောင်မြင်နိုင်၊ ကြိုးစားချက် {max_retries} ခု ပြီး")
return False
```

ကြိုးပမ်းမှု အားလုံး ပြီးလို့ symbol မတိုက်ဆိုင်သေးရင်:

* မရနိုင်ဘူး လို့ မှတ်တယ်
* အဲဒီ symbol နဲ့ နောက်ထပ် အလုပ် မလုပ်ဘူး

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`symbol_is_synchronized()`**:

* symbol ရဲ့ လက်ရှိ တိုက်ဆိုင်မှု အခြေအနေ ကို ပြန်တယ်
* ဒေတာ ဖွင့်တာ မစတင်ဘူး
* တိုက်ဆိုင်မှု ပြီးတာ မစောင့်ဘူး

**`ensure_symbol_synchronized()`**:

* တိုက်ဆိုင်မှု မရှိတဲ့အခါ ဘာလုပ်မလဲ ဆုံးဖြတ်တယ်
* symbol ရွေးတာ စတင်တယ်
* စောင့်တာ နဲ့ ထပ်ကြိုး ကို ရေးတယ်
* နောက်ဆုံး ဆုံးဖြတ်ချက် ချတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် API မှာ အခြေအနေ နဲ့ အလုပ်လုပ်တဲ့ ပုံမှန် ပုံစံ ကို ပြတယ်။

> **အခြေအနေ စစ် → လုပ်ဆောင်ချက် စတင် → ပြန်စစ် → ဆုံးဖြတ်ချက်**

`symbol_is_synchronized()` မက်သဒ် က လက်ရှိ အခြေအနေ အချက် ပဲ ပေးတယ်။ စောင့်တာ နဲ့ တိုက်ဆိုင်မှု လုပ်ငန်းစဉ် စီမံတဲ့ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ ရေးထားတယ်။
