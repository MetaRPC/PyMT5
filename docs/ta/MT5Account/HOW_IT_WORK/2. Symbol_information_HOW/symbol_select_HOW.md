## symbol_select — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_select()` மூலம் **Market Watch பட்டியலை நிர்வகிப்பது** — symbols-ஐச் சேர்ப்பதும் நீக்குவதும் — என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

முன்கூட்டியே கொடுக்கப்பட்ட பட்டியலில் இல்லாத எல்லா symbols-ஐயும் Market Watch-இலிருந்து அகற்றும் நடைமுறைப் பணியை இது செய்கிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* `symbol` — trading symbol-இன் பெயர்
* `select=True` என்றால் symbol Market Watch-இல் சேர்க்கப்படும்
* `select=False` என்றால் symbol Market Watch-இலிருந்து நீக்கப்படும்
* செயல்பாட்டின் முடிவை method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Market Watch-ஐ சுத்தம் செய்தல்

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"நீக்கப்பட்டது: {symbol}")

    print(f"Market Watch-இலிருந்து {len(removed)} symbols நீக்கப்பட்டன")
    return removed
```

காட்டப்படும் symbols பட்டியலை நிர்வகிக்க `symbol_select()`-ஐ நடைமுறையில் எப்படிப் பயன்படுத்தலாம் என்பதை இந்த எடுத்துக்காட்டு காட்டுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ தேர்ந்தெடுக்கப்பட்ட Symbols எண்ணிக்கையைப் பெறுதல்

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

இந்த நிலையில்:

* Market Watch-இல் உள்ள symbols எண்ணிக்கை கோரப்படுகிறது
* இந்த மதிப்பு சுழற்சியின் எல்லையாகப் பயன்படுகிறது

---

### 2️⃣ Index மூலம் Symbols-இல் சுழலுதல்

```python
for i in range(total):
```

தற்போது Market Watch-இல் சேர்க்கப்பட்டுள்ள எல்லா symbols-இலும் code வரிசையாகச் செல்கிறது.

---

### 3️⃣ Symbol பெயரைப் பெறுதல்

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

இந்த நிலையில்:

* index மூலம் symbol பெயர் பெறப்படுகிறது
* அதை நீக்க வேண்டுமா என முடிவெடுக்க அந்தப் பெயர் பயன்படுத்தப்படுகிறது

---

### 4️⃣ Market Watch-இலிருந்து Symbol-ஐ நீக்குதல்

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

`keep_symbols` பட்டியலில் symbol இல்லாவிட்டால்:

* `select=False` உடன் `symbol_select()` அழைக்கப்படுகிறது
* Market Watch-இலிருந்து symbol-ஐ நீக்க terminal-க்கு command அனுப்பப்படுகிறது

---

### 5️⃣ செயல்பாட்டின் முடிவைச் சரிபார்த்தல்

```python
if data.success:
```

`success` flag கொண்ட object-ஐ method திருப்பித் தருகிறது:

* `True` — செயல்பாடு வெற்றிகரமாக முடிந்தது
* `False` — செயல்பாடு நிறைவேறவில்லை

முடிவை எப்படிப் புரிந்துகொள்வது என்பதை user code தீர்மானிக்கிறது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`symbol_select()`**:

* Market Watch-இல் symbol-ஐச் சேர்க்கிறது அல்லது நீக்குகிறது
* ஒரு குறிப்பிட்ட செயல்பாட்டைச் செய்கிறது
* செயல்பாட்டின் முடிவைத் திருப்பித் தருகிறது

**`cleanup_market_watch()`**:

* எந்த symbols-ஐ வைத்திருக்க வேண்டும் எனத் தீர்மானிக்கிறது
* பட்டியலில் சுழல்வதை நிர்வகிக்கிறது
* எவற்றை நீக்க வேண்டும் என முடிவெடுக்கிறது
* முடிவுகளைத் தொகுக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, குறைந்தநிலை API மூலம் state-ஐ நிர்வகிக்கும் முறையைக் காட்டுகிறது:

> **தற்போதைய நிலையைப் பெறுதல் → முடிவெடுத்தல் → நிலையை மாற்றுதல் → முடிவைச் சரிபார்த்தல்**

ஒரு வர்த்தகக் குறியீட்டைச் சேர்க்கவும் நீக்கவும் `symbol_select()` உதவுகிறது. Market Watch பட்டியலில் எந்தக் குறியீடுகள் இருக்க வேண்டும் என்பதை உங்கள் நிரல் தீர்மானிக்கும்.
