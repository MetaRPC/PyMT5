## order_history — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `order_history()` দিয়ে **নির্দিষ্ট সময়সীমার trading history** নেওয়া এবং client side-এ **নিজস্বভাবে trade বিশ্লেষণ** করা দেখানো হয়েছে।

এখানে method-টি raw data-এর উৎস হিসেবে ব্যবহৃত হয়েছে, যা দিয়ে হিসাব করা হয়:

* লাভজনক trade-এর সংখ্যা;
* লোকসান হওয়া trade-এর সংখ্যা;
* win rate;
* মোট profit ও loss।

analysis-এর সব logic user code-এ থাকে।

---

## Method signature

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

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `from_dt` / `to_dt` history আনার সময়সীমা নির্ধারণ করে।
* `items_per_page=0` pagination বন্ধ করে এবং একবারে সব data ফেরত দেয়।
* method-টি কোনো analysis ছাড়াই historical record ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — লাভজনক ও লোকসান হওয়া trade বিশ্লেষণ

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

    print("trading statistics:")
    print(f"  মোট trade: {total_trades}")
    print(f"  জয়: {wins} ({win_rate:.1f}%)")
    print(f"  লোকসান: {losses}")
    print(f"  লাভজনক trade-এর profit: ${total_win_profit:.2f}")
    print(f"  লোকসান হওয়া trade-এর profit: ${total_loss_profit:.2f}")
    print(f"  net profit: ${result['net_profit']:+.2f}")

    return result
```

এই উদাহরণে raw history data-র ওপর ভিত্তি করে user code-এ সম্পূর্ণ analysis workflow দেখানো হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ order_history method call করা

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

এই ধাপে:

* একটি asynchronous request পাঠানো হয়;
* server নির্দিষ্ট সময়সীমার সব historical record ফেরত দেয়;
* কোনো filtering, aggregation বা classification করা হয় না।

ফলাফলটি **raw historical trading data**।

---

### 2️⃣ Counter ও accumulator শুরু করা

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

এই variable-গুলো user logic-এর অংশ:

* API win/loss statistics track করে না;
* সব counter নিজে initialize করতে হয়।

---

### 3️⃣ Historical record ধরে এগোনো

```python
for item in data.history_data:
```

`history_data` হলো history record-এর একটি list।

প্রতিটি record আলাদা entity (order, deal ইত্যাদি) বোঝাতে পারে, তাই কোনগুলো process হবে তা user code-কে ঠিক করতে হয়।

---

### 4️⃣ শুধু সম্পন্ন deal filter করা

```python
if item.history_deal:
```

এই উদাহরণে:

* শুধু সম্পন্ন deal বিশ্লেষণ করা হয়;
* deal নেই এমন record বাদ দেওয়া হয়।

এই filtering rule পুরোপুরি user code-এ নির্ধারিত।

---

### 5️⃣ Profit অনুযায়ী trade শ্রেণিবদ্ধ করা

```python
profit = item.history_deal.profit
```

এরপর profit value অনুযায়ী শ্রেণিবিভাগ করা হয়।

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

কোনটিকে win বা loss বলা হবে, API তা নির্ধারণ করে না।

---

### 6️⃣ চূড়ান্ত statistics হিসাব

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

edge case সামলানোসহ সব statistical calculation user code-এ করা হয়।

---

### 7️⃣ Result object তৈরি

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

চূড়ান্ত analysis result সম্পূর্ণ client side-এ তৈরি হয়।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`order_history()`-এর কাজ:**

* historical trading record আনা;
* সময়সীমা অনুযায়ী filter করা;
* sorting ও pagination সমর্থন করা;
* data বিশ্লেষণ বা aggregate না করা।

**user code-এর কাজ:**

* কোন record process হবে তা বেছে নেওয়া;
* win/loss logic নির্ধারণ করা;
* statistics হিসাব করা;
* analysis-এর output তৈরি করা।

---

## সারসংক্ষেপ

এই উদাহরণে historical data নিয়ে কাজের প্রচলিত ধাপ দেখানো হয়েছে:

> **raw history আনা → record filter → ফল বিশ্লেষণ → statistics তৈরি**

`order_history()` historical data দেয়; analysis ও সিদ্ধান্ত নেওয়ার সব logic user code-এ থাকে।
