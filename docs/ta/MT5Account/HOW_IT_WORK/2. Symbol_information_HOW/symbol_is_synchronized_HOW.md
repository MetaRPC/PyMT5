## symbol_is_synchronized — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_is_synchronized()` மூலம் symbol பயன்பாட்டுக்குத் தயாராக உள்ளதா என்பதை அறியும் முறையையும், அதன் அடிப்படையில் server-உடனான symbol synchronization-க்காகக் காத்திருப்பது எப்படி என்பதையும் இந்த எடுத்துக்காட்டு காட்டுகிறது.

Symbol synchronization என்றால்:

* terminal அந்த instrument-க்கான தரவை ஏற்றியிருக்கும்
* quotes, sessions, ticks பெறுவதற்கு symbol கிடைக்கும்

Synchronization முடிவதற்கு முன் பல market methods காலியான அல்லது தவறான தரவைத் தரக்கூடும்.

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* `symbol` — trading symbol-இன் பெயர்
* synchronization flag கொண்ட object-ஐ method திருப்பித் தரும்
* method synchronization-ஐத் தொடங்காது; தற்போதைய நிலையை மட்டும் தெரிவிக்கும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Symbol synchronization-க்காகக் காத்திருத்தல்

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} ஏற்கெனவே synchronized ஆக உள்ளது")
        return True

    print(f"{symbol}-ஐத் தேர்ந்தெடுக்கிறது...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{attempt + 1} முயற்சிக்குப் பிறகு {symbol} synchronized ஆனது")
            return True

        print(f"முயற்சி {attempt + 1}/{max_retries}: இன்னும் காத்திருக்கிறது...")

    print(f"{max_retries} முயற்சிகளுக்குப் பிறகும் {symbol}-ஐ synchronized செய்ய முடியவில்லை")
    return False
```

இந்த எடுத்துக்காட்டு பொதுவான முறையைக் காட்டுகிறது: **சரிபார்த்தல் → தொடங்குதல் → காத்திருத்தல் → மீண்டும் சரிபார்த்தல்**.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ தற்போதைய synchronization நிலையைச் சரிபார்த்தல்

```python
result = await account.symbol_is_synchronized(symbol)
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* symbol synchronized ஆக உள்ளதா என server தெரிவிக்கிறது
* முடிவு `result.synchronized` field-இல் கிடைக்கும்

மதிப்பு `True` என்றால் கூடுதல் செயல்பாடு தேவையில்லை.

---

### 2️⃣ Terminal-இல் Symbol-ஐத் தேர்ந்தெடுத்தல்

```python
await account.symbol_select(symbol, True)
```

Symbol இன்னும் synchronized ஆகவில்லை என்றால்:

* அது கட்டாயமாகத் தேர்ந்தெடுக்கப்பட்டு Market Watch-இல் சேர்க்கப்படுகிறது
* இதனால் அந்த symbol-க்கான தரவு ஏற்றம் தொடங்குகிறது

கவனிக்க: synchronization உடனடியாக நடக்காது.

---

### 3️⃣ இடைவெளியுடன் மீண்டும் சரிபார்த்தல்

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

ஒவ்வொரு முறையும் இடைவெளியை அதிகரித்துக் காத்திருக்கிறது:

* முதல் முயற்சி — 0.5 விநாடிக்குப் பிறகு
* அதன் பிறகு காத்திருக்கும் நேரம் படிப்படியாக அதிகரிக்கும்

இதனால் server தரவு ஏற்றத்தை முடிக்க நேரம் கிடைக்கும்.

---

### 4️⃣ காத்திருந்த பிறகு முடிவைச் சரிபார்த்தல்

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

ஒவ்வொரு இடைவேளைக்குப் பிறகும்:

* மீண்டும் சரிபார்க்கப்படுகிறது
* synchronization முடிந்திருந்தால் function `True`-ஐத் திருப்பும்

---

### 5️⃣ Synchronization தோல்வியை கையாளுதல்

```python
print(f"{symbol}-ஐ {max_retries} முயற்சிகளுக்குப் பிறகும் synchronized செய்ய முடியவில்லை")
return False
```

எல்லா முயற்சிகளுக்குப் பிறகும் symbol synchronized ஆகவில்லை என்றால்:

* அது கிடைக்காததாகக் கருதப்படும்
* அதனுடன் தொடர்ந்து பணிபுரியப்படாது

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`symbol_is_synchronized()`**:

* symbol-இன் தற்போதைய synchronization நிலையைத் தெரிவிக்கிறது
* தரவு ஏற்றத்தைத் தொடங்குவதில்லை
* synchronization முடியும் வரை காத்திருப்பதில்லை

**`ensure_symbol_synchronized()`**:

* synchronization இல்லாதபோது என்ன செய்ய வேண்டும் என முடிவெடுக்கிறது
* symbol-ஐத் தேர்ந்தெடுக்கும் செயல்முறையைத் தொடங்குகிறது
* காத்திருத்தலையும் மறுமுயற்சிகளையும் செயல்படுத்துகிறது
* இறுதி முடிவை எடுக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, குறைந்தநிலை API-யில் state-களுடன் பணிபுரியும் வழக்கமான முறையைக் காட்டுகிறது:

> **நிலையைச் சரிபார்த்தல் → செயலைத் தொடங்குதல் → மீண்டும் சரிபார்த்தல் → முடிவெடுத்தல்**

`symbol_is_synchronized()` தற்போதைய ஒத்திசைவு நிலையை மட்டும் தெரிவிக்கிறது. எவ்வளவு நேரம் காத்திருப்பது, எப்போது மீண்டும் சரிபார்ப்பது ஆகியவற்றை உங்கள் நிரல் தீர்மானிக்கும்.
