## symbol_info_margin_rate — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_info_margin_rate()` နဲ့ **အရောင်းအဝယ် ဦးတည်ချက် အလိုက် အရောင်းအဝယ် symbol ရဲ့ margin လိုအပ်ချက်** ယူပုံ ကို ပြတယ်။

ဦးတည်ချက် နဲ့ မဆိုင်တဲ့ symbol ပါရာမီတာ (ဒသမ နေရာ၊ spread၊ swap စသဖြင့်) နဲ့ မတူဘူး။ margin လိုအပ်ချက် က **BUY နဲ့ SELL အတွက် ကွဲနိုင်တယ်**။

ဘယ်လောက် margin လိုလဲ နားလည်ချင်တဲ့အခါ မက်သဒ် ကို သုံးတယ်။

* position ဖွင့်ဖို့ margin ဘယ်လောက် လိုသလဲ
* ဝယ်တာ နဲ့ ရောင်းတာ အခြေအနေ တူသလား
* အကောင့် အမျိုးအစား သို့မဟုတ် ကိရိယာ က margin တွက်ချက်မှု ကို ဘယ်လို ထိသလဲ

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်ရမယ်
* `symbol` — အရောင်းအဝယ် symbol အမည် (ဥပမာ `"XAUUSD"`)
* `order_type` က အရောင်းအဝယ် ဦးတည်ချက် သတ်မှတ်တယ် (`BUY`၊ `SELL` စသဖြင့်)
* `deadline` နဲ့ `cancellation_event` က လုပ်ဆောင်ချိန် ကို ထိန်းတယ်
* မက်သဒ် က margin ကိန်း ပါတဲ့ object ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — BUY နဲ့ SELL margin နှိုင်းခြင်း

```python
# BUY margin နှုန်း ယူ
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL margin နှုန်း ယူ
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD margin နှုန်း:")
print(f"  BUY - initial: {buy_rates.initial_margin_rate}, maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - initial: {sell_rates.initial_margin_rate}, maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  နှစ်ဖက်လုံး margin နှုန်း တူတယ် (hedge အကောင့်)")
else:
    print("  margin နှုန်း မတူဘူး (အကောင့် အမျိုးအစား စစ်ပါ)")
```

ဒီ ဥပမာ မှာ မက်သဒ် ကို symbol အတူ တစ်ခု အတွက် နှစ်ကြိမ် ခေါ်တယ်။ အရောင်းအဝယ် ဦးတည်ချက် ပဲ မတူဘူး။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ BUY အတွက် margin ပါရာမီတာ တောင်းခြင်း

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* symbol အမည် နဲ့ BUY order အမျိုးအစား ကို terminal ဆီ ပို့တယ်
* ဝယ်တာ အတွက် margin ပါရာမီတာ ပါတဲ့ object ပြန်လာတယ်

ပြန်လာတဲ့ object မှာ terminal က BUY position ရဲ့ margin တွက်တဲ့အခါ သုံးတဲ့ ကိန်း တွေ ပါတယ်။

---

### 2️⃣ SELL အတွက် margin ပါရာမီတာ တောင်းခြင်း

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

မက်သဒ် ကို ထပ်ခေါ်တယ်။

* symbol အတူ
* မက်သဒ် အတူ
* အရောင်းအဝယ် ဦးတည်ချက် မတူ

ရလဒ် က ဒုတိယ object။ အခု SELL position အတွက် margin ပါရာမီတာ။

ခေါ်မှု တစ်ခုချင်း:

* သီးခြား
* တောင်းဆိုမှု သီးခြား နဲ့ လုပ်တယ်
* သတ်မှတ်ထားတဲ့ ဦးတည်ချက် အတွက် ဒေတာ ပဲ ပြန်တယ်

---

### 3️⃣ ယူပြီးသား ဒေတာ နဲ့ အလုပ်လုပ်ခြင်း

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

object နှစ်ခု (`buy_rates` နဲ့ `sell_rates`) မှာ အကွက် အတူ ပါတယ်။

* `initial_margin_rate` — စတင် margin နှုန်း
* `maintenance_margin_rate` — ထိန်းထား margin နှုန်း

ဒါ တွေ က ကိန်း တန်ဖိုး။ ဒီလို သုံးလို့ရတယ်။

* နှိုင်းတယ်
* မှတ်တမ်း ရေးတယ်
* ကိုယ့် တွက်ချက်မှု မှာ သုံးတယ်

---

### 4️⃣ margin လိုအပ်ချက် နှိုင်းခြင်း

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

အသုံးပြုသူ ဆုံးဖြတ်ချက် က ဒီမှာ စတယ်။

ဥပမာ မှာ BUY နဲ့ SELL ရဲ့ **စတင် margin** ကို နှိုင်းတယ်။

* တန်ဖိုး တူရင် — margin အခြေအနေ က နှစ်ဖက် ညီတယ်
* ကွဲရင် — လိုအပ်ချက် က အရောင်းအဝယ် ဦးတည်ချက် အပေါ် မူတည်တယ်

ဒီ နှိုင်းယှဉ်ချက် က API ရဲ့ အစိတ်အပိုင်း မဟုတ်ဘူး။ ခေါ်တဲ့ ကုဒ် ရဲ့ ဆုံးဖြတ်ချက်။

---

### 5️⃣ ရလဒ် အဓိပ္ပာယ် ဖော်ခြင်း

```python
print("နှစ်ဖက်လုံး margin နှုန်း တူတယ် (hedge အကောင့်)")
```

တန်ဖိုး တူရင် များသောအားဖြင့် ဒီလို ကောက်ချက် ချလို့ရတယ်။

* အကောင့် က hedge အပြင်အဆင် နဲ့ အလုပ်လုပ်တယ်
* BUY နဲ့ SELL အတွက် margin လိုအပ်ချက် တူတယ်

---

```python
print("margin နှုန်း မတူဘူး (အကောင့် အမျိုးအစား စစ်ပါ)")
```

တန်ဖိုး ကွဲရင်:

* margin က position ဦးတည်ချက် အပေါ် မူတည်တယ်
* ဒါ က အကောင့် အမျိုးအစား သို့မဟုတ် ကိရိယာ နဲ့ ဆိုင်နိုင်တယ်

ကုဒ် က ယူဆချက် မတည်ဘူး။ ကွဲနေတဲ့ အချက် ကို ပဲ မှတ်တယ်။

---

## အနှစ်ချုပ်

ဒီ ဥပမာ မှာ `symbol_info_margin_rate()` ကို symbol တစ်ခု ရဲ့ အရောင်းအဝယ် ဦးတည်ချက် မတူတာ တွေ အတွက် margin လိုအပ်ချက် ယူပြီး နှိုင်းဖို့ သုံးတယ်။

မက်သဒ် က သတ်မှတ် symbol နဲ့ order အမျိုးအစား အတွက် margin ကိန်း ပြန်တယ်။ ခွဲခြမ်းစိတ်ဖြာမှု နဲ့ အဓိပ္ပာယ် ဖော်တဲ့ ဆုံးဖြတ်ချက် အားလုံး က ခေါ်တဲ့ ကုဒ် ဘက် မှာ ကျန်တယ်။
