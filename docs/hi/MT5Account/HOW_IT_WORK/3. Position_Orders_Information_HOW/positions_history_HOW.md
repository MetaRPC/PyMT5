## positions_history — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `positions_history()` से **तय अवधि में बंद हुई positions का history** लेकर उसे **बाहरी format (CSV) में export** कैसे करें।

इस उदाहरण में method historical data देता है; formatting, calculation और result save करने का पूरा logic user code में है।

---

## Method का signature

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

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* `open_from` / `open_to` position खुलने की समयावधि तय करते हैं
* `size=0` का मतलब है कि सभी records एक response में लौटेंगे
* Method बिना aggregation किए केवल historical data लौटाता है

---

## 🧩 Code Example — Position history को CSV में export करना

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """बंद हुई positions को CSV में export करें।"""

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

    print(f"[OK] {len(data.history_positions)} positions {filename} में export की गईं")
```

इस उदाहरण में low-level method के data से पूरी export प्रक्रिया user code में दिखाई गई है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ positions_history method call करना

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

इस चरण में:

* Server को एक asynchronous request भेजी जाती है
* Server positions को खुलने के समय के आधार पर filter करता है
* Data `history_positions` list के रूप में लौटता है

Method कोई calculation नहीं करता और data में बदलाव नहीं करता।

---

### 2️⃣ CSV file तैयार करना

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

यह सब user logic का हिस्सा है:

* Format चुनना (CSV)
* Encoding तय करना
* Data लिखने का तरीका

API इस process में शामिल नहीं होती।

---

### 3️⃣ Header लिखना

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

कॉलम के शीर्षक:

* User तय करता है
* चुने गए fields के अनुसार होते हैं

---

### 4️⃣ Historical positions पर क्रम से जाना

```python
for pos in data.history_positions:
```

हर `pos` element एक बंद position को दर्शाता है और इसमें शामिल हैं:

* पहचान संबंधी जानकारी
* खोलने और बंद करने की prices
* Financial metrics

---

### 5️⃣ समय बदलना

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

समय की values:

* Protobuf format में आती हैं
* आसानी से format करने के लिए `datetime` में बदली जाती हैं

---

### 6️⃣ User की calculations

```python
total = pos.profit - pos.commission + pos.swap
```

Position का अंतिम result निकालना:

* Client side पर किया जाता है
* API aggregated values नहीं निकालती

---

### 7️⃣ CSV में एक row लिखना

```python
writer.writerow([...])
```

इस चरण में:

* ज़रूरी position fields चुने जाते हैं
* Data को string format में बदला जाता है
* CSV file की एक row बनाई जाती है

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`positions_history()`**:

* दिए गए filters के अनुसार position history लौटाता है
* Sorting और time filtering करता है
* Data analyze या format नहीं करता

**आपका code**:

* Export format तय करता है
* Calculations करता है
* Data output संभालता है

---

## Summary

यह उदाहरण historical data के साथ काम करने का सामान्य तरीका दिखाता है:

> **history लें → data बदलें → बाहरी format में save करें**

`positions_history()` method historical positions तक पहुँच देता है; export और data process करने का पूरा logic user code में लागू होता है।
