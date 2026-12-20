## opened_orders — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `opened_orders()` နဲ့ **အရောင်းအဝယ် အကောင့် ရဲ့ လက်ရှိ အခြေအနေ အပြည့်** ယူပုံ ကို ပြတယ်။

* စောင့်နေတဲ့ order စာရင်း
* ဖွင့်ထားတဲ့ position စာရင်း

မက်သဒ် ကို အကောင့် စောင့်ကြည့်၊ အရောင်းအဝယ် အခြေအနေ ပြ၊ နောက်ဆက် ဆုံးဖြတ်ချက် ချဖို့ သုံးတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* `sort_mode` က **စောင့်နေတဲ့ order ရဲ့ စီပုံ ပဲ** သက်ရောက်တယ်
* position ကို စီပုံ မပါဘဲ ပြန်တယ်
* မက်သဒ် က စုထားတဲ့ အခြေအနေ object တစ်ခု ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — ဖွင့်ထားတဲ့ order နဲ့ position ယူခြင်း

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"pending order: {len(data.opened_orders)}")
print(f"ဖွင့်ထားတဲ့ position: {len(data.position_infos)}")

# position တွေ ပြ
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# order တွေ ပြ
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

ဒီ ဥပမာ က နောက်ထပ် စစ်ထုတ်မှု သို့မဟုတ် ပြောင်းလဲမှု မပါဘဲ ရလဒ် နဲ့ အလုပ်လုပ်ပုံ ကို ပြတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ opened_orders မက်သဒ် ခေါ်ခြင်း

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* server က အကောင့် ရဲ့ လက်ရှိ အရောင်းအဝယ် အခြေအနေ ဖွဲ့တယ်
* ဒေတာ က object တစ်ခု အနေနဲ့ ပြန်တယ်

ဒီ object က **သတ်မှတ် အချိန် တစ်ခု မှာ ရှိတဲ့ လက်ရှိ အခြေအနေ** ကို ကိုယ်စားပြုတယ်။

---

### 2️⃣ ရလဒ် ဖွဲ့စည်းပုံ

တုံ့ပြန်မှု မှာ သီးခြား စာရင်း နှစ်ခု ပါတယ်။

```python
data.opened_orders     # စောင့်နေတဲ့ order
data.position_infos    # ဖွင့်ထားတဲ့ position
```

ဒါ တွေ က အခြေခံ အားဖြင့် မတူတဲ့ အရာ။

* position — ဖွင့်ပြီးသား အရောင်းအဝယ်
* order — အလုပ်လုပ်ဖို့ စောင့်နေတဲ့ order

အကောင့် အခြေအနေ တစ်ခုတည်း ကို ဖော်ပြလို့ အတူ ပြန်တယ်။

---

### 3️⃣ order နဲ့ position အရေအတွက် ရေခြင်း

```python
len(data.opened_orders)
len(data.position_infos)
```

ဒီမှာ:

* စာရင်း တွေ ကို server က ဖွဲ့ပြီးသား
* ခေါ်တဲ့ ဘက် က အရာ အရေအတွက် ပဲ ရေတယ်

မက်သဒ် က ဒေတာ မစစ်ဘူး၊ မဖျောက်ဘူး။

---

### 4️⃣ ဖွင့်ထားတဲ့ position တွေ ကို လှည့်ခြင်း

```python
for pos in data.position_infos:
```

position စာရင်း ထဲ က အရာ တစ်ခုစီ မှာ အကွက် အစု ပါတယ်။ ဥပမာ:

* `ticket` — position မှတ်ပုံ
* `symbol` — အရောင်းအဝယ် symbol
* `volume` — position ပမာဏ
* `price_open` — ဖွင့်ဈေး
* `profit` — လက်ရှိ အမြတ် သို့မဟုတ် အရှုံး

အသုံးပြုသူ ကုဒ်:

* လိုတဲ့ အကွက် ရွေးတယ်
* ထုတ်ပြချက် ပုံစံချတယ်
* ဘာက အရေးကြီးလဲ ဆုံးဖြတ်တယ်

---

### 5️⃣ စောင့်နေတဲ့ order တွေ ကို လှည့်ခြင်း

```python
for order in data.opened_orders:
```

စောင့်နေတဲ့ order:

* လက်ရှိ အမြတ် မရှိဘူး
* `volume` အစား `volume_initial` သုံးတယ်
* position နဲ့ သီးခြား ရှိတယ်

ဒါ က မက်သဒ် က စာရင်း နှစ်ခု ပြန်ရတဲ့ အကြောင်း ကို ပို ရှင်းအောင် ပြတယ်။

---

### 6️⃣ sort_mode ပါရာမီတာ ရဲ့ တာဝန်

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

အရေးကြီးတာ:

* စီပုံ က **စောင့်နေတဲ့ order မှာ ပဲ** သက်ရောက်တယ်
* position ကို မစီဘူး
* စီပုံ ကို server ဘက် မှာ လုပ်တယ်

ခေါ်တဲ့ ဘက် က စီပြီးသား order စာရင်း ရတယ်။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`opened_orders()`**:

* order နဲ့ position ရဲ့ လက်ရှိ အခြေအနေ ပြန်တယ်
* server ဘက် မှာ ဒေတာ စုတယ်
* မစစ်ဘူး၊ မသုံးသပ်ဘူး
* အရောင်းအဝယ် ဆုံးဖြတ်ချက် မချဘူး

**အသုံးပြုသူ ကုဒ်**:

* ဘယ် အကွက် သုံးမလဲ ဆုံးဖြတ်တယ်
* ဒေတာ ဘယ်လို ပြမလဲ ဆုံးဖြတ်တယ်
* နောက် ဘာလုပ်မလဲ ဆုံးဖြတ်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က စုစည်းတဲ့ အနိမ့်အဆင့် မက်သဒ် နဲ့ အလုပ်လုပ်တဲ့ အခြေခံ ပုံစံ ကို ပြတယ်။

> **လက်ရှိ အခြေအနေ ယူ → ဒေတာ ခွဲ → ဆုံးဖြတ်**

`opened_orders()` မက်သဒ် က လက်ရှိ အရောင်းအဝယ် အခြေအနေ ပေးတယ်။ သုံးသပ် ဆုံးဖြတ်ချက် နဲ့ နောက်ဆက် လုပ်ဆောင်ချက် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ ကျန်တယ်။
