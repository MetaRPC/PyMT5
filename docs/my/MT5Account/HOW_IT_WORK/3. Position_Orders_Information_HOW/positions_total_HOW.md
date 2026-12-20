## positions_total — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `positions_total()` နဲ့ အကောင့် မှာ **လက်ရှိ ဖွင့်ထားတဲ့ position အရေအတွက်** ယူပြီး၊ သတ်မှတ်ထားတဲ့ ပစ်မှတ် တန်ဖိုး နဲ့ နှိုင်းပုံ ကို ပြတယ်။

ဒီ အခြေအနေ က အန္တရာယ် စီမံမှု နဲ့ အရောင်းအဝယ် အခြေအနေ ထိန်းချုပ်မှု အတွက် ပုံမှန် ဖြစ်တယ်။

* position အများဆုံး အရေအတွက် ကန့်သတ်
* သတ်မှတ်ထားတဲ့ အရောင်းအဝယ် အရေအတွက် ထိန်း
* အကောင့် ဝန်ပိမှု ထိန်း

မက်သဒ် ကို လက်ရှိ အခြေအနေ ရဲ့ အရင်းအမြစ် အနေနဲ့ ပဲ သုံးတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* စစ်ချက် သို့မဟုတ် ပါရာမီတာ မလက်ခံဘူး
* **ဖွင့်ထားတဲ့ position အရေအတွက် ပဲ** ပြန်တယ်
* စစ်ချက် သို့မဟုတ် နှိုင်းယှဉ်ချက် မလုပ်ဘူး

---

## 🧩 ကုဒ် ဥပမာ — position အရေအတွက် ကို ပစ်မှတ် တန်ဖိုး နဲ့ နှိုင်းခြင်း

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] ပစ်မှတ် အတိုင်း အတိအကျ: {current} position")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} ပစ်မှတ်ထက် များတယ် ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} ပစ်မှတ်ထက် နည်းတယ် ({current}/{target_positions})")

    return result
```

ဒီ ဥပမာ က အရောင်းအဝယ် အခြေအနေ ကို သတ်မှတ်ထားတဲ့ ကန့်သတ်ချက် နဲ့ လက်တွေ့ စစ်ပုံ ကို ပြတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ လက်ရှိ position အရေအတွက် ယူခြင်း

```python
data = await account.positions_total()
current = data.total_positions
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* server က **ဖွင့်ထားတဲ့** position အရေအတွက် ပြန်တယ်
* နောက်ထပ် အချက် မပို့ဘူး

မက်သဒ် က လက်ရှိ အခြေအနေ ပြန်တယ်။ မှတ်တမ်း မဟုတ်ဘူး။

---

### 2️⃣ ပစ်မှတ် တန်ဖိုး နဲ့ နှိုင်းခြင်း

```python
difference = current - target_positions
```

အသုံးပြုသူ ဆုံးဖြတ်ချက် က ဒီမှာ စတယ်။

* ပစ်မှတ် တန်ဖိုး ကနေ ကွာခြားချက် တွက်တယ်
* အပေါင်း တန်ဖိုး က ကန့်သတ်ချက် ကျော်တာ
* အနုတ် တန်ဖိုး က position မလုံလောက်တာ

---

### 3️⃣ အခြေအနေ ဖွဲ့ခြင်း

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

အခြေအနေ က အသုံးပြုသူ သတ်မှတ်ချက် အကုန်။

* `exact` — လက်ရှိ အရေအတွက် က ပစ်မှတ် နဲ့ တူတယ်
* `above` — လိုတာထက် position ပိုများတယ်
* `below` — လိုတာထက် position နည်းတယ်

API က ရလဒ် ကို အဓိပ္ပာယ် မဖော်ဘူး။

---

### 4️⃣ ရလဒ် ကို တုံ့ပြန်ခြင်း

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

ဒီ အဆင့် မှာ:

* ဆုံးဖြတ်ချက် ချတယ်
* log ရေးတယ်
* လိုရင် အရောင်းအဝယ် ဆုံးဖြတ်ချက် ဒီမှာ ထားနိုင်တယ် (position ပိတ် / ဖွင့်)

---

### 5️⃣ စုထားတဲ့ ရလဒ် ပြန်ခြင်း

```python
return result
```

function က အဓိပ္ပာယ် ဖော်ပြီးသား အခြေအနေ ပါတဲ့ ဖွဲ့စည်းပုံ ပြန်တယ်။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`positions_total()`**:

* ဖွင့်ထားတဲ့ position အရေအတွက် ပဲ ပြန်တယ်
* "ပစ်မှတ်" သို့မဟုတ် "ကန့်သတ်ချက်" ဆိုတာ ဘာလဲ မသိဘူး
* ဆုံးဖြတ်ချက် မချဘူး

**အသုံးပြုသူ ကုဒ်**:

* ပစ်မှတ် တန်ဖိုး သတ်မှတ်တယ်
* လက်ရှိ အခြေအနေ ကို ပစ်မှတ် နဲ့ နှိုင်းတယ်
* ရလဒ် ကို အဓိပ္ပာယ် ဖော်တယ်
* နောက်ထပ် လုပ်ဆောင်ချက် လုပ်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က ရိုးရှင်းပေမယ့် အရေးကြီးတဲ့ အခြေအနေ ထိန်း ပုံစံ ကို ပြတယ်။

> **လက်ရှိ တန်ဖိုး ယူ → ပစ်မှတ် နဲ့ နှိုင်း → ဆုံးဖြတ်**

`positions_total()` မက်သဒ် က အကောင့် ရဲ့ လက်ရှိ အခြေအနေ ပေးတယ်။ ထိန်းချုပ်မှု နဲ့ စီမံမှု ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ဘက် မှာ ရေးထားတယ်။
