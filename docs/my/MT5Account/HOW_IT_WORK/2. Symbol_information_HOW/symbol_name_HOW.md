## symbol_name — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_name()` နဲ့ **index နဲ့ အရောင်းအဝယ် symbol အမည်** ယူပုံ၊ နဲ့ အဲဒီ အပေါ် မူတည်ပြီး အမှား ကိုင်တွယ်ပြီး symbol စာရင်း ကို လုံခြုံစွာ စုပုံ ကို ပြတယ်။

`symbol_name()` မက်သဒ် ကိုယ်တိုင် က ရိုးတယ်။ ပေးထားတဲ့ index နဲ့ symbol အမည် ပြန်တယ်။ လက်တွေ့ မှာတော့ **`symbols_total()` နဲ့ တွဲ** သုံးပြီး loop ထဲ မှာ ရှိတတ်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* `index` — symbol index (နံပါတ် က `0` ကနေ စတယ်)
* `selected` က symbol စာရင်း ကို ဘယ်က ယူမလဲ သတ်မှတ်တယ်

  * `True` — Market Watch ထဲ က symbol ပဲ
  * `False` — ရနိုင်တဲ့ symbol အားလုံး
* မက်သဒ် က symbol အမည် ပါတဲ့ object ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — symbol စာရင်း ကို လုံခြုံစွာ ယူခြင်း

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"index {i} မှာ symbol ယူရင်း အမှား: {e}")
                continue

        print(f"symbol {len(symbols)} / {total} ခု ယူပြီး")

    except Exception as e:
        print(f"symbol အရေအတွက် ယူရင်း အမှား: {e}")

    return symbols
```

ဒီ ဥပမာ က symbol စာရင်း လှည့်တဲ့အခါ အမှား ခံနိုင်တဲ့ နည်း ကို ပြတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ symbol အရေအတွက် ယူခြင်း

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

ဒီ အဆင့် မှာ:

* အနိမ့်အဆင့် ခေါ်မှု သီးခြား တစ်ခု လုပ်တယ်
* server က symbol စုစုပေါင်း အရေအတွက် ပြန်တယ်
* ဒီ တန်ဖိုး ကို loop အဆုံး အနေနဲ့ သုံးတယ်

ဒီ အဆင့် မရှိရင် `symbol_name()` ကို မှန်မှန် သုံးလို့ မရဘူး။

---

### 2️⃣ index လှည့်ခြင်း

```python
for i in range(total):
```

ကုဒ် က ဖြစ်နိုင်တဲ့ index အားလုံး ကို လှည့်တယ်။

* index တစ်ခု က symbol တစ်ခု နဲ့ ကိုက်တယ်
* အစဉ် ကို server က သတ်မှတ်တယ်

index က symbol ရဲ့ တည်ငြိမ်တဲ့ မှတ်ပုံ မဟုတ်ဘူး။

---

### 3️⃣ index နဲ့ symbol အမည် ယူခြင်း

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* server က ပေးထားတဲ့ index အတွက် symbol အမည် ပြန်တယ်
* အမည် က `symbol_data.name` အကွက် မှာ ရှိတယ်

မက်သဒ် က symbol အကြောင်း ထပ် အချက် မပြန်ဘူး။

---

### 4️⃣ အတွင်း အမှား ကိုင်တွယ်ခြင်း

```python
except Exception as e:
    print(f"index {i} မှာ symbol ယူရင်း အမှား: {e}")
    continue
```

ဒီမှာ ကာကွယ်တဲ့ ဆုံးဖြတ်ချက် ရေးထားတယ်။

* symbol တစ်ခု ယူရင် အမှား ဖြစ်တာ က လုပ်ငန်းစဉ် တစ်ခုလုံး ကို မရပ်ဘူး
* ပြဿနာ ဖြစ်တဲ့ index ကို ကျော်တယ်
* loop ဆက်တယ်

symbol စာရင်း ကြီး နဲ့ အလုပ်လုပ်တဲ့အခါ ဒါ အရေးကြီးတယ်။

---

### 5️⃣ symbol အရေအတွက် အမှား ကိုင်တွယ်ခြင်း

```python
except Exception as e:
    print(f"symbol အရေအတွက် ယူရင်း အမှား: {e}")
```

symbol စုစုပေါင်း အရေအတွက် မယူနိုင်ရင်:

* နောက်ထပ် လှည့်လို့ မရတော့ဘူး
* function က ဗလာ စာရင်း ပြန်တယ်

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`symbol_name()`**:

* index နဲ့ symbol အမည် ပြန်တယ်
* symbol စုစုပေါင်း အရေအတွက် မသိဘူး
* စာရင်း လှည့်တာ မစီမံဘူး
* loop ထဲ က အမှား မကိုင်ဘူး

**`get_symbols_safe()`**:

* symbol အရေအတွက် ယူတယ်
* loop စီမံတယ်
* အမှား ကိုင်တယ်
* နောက်ဆုံး စာရင်း လုပ်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က index အခြေပြု အနိမ့်အဆင့် မက်သဒ် နဲ့ အလုပ်လုပ်တဲ့ စံ ပုံစံ ကို ပြတယ်။

> **အရေအတွက် ယူ → လှည့် → အမှား ကိုင် → ရလဒ် စု**

`symbol_name()` မက်သဒ် က ဒေတာ ယူခွင့် အနည်းဆုံး ပေးတယ်။ လှည့်တာ နဲ့ အမှား ခံနိုင်တဲ့ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ ရေးထားတယ်။
