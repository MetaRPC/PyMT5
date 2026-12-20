## order_history — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `order_history()` နဲ့ **သတ်မှတ် အချိန် အပိုင်းအခြား အတွက် မှတ်တမ်း အရောင်းအဝယ် ဒေတာ** ယူပြီး၊ အသုံးပြုသူ ဘက် မှာ **ကိုယ်ပိုင် အရောင်းအဝယ် သုံးသပ်မှု** လုပ်ပုံ ကို ပြတယ်။

ဒီ အခြေအနေ မှာ မက်သဒ် ကို အကြမ်း ဒေတာ အရင်းအမြစ် အနေနဲ့ သုံးပြီး တွက်တာ:

* အနိုင် အရောင်းအဝယ် အရေအတွက်
* အရှုံး အရောင်းအဝယ် အရေအတွက်
* အနိုင်နှုန်း
* စုစုပေါင်း အမြတ် နဲ့ အရှုံး

သုံးသပ်တဲ့ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ကုဒ် ထဲ ရေးထားတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* `from_dt` / `to_dt` က မှတ်တမ်း ယူမယ့် အချိန် အပိုင်းအခြား သတ်မှတ်တယ်
* `items_per_page=0` က စာမျက်နှာ ခွဲ ကို ပိတ်ပြီး ဒေတာ အားလုံး ကို တစ်ခါတည်း ပြန်တယ်
* မက်သဒ် က သုံးသပ်မှု မပါဘဲ မှတ်တမ်း ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — အနိုင် နဲ့ အရှုံး အရောင်းအဝယ် သုံးသပ်ခြင်း

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """အနိုင် နဲ့ အရှုံး အရောင်းအဝယ် ကို သုံးသပ်တယ်။"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("အရောင်းအဝယ် စာရင်း:")
    print(f"  အရောင်းအဝယ် စုစုပေါင်း: {total_trades}")
    print(f"  အနိုင်: {wins} ({win_rate:.1f}%)")
    print(f"  အရှုံး: {losses}")
    print(f"  အနိုင် အမြတ်: ${total_win_profit:.2f}")
    print(f"  အရှုံး ပမာဏ: ${total_loss_profit:.2f}")
    print(f"  အသားတင် အမြတ်: ${result['net_profit']:+.2f}")

    return result
```

ဒီ ဥပမာ က အကြမ်း မှတ်တမ်း ဒေတာ အပေါ် အခြေခံပြီး အသုံးပြုသူ ဘက် သုံးသပ် လုပ်ငန်းစဉ် အပြည့် ကို ပြတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ order_history မက်သဒ် ခေါ်ခြင်း

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* server က ပေးထားတဲ့ အချိန် အပိုင်းအခြား ထဲ က မှတ်တမ်း အားလုံး ပြန်တယ်
* စစ်ချက်၊ စုစည်းမှု၊ အမျိုးအစား ခွဲမှု မလုပ်ဘူး

ရလဒ် က **အကြမ်း မှတ်တမ်း အရောင်းအဝယ် ဒေတာ**။

---

### 2️⃣ ရေတွက်ကိန်း နဲ့ စုကိန်း စတင်ခြင်း

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

ဒီ ပြောင်းလဲကိန်း တွေ က အသုံးပြုသူ ကုဒ် ထဲ ပါတယ်။

* API က အနိုင်/အရှုံး စာရင်းဇယား မမှတ်ဘူး
* ရေတွက်ကိန်း အားလုံး ကို ကိုယ်တိုင် စတင် သတ်မှတ်တယ်

---

### 3️⃣ မှတ်တမ်း တွေ ကို လှည့်ခြင်း

```python
for item in data.history_data:
```

`history_data` က မှတ်တမ်း စာရင်း။

မှတ်တမ်း တစ်ခုစီ က မတူတဲ့ အရာ (order, deal စသဖြင့်) ဖြစ်နိုင်တယ်။ ဘာ ကို ကိုင်မလဲ အသုံးပြုသူ ကုဒ် က ဆုံးဖြတ်ရတယ်။

---

### 4️⃣ အလုပ်လုပ်ပြီးသား deal ပဲ စစ်ခြင်း

```python
if item.history_deal:
```

ဒီ ဥပမာ မှာ:

* အလုပ်လုပ်ပြီးသား deal ပဲ သုံးသပ်တယ်
* deal မပါတဲ့ မှတ်တမ်း ကို ကျော်တယ်

ဒီ စစ်ထုတ် စည်းမျဉ်း က အသုံးပြုသူ သတ်မှတ်ချက် အကုန်။

---

### 5️⃣ အမြတ် အလိုက် အရောင်းအဝယ် ခွဲခြင်း

```python
profit = item.history_deal.profit
```

အမြတ် တန်ဖိုး ကို ပြီးရင် ခွဲတယ်။

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API က ဘာက အနိုင်၊ ဘာက အရှုံး ဆိုတာ မသတ်မှတ်ဘူး။

---

### 6️⃣ နောက်ဆုံး စာရင်းဇယား တွက်ခြင်း

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

စာရင်းဇယား တွက်ချက်မှု အားလုံး က အသုံးပြုသူ ကုဒ် ထဲ လုပ်တယ်။ အစွန်း အခြေအနေ ကိုင်တွယ်မှု လည်း ပါတယ်။

---

### 7️⃣ ရလဒ် object ဖွဲ့ခြင်း

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

နောက်ဆုံး သုံးသပ် ရလဒ် က အသုံးပြုသူ ဘက် မှာ လုံးဝ ဖွဲ့ထားတာ။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`order_history()`**:

* မှတ်တမ်း အရောင်းအဝယ် ယူတယ်
* အချိန် အပိုင်းအခြား နဲ့ စစ်တယ်
* စီပုံ နဲ့ စာမျက်နှာ ခွဲ လုပ်လို့ရတယ်
* ဒေတာ မသုံးသပ်ဘူး၊ မစုဘူး

**အသုံးပြုသူ ကုဒ်**:

* ဘယ် မှတ်တမ်း ကိုင်မလဲ ရွေးတယ်
* အနိုင်/အရှုံး ဆုံးဖြတ်ချက် သတ်မှတ်တယ်
* စာရင်းဇယား တွက်တယ်
* သုံးသပ် ရလဒ် ထုတ်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က မှတ်တမ်း ဒေတာ နဲ့ အလုပ်လုပ်တဲ့ စံ ပုံစံ ကို ပြတယ်။

> **အကြမ်း မှတ်တမ်း ယူ → မှတ်တမ်း စစ် → ရလဒ် သုံးသပ် → စာရင်းဇယား ဖွဲ့**

`order_history()` မက်သဒ် က မှတ်တမ်း ဒေတာ ရယူခွင့် ပေးတယ်။ သုံးသပ်မှု နဲ့ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ဘက် မှာ ကျန်တယ်။
