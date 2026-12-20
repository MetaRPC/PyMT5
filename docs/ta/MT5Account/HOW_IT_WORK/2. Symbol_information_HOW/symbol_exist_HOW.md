## symbol_exist — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_exist()`-ஐப் பயன்படுத்தி, **terminal-இல் ஒரு trading symbol இருக்கிறதா என்பதைச் சரிபார்ப்பது** என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

Subscribe செய்வதற்கு முன், trading செய்வதற்கு முன் அல்லது symbol parameters-ஐ ஏற்றுவதற்கு முன், உள்ளீட்டுத் தரவை அடிப்படையாகச் சரிபார்க்க இந்த method பயன்படுகிறது.

இது ஒரே ஒரு கேள்விக்குப் பதிலளிக்கிறது:

> *இந்தப் பெயரில் உள்ள symbol-ஐ terminal அறிந்திருக்கிறதா?*

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; எனவே `await` உடன் அழைக்க வேண்டும்
* `symbol` — symbol-இன் பெயர் string வடிவில் (எ.கா., `"EURUSD"`)
* `deadline` மற்றும் `cancellation_event` செயல்படும் நேரத்தைக் கட்டுப்படுத்தும்
* symbol இருக்கிறதா என்பது குறித்த தகவல்களைக் கொண்ட object-ஐ method திருப்பித் தரும்

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — பல symbols-ஐச் சரிபார்த்தல்

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results
```

இந்த எடுத்துக்காட்டில், `symbol_exist()` பயன்படுத்தி symbols பட்டியலில் உள்ள ஒவ்வொன்றும் வரிசையாகச் சரிபார்க்கப்படுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Symbols பட்டியலில் ஒவ்வொன்றாகச் செல்லுதல்

```python
for symbol in symbols:
```

இந்த function, ஒவ்வொரு string-உம் ஒரு trading symbol பெயராக உள்ள பட்டியலில் வரிசையாகச் செல்கிறது.

ஒவ்வொரு symbol-க்கும் தனித்தனியாக, **வரிசைப்படி** சரிபார்ப்பு நடக்கும்.

---

### 2️⃣ Symbol இருக்கிறதா எனச் சரிபார்த்தல்

```python
data = await account.symbol_exist(symbol=symbol)
```

இந்த நிலையில் asynchronous request அனுப்பப்படுகிறது.

* symbol பெயர் method-க்கு வழங்கப்படுகிறது
* அந்த symbol-ஐ terminal அறிந்திருக்கிறதா எனச் சரிபார்க்கிறது
* முடிவு response object-ஆகத் திரும்புகிறது

வர்த்தகக் குறியீடு இல்லையென்றால், பதிலில் அதற்கான மதிப்பு கிடைக்கும். இந்தக் காரணத்துக்காகச் செயல்முறை exception எழுப்பாது.

---

### 3️⃣ சரிபார்ப்பு முடிவைப் பெறுதல்

```python
results[symbol] = data.exists
```

response object-இல் `exists` field இருக்கும்.

* `True` — symbol உள்ளது
* `False` — symbol கிடைக்கவில்லை

கூடுதல் symbol தகவல்களைச் சேர்க்காமல், இந்த முடிவு மட்டும் dictionary-யில் சேமிக்கப்படுகிறது.

---

### 4️⃣ முடிவுகளைச் செயலாக்குதல்

```python
for symbol, exists in results.items():
```

அனைத்து சரிபார்ப்புகளும் முடிந்த பிறகு, முடிவுகள் தனியாகச் செயலாக்கப்படுகின்றன.

இதனால்:

* முதலில் தரவைச் சேகரிக்கலாம்
* அதன் பிறகு முடிவெடுக்கலாம் அல்லது தகவலைக் காட்டலாம்

---

### 5️⃣ தகவலைக் காட்டுதல்

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'exists' if exists else 'not found'}")
```

இங்கு வழக்கமான application logic பயன்படுத்தப்படுகிறது:

* எளிதில் புரியும் status உருவாக்கப்படுகிறது
* symbol பெயரும் சரிபார்ப்பு முடிவும் காட்டப்படுகின்றன

இந்த code சரிபார்ப்பை பாதிக்காது; வசதிக்காக மட்டுமே உள்ளது.

---

## சுருக்கம்

இந்த எடுத்துக்காட்டில், symbol பெயர்கள் சரியானவையா என்பதை எளிதாகச் சரிபார்க்க `symbol_exist()` பயன்படுகிறது.

ஒவ்வொரு symbol-க்கும் method தனியாக அழைக்கப்பட்டு, அது இருக்கிறதா என்ற தகவலைத் தருகிறது. முடிவுகளைச் செயலாக்கும் logic முழுவதும் அழைக்கும் code-இன் பக்கத்திலேயே இருக்கும்.
