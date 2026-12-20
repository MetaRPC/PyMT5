## order_history — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `order_history()` ដើម្បីទាញ **ទិន្នន័យជួញដូរកន្លងមកក្នុងចន្លោះពេលដែលកំណត់** ហើយធ្វើ **វិភាគការជួញដូរផ្ទាល់ខ្លួន** នៅខាង client របស់អ្នកប្រើ។

ក្នុងឧទាហរណ៍នេះ វិធីនេះប្រើជាប្រភពទិន្នន័យឆៅ ដើម្បីគណនា៖

* ចំនួនការជួញដូរឈ្នះ
* ចំនួនការជួញដូរខាត
* អត្រាឈ្នះ
* ចំណេញ និងខាតសរុប

ការវិភាគទាំងអស់ស្ថិតក្នុងកូដអ្នកប្រើ។

---

## ហត្ថលេខាវិធី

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

**ចំណុចសំខាន់៖**

* វិធីនេះជា async ហើយហៅដោយ `await`
* `from_dt` / `to_dt` កំណត់ចន្លោះពេលសម្រាប់ទាញប្រវត្តិ
* `items_per_page=0` បិទការទាញតាមទំព័រ ហើយត្រឡប់ទិន្នន័យទាំងអស់ម្ដង
* វិធីនេះត្រឡប់កំណត់ត្រាកន្លងមក ដោយគ្មានការវិភាគ

---

## 🧩 ឧទាហរណ៍កូដ — វិភាគការជួញដូរឈ្នះ ធៀបនឹងខាត

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyze winning vs losing trades"""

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

    print("Trading Statistics:")
    print(f"  Total trades: {total_trades}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Win profit: ${total_win_profit:.2f}")
    print(f"  Loss profit: ${total_loss_profit:.2f}")
    print(f"  Net profit: ${result['net_profit']:+.2f}")

    return result
```

ឧទាហរណ៍នេះបង្ហាញដំណើរវិភាគពេញខាងអ្នកប្រើ ផ្អែកលើទិន្នន័យកន្លងមកឆៅ។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ហៅវិធី order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

នៅជំហាននេះ៖

* ធ្វើសំណើ async តែមួយ
* ម៉ាស៊ីនមេត្រឡប់កំណត់ត្រាកន្លងមកទាំងអស់ក្នុងចន្លោះពេលនោះ
* គ្មានការច្រោះ ការបូកសរុប ឬការចាត់ថ្នាក់

លទ្ធផលជា **ទិន្នន័យជួញដូរកន្លងមកឆៅ**។

---

### 2️⃣ ចាប់ផ្តើមបញ្ជរ និងអថេរបូក

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

អថេរទាំងនេះជាផ្នែកនៃកូដអ្នក៖

* API មិនតាមដានស្ថិតិឈ្នះ/ខាត
* បញ្ជរទាំងអស់ចាប់ផ្តើមដោយដៃ

---

### 3️⃣ ដើរតាមកំណត់ត្រាកន្លងមក

```python
for item in data.history_data:
```

`history_data` ជាបញ្ជីកំណត់ត្រាកន្លងមក។

កំណត់ត្រានីមួយៗអាចតំណាងអ្វីផ្សេងគ្នា (order, deal ។ល។) ដូច្នេះកូដអ្នកប្រើត្រូវសម្រេចថាដំណើរការអ្វី។

---

### 4️⃣ ច្រោះយកតែ deal ដែលបានប្រតិបត្តិ

```python
if item.history_deal:
```

ក្នុងឧទាហរណ៍នេះ៖

* វិភាគតែ deal ដែលបានប្រតិបត្តិ
* កំណត់ត្រាគ្មាន deal ត្រូវរំលង

ច្បាប់ច្រោះនេះកំណត់ដោយអ្នកប្រើសុទ្ធ។

---

### 5️⃣ ចាត់ថ្នាក់ការជួញដូរតាមចំណេញ

```python
profit = item.history_deal.profit
```

បន្ទាប់មកតម្លៃចំណេញត្រូវបានចាត់ថ្នាក់៖

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API មិនកំណត់ថាអ្វីជាឈ្នះ ឬខាត។

---

### 6️⃣ គណនាស្ថិតិចុងក្រោយ

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

ការគណនាស្ថិតិទាំងអស់ធ្វើក្នុងកូដអ្នកប្រើ រួមទាំងករណីពិសេស។

---

### 7️⃣ បង្កើត object លទ្ធផល

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

លទ្ធផលវិភាគចុងក្រោយជាអ្វីដែល client បង្កើតឡើងសុទ្ធ។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`order_history()`**៖

* ទាញកំណត់ត្រាជួញដូរកន្លងមក
* ច្រោះតាមចន្លោះពេល
* តម្រៀប និងទាញតាមទំព័របាន
* មិនវិភាគ ឬបូកសរុបទិន្នន័យ

**កូដអ្នកប្រើ**៖

* រើសកំណត់ត្រាណាដែលត្រូវដំណើរការ
* កំណត់ឈ្នះ/ខាត
* គណនាស្ថិតិ
* បង្កើតលទ្ធផលវិភាគ

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំស្តង់ដារសម្រាប់ធ្វើការជាមួយទិន្នន័យកន្លងមក៖

> **ទាញប្រវត្តិឆៅ → ច្រោះកំណត់ត្រា → វិភាគលទ្ធផល → បង្កើតស្ថិតិ**

វិធី `order_history()` ផ្តល់ទិន្នន័យកន្លងមក ចំណែកការវិភាគ និងការសម្រេចនៅខាងអ្នកប្រើ។
