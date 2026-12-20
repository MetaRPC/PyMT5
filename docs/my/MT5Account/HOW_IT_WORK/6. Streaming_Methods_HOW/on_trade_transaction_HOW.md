## on_trade_transaction — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

`on_trade_transaction()` က **တစ်ခုချင်း အရောင်းအဝယ် transaction** ကို ချက်ချင်း ရောက်လာအောင် လက်ခံတဲ့ အနိမ့်အဆင့် stream မက်သဒ်။

transaction တစ်ခု က **အရောင်းအဝယ် လုပ်ဆောင်ချက် တစ်ခု သို့မဟုတ် အခြေအနေ ပြောင်း တစ်ခု** ကို ပြတယ်။ ဥပမာ:

* order ပေါ်လာတာ
* order အခြေအနေ ပြောင်းတာ
* အကောင်အထည် ဖော်တာ
* ပိတ်တာ

စုထားတဲ့ အရောင်းအဝယ် stream တွေ နဲ့ မတူဘူး။ ဒီ မက်သဒ် က **စစ်ဆေး မှတ်တမ်း၊ အမှား ရှာ၊ ဖြစ်ရပ် မှတ်တမ်း အပြည့် ပြန်စု** ဖို့ ရည်ရွယ်ထားတယ်။

ဒီ ဥပမာ မှာ `on_trade_transaction()` ကို **order အဆင့် အပြည့်** ခြေရာခံဖို့ သုံးပြီး `order_ticket` အလိုက် အခြေအနေ အားလုံး ကို မှတ်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

အဓိက အချက်:

* async stream (`async for`)
* တစ်ခုချင်း အရောင်းအဝယ် transaction ပြန်တယ်
* ဖြစ်ရပ် မစုဘူး
* မှတ်တမ်း မသိမ်းဘူး
* အရောင်းအဝယ် လုပ်ငန်းစဉ် ကို အသေးစိတ် သုံးသပ်ဖို့ ရည်ရွယ်ထားတယ်

---

## 🧩 ကုဒ် ဥပမာ — order အဆင့် အပြည့် ခြေရာခံ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> အခြေအနေ စာရင်း

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. အခြေအနေ: {state['state']}, "
                          f"အမျိုးအစား: {state['type']}, "
                          f"ဈေး: {state['price']}")

    except KeyboardInterrupt:
        print("\nlifecycle tracker ရပ်နေတယ်...")
        print(f"\nမှတ်ထားတဲ့ {len(order_states)} order")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ အရောင်းအဝယ် transaction stream စာရင်းသွင်းခြင်း

```python
async for tx_data in account.on_trade_transaction():
```

အနိမ့်အဆင့် အရောင်းအဝယ် stream ကို စာရင်းသွင်းတယ်။

* server ဆီက အရောင်းအဝယ် transaction တစ်ခုစီ ရောက်လာတယ်
* ဖြစ်ရပ် က ဖြစ်တာနဲ့ ရောက်တယ်
* stream က ဒေတာ မစုဘူး၊ မစစ်ထုတ်ဘူး

loop တစ်ခါ က **တစ်ခုချင်း ဖြစ်ရပ် တစ်ခု**။

---

### 2️⃣ transaction ထုတ်ယူခြင်း

```python
tx = tx_data.trade_transaction
```

`trade_transaction` က အရောင်းအဝယ် လုပ်ဆောင်ချက် တစ်ခု ကို ဖော်ပြပြီး ဒီ အချက် တွေ ပါတယ်။

* order မှတ်ပုံ (`order_ticket`)
* လက်ရှိ order အခြေအနေ (`order_state`)
* လုပ်ဆောင်ချက် အမျိုးအစား
* ဈေး နဲ့ ပမာဏ

ဒါ က အရောင်းအဝယ် မှတ်တမ်း ရဲ့ အငယ်ဆုံး ယူနစ်။

---

### 3️⃣ order transaction စစ်ထုတ်ခြင်း

```python
if tx.order_ticket > 0:
```

အရောင်းအဝယ် transaction တိုင်း က order နဲ့ မဆိုင်ဘူး။

စစ်ထုတ်မှု ကြောင့်:

* ဝန်ဆောင်မှု နဲ့ မသက်ဆိုင်တဲ့ ဖြစ်ရပ် တွေ ကို ဖယ်လို့ရတယ်
* order အဆင့် အပြည့် ကို အာရုံစိုက်လို့ရတယ်
* အရောင်းအဝယ် အရာ အမျိုးအစား မတူတာ တွေ ကို မရောဘူး

---

### 4️⃣ order မှတ်တမ်း စတင်ခြင်း

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

