## symbol_exist — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_exist()` နဲ့ **terminal မှာ အရောင်းအဝယ် symbol ရှိမရှိ** စစ်ပုံ ကို ပြတယ်။

မက်သဒ် ကို အခြေခံ ထည့်သွင်း ဒေတာ စစ်ဖို့ သုံးတယ်။ စာရင်းမသွင်းခင်၊ အရောင်းအဝယ် မလုပ်ခင်၊ သို့မဟုတ် symbol ပါရာမီတာ မဖွင့်ခင်။

မေးခွန်း တစ်ခု ပဲ ဖြေတယ်။

> *ဒီ အမည် နဲ့ symbol ကို terminal က သိသလား။*

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်ရမယ်
* `symbol` — symbol အမည်၊ စာသား အနေနဲ့ (ဥပမာ `"EURUSD"`)
* `deadline` နဲ့ `cancellation_event` က လုပ်ဆောင်ချိန် ကို ထိန်းတယ်
* မက်သဒ် က symbol ရှိမရှိ အချက် ပါတဲ့ object ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — symbol အများ စစ်ခြင်း

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'ရှိတယ်' if exists else 'မတွေ့ဘူး'}")

    return results
```

ဒီ ဥပမာ မှာ `symbol_exist()` ကို symbol စာရင်း ကို အစဉ်လိုက် စစ်ဖို့ သုံးတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ symbol စာရင်း လှည့်ခြင်း

```python
for symbol in symbols:
```

function က စာသား စာရင်း ကို လှည့်တယ်။ စာသား တစ်ခုစီ က အရောင်းအဝယ် symbol အမည်။

စစ်ချက် ကို symbol တစ်ခုချင်း **အစဉ်လိုက်** လုပ်တယ်။

---

### 2️⃣ symbol ရှိမရှိ စစ်ခြင်း

```python
data = await account.symbol_exist(symbol=symbol)
```

ဒီ အဆင့် မှာ async ခေါ်မှု တစ်ခု လုပ်တယ်။

* symbol အမည် ကို မက်သဒ် ဆီ ပို့တယ်
* terminal က အဲဒီ symbol ကို သိမသိ စစ်တယ်
* ရလဒ် ကို တုံ့ပြန် object အနေနဲ့ ပြန်တယ်

symbol မတွေ့ရင် မက်သဒ် က အမှား မပစ်ဘူး။ ဒီ အချက် က တုံ့ပြန် ဒေတာ ထဲ မှာ ပြန်လာတယ်။

---

### 3️⃣ စစ်ချက် ရလဒ် ထုတ်ခြင်း

```python
results[symbol] = data.exists
```

တုံ့ပြန် object မှာ `exists` အကွက် ပါတယ်။

* `True` — symbol ရှိတယ်
* `False` — symbol မတွေ့ဘူး

ဒီ အချက် ပဲ dictionary ထဲ သိမ်းတယ်။ symbol အချက် ထပ်မပါဘူး။

---

### 4️⃣ ရလဒ် ကိုင်တွယ်ခြင်း

```python
for symbol, exists in results.items():
```

စစ်ချက် အားလုံး ပြီးမှ ရလဒ် ကို သီးခြား ကိုင်တွယ်တယ်။

ဒါကြောင့်:

* အရင် ဒေတာ စုတယ်
* ပြီးမှ ဆုံးဖြတ်ချက် ချတယ်၊ သို့မဟုတ် အချက် ပြတယ်

---

### 5️⃣ အချက် ပြခြင်း

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'ရှိတယ်' if exists else 'မတွေ့ဘူး'}")
```

ဒီမှာ ပုံမှန် အသုံးပြုသူ ဆုံးဖြတ်ချက် သုံးတယ်။

* လူဖတ်လို့ရတဲ့ အခြေအနေ စာသား လုပ်တယ်
* symbol အမည် နဲ့ စစ်ချက် ရလဒ် ပြတယ်

ဒီ ကုဒ် က စစ်ချက် ကိုယ်တိုင် ကို မထိခိုက်ဘူး။ အဆင်ပြေအောင် ပဲ ပြတာ။

---

## အနှစ်ချုပ်

ဒီ ဥပမာ မှာ `symbol_exist()` ကို symbol အမည် မှန်မမှန် စစ်တဲ့ ရိုးရှင်းတဲ့ နည်း အနေနဲ့ သုံးတယ်။

မက်သဒ် ကို symbol တစ်ခုချင်း ခေါ်တယ်၊ ရှိမရှိ အချက် ပြန်တယ်။ ရလဒ် ကိုင်တွယ်တဲ့ ဆုံးဖြတ်ချက် အားလုံး က ခေါ်တဲ့ ကုဒ် ဘက် မှာ ကျန်တယ်။
