## symbol_info_string — ဘယ်လို အလုပ်လုပ်လဲ (SYMBOL_PATH)

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_info_string()` နဲ့ symbol ရဲ့ စာသား property ယူပြီး၊ အသုံးပြုသူ ကုဒ် အဆင့် မှာ ခွဲပုံ ကို ပြတယ်။

ဥပမာ က `SYMBOL_PATH` property ကို သုံးတယ်။ ဒါ က MetaTrader terminal ရဲ့ Market Watch အဆင့်ဆင့် ထဲ မှာ symbol ဘယ်မှာ ရှိလဲ ဖော်ပြတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* `symbol` — အရောင်းအဝယ် symbol အမည်
* `property` က symbol ရဲ့ ဘယ် စာသား property ကို ယူမလဲ သတ်မှတ်တယ်
* မက်သဒ် က စာသား property တန်ဖိုး ပါတဲ့ object ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — symbol လမ်း ယူပြီး ခွဲခြင်း

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"symbol လမ်းကြောင်း: {path}")
print(f"အဆင့်ဆင့်: {' > '.join(folders)}")
```

ဒီ ဥပမာ မှာ `symbol_info_string()` မက်သဒ် ကို symbol လမ်း ယူဖို့ သုံးတယ်။ ပြီးမှ စာသား ကို အဆင့် တစ်ခုချင်း ခွဲတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ symbol စာသား property တောင်းခြင်း

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* symbol အမည် နဲ့ စာသား property အမျိုးအစား ကို terminal ဆီ ပို့တယ်
* တုံ့ပြန် object ပြန်လာတယ်

မက်သဒ် ကိုယ်တိုင် က တန်ဖိုး အဓိပ္ပာယ် မဖော်ဘူး။ symbol နဲ့ တွဲထားတဲ့ စာသား ကို ပဲ ပြန်တယ်။

---

### 2️⃣ တန်ဖိုး ထုတ်ခြင်း

```python
path = result.value
```

ဒီမှာ:

* `result.value` — ပုံမှန် Python စာသား
* ဥပမာ တန်ဖိုး:

```
Forex\\Majors\\EURUSD
```

ဒီ ကြောင်း ပြီးရင် API အလုပ် ပြီးပြီ။ နောက်ဆက် မှာ ဒီ တန်ဖိုး ပဲ သုံးတယ်။

---

### 3️⃣ စာသား ကို အဆင့် ခွဲခြင်း

```python
folders = path.split("\\")
```

အဆင့် ခွဲတဲ့ သင်္ကေတ က `\\`။

ရလဒ် က စာသား စာရင်း:

```python
["Forex", "Majors", "EURUSD"]
```

စာသား ခွဲတာ ကို အသုံးပြုသူ ကုဒ် ဘက် မှာ လုံးဝ လုပ်တယ်။

---

### 4️⃣ လူဖတ်လို့ရတဲ့ ပုံစံ

```python
print(f"အဆင့်ဆင့်: {' > '.join(folders)}")
```

ဒီ အဆင့် က API နဲ့ မဆိုင်ဘူး။

ဒီ အတွက် ပဲ လိုတယ်။

* အဆင့်ဆင့် ကို မြင်သာအောင် ပြဖို့
* အမှား ရှာဖို့
* မျက်နှာပြင် ထုတ်ပြချက်

---

## SYMBOL_PATH ရဲ့ အဓိပ္ပာယ်

`SYMBOL_PATH` က MetaTrader terminal ရဲ့ **Market Watch သစ်ပင် ထဲ မှာ symbol ဘယ်မှာ ရှိလဲ** ဆိုတဲ့ စာသား ဖော်ပြချက်။

လမ်း ရဲ့ နောက်ဆုံး အပိုင်း က symbol ကိုယ်တိုင် အမြဲ ဖြစ်တယ်။ အရင် အပိုင်း တွေ က ပြထားတဲ့ အုပ်စု။

ဥပမာ:

```
Forex\\Majors\\EURUSD
```

အဓိပ္ပာယ်:

> symbol `EURUSD` က `Forex` အုပ်စု ထဲ က `Majors` အုပ်စု မှာ ရှိတယ်

---

## အရေးကြီး မှတ်ချက်

`SYMBOL_PATH` ဖွဲ့စည်းပုံ:

* စံ မသတ်မှတ်ထားဘူး
* broker အလိုက် ကွဲနိုင်တယ်
* အနက် ကွဲနိုင်တယ်

ဒါကြောင့် လမ်း ကို တင်းကျပ်တဲ့ ပုံစံ အနေနဲ့ မမှတ်ဘဲ **ဖော်ပြချက်** အနေနဲ့ မှတ်ပါ။

---

## အနှစ်ချုပ်

ဒီ ဥပမာ မှာ `symbol_info_string()` ကို symbol ရဲ့ စာသား property ယူပြီး အသုံးပြုသူ ကုဒ် ထဲ ခွဲဖို့ သုံးတယ်။

မက်သဒ် က အဓိပ္ပာယ် မဖော်ဘဲ စာသား ပြန်တယ်။ တန်ဖိုး ခွဲခြမ်းစိတ်ဖြာပြီး သုံးတဲ့ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ဘက် မှာ လုံးဝ ရှိတယ်။
