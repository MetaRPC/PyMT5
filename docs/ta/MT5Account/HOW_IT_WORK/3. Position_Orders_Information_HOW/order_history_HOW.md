## order_history — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `order_history()` மூலம் **குறிப்பிட்ட காலப்பகுதிக்கான வரலாற்று trading தரவைப் பெற்று**, client பக்கத்தில் **தனிப்பயன் trade பகுப்பாய்வு** செய்வது என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

இந்த எடுத்துக்காட்டில், method-இலிருந்து பெறப்படும் raw தரவைக் கொண்டு பின்வருவன கணக்கிடப்படுகின்றன:

* லாபம் தந்த trades எண்ணிக்கை
* இழப்பு தந்த trades எண்ணிக்கை
* வெற்றி விகிதம்
* மொத்த லாபம் மற்றும் இழப்பு

பகுப்பாய்வு logic அனைத்தும் user code-இல் செயல்படுத்தப்படுகிறது.

---

## செயல்முறையின் கையொப்பம்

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

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* `from_dt` / `to_dt` வரலாற்றைப் பெற வேண்டிய கால வரம்பை நிர்ணயிக்கின்றன
* `items_per_page=0` pagination-ஐ முடக்கி, எல்லாத் தரவையும் ஒரே முறையில் திருப்புகிறது
* எந்தப் பகுப்பாய்வும் செய்யாமல் வரலாற்றுப் பதிவுகளை method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — லாபம் தந்த மற்றும் இழப்பு தந்த Trades-ஐப் பகுப்பாய்வு செய்தல்

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """லாபம் தந்த மற்றும் இழப்பு தந்த trades-ஐப் பகுப்பாய்வு செய்கிறது"""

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

    print("Trading புள்ளிவிவரங்கள்:")
    print(f"  மொத்த trades: {total_trades}")
    print(f"  லாபம் தந்தவை: {wins} ({win_rate:.1f}%)")
    print(f"  இழப்பு தந்தவை: {losses}")
    print(f"  லாபம்: ${total_win_profit:.2f}")
    print(f"  இழப்பு: ${total_loss_profit:.2f}")
    print(f"  நிகர லாபம்: ${result['net_profit']:+.2f}")

    return result
```

கிடைக்கும் raw வரலாற்றுத் தரவின் அடிப்படையில், user code-இல் முழுமையான பகுப்பாய்வு workflow-ஐ இந்த எடுத்துக்காட்டு காட்டுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ order_history Method-ஐ அழைத்தல்

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* குறிப்பிட்ட கால வரம்பிலுள்ள எல்லா வரலாற்றுப் பதிவுகளையும் server திருப்புகிறது
* filtering, aggregation அல்லது வகைப்படுத்தல் எதுவும் செய்யப்படுவதில்லை

கிடைக்கும் முடிவு **raw வரலாற்று trading தரவு** ஆகும்.

---

### 2️⃣ எண்ணிகளையும் திரட்டிகளையும் தொடங்குதல்

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

இந்த variables user logic-இன் பகுதிகள்:

* API வெற்றி அல்லது இழப்பு புள்ளிவிவரங்களைக் கண்காணிப்பதில்லை
* எண்ணிகள் அனைத்தும் கைமுறையாகத் தொடங்கப்படுகின்றன

---

### 3️⃣ வரலாற்றுப் பதிவுகளில் சுழலுதல்

```python
for item in data.history_data:
```

`history_data` என்பது வரலாற்றுப் பதிவுகளின் பட்டியல்.

ஒவ்வொரு பதிவும் ஓர் ஆர்டர், நிறைவேறிய பரிவர்த்தனை போன்ற வெவ்வேறு தரவு வகையைக் குறிக்கலாம். எந்தப் பதிவுகளைப் பயன்படுத்துவது என்பதை உங்கள் நிரல் தீர்மானிக்கும்.

---

### 4️⃣ செயல்படுத்தப்பட்ட Deals-ஐ மட்டும் தேர்ந்தெடுத்தல்

```python
if item.history_deal:
```

இந்த எடுத்துக்காட்டில்:

* செயல்படுத்தப்பட்ட deals மட்டும் பகுப்பாய்வு செய்யப்படுகின்றன
* deal இல்லாத பதிவுகள் தவிர்க்கப்படுகின்றன

இந்த filtering விதி முழுவதும் user code-ஆல் தீர்மானிக்கப்படுகிறது.

---

### 5️⃣ Profit அடிப்படையில் Trades-ஐ வகைப்படுத்துதல்

```python
profit = item.history_deal.profit
```

பிறகு profit மதிப்பு வகைப்படுத்தப்படுகிறது:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

எது வெற்றி அல்லது இழப்பு என API வரையறுப்பதில்லை.

---

### 6️⃣ இறுதிப் புள்ளிவிவரங்களைக் கணக்கிடுதல்

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

விளிம்பு நிலைகளைக் கையாளுதல் உட்பட புள்ளிவிவரக் கணக்கீடுகள் அனைத்தும் user code-இல் செய்யப்படுகின்றன.

---

### 7️⃣ முடிவு Object-ஐ உருவாக்குதல்

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

இறுதிப் பகுப்பாய்வு முடிவு client பக்கத்தில் உருவாக்கப்படும் மதிப்பு.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`order_history()`**:

* வரலாற்று trading பதிவுகளைப் பெறுகிறது
* கால வரம்பின் அடிப்படையில் filter செய்கிறது
* sorting மற்றும் pagination-ஐ ஆதரிக்கிறது
* தரவைப் பகுப்பாய்வு செய்யவோ ஒருங்கிணைக்கவோாது

**பயனர் code**:

* செயலாக்க வேண்டிய பதிவுகளைத் தேர்ந்தெடுக்கிறது
* வெற்றி/இழப்பு விதியை வரையறுக்கிறது
* புள்ளிவிவரங்களைக் கணக்கிடுகிறது
* பகுப்பாய்வு முடிவை உருவாக்குகிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, வரலாற்றுத் தரவுடன் பணிபுரியும் வழக்கமான முறையைக் காட்டுகிறது:

> **raw வரலாற்றைப் பெறுதல் → பதிவுகளைத் தேர்ந்தெடுத்தல் → முடிவுகளைப் பகுப்பாய்வு செய்தல் → புள்ளிவிவரங்களை உருவாக்குதல்**

`order_history()` வரலாற்றுத் தரவை அணுக உதவுகிறது; பகுப்பாய்வு மற்றும் முடிவெடுக்கும் logic அனைத்தும் user code-இல் இருக்கும்.
