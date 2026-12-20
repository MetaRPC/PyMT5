## symbols_total — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbols_total()` နဲ့ **အရောင်းအဝယ် symbol အရေအတွက်** ယူပြီး၊ အဲဒီ အပေါ် မူတည်ပြီး Market Watch သုံးနှုန်း တွက်ပုံ ကို ပြတယ်။

`symbols_total()` မက်သဒ် က ကိန်း တန်ဖိုး ပဲ ပြန်တယ်။ symbol စုစုပေါင်း အရေအတွက်။ ခွဲခြမ်းစိတ်ဖြာမှု နဲ့ အဓိပ္ပာယ် ဖော်မှု အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ လုပ်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* `selected_only=True` — Market Watch ထဲ က symbol ပဲ ရေတယ်
* `selected_only=False` — server မှာ ရနိုင်တဲ့ symbol အားလုံး ရေတယ်
* မက်သဒ် က ကိန်း တန်ဖိုး `total` ပါတဲ့ object ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — Market Watch သုံးနှုန်း တွက်ခြင်း

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch သုံးမှု:")
    print(f"  {total} ထဲက {used} symbol သုံးနေတယ် ({usage_pct:.1f}%)")

    return result
```

ဒီ ဥပမာ မှာ မက်သဒ် ကို ပါရာမီတာ မတူတာ နဲ့ နှစ်ကြိမ် ခေါ်တယ်။ symbol စုစုပေါင်း အရေအတွက် နဲ့ Market Watch ထဲ ထည့်ထားတဲ့ symbol အရေအတွက် ကို နှိုင်းဖို့။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ symbol စုစုပေါင်း အရေအတွက် ယူခြင်း

```python
all_data = await account.symbols_total(selected_only=False)
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* server က platform မှာ ရနိုင်တဲ့ symbol အားလုံး ရဲ့ အရေအတွက် ပြန်တယ်
* တန်ဖိုး က `all_data.total` အကွက် မှာ ရှိတယ်

---

### 2️⃣ Market Watch symbol အရေအတွက် ယူခြင်း

```python
mw_data = await account.symbols_total(selected_only=True)
```

ဒီမှာ မက်သဒ် ကို ထပ်သုံးတယ်။ ဒေတာ အပိုင်း ပဲ မတူဘူး။

* Market Watch ထဲ ထည့်ထားတဲ့ symbol ပဲ ရေတယ်
* ရလဒ် က `mw_data.total` အကွက် မှာ ပြန်လာတယ်

---

### 3️⃣ ကိန်း တန်ဖိုး ထုတ်ခြင်း

```python
total = all_data.total
used = mw_data.total
```

ဒီ အဆင့် မှာ:

* API ကို မသုံးတော့ဘူး
* Python မှာ ကိန်း နဲ့ ပုံမှန် အလုပ် ဆက်တယ်

---

### 4️⃣ သုံးနှုန်း ရာခိုင်နှုန်း တွက်ခြင်း

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

အသုံးပြုသူ ကုဒ် က:

* သုည နဲ့ စားတာ ကို ကာကွယ်တယ်
* Market Watch ထဲ ထည့်ထားတဲ့ symbol ရာခိုင်နှုန်း တွက်တယ်

---

### 5️⃣ ရလဒ် လုပ်ခြင်း

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` မက်သဒ် က ကိန်း ပဲ ပြန်တယ်။ ရလဒ် ဖွဲ့စည်းပုံ ကို အသုံးပြုသူ ဘက် က လုံးဝ လုပ်တယ်။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`symbols_total()`**:

* symbol အရေအတွက် ပြန်တယ်
* တန်ဖိုး မနှိုင်းဘူး
* ရာခိုင်နှုန်း မတွက်ဘူး
* ကောက်ချက် မချဘူး

**`calculate_mw_usage()`**:

* ပါရာမီတာ မတူတာ နဲ့ မက်သဒ် ခေါ်တယ်
* ရလဒ် နှိုင်းတယ်
* တွက်ချက်မှု လုပ်တယ်
* စာရင်းအင်း လုပ်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် API နဲ့ အလုပ်လုပ်တဲ့ ရိုးရှင်းပေမယ့် အရေးကြီးတဲ့ ပုံစံ ကို ပြတယ်။

> **ကိန်း တန်ဖိုး ယူ → တွက်ချက် → ရလဒ် အဓိပ္ပာယ် ဖော်**

`symbols_total()` မက်သဒ် က အခြေခံ ဒေတာ ပေးတယ်။ ခွဲခြမ်းစိတ်ဖြာမှု နဲ့ ကောက်ချက် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ ကျန်တယ်။
