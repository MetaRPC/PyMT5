## order_history — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `order_history()` से **तय समयावधि का trading history data** लेकर client side पर **अपना trade analysis** कैसे करें।

इस उदाहरण में method से मिला raw data लेकर ये चीज़ें निकाली जाती हैं:

* मुनाफ़े वाली trades की संख्या
* घाटे वाली trades की संख्या
* win rate
* कुल profit और loss

Analysis का पूरा logic user code में लागू होता है।

---

## Method का signature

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

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* `from_dt` / `to_dt` history पाने की समयावधि तय करते हैं
* `items_per_page=0` pagination बंद करता है और सारा data एक साथ लौटाता है
* Method बिना analysis किए historical records लौटाता है

---

## 🧩 Code Example — मुनाफ़े और घाटे वाली trades का विश्लेषण

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """मुनाफ़े और नुकसान वाले trades का विश्लेषण करें।"""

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

    print("Trading के आँकड़े:")
    print(f"  कुल trades: {total_trades}")
    print(f"  जीत: {wins} ({win_rate:.1f}%)")
    print(f"  हार: {losses}")
    print(f"  जीती हुई trades का profit: ${total_win_profit:.2f}")
    print(f"  हारी हुई trades का loss: ${total_loss_profit:.2f}")
    print(f"  कुल net profit: ${result['net_profit']:+.2f}")

    return result
```

इस उदाहरण में raw historical data पर आधारित पूरा analysis workflow user code में बनाया गया है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ order_history method call करना

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

इस चरण में:

* एक asynchronous request किया जाता है
* Server दी गई समयावधि के सभी historical records लौटाता है
* कोई filtering, aggregation या classification नहीं की जाती

Result में **raw historical trading data** होता है।

---

### 2️⃣ Counters और accumulators शुरू करना

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

ये variables user logic का हिस्सा हैं:

* API win/loss statistics track नहीं करती
* सभी counters manually शुरू किए जाते हैं

---

### 3️⃣ Historical records पर क्रम से जाना

```python
for item in data.history_data:
```

`history_data` history records की list है।

हर record में अलग-अलग entities (orders, deals आदि) हो सकती हैं, इसलिए क्या process करना है यह user code तय करता है।

---

### 4️⃣ केवल execute हुए deals चुनना

```python
if item.history_deal:
```

इस उदाहरण में:

* केवल execute हुए deals का analysis होता है
* Deal न होने वाले records छोड़ दिए जाते हैं

यह filtering rule पूरी तरह user तय करता है।

---

### 5️⃣ Profit के आधार पर trades वर्गीकृत करना

```python
profit = item.history_deal.profit
```

इसके बाद profit value का वर्गीकरण किया जाता है:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

क्या win है और क्या loss, यह API तय नहीं करती।

---

### 6️⃣ अंतिम statistics निकालना

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Edge cases संभालने सहित statistics की सभी calculations user code में होती हैं।

---

### 7️⃣ Result object बनाना

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Analysis का अंतिम result पूरी तरह client side पर बनाया जाता है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`order_history()`**:

* Historical trading records प्राप्त करता है
* समयावधि के अनुसार filter करता है
* Sorting और pagination support करता है
* Data analyze या aggregate नहीं करता

**आपका code**:

* तय करता है कि कौन-से records process करने हैं
* Win/loss logic तय करता है
* Statistics निकालता है
* Analysis का output तैयार करता है

---

## Summary

यह उदाहरण historical data के साथ काम करने का सामान्य तरीका दिखाता है:

> **raw history लें → records filter करें → नतीजे analyze करें → statistics बनाएँ**

`order_history()` method historical data तक पहुँच देता है; analysis और फैसले लेने का पूरा logic user code में रहता है।
