## market_book_add / market_book_get / market_book_release — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က **ဈေးကွက် အနက် (DOM) နဲ့ အလုပ်လုပ်တဲ့ အဆင့် အပြည့်** ကို ပြတယ်။

1. symbol တစ်ခု ရဲ့ DOM ကို စာရင်းသွင်း
2. လက်ရှိ order book အခြေအနေ ကို အချိန်ပိုင်း ယူ
3. order အဆင့် တွေ ပြ
4. စာရင်းသွင်းမှု ကို မှန်ကန်စွာ ပိတ်

ဒီမှာ DOM ကို အချိန်နဲ့အမျှ အပ်ဒိတ် ဖြစ်တဲ့ **ချက်ချင်း ရောက်လာတဲ့ ဈေးကွက် အခြေအနေ** အနေနဲ့ သုံးတယ်။ အနိမ့်အဆင့် မက်သဒ် တွေ က ဒေတာ အရင်းအမြစ် နဲ့ ထိန်းချုပ် လုပ်ဆောင်ချက် အဖြစ် အလုပ်လုပ်တယ်။

---

## သုံးထားတဲ့ မက်သဒ်

ဒီ ဥပမာ က အနိမ့်အဆင့် မက်သဒ် သုံးခု သုံးတယ်။

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

တာဝန်:

* `market_book_add` — DOM ဖွင့်ပြီး စာရင်းသွင်းမှု မှတ်တယ်
* `market_book_get` — လက်ရှိ order book အခြေအနေ ပြန်တယ်
* `market_book_release` — DOM ပိတ်ပြီး အရင်းအမြစ် လွှတ်တယ်

---

## 🧩 ကုဒ် ဥပမာ — DOM စာရင်းသွင်းပြီး စောင့်ကြည့်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """ပေးထားတဲ့ ကြာချိန် အတွက် DOM ကို subscribe လုပ်ပြီး စောင့်ကြည့်တယ်။"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. DOM စာရင်းသွင်း
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] subscribe မလုပ်နိုင်ဘူး {symbol} DOM")
            return

        print(f"[SUBSCRIBED] စောင့်ကြည့်နေတယ် {symbol} DOM {duration} စက္ကန့်\n")

        start_time = asyncio.get_event_loop().time()

        # 2. DOM လက်ရှိ အခြေအနေ ကို ပုံမှန် ဖတ်
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # မျက်နှာပြင် ရှင်း

            print(f"=== {symbol} Market Depth ===")
            print(f"အဆင့် စုစုပေါင်း: {len(dom_data.mql_book_infos)}\n")

            print(f"{'အမျိုးအစား':<10} {'ဈေး':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. DOM စာရင်းဖြုတ်
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] စောင့်ကြည့်မှု ရပ်ပြီး {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ DOM စာရင်းသွင်းခြင်း

```python
result = await account.market_book_add(symbol)
```

ဒီ အဆင့် မှာ:

* terminal က symbol ရဲ့ order book ကို ဖွင့်တယ်
* server က DOM အခြေအနေ ကို ထိန်းသိမ်း စတယ်
* အောင်မြင်မှု အလံ ပြန်တယ်

ဒီ အဆင့် မရှိရင် `market_book_get` အလုပ်မလုပ်ဘူး။

---

### 2️⃣ စောင့်ကြည့် loop

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

loop က:

* သတ်မှတ်ထားတဲ့ အချိန် အတိုင်း လည်တယ်
* လက်ရှိ DOM အခြေအနေ ကို ပုံမှန် တောင်းတယ်
* မှတ်တမ်း မသိမ်းဘူး — လက်ရှိ အခြေအနေ ပဲ

---

### 3️⃣ လက်ရှိ order book အခြေအနေ ယူခြင်း

```python
dom_data = await account.market_book_get(symbol)
```

မက်သဒ် က ပြန်တယ်:

* order အဆင့် စာရင်း
* အဆင့် တစ်ခုစီ မှာ ဈေး၊ ပမာဏ၊ အမျိုးအစား ပါတယ်

ဒါ က **လက်ရှိ အချိန် မှာ ရှိတဲ့ ဈေးကွက် အခြေအနေ** ဖြစ်တယ်။

---

### 4️⃣ အဆင့် တွေ ပြခြင်း

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

အသုံးပြုသူ ကုဒ် က:

* ဘယ်နှစ် အဆင့် ပြမလဲ ရွေးတယ်
* order အမျိုးအစား (BUY / SELL) ကို ဖတ်တယ်
* ထုတ်ပြချက် ကို ပုံစံချတယ်

API က ပြသမှု မှာ မပါဘူး။

---

### 5️⃣ စာရင်းသွင်းမှု ပိတ်ခြင်း

```python
await account.market_book_release(symbol)
```

အရေးကြီးတာ:

* DOM ကို တိတိကျကျ ပိတ်ရမယ်
* ဒါ က server နဲ့ terminal ပေါ် က အရင်းအမြစ် ကို လွှတ်တယ်
* ဒါ မရှိရင် စာရင်းသွင်းမှု က ဖွင့်ထားဆဲ ဖြစ်နေမယ်

---

## အနိမ့်အဆင့် မက်သဒ် တွေ ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`market_book_add`**:

* DOM ဖွင့်တယ်
* စာရင်းသွင်းမှု မှတ်တယ်

**`market_book_get`**:

* လက်ရှိ order book အခြေအနေ ပြန်တယ်
* ဒေတာ ကို stream အဖြစ် မပြန်ဘူး

**`market_book_release`**:

* DOM ပိတ်တယ်
* အရင်းအမြစ် လွှတ်တယ်

**အသုံးပြုသူ ကုဒ်**:

* ထပ်ခါထပ်ခါ မေးတဲ့ ကြိမ်နှုန်း ဆုံးဖြတ်တယ်
* ဒေတာ ပုံစံချတယ်
* ဈေးကွက် ကို ဘယ်လောက်ကြာ စောင့်ကြည့်မလဲ ဆုံးဖြတ်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က DOM စံ ပုံစံ ကို ပြတယ်။

> **စာရင်းသွင်း → အခြေအနေ ကို ပုံမှန် ယူ → ကိုင်တွယ် → မှန်ကန်စွာ စာရင်းဖြုတ်**

အနိမ့်အဆင့် မက်သဒ် တွေ က DOM သုံးခွင့် ကို ထိန်းတယ်။ စောင့်ကြည့်မှု နဲ့ ဒေတာ အသုံးပြု ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ ကျန်တယ်။
