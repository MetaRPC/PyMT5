## symbol_info_tick — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `symbol_info_tick()` மூலம் symbol-இன் தற்போதைய tick-ஐப் பெற்று, **trading செய்வதற்கு முன் market data-ஐத் தனிப்பயனாகச் சரிபார்ப்பது** என்று இந்த எடுத்துக்காட்டில் பார்க்கலாம்.

Tick என்பது கடைசியாகக் கிடைத்த சந்தைத் தகவல் (Bid, Ask, நேரம் போன்றவை). ஆர்டர் இடுவதற்கு முன் அந்த விலை இன்னும் பொருந்துகிறதா என்று உங்கள் நிரல் சரிபார்க்கலாம். அதற்கான முறையையும் இந்த எடுத்துக்காட்டு காட்டுகிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்க வேண்டும்
* `symbol` — trading symbol-இன் பெயர்
* கடைசியாகத் தெரிந்த tick-ஐக் கொண்ட object-ஐ method திருப்பித் தரும்
* தரவு சரியானதா என்பதை method சரிபார்க்காது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Trading-க்கு முன் Tick-ஐச் சரிபார்த்தல்

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"தவறான விலைகள்: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"தவறான spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick மிகவும் பழையது: {age} விநாடிகள்")
                return False

        print("Tick சரிபார்ப்பு வெற்றிகரமாக முடிந்தது")
        return True

    except Exception as e:
        print(f"சரிபார்ப்பில் error: {e}")
        return False
```

இந்த எடுத்துக்காட்டு, **trading செயல்பாடுகளை அனுப்புவதற்கு முன்** செய்யப்படும் வழக்கமான பாதுகாப்புச் சரிபார்ப்பைக் காட்டுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ கடைசி Tick-ஐப் பெறுதல்

```python
tick = await account.symbol_info_tick(symbol)
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* அந்த symbol-க்குத் தெரிந்த கடைசி tick-ஐ terminal திருப்பித் தருகிறது
* `tick` object-இல் விலைகளும் நேரமும் இருக்கும்

Method தரவை விளக்கம் சேர்க்காமல், கிடைத்தபடியே திருப்பித் தருகிறது.

---

### 2️⃣ Bid மற்றும் Ask விலைகளைச் சரிபார்த்தல்

```python
if tick.bid <= 0 or tick.ask <= 0:
```

விலைகள் செல்லுபடியாக உள்ளனவா எனச் சரிபார்க்கப்படுகிறது:

* `<= 0` மதிப்புகள் செல்லுபடியாகும் quotes இல்லை என்பதைக் குறிக்கும்
* அத்தகைய தரவை trading-க்கு பயன்படுத்த முடியாது

---

### 3️⃣ Spread-ஐச் சரிபார்த்தல்

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

இங்கு விலைகளின் தர்க்கரீதியான சரித்தன்மை சரிபார்க்கப்படுகிறது:

* Ask, Bid-ஐ விட அதிகமாக இருக்க வேண்டும்
* spread நேர்மறையாக இருக்க வேண்டும்

---

### 4️⃣ Tick புதிதானதா எனச் சரிபார்த்தல்

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Tick நேரம் தற்போதைய நேரத்துடன் ஒப்பிடப்படுகிறது:

* `tick.time_utc` — Unix timestamp
* Tick-இன் வயது விநாடிகளில் கணக்கிடப்படுகிறது

---

```python
if age > 10:
```

இந்த எடுத்துக்காட்டில் ஒரு தனிப்பயன் விதி பயன்படுத்தப்படுகிறது:

* 10 விநாடிகளுக்கு மேல் பழைய tick, trading-க்கு ஏற்றதல்ல எனக் கருதப்படுகிறது

இது API விதி அல்ல; application code எடுக்கும் முடிவு.

---

### 5️⃣ சரிபார்ப்பு வெற்றியடைதல்

```python
print("Tick சரிபார்ப்பு வெற்றிகரமாக முடிந்தது")
return True
```

எல்லாச் சரிபார்ப்புகளும் வெற்றியடைந்தால், tick செல்லுபடியாகும் எனக் கருதப்படுகிறது.

---

### 6️⃣ Error-ஐ கையாளுதல்

```python
except Exception:
    return False
```

Tick-ஐப் பெறும்போதோ சரிபார்க்கும்போதோ ஏதேனும் error ஏற்பட்டால் trading அனுமதிக்கப்படாது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`symbol_info_tick()`**:

* கடைசி tick-ஐத் திருப்பித் தருகிறது
* அது சரியானதா எனச் சரிபார்ப்பதில்லை
* தரவு எவ்வளவு புதிது என மதிப்பிடுவதில்லை

**`validate_tick()`**:

* விலைகளைச் சரிபார்க்கிறது
* spread-ஐச் சரிபார்க்கிறது
* tick-இன் வயதைச் சரிபார்க்கிறது
* trading அனுமதிக்கப்படுமா என முடிவு செய்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, குறைந்தநிலை API-யுடன் பணிபுரியும் அடிப்படை முறையைக் காட்டுகிறது:

> **குறைந்தநிலை தரவு → தனிப்பயன் சரிபார்ப்பு → trading முடிவு**

`symbol_info_tick()` raw market data-ஐ வழங்குகிறது; அதை விளக்கி சரிபார்க்கும் logic முழுவதும் user code-இல் இருக்கும்.
