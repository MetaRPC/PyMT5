## market_book_add / market_book_get / market_book_release — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

Depth of Market (DOM)-உடன் பணிபுரியும் **முழுச் செயல்முறையையும்** இந்த எடுத்துக்காட்டு காட்டுகிறது:

1. ஒரு symbol-க்கான DOM-இல் subscribe செய்தல்
2. தற்போதைய order book நிலையை இடைவெளிவிட்டு பெறுதல்
3. order நிலைகளைக் காட்டுதல்
4. subscription-ஐச் சரியாக முடித்தல்

இங்கு DOM என்பது காலப்போக்கில் புதுப்பிக்கப்படும் **நேரடி market நிலை**. குறைந்தநிலை method-கள் தரவு மூலமாகவும் கட்டுப்பாட்டுச் செயல்பாடுகளாகவும் பயன்படுகின்றன.

---

## பயன்படுத்தப்படும் செயல்முறைகள்

இந்த எடுத்துக்காட்டில் மூன்று குறைந்தநிலை method-கள் பயன்படுத்தப்படுகின்றன:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

அவற்றின் பங்குகள்:

* `market_book_add` — DOM-ஐத் திறந்து subscription-ஐப் பதிவு செய்கிறது
* `market_book_get` — தற்போதைய order book snapshot-ஐத் திருப்புகிறது
* `market_book_release` — DOM-ஐ மூடி resources-ஐ விடுவிக்கிறது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — DOM-இல் Subscribe செய்து கண்காணித்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """குறிப்பிட்ட காலத்திற்கு DOM-இல் subscribe செய்து கண்காணிக்கிறது"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. DOM-இல் subscribe செய்தல்
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[தோல்வி] {symbol} DOM-இல் subscribe செய்ய முடியவில்லை")
            return

        print(f"[சந்தா தொடங்கியது] {symbol} DOM-ஐ {duration} விநாடிகள் கண்காணிக்கிறது\n")

        start_time = asyncio.get_event_loop().time()

        # 2. DOM snapshot-ஐ இடைவெளிவிட்டு வாசித்தல்
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # திரையைத் துடைத்தல்

            print(f"=== {symbol} சந்தை ஆழம் ===")
            print(f"மொத்த நிலைகள்: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. DOM-இலிருந்து unsubscribe செய்தல்
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} DOM கண்காணிப்பு நிறுத்தப்பட்டது")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ DOM-இல் Subscribe செய்தல்

```python
result = await account.market_book_add(symbol)
```

இந்த நிலையில்:

* terminal அந்த symbol-க்கான order book-ஐத் திறக்கிறது
* server DOM நிலையைப் பராமரிக்கத் தொடங்குகிறது
* செயல்பாடு வெற்றியடைந்ததைக் காட்டும் flag திரும்புகிறது

இந்தப் படி இல்லாமல் `market_book_get` வேலை செய்யாது.

---

### 2️⃣ கண்காணிப்பு Loop

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

இந்த loop:

* குறிப்பிட்ட நேரம் வரை இயங்கும்
* தற்போதைய DOM நிலையைத் தொடர்ந்து கோரும்
* வரலாற்றைச் சேமிக்காது; தற்போதைய snapshot-ஐ மட்டும் வைத்திருக்கும்

---

### 3️⃣ தற்போதைய Order Book நிலையைப் பெறுதல்

```python
dom_data = await account.market_book_get(symbol)
```

இந்த method பின்வருவனவற்றைத் திருப்புகிறது:

* order நிலைகளின் பட்டியல்
* ஒவ்வொரு நிலையிலும் price, volume, type இருக்கும்

இது **தற்போதைய நேரத்திலுள்ள market நிலையின் snapshot** ஆகும்.

---

### 4️⃣ நிலைகளைக் காட்டுதல்

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

பயனர் code:

* எத்தனை நிலைகளைக் காட்டுவது எனத் தேர்ந்தெடுக்கிறது
* order வகையை (BUY / SELL) விளக்குகிறது
* output-ஐ வடிவமைக்கிறது

காட்சிப்படுத்தலில் API பங்கேற்காது.

---

### 5️⃣ Subscription-ஐ முடித்தல்

```python
await account.market_book_release(symbol)
```

கவனிக்க:

* DOM-ஐத் தெளிவாக மூட வேண்டும்
* இதனால் server மற்றும் terminal-இல் உள்ள resources விடுவிக்கப்படும்
* இதைச் செய்யாவிட்டால் subscription செயலில் இருக்கும்

---

## கீழ்நிலைச் செயல்முறைகளின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`market_book_add`**:

* DOM-ஐத் திறக்கிறது
* subscription-ஐப் பதிவு செய்கிறது

**`market_book_get`**:

* தற்போதைய order book snapshot-ஐத் திருப்புகிறது
* data stream-ஐ வழங்குவதில்லை

**`market_book_release`**:

* DOM-ஐ மூடுகிறது
* resources-ஐ விடுவிக்கிறது

**பயனர் code**:

* எவ்வளவு இடைவெளியில் poll செய்வது என முடிவுசெய்கிறது
* தரவை வடிவமைக்கிறது
* market-ஐ எவ்வளவு நேரம் கண்காணிப்பது எனத் தீர்மானிக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, DOM-உடன் பணிபுரியும் வழக்கமான முறையைக் காட்டுகிறது:

> **subscribe செய்தல் → நிலையைத் தொடர்ந்து பெறுதல் → செயலாக்குதல் → சரியாக unsubscribe செய்தல்**

கீழ்நிலைச் செயல்முறைகள் சந்தை ஆழத் தரவுக்கான அணுகலை வழங்குகின்றன. தரவை எப்போது படிப்பது, அதை எப்படிப் பயன்படுத்துவது என்பதை உங்கள் நிரல் தீர்மானிக்கும்.
