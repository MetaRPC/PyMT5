## symbol_params_many — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_params_many()` နဲ့ စာမျက်နှာ ခွဲ နဲ့ ဖွင့်ပြီး **symbol အားလုံး ရဲ့ ပါရာမီတာ** ယူပုံ ကို ပြတယ်။

`symbol_params_many()` မက်သဒ် က symbol အများ ရဲ့ အချက် ကို တစ်ခါတည်း ယူဖို့ ရည်ရွယ်ထားတယ်။ symbol အရေအတွက် များနိုင်လို့ API က **စာမျက်နှာ ခွဲ** သုံးတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* တောင်းဆိုမှု ပါရာမီတာ ကို `SymbolParamsManyRequest` object ကနေ ပို့တယ်
* စာမျက်နှာ ခွဲ အပြင်အဆင် ကို တောင်းဆိုမှု ထဲ သတ်မှတ်တယ်
* မက်သဒ် က ခေါ်မှု တစ်ခု မှာ ဒေတာ စာမျက်နှာ တစ်ခု ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — စာမျက်နှာ အားလုံး လှည့်ခြင်း

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"စာမျက်နှာ {page_number}: ယူပြီး {len(data.symbol_infos)} symbol")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"symbol စုစုပေါင်း ယူပြီး: {len(all_symbols)}")
    return all_symbols
```

ဒီ ဥပမာ မှာ `symbol_params_many()` မက်သဒ် ကို loop ထဲ သုံးပြီး စာမျက်နှာ အားလုံး ကို အစဉ်လိုက် ယူတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ စာမျက်နှာ ခွဲ ပါရာမီတာ စတင်ခြင်း

```python
page_number = 0
items_per_page = 100
```

* `page_number` က စာမျက်နှာ နံပါတ် သတ်မှတ်တယ် (နံပါတ် က `0` ကနေ စတယ်)
* `items_per_page` က တစ်စာမျက်နှာ symbol အများဆုံး အရေအတွက် သတ်မှတ်တယ်

စာမျက်နှာ အရွယ် ကို အသုံးပြုသူ က မြန်နှုန်း နဲ့ ဒေတာ ပမာဏ ကြား ချိန်ဆပြီး ရွေးတယ်။

---

### 2️⃣ တောင်းဆိုမှု လုပ်ခြင်း

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

loop တစ်ဆင့်ချင်း မှာ:

* တောင်းဆိုမှု object အသစ် လုပ်တယ်
* လက်ရှိ စာမျက်နှာ ပါရာမီတာ ကို အဲဒီ ထဲ ထည့်တယ်

မက်သဒ် က စာမျက်နှာ ခွဲ အခြေအနေ မသိမ်းဘူး။ စာမျက်နှာ စီမံမှု အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ။

---

### 3️⃣ ဒေတာ စာမျက်နှာ တစ်ခု ယူခြင်း

```python
data = await account.symbol_params_many(request)
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* server က symbol စာမျက်နှာ တစ်ခု ပြန်တယ်
* တုံ့ပြန်မှု မှာ ပါတာ:

  * လက်ရှိ စာမျက်နှာ ရဲ့ symbol ပါရာမီတာ စာရင်း
  * symbol စုစုပေါင်း အရေအတွက် (`symbols_total`)

---

### 4️⃣ ရလဒ် စုခြင်း

```python
all_symbols.extend(data.symbol_infos)
```

ယူပြီးသား ဒေတာ ကို စုစုပေါင်း စာရင်း ထဲ ထည့်တယ်။

API က စာမျက်နှာ တွေ ကို အလိုအလျောက် မစုဘူး။ အသုံးပြုသူ ကုဒ် ထဲ လက်နဲ့ လုပ်တယ်။

---

### 5️⃣ loop ရပ်တဲ့ အခြေအနေ

```python
if len(all_symbols) >= data.symbols_total:
    break
```

loop က ဒီ အခါ ရပ်တယ်။

* စုထားတဲ့ symbol အရေအတွက် က စုစုပေါင်း အထိ ရောက်ရင်

---

```python
if len(data.symbol_infos) == 0:
    break
```

ထပ် လုံခြုံရေး စစ်ချက်:

* server က ဗလာ စာမျက်နှာ ပြန်ရင်
* နောက်ထပ် တောင်းဆိုမှု က အဓိပ္ပာယ် မရှိတော့ဘူး

---

### 6️⃣ နောက် စာမျက်နှာ ဆီ ရွှေ့ခြင်း

```python
page_number += 1
```

လက်ရှိ စာမျက်နှာ ကိုင်ပြီးရင် နံပါတ် တိုးပြီး loop ဆက်တယ်။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`symbol_params_many()`**:

* symbol ပါရာမီတာ စာမျက်နှာ တစ်ခု ပြန်တယ်
* symbol စုစုပေါင်း အရေအတွက် ပြန်တယ်
* စာမျက်နှာ ခွဲ မစီမံဘူး
* ဒေတာ မစုဘူး

**`get_all_symbols()`**:

* စာမျက်နှာ နံပါတ် စီမံတယ်
* ရလဒ် စုတယ်
* ရပ်မယ့် အခြေအနေ သတ်မှတ်တယ်
* နောက်ဆုံး စာရင်း လုပ်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က စာမျက်နှာ ခွဲ ပါတဲ့ အနိမ့်အဆင့် မက်သဒ် နဲ့ အလုပ်လုပ်တဲ့ စံ ပုံစံ ကို ပြတယ်။

> **စာမျက်နှာ တောင်း → ဒေတာ ကိုင် → အခြေအနေ စစ် → နောက် စာမျက်နှာ တောင်း**

`symbol_params_many()` မက်သဒ် က စာမျက်နှာ အလိုက် ဒေတာ ယူခွင့် ပေးတယ်။ လှည့်တာ နဲ့ စုစည်းတဲ့ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ ရေးထားတယ်။
