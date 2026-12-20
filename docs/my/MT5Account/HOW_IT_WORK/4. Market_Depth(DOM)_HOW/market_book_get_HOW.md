## market_book_get — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `market_book_get()` နဲ့ **လက်ရှိ ဈေးကွက် အနက် (DOM) အခြေအနေ** ယူပြီး၊ ဝယ် နဲ့ ရောင်း ဘက် အလိုက် **ကိုယ်ပိုင် ရနိုင်တဲ့ ပမာဏ တွက်ချက်မှု** လုပ်ပုံ ကို ပြတယ်။

ဒီ အခြေအနေ မှာ DOM ကို ချက်ချင်း ရောက်လာတဲ့ ဈေးကွက် အခြေအနေ ရဲ့ အရင်းအမြစ် အနေနဲ့ သုံးတယ်။ သုံးသပ် ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ဘက် မှာ လုပ်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* **လက်ရှိ DOM အခြေအနေ** ပြန်တယ်။ အပ်ဒိတ် stream မဟုတ်
* ဒေတာ မစုဘူး၊ မသုံးသပ်ဘူး
* DOM စာရင်းသွင်းမှု ဖွင့်ပြီးသား လို့ ယူဆတယ်

---

## 🧩 ကုဒ် ဥပမာ — စုစုပေါင်း ရနိုင်တဲ့ ပမာဏ တွက်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. DOM ဖွင့်
        await account.market_book_add(symbol)

        # 2. DOM လက်ရှိ အခြေအနေ ယူ
        dom_data = await account.market_book_get(symbol)

        # 3. ဘက် အလိုက် ပမာဏ စုစုပေါင်း တွက်
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM အဆင့် စုစုပေါင်း: {len(dom_data.mql_book_infos)}")
        print(f"  BUY ဘက် volume: {buy_volume:.2f} lots")
        print(f"  SELL ဘက် volume: {sell_volume:.2f} lots")
        print(f"  volume စုစုပေါင်း: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY ဘက် liquidity အားကောင်းတယ်")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL ဘက် liquidity အားကောင်းတယ်")
            else:
                print("  [SIGNAL] liquidity မျှနေတယ်")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

ဒီ ဥပမာ က DOM ဒေတာ အပေါ် အခြေခံတဲ့ အသုံးပြုသူ အဆင့် ရနိုင်တဲ့ ပမာဏ တွက်ချက်မှု အပြည့် ကို ပြတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ DOM ဖွင့်ခြင်း

```python
await account.market_book_add(symbol)
```

ဒီ အဆင့် မှာ:

* terminal က symbol ရဲ့ order book ကို ထိန်းသိမ်း စတယ်
* ဒီ ခေါ်မှု မရှိရင် `market_book_get` က ဒေတာ အလွတ် ပြန်နိုင်တယ်

---

### 2️⃣ DOM လက်ရှိ အခြေအနေ ယူခြင်း

```python
dom_data = await account.market_book_get(symbol)
```

မက်သဒ် က ပြန်တယ်:

* order အဆင့် စာရင်း `mql_book_infos`
* အရာ တစ်ခုစီ က order book အဆင့် တစ်ခု

ဒါ က **သတ်မှတ် အချိန် တစ်ခု မှာ ရှိတဲ့ လက်ရှိ အခြေအနေ**။ stream မဟုတ်။

---

### 3️⃣ order တွေ ကို ဘက် အလိုက် ခွဲခြင်း

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

order အမျိုးအစား က ဈေးကွက် ဘက် ကို သတ်မှတ်တယ်။

* SELL — ရောင်း ဘက် က ကမ်းထားတဲ့ ရနိုင်တဲ့ ပမာဏ
* BUY — ဝယ် ဘက် က တောင်းထားတဲ့ ရနိုင်တဲ့ ပမာဏ

အမျိုးအစား ကို ဘယ်လို ဖတ်မလဲ အသုံးပြုသူ က ဆုံးဖြတ်တယ်။

---

### 4️⃣ ပမာဏ စုခြင်း

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

ဒီ အဆင့် မှာ:

* ပမာဏ တွေ ကို ဘက် အလိုက် ပေါင်းတယ်
* API က စုစည်းမှု မလုပ်ဘူး

---

### 5️⃣ အသုံးပြုသူ အဆင့် သုံးသပ်မှု

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

ကန့်သတ် အဆင့် တွေ:

* အသုံးပြုသူ က ရွေးတယ်
* API မှာ ပုံသေ တန်ဖိုး မရှိဘူး

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`market_book_get()`**:

* လက်ရှိ order book အခြေအနေ ပြန်တယ်
* မှတ်တမ်း မသိမ်းဘူး
* ရနိုင်တဲ့ ပမာဏ မတွက်ဘူး
* အချက်ပြ မထုတ်ဘူး

**အသုံးပြုသူ ကုဒ်**:

* ပမာဏ စုတယ်
* ရာခိုင်နှုန်း တွက်တယ်
* ရောင်းလိုအား နဲ့ ဝယ်လိုအား ချိန်ခွင် ကို ဆုံးဖြတ်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က DOM သုံးသပ် ပုံစံ ကို ပြတယ်။

> **order book လက်ရှိ အခြေအနေ ယူ → အဆင့် တွေ စု → ရနိုင်တဲ့ ပမာဏ သုံးသပ် → ကောက်ချက်ချ**

`market_book_get()` မက်သဒ် က အကြမ်း DOM ဒေတာ ပေးတယ်။ သုံးသပ်မှု နဲ့ အချက်ပြ အားလုံး က အသုံးပြုသူ ဘက် မှာ အပြည့် ဖွဲ့တယ်။
