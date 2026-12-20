## symbol_info_integer — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_info_integer()` နဲ့ **အရောင်းအဝယ် symbol ရဲ့ ကိန်းပြည့် property** ယူပုံ ကို ပြတယ်။

မက်သဒ် က MetaTrader မှာ ကိန်းပြည့် အနေနဲ့ ကိုယ်စားပြုတဲ့ symbol ပါရာမီတာ ကို ဖတ်ဖို့ သုံးတယ်။ ဒသမ နေရာ အရေအတွက်၊ spread၊ အရောင်းအဝယ် ပုံစံ၊ နဲ့ တခြား ကိန်း လက္ခဏာ။

မက်သဒ် ခေါ်မှု တစ်ခု က symbol တစ်ခု ရဲ့ **ကိန်းပြည့် property တစ်ခု တိတိ** ကို တောင်းတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်ရမယ်
* `symbol` — အရောင်းအဝယ် symbol အမည် (ဥပမာ `"EURUSD"`)
* `property` က **symbol ရဲ့ ဘယ် ကိန်းပြည့် property** ကို ယူမလဲ သတ်မှတ်တယ်
* `deadline` နဲ့ `cancellation_event` က လုပ်ဆောင်ချိန် ကို ထိန်းတယ်
* မက်သဒ် က ကိန်းပြည့် property တန်ဖိုး ပါတဲ့ object ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — ဒသမ နေရာ နဲ့ spread ယူခြင်း

```python
# digits ယူ (ဒသမ နေရာ)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"ဂဏန်း: {result.value}")

# spread ကို point နဲ့ ယူ
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"spread: {spread_result.value} point")
```

ဒီ ဥပမာ မှာ `symbol_info_integer()` ကို ဈေး တွက်ချက်မှု နဲ့ symbol အရောင်းအဝယ် အခြေအနေ ကို တိုက်ရိုက် ထိတဲ့ ပါရာမီတာ ယူဖို့ သုံးတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ ဒသမ နေရာ အရေအတွက် တောင်းခြင်း

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

ဒီ အဆင့် မှာ async ခေါ်မှု တစ်ခု လုပ်တယ်။

* symbol အမည် ကို မက်သဒ် ဆီ ပို့တယ်
* ဒုတိယ ပါရာမီတာ က ကိန်းပြည့် property အမျိုးအစား (`SYMBOL_DIGITS`) ကို သတ်မှတ်တယ်
* terminal က ရလဒ် ပါတဲ့ တုံ့ပြန် object ပြန်တယ်

ကိန်း တန်ဖိုး ကိုယ်တိုင် က `result.value` အကွက် ထဲ မှာ ရှိတယ်။

---

### 2️⃣ ယူပြီးသား တန်ဖိုး သုံးခြင်း

```python
print(f"ဂဏန်း: {result.value}")
```

* `result.value` — ဒသမ နေရာ အရေအတွက်
* တန်ဖိုး အမျိုးအစား — `int`
* တန်ဖိုး ကို ဈေး တွက်ချက်မှု မှာ တိုက်ရိုက် သုံးလို့ရတယ်

ဒီ အဆင့် မှာ API ကို ထပ်မခေါ်ဘူး။

---

### 3️⃣ spread တောင်းခြင်း

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

မက်သဒ် ကို symbol အတူ တစ်ခု အတွက် ထပ်ခေါ်တယ်။ property ပဲ မတူဘူး။

အရေးကြီးတာ:

* ခေါ်မှု တစ်ခု က **property တစ်ခု တိတိ** ယူတယ်
* တန်ဖိုး တွေ ကို အလိုအလျောက် မသိမ်းထားဘူး
* property တစ်ခုချင်း ကို ခေါ်မှု သီးခြား နဲ့ တောင်းတယ်

---

### 4️⃣ spread တန်ဖိုး နဲ့ အလုပ်လုပ်ခြင်း

```python
print(f"spread: {spread_result.value} point")
```

* `spread_result.value` — point နဲ့ spread
* တန်ဖိုး က ကိန်းပြည့်
* ပြောင်းလဲမှု မပါဘဲ တိုက်ရိုက် သုံးတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ မှာ `symbol_info_integer()` ကို အရောင်းအဝယ် symbol ရဲ့ ကိန်းပြည့် ပါရာမီတာ အရင်းအမြစ် အနေနဲ့ သုံးတယ်။

လိုတဲ့ property တစ်ခုချင်း အတွက် မက်သဒ် ကို သီးခြား ခေါ်တယ်။ ယူပြီးသား တန်ဖိုး သုံးတဲ့ ဆုံးဖြတ်ချက် အားလုံး က ခေါ်တဲ့ ကုဒ် ဘက် မှာ ကျန်တယ်။
