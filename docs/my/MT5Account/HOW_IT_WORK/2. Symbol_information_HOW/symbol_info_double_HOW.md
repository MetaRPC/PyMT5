## symbol_info_double — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_info_double()` နဲ့ **အရောင်းအဝယ် symbol ရဲ့ ကိန်းဂဏန်း property တစ်ခု** ယူပုံ ကို ပြတယ်။

မက်သဒ် က MetaTrader မှာ ဒသမကိန်း အနေနဲ့ ကိုယ်စားပြုတဲ့ symbol ပါရာမီတာ ကို ဖတ်ဖို့ သုံးတယ်။ swap၊ spread၊ ဈေး အဆင့်၊ အနည်းဆုံး အကွာအဝေး၊ နဲ့ တခြား အရောင်းအဝယ် လက္ခဏာ။

မက်သဒ် ခေါ်မှု တစ်ခု က symbol တစ်ခု ရဲ့ **ကိန်းဂဏန်း property တစ်ခု တိတိ** ကို တောင်းတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်ရမယ်
* `symbol` — အရောင်းအဝယ် symbol အမည် (ဥပမာ `"GBPUSD"`)
* `property` က **symbol ရဲ့ ဘယ် ကိန်းဂဏန်း property** ကို ယူမလဲ သတ်မှတ်တယ်
* `deadline` နဲ့ `cancellation_event` က လုပ်ဆောင်ချိန် ကို ထိန်းတယ်
* မက်သဒ် က ကိန်းဂဏန်း property တန်ဖိုး ပါတဲ့ object ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — symbol တစ်ခု ရဲ့ swap နှုန်း ယူခြင်း

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # long swap ယူ
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # short swap ယူ
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"swap {symbol}:")
    print(f"  long: {long_swap_data.value:.2f}")
    print(f"  short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

ဒီ ဥပမာ မှာ `symbol_info_double()` ကို symbol တစ်ခု ရဲ့ long နဲ့ short position အတွက် swap တန်ဖိုး ယူဖို့ သုံးတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ ကိန်းဂဏန်း symbol property တောင်းခြင်း

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

ဒီ အဆင့် မှာ async ခေါ်မှု တစ်ခု လုပ်တယ်။

* symbol အမည် ကို မက်သဒ် ဆီ ပို့တယ်
* ဒုတိယ ပါရာမီတာ က ကိန်းဂဏန်း property အမျိုးအစား ကို သတ်မှတ်တယ်
* terminal ဆီ တောင်းဆိုမှု လုပ်တယ်

ရလဒ် က property တန်ဖိုး ပါတဲ့ တုံ့ပြန် object။

---

### 2️⃣ တခြား property အတွက် ထပ်ခေါ်ခြင်း

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

မက်သဒ် ကို ထပ်ခေါ်တယ်။ `property` တန်ဖိုး ပဲ မတူဘူး။

အရေးကြီးတာ:

* ခေါ်မှု တစ်ခု က **property တစ်ခု တိတိ** ကို တောင်းတယ်
* တန်ဖိုး တွေ ကို မသိမ်းထားဘူး
* ပါရာမီတာ တစ်ခုချင်း ကို တောင်းဆိုမှု သီးခြား နဲ့ ယူတယ်

---

### 3️⃣ ကိန်းဂဏန်း တန်ဖိုး ထုတ်ခြင်း

```python
long_swap_data.value
short_swap_data.value
```

ပြန်လာတဲ့ object မှာ `value` အကွက် ပါတယ်။

* ဒီ အကွက် မှာ ကိန်းဂဏန်း property တန်ဖိုး ရှိတယ်
* တန်ဖိုး အမျိုးအစား က `float`

`.value` ထုတ်ပြီးရင် ကိန်း ကို ပုံမှန် Python တန်ဖိုး အနေနဲ့ သုံးလို့ရတယ်။

---

### 4️⃣ ယူပြီးသား ဒေတာ သုံးခြင်း

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

ယူပြီးသား တန်ဖိုး တွေ ကို dictionary ထဲ ပေါင်းတယ်။

ဒါ က ခေါ်တဲ့ ကုဒ် အဆင်ပြေအောင် ပဲ လုပ်တာ။ `symbol_info_double()` မက်သဒ် က:

* property တွေ ကို မပေါင်းဘူး
* တန်ဖိုး အဓိပ္ပာယ် မဖော်ဘူး
* ဘယ်လို သုံးမလဲ မသိဘူး

---

## အနှစ်ချုပ်

ဒီ ဥပမာ မှာ `symbol_info_double()` ကို အရောင်းအဝယ် symbol ရဲ့ ကိန်းဂဏန်း ပါရာမီတာ အရင်းအမြစ် အနေနဲ့ သုံးတယ်။

ယူချင်တဲ့ property အရေအတွက် အတိုင်း မက်သဒ် ကို ခေါ်တယ်။ ကိုင်တွယ်မှု နဲ့ ဒေတာ ပေါင်းတဲ့ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ဘက် မှာ လုပ်တယ်။