`order_ticket` ပထမဆုံး ပေါ်လာတဲ့အခါ:

* မှတ်တမ်း အသစ် တစ်ခု ဖွင့်တယ်
* အခြေအနေ မှတ်တမ်း စုတာ စတယ်
* နောက် ဖြစ်ရပ် တွေ ကို အစဉ်လိုက် ထည့်တယ်

---

### 5️⃣ order အခြေအနေ မှတ်ခြင်း

```python
order_states[tx.order_ticket].append({...})
```

transaction တစ်ခုစီ ကို အဆင့် တစ်ဆင့် အနေနဲ့ သိမ်းတယ်။

* order အခြေအနေ
* လုပ်ဆောင်ချက် အမျိုးအစား
* deal ပါရာမီတာ

`on_trade_transaction()` မက်သဒ် က မှတ်တမ်း မသိမ်းဘူး — ဒါ က အသုံးပြုသူ တာဝန်။

---

### 6️⃣ အဆင့် အပြည့် ပြန်ဖွဲ့ခြင်း

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

ဖြစ်ရပ် အသစ် တိုင်း မှာ order မှတ်တမ်း အပြည့် ကို ပြတယ်။

* အခြေအနေ ပြောင်း အစဉ် ကို မြင်ရတယ်
* order အပြုအမူ သုံးသပ်ဖို့ အဆင်ပြေတယ်
* စစ်ဆေးမှု နဲ့ စစ်ဆေး မှတ်တမ်း အတွက် အသုံးဝင်တယ်

ဒါ က စစ်ဆေး နည်း၊ မဖြစ်မနေ ပုံစံ မဟုတ်ဘူး။

---

### 7️⃣ stream ရပ်ခြင်း

ဒီ ဥပမာ မှာ stream က အဆုံးမရှိ လည်ပတ်တယ်။

* ရပ်တာ ကို လက်နဲ့ လုပ်တယ် (`Ctrl+C`)
* `KeyboardInterrupt` ကို ဖမ်းတယ်
* ချိတ်ဆက်မှု ကို မှန်ကန်စွာ ပိတ်တယ်

---

## နောက်ဆုံး တာဝန် ခွဲဝေမှု

**`on_trade_transaction()`**:

* တစ်ခုချင်း အရောင်းအဝယ် transaction ပေးတယ်
* အရောင်းအဝယ် လုပ်ငန်းစဉ် ရဲ့ အဆင့် တစ်ဆင့်စီ ကို ပြတယ်
* ဖြစ်ရပ် မစုဘူး၊ အဓိပ္ပာယ် မကောက်ဘူး
* မှတ်တမ်း မသိမ်းဘူး

**အသုံးပြုသူ ကုဒ်**:

* transaction တွေ ကို အုပ်စုဖွဲ့တယ်
* အဆင့် အပြည့် ပြန်ဖွဲ့တယ်
* စစ်ဆေး မှတ်တမ်း နဲ့ သုံးသပ်မှု လုပ်တယ်
* စစ်ဆေး ကိရိယာ ရေးတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က transaction အဆင့် ဖြစ်ရပ် ကောက်ယူတဲ့ ပုံစံ ကို ပြတယ်။

**စာရင်းသွင်း → တစ်ခုချင်း ဖြစ်ရပ် လက်ခံ → အရာ အလိုက် အုပ်စုဖွဲ့ → အဆင့် အပြည့် ပြန်ဖွဲ့**

အဓိက အချက်:

* `on_trade_transaction()` က တစ်ခုချင်း အရောင်းအဝယ် ဖြစ်ရပ် ပေးတယ်၊ စုထားတဲ့ အခြေအနေ မဟုတ်
* ဖြစ်ရပ် တစ်ခု က အရောင်းအဝယ် လုပ်ငန်းစဉ် ထဲ က အဆင့် တစ်ဆင့်
* အသုံးပြုသူ ကုဒ် ရဲ့ တာဝန်:
  * ဖြစ်ရပ် တွေ ကို အုပ်စုဖွဲ့ (`order_ticket` အလိုက်)
  * အစဉ် ကို ထိန်း
  * ပိုမြင့်တဲ့ အဓိပ္ပာယ် (order အဆင့် အပြည့်) ကို ပြန်ဖွဲ့

API က အချက် အရင်းအမြစ် အနေနဲ့ ပဲ အလုပ်လုပ်တယ်။ အဓိပ္ပာယ် ကောက်တာ၊ မှတ်တမ်း စုတာ၊ သုံးသပ်တာ အားလုံး က အသုံးပြုသူ ဘက် မှာ ကျန်တယ်။
