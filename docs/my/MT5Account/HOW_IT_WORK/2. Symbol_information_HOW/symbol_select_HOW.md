## symbol_select — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_select()` နဲ့ **Market Watch ထဲ က အကြောင်းအရာ စီမံပုံ** — symbol ထည့်တာ နဲ့ ဖယ်တာ — ကို ပြတယ်။

ဥပမာ က လက်တွေ့ အလုပ် တစ်ခု လုပ်တယ်။ ကြိုသတ်မှတ်ထားတဲ့ စာရင်း က လွဲပြီး Market Watch ထဲ က symbol အားလုံး ရှင်းထုတ်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* `symbol` — အရောင်းအဝယ် symbol အမည်
* `select=True` က symbol ကို Market Watch ထဲ ထည့်တယ်
* `select=False` က symbol ကို Market Watch ကနေ ဖယ်တယ်
* မက်သဒ် က လုပ်ဆောင်ချက် ရလဒ် ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — Market Watch ရှင်းထုတ်ခြင်း

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"ဖယ်ပြီး: {symbol}")

    print(f"Market Watch ကနေ symbol {len(removed)} ခု ဖယ်ပြီး")
    return removed
```

ဒီ ဥပမာ က ပြထားတဲ့ symbol စာရင်း စီမံဖို့ `symbol_select()` ကို လက်တွေ့ သုံးပုံ ပြတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ ရွေးထားတဲ့ symbol အရေအတွက် ယူခြင်း

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

ဒီ အဆင့် မှာ:

* Market Watch ထဲ က symbol အရေအတွက် ကို တောင်းတယ်
* ဒီ တန်ဖိုး ကို loop အဆုံး အနေနဲ့ သုံးတယ်

---

### 2️⃣ index နဲ့ symbol လှည့်ခြင်း

```python
for i in range(total):
```

ကုဒ် က Market Watch ထဲ အခု ထည့်ထားတဲ့ symbol အားလုံး ကို အစဉ်လိုက် လှည့်တယ်။

---

### 3️⃣ symbol အမည် ယူခြင်း

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

ဒီ အဆင့် မှာ:

* index နဲ့ symbol အမည် ယူတယ်
* အမည် ကို ဖယ်မလား ဆုံးဖြတ်ဖို့ သုံးတယ်

---

### 4️⃣ Market Watch ကနေ symbol ဖယ်ခြင်း

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

symbol က `keep_symbols` စာရင်း ထဲ မရှိရင်:

* `symbol_select()` ကို `select=False` နဲ့ ခေါ်တယ်
* Market Watch ကနေ symbol ဖယ်ဖို့ terminal ဆီ တောင်းဆိုမှု ပို့တယ်

---

### 5️⃣ လုပ်ဆောင်ချက် ရလဒ် စစ်ခြင်း

```python
if data.success:
```

မက်သဒ် က `success` အလံ ပါတဲ့ object ပြန်တယ်။

* `True` — လုပ်ဆောင်ချက် အောင်မြင်စွာ ပြီးတယ်
* `False` — လုပ်ဆောင်ချက် မပြီးဘူး

ရလဒ် ကို ဘယ်လို အဓိပ္ပာယ် ဖော်မလဲ ခေါ်တဲ့ ကုဒ် က ဆုံးဖြတ်တယ်။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`symbol_select()`**:

* symbol ကို Market Watch ထဲ ထည့်တယ် သို့မဟုတ် ဖယ်တယ်
* သတ်မှတ် လုပ်ဆောင်ချက် တစ်ခု လုပ်တယ်
* လုပ်ဆောင်ချက် ရလဒ် ပြန်တယ်

**`cleanup_market_watch()`**:

* ဘယ် symbol ကျန်မလဲ သတ်မှတ်တယ်
* စာရင်း လှည့်တာ စီမံတယ်
* ဖယ်မလား ဆုံးဖြတ်တယ်
* ရလဒ် စုတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် API ကနေ အခြေအနေ စီမံတဲ့ ပုံစံ ကို ပြတယ်။

> **လက်ရှိ အခြေအနေ ယူ → ဆုံးဖြတ်ချက် ချ → အခြေအနေ ပြောင်း → ရလဒ် စစ်**

`symbol_select()` မက်သဒ် က symbol ထည့်တာ သို့မဟုတ် ဖယ်တာ ကို တစ်ကြိမ်တည်း ပြီးအောင် လုပ်တယ်။ Market Watch စီမံတဲ့ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ ရေးထားတယ်။
