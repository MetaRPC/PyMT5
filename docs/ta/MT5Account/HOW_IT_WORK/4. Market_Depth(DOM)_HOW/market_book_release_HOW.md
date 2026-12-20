## market_book_release — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

ஒரு வர்த்தகக் குறியீட்டின் சந்தை ஆழத் தரவுக்கான (DOM) சந்தாவை நிறுத்த `market_book_release()` பயன்படுத்துங்கள்.

இது தரவைப் பெறவோ market-ஐப் பகுப்பாய்வு செய்யவோ பயன்படுவதில்லை; resource ஆன DOM-இன் lifecycle-ஐ **சரியாக நிர்வகிக்கவே** பயன்படுகிறது.

Order book-உடனான பணி முடிந்தவுடன் இந்த method-ஐ **எப்போதும்** அழைக்க வேண்டும்.

---

## market_book_release ஏன் உள்ளது

DOM என்பது **ஒரு முறை மட்டும் செய்யும் request அல்ல**; அது செயலில் இருக்கும் resource:

* `market_book_add()`-ஐ அழைப்பதன் மூலம் திறக்கப்படுகிறது
* server மற்றும் terminal-ஆல் பராமரிக்கப்படுகிறது
* resources பயன்படுத்துகிறது
* காலப்போக்கில் செயலில் இருக்கும்

பின்வருவதை system-க்கு **வெளிப்படையாகத் தெரிவிக்க** `market_book_release()` தேவை:

> "இந்த order book இனி தேவையில்லை; பயன்படுத்திய resources-ஐ விடுவிக்கலாம்"

இந்த call இல்லாவிட்டால் DOM செயலில் இருப்பதாகவே கருதப்படும்.

---

## செயல்முறையின் கையொப்பம்

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method
* ஏற்கெனவே நிறுவப்பட்ட connection-இல் செயல்படும்
* market data-ஐத் திருப்பித் தராது
* server-உடனான connection-ஐ மூடாது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Context Manager மூலம் உறுதியாக Unsubscribe செய்தல்

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} DOM-இல் subscribe செய்ய முடியவில்லை")

        print(f"[சந்தா தொடங்கியது] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

`market_book_release()`-ஐச் சரியாகப் பயன்படுத்தும் முறையை இந்த எடுத்துக்காட்டு காட்டுகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ DOM-ஐத் திறத்தல்

```python
await account.market_book_add(symbol)
```

DOM செயலில் இருக்கும் நிலைக்கு மாறுகிறது:

* terminal order book-ஐப் பராமரிக்கத் தொடங்குகிறது
* `market_book_get()` மூலம் தரவைப் பெற முடியும்

---

### 2️⃣ Context-க்குள் Order Book-உடன் பணிபுரிதல்

```python
yield
```

இந்த block-இல்:

* DOM திறந்திருப்பது உறுதிசெய்யப்படுகிறது
* அதன் நிலையைப் பாதுகாப்பாகக் கோரலாம்
* user code எந்த முடிவிலும் நிறைவடையலாம்

---

### 3️⃣ தானாக Unsubscribe செய்தல்

```python
await account.market_book_release(symbol)
```

இந்த code **எல்லா நிலையிலும்** செயல்படுத்தப்படும்:

* வழக்கமான exit நேரத்தில்
* `return` ஏற்பட்டாலும்
* exception ஏற்பட்டாலும்

Resource-ஐச் சரியாக விடுவிப்பதற்கான முக்கிய உத்தரவாதம் இது.

---

## market_book_release என்ன செய்கிறது, என்ன செய்யாது

**செய்வது:**

* symbol-க்கான DOM-ஐ மூடுகிறது
* terminal மற்றும் server resources-ஐ விடுவிக்கிறது
* order book subscription-ஐ முடிக்கிறது

**செய்யாதது:**

* connection-ஐ மூடாது
* trading session-ஐ முடிக்காது
* மற்ற symbols-ஐப் பாதிக்காது
* தரவைத் திருப்பித் தராது

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`market_book_release()`**:

* DOM lifecycle-ஐ நிர்வகிக்கிறது
* resource-உடனான செயல்பாட்டை முடிக்கிறது

**பயனர் code**:

* DOM இனி எப்போது தேவையில்லை என முடிவுசெய்கிறது
* release call உறுதியாக நடைபெறுவதை உறுதிசெய்கிறது
* architecture-ஐ வரையறுக்கிறது (`try/finally`, context manager போன்றவை)

---

## சுருக்கம்

`market_book_release()` ஒரு குறிப்பிட்ட நோக்கத்திற்காக உருவாக்கப்பட்டது:

> **order book-உடனான பணியை வெளிப்படையாகவும் பாதுகாப்பாகவும் முடித்தல்**

இது விருப்பத்தேர்வு அல்ல; DOM-உடன் பணிபுரியும் ஒவ்வொரு முறையிலும் **கட்டாயமான படியாக** கருத வேண்டும்.

சரியான பயன்பாட்டு முறை:

> **DOM-ஐத் திறத்தல் → பணிபுரிதல் → resource-ஐ எப்போதும் விடுவித்தல்**
