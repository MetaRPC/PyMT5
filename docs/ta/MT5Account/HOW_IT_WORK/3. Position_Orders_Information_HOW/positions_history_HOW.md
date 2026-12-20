## positions_history — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `positions_history()` மூலம் **குறிப்பிட்ட காலப்பகுதியில் மூடப்பட்ட positions-இன் வரலாற்றைப் பெற்று**, அதை வெளிப்புற வடிவமான CSV-க்கு ஏற்றுமதி செய்வது என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

இந்தச் சூழலில், method வரலாற்றுத் தரவை வழங்குகிறது; வடிவமைத்தல், கணக்கிடுதல் மற்றும் முடிவுகளைச் சேமித்தல் ஆகிய logic-கள் user code-இல் செயல்படுத்தப்படுகின்றன.

---

## செயல்முறையின் கையொப்பம்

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

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* `open_from` / `open_to` position திறக்கப்பட்ட நேரத்திற்கான வரம்பை நிர்ணயிக்கின்றன
* `size=0` என்றால் எல்லாப் பதிவுகளும் ஒரே response-இல் திரும்பும்
* aggregation செய்யாமல் வரலாற்றுத் தரவை மட்டும் method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Position வரலாற்றை CSV-க்கு ஏற்றுமதி செய்தல்

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """மூடப்பட்ட positions-ஐ CSV-க்கு ஏற்றுமதி செய்கிறது"""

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

    print(f"[OK] {len(data.history_positions)} positions {filename}-க்கு ஏற்றுமதி செய்யப்பட்டன")
```

குறைந்தநிலை method-ஐ அடிப்படையாகக் கொண்டு user code-இல் முழுமையான தரவு ஏற்றுமதி செய்யும் முறையை இந்த எடுத்துக்காட்டு காட்டுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ positions_history Method-ஐ அழைத்தல்

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

இந்த நிலையில்:

* server-க்கு ஒரு asynchronous request அனுப்பப்படுகிறது
* திறக்கப்பட்ட நேரத்தின் அடிப்படையில் server வரலாற்று positions-ஐ filter செய்கிறது
* தரவு `history_positions` பட்டியலாகத் திரும்புகிறது

இந்த method கணக்கீடுகள் எதையும் செய்வதில்லை; தரவையும் மாற்றுவதில்லை.

---

### 2️⃣ CSV கோப்பைத் தயாரித்தல்

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

இது முழுவதும் user logic:

* வெளியீட்டு வடிவத்தைத் தேர்ந்தெடுத்தல் (CSV)
* encoding-ஐத் தேர்ந்தெடுத்தல்
* தரவை எழுதும் முறையை நிர்ணயித்தல்

இந்தச் செயல்முறையில் API பங்கேற்காது.

---

### 3️⃣ தலைப்பு வரியை எழுதுதல்

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

Column தலைப்புகள்:

* user code-ஆல் தீர்மானிக்கப்படுகின்றன
* தேர்ந்தெடுக்கப்பட்ட fields தொகுப்பைப் பிரதிபலிக்கின்றன

---

### 4️⃣ வரலாற்று Positions-இல் சுழலுதல்

```python
for pos in data.history_positions:
```

ஒவ்வொரு `pos` உருப்படியும் ஒரு மூடப்பட்ட position-ஐக் குறிக்கும்; அதில் பின்வருவன இருக்கும்:

* அடையாள எண்கள்
* திறந்த மற்றும் மூடிய விலைகள்
* நிதி சார்ந்த அளவீடுகள்

---

### 5️⃣ நேரத்தை மாற்றுதல்

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

நேர மதிப்புகள்:

* protobuf வடிவில் கிடைக்கும்
* எளிதாக வடிவமைக்க `datetime`-ஆக மாற்றப்படுகின்றன

---

### 6️⃣ User கணக்கீடுகள்

```python
total = pos.profit - pos.commission + pos.swap
```

Position-இன் இறுதி முடிவைக் கணக்கிடுவது:

* client பக்கத்தில் செய்யப்படுகிறது
* ஒருங்கிணைந்த மதிப்புகளை API கணக்கிடாது

---

### 7️⃣ CSV-இல் ஒரு வரியை எழுதுதல்

```python
writer.writerow([...])
```

இந்த நிலையில்:

* position-க்குத் தேவையான fields தேர்ந்தெடுக்கப்படுகின்றன
* தரவு string வடிவத்திற்கு மாற்றப்படுகிறது
* CSV கோப்பில் ஒரு வரி உருவாக்கப்படுகிறது

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`positions_history()`**:

* குறிப்பிட்ட filters அடிப்படையில் position வரலாற்றைத் திருப்பித் தருகிறது
* sorting மற்றும் நேர filtering செய்கிறது
* தரவைப் பகுப்பாய்வு செய்யவோ வடிவமைக்கவோாது

**பயனர் code**:

* ஏற்றுமதி வடிவத்தைத் தீர்மானிக்கிறது
* கணக்கீடுகளைச் செய்கிறது
* தரவு வெளியீட்டை நிர்வகிக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, வரலாற்றுத் தரவுடன் பணிபுரியும் வழக்கமான முறையைக் காட்டுகிறது:

> **வரலாற்றைப் பெறுதல் → தரவை மாற்றுதல் → வெளிப்புற வடிவத்தில் சேமித்தல்**

`positions_history()` மூலம் முந்தைய வர்த்தக நிலைகளைப் பெறலாம். தரவைச் செயலாக்குவதையும் கோப்புக்கு ஏற்றுமதி செய்வதையும் உங்கள் நிரல் கையாளும்.
