## opened_orders_tickets — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `opened_orders_tickets()` နဲ့ **အရောင်းအဝယ် အကောင့် အခြေအနေ ပြောင်းလဲမှု ကို မှတ်ပုံ (ticket ID) နဲ့** ခြေရာခံပုံ ကို ပြတယ်။

`opened_orders()` က အသေးစိတ် ပြန်တယ်။ ဒီ မက်သဒ် က **ပေါ့တဲ့ ပြောင်းလဲမှု စောင့်ကြည့်မှု** အတွက်။ ပေါ်လာပြီး ပျောက်သွားတဲ့ အဆင့်ဆင့် ကို ကြည့်တယ်။

* order သို့မဟုတ် position အသစ် ပေါ်လာတာ
* ရှိပြီးသား ပျောက်သွားတာ

နောက်ခံ စောင့်ကြည့်မှု နဲ့ တုံ့ပြန်တဲ့ ကုဒ် အတွက် အထူး အသုံးဝင်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* စစ်ထုတ် ပါရာမီတာ မလက်ခံဘူး
* မှတ်ပုံ (ticket) ပဲ ပြန်တယ်
* order သို့မဟုတ် position အသေးစိတ် မပါဘူး

---

## 🧩 ကုဒ် ဥပမာ — ticket နဲ့ ပြောင်းလဲမှု စောင့်ကြည့်ခြင်း

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] ticket အသစ်: #{ticket}")
                for ticket in closed:
                    print(f"[-] ပိတ်ပြီးသား ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

ဒီ ဥပမာ က အရောင်းအဝယ် အခြေအနေ ပြောင်းလဲမှု ခြေရာခံဖို့ ရိုးရှင်းတဲ့ စောင့်ကြည့် loop ရေးထားတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ အရင် အခြေအနေ သိမ်းခြင်း

```python
previous_tickets = set()
```

* မြန်မြန် နှိုင်းဖို့ `set` သုံးတယ်
* အရင် အကြိမ် က ticket တွေ သိမ်းတယ်

---

### 2️⃣ လက်ရှိ ticket စာရင်း ယူခြင်း

```python
data = await account.opened_orders_tickets()
```

ဒီ အဆင့် မှာ:

* async ခေါ်မှု တစ်ခု လုပ်တယ်
* server က ပြန်တာ:

  * `opened_orders_tickets`
  * `opened_position_tickets`

ဒါ တွေ က ကိန်း မှတ်ပုံ စာရင်း နှစ်ခု၊ တစ်ခုနဲ့ တစ်ခု သီးခြား။

---

### 3️⃣ order နဲ့ position ပေါင်းခြင်း

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

ဒီမှာ:

* စာရင်း တွေ ပေါင်းတယ်
* `set` အဖြစ် ပြောင်းတယ်
* အကောင့် ticket ရဲ့ လက်ရှိ အခြေအနေ ဖွဲ့တယ်

---

### 4️⃣ အခြေအနေ နှိုင်းခြင်း

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

ပုံမှန် set နှိုင်းယှဉ်ချက် သုံးတယ်။ ပေါ်လာပြီး ပျောက်သွားတဲ့ အဆင့်ဆင့် ကို ခွဲတယ်။

* `new` — အရင် မေးကတည်းက ပေါ်လာတဲ့ ticket
* `closed` — ပျောက်သွားတဲ့ ticket

---

### 5️⃣ ပြောင်းလဲမှု ကို တုံ့ပြန်ခြင်း

```python
for ticket in new:
    print(f"[+] ticket အသစ်: #{ticket}")
```

အသုံးပြုသူ ကုဒ်:

* ဘယ်လို တုံ့ပြန်မလဲ ကိုယ်တိုင် ဆုံးဖြတ်တယ်
* မှတ်တမ်း ရေးနိုင်တယ်၊ UI ပြင်နိုင်တယ်၊ ဆုံးဖြတ်ချက် စနိုင်တယ်

API မက်သဒ် က ပြောင်းလဲမှု ကို အဓိပ္ပာယ် မဖော်ဘူး။

---

### 6️⃣ အခြေအနေ အပ်ဒိတ်

```python
previous_tickets = current_tickets
```

လက်ရှိ အခြေအနေ ကို နောက် loop အဆင့် အတွက် သိမ်းတယ်။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`opened_orders_tickets()`**:

* order နဲ့ position မှတ်ပုံ ပဲ ပြန်တယ်
* ဈေး၊ ပမာဏ၊ အမြတ် မပါဘူး
* အချိန် အလိုက် ပြောင်းလဲမှု မခြေရာခံဘူး

**`monitor_tickets()`**:

* မေးမြန်း loop ရေးတယ်
* အခြေအနေ နှိုင်းတယ်
* ဘာ ပေါ်လာပြီး ဘာ ပျောက်သွားလဲ ဆိုတဲ့ အဆင့်ဆင့် ကို ဆုံးဖြတ်တယ်
* ဆုံးဖြတ်ချက် ချတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က **ပေါ့တဲ့ အခြေအနေ စောင့်ကြည့်မှု** ပုံစံ ကို ပြတယ်။

> **ticket ယူ → အခြေအနေ နှိုင်း → ပြောင်းလဲမှု ကို တုံ့ပြန်**

`opened_orders_tickets()` မက်သဒ် က ပြောင်းလဲမှု ခြေရာခံဖို့ အနည်းဆုံး ဒေတာ အစု ပေးတယ်။ စောင့်ကြည့်မှု နဲ့ အဓိပ္ပာယ် ဖော်တဲ့ ကုဒ် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ ရေးထားတယ်။
