## positions_history — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `positions_history()` နဲ့ **သတ်မှတ် ကာလ အတွက် ပိတ်ပြီးသား position မှတ်တမ်း** ယူပြီး၊ **ပြင်ပ ပုံစံ (CSV) ဆီ ဒေတာ ထုတ်** ဖို့ သုံးပုံ ကို ပြတယ်။

ဒီ အခြေအနေ မှာ မက်သဒ် က မှတ်တမ်း ဒေတာ ရဲ့ အရင်းအမြစ်။ ပုံစံချတာ၊ တွက်ချက်တာ၊ ရလဒ် သိမ်းတဲ့ ကုဒ် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ ရေးထားတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* `open_from` / `open_to` က position ဖွင့်ချိန် အပိုင်းအခြား သတ်မှတ်တယ်
* `size=0` ဆိုရင် မှတ်တမ်း အားလုံး ကို ပြန်စာ တစ်ခုထဲ ပြန်တယ်
* မက်သဒ် က စုစည်းမှု မပါဘဲ မှတ်တမ်း ဒေတာ ပဲ ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — position မှတ်တမ်း ကို CSV ထုတ်ခြင်း

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """ပိတ်ပြီးသား position တွေ ကို CSV ထုတ်တယ်။"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)} position ကို {filename} ထဲ ထုတ်ပြီး")
```

ဒီ ဥပမာ က အနိမ့်အဆင့် မက်သဒ် အပေါ် အခြေခံပြီး အသုံးပြုသူ ဘက် မှာ ဒေတာ ထုတ် အခြေအနေ အပြည့် ရေးထားပုံ ကို ပြတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ positions_history မက်သဒ် ခေါ်ခြင်း

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

ဒီ အဆင့် မှာ:

* server ဆီ async တောင်းဆိုမှု တစ်ခု လုပ်တယ်
* server က မှတ်တမ်း position တွေ ကို ဖွင့်ချိန် နဲ့ စစ်တယ်
* ဒေတာ က `history_positions` စာရင်း အနေနဲ့ ပြန်တယ်

မက်သဒ် က တွက်ချက်မှု မလုပ်ဘူး။ ဒေတာ လည်း မပြင်ဘူး။

---

### 2️⃣ CSV ဖိုင် ပြင်ဆင်ခြင်း

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

ဒါ က အသုံးပြုသူ ကုဒ် အကုန်။

* ပုံစံ ရွေးချယ်မှု (CSV)
* စာလုံး ကုဒ်
* ဒေတာ ရေးနည်း

API က ဒီ လုပ်ငန်းစဉ် မှာ မပါဘူး။

---

### 3️⃣ ခေါင်းစီး ရေးခြင်း

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

ကော်လံ ခေါင်းစီး:

* အသုံးပြုသူ သတ်မှတ်တယ်
* ရွေးထားတဲ့ အကွက် အစု ကို ဖော်ပြတယ်

---

### 4️⃣ မှတ်တမ်း position တွေ ကို လှည့်ခြင်း

```python
for pos in data.history_positions:
```

`pos` အရာ တစ်ခုစီ က ပိတ်ပြီးသား position တစ်ခု။ ပါတာ:

* မှတ်ပုံ
* ဖွင့်ဈေး နဲ့ ပိတ်ဈေး
* ငွေကြေး ကိန်းဂဏန်း

---

### 5️⃣ အချိန် ပြောင်းခြင်း

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

အချိန် တန်ဖိုး:

* protobuf ပုံစံ နဲ့ ရောက်တယ်
* ပုံစံချ လွယ်အောင် `datetime` ဆီ ပြောင်းတယ်

---

### 6️⃣ အသုံးပြုသူ တွက်ချက်မှု

```python
total = pos.profit - pos.commission + pos.swap
```

position နောက်ဆုံး ရလဒ် တွက်တာ:

* ခေါ်တဲ့ ဘက် မှာ လုပ်တယ်
* API က စုစည်း တန်ဖိုး မတွက်ဘူး

---

### 7️⃣ CSV ထဲ အတန်း ရေးခြင်း

```python
writer.writerow([...])
```

ဒီ အဆင့် မှာ:

* လိုတဲ့ position အကွက် ရွေးတယ်
* ဒေတာ ကို စာသား ပုံစံ ပြောင်းတယ်
* CSV ဖိုင် အတန်း တစ်တန်း ဖွဲ့တယ်

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`positions_history()`**:

* သတ်မှတ် စစ်ချက် အတိုင်း position မှတ်တမ်း ပြန်တယ်
* စီပုံ နဲ့ အချိန် စစ်ချက် လုပ်တယ်
* ဒေတာ မသုံးသပ်ဘူး၊ ပုံစံ မချဘူး

**အသုံးပြုသူ ကုဒ်**:

* ထုတ် ပုံစံ သတ်မှတ်တယ်
* တွက်ချက်မှု လုပ်တယ်
* ဒေတာ ထုတ်တာ စီမံတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က မှတ်တမ်း ဒေတာ နဲ့ အလုပ်လုပ်တဲ့ စံ ပုံစံ ကို ပြတယ်။

> **မှတ်တမ်း ယူ → ဒေတာ ပြောင်း → ပြင်ပ ပုံစံ မှာ သိမ်း**

`positions_history()` မက်သဒ် က မှတ်တမ်း position ကို ရယူခွင့် ပေးတယ်။ ထုတ်မှု နဲ့ ဒေတာ ကိုင်တွယ်တဲ့ ကုဒ် အားလုံး က အသုံးပြုသူ ဘက် မှာ ရေးထားတယ်။
