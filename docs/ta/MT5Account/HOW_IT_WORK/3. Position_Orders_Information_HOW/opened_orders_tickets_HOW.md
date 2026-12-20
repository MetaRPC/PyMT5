## opened_orders_tickets — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

கீழ்நிலை async செயல்முறையான `opened_orders_tickets()` மூலம் **ticket எண்கள் மூலம் வர்த்தகக் கணக்கின் நிலை மாற்றங்களை எப்படிக் கண்காணிக்கலாம்** என்பதை இந்த எடுத்துக்காட்டு காட்டுகிறது.

விரிவான தகவல்களைத் தரும் `opened_orders()`-இலிருந்து மாறுபட்டு, இந்த method குறைந்த செலவில் மாற்றங்களைக் கண்காணிக்க வடிவமைக்கப்பட்டுள்ளது:

* புதிய orders அல்லது positions தோன்றுதல்
* ஏற்கெனவே உள்ளவை மூடப்படுதல்

பின்னணிக் கண்காணிப்பு மற்றும் மாற்றத்துக்கு ஏற்ப செயல்படும் logic-க்கு இது மிகவும் பயனுள்ளது.

---

## செயல்முறையின் கையொப்பம்

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

முக்கிய அம்சங்கள்:

* இது asynchronous method; `await` உடன் அழைக்கப்படுகிறது
* filtering parameters ஏற்காது
* அடையாள எண்களை (tickets) மட்டும் திருப்பித் தரும்
* orders அல்லது positions பற்றிய விரிவான தகவல்களைக் கொண்டிருக்காது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Ticket-கள் மூலம் மாற்றங்களைக் கண்காணித்தல்

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] புதிய ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] மூடப்பட்ட ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[பிழை] {e}")

        await asyncio.sleep(interval)
```

Trading நிலை மாற்றங்களைக் கண்காணிப்பதற்கான எளிய observation loop-ஐ இந்த எடுத்துக்காட்டு செயல்படுத்துகிறது.

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ முந்தைய நிலையைச் சேமித்தல்

```python
previous_tickets = set()
```

* விரைவாக ஒப்பிட `set` பயன்படுத்தப்படுகிறது
* முந்தைய சுழற்சியில் இருந்த ticket-கள் இதில் சேமிக்கப்படுகின்றன

---

### 2️⃣ தற்போதைய Ticket பட்டியலைப் பெறுதல்

```python
data = await account.opened_orders_tickets()
```

இந்த நிலையில்:

* ஒரு asynchronous request அனுப்பப்படுகிறது
* server பின்வருவனவற்றைத் திருப்பித் தருகிறது:

  * `opened_orders_tickets`
  * `opened_position_tickets`

இவை எண் சார்ந்த அடையாளங்களைக் கொண்ட இரண்டு தனித்த பட்டியல்கள்.

---

### 3️⃣ Orders மற்றும் Positions-ஐ ஒன்றிணைத்தல்

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

இங்கு:

* பட்டியல்கள் ஒன்றிணைக்கப்படுகின்றன
* முடிவு `set`-ஆக மாற்றப்படுகிறது
* account-இன் தற்போதைய ticket நிலை உருவாக்கப்படுகிறது

---

### 4️⃣ நிலைகளை ஒப்பிடுதல்

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

வழக்கமான set செயல்பாடுகள் பயன்படுத்தப்படுகின்றன:

* `new` — கடைசியாகச் சரிபார்த்ததிலிருந்து புதிதாகத் தோன்றிய ticket-கள்
* `closed` — பட்டியலிலிருந்து மறைந்த ticket-கள்

---

### 5️⃣ மாற்றங்களுக்கு எதிர்வினையாற்றுதல்

```python
for ticket in new:
    print(f"[+] புதிய ticket: #{ticket}")
```

எப்படி எதிர்வினையாற்ற வேண்டும் என்பதை user code தானாக முடிவுசெய்கிறது:

* log செய்யலாம்
* UI-ஐப் புதுப்பிக்கலாம்
* வேறு logic-ஐத் தொடங்கலாம்

API method மாற்றங்களுக்கு விளக்கம் அளிப்பதில்லை.

---

### 6️⃣ நிலையைப் புதுப்பித்தல்

```python
previous_tickets = current_tickets
```

அடுத்த loop சுற்றுக்காக தற்போதைய நிலை சேமிக்கப்படுகிறது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`opened_orders_tickets()`**:

* order மற்றும் position அடையாள எண்களை மட்டும் திருப்பித் தருகிறது
* விலைகள், அளவுகள் அல்லது profit-ஐக் கொண்டிருக்காது
* காலப்போக்கில் ஏற்படும் மாற்றங்களைக் கண்காணிப்பதில்லை

**`monitor_tickets()`**:

* polling loop-ஐச் செயல்படுத்துகிறது
* நிலைகளை ஒப்பிடுகிறது
* எது தோன்றியது, எது மறைந்தது எனக் கண்டறிகிறது
* முடிவுகளை எடுக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, **குறைந்த செலவில் நிலை மாற்றங்களைக் கண்காணிக்கும்** முறையைக் காட்டுகிறது:

> **அடையாள எண்களைப் பெறுதல் → நிலைகளை ஒப்பிடுதல் → மாற்றங்களுக்கு எதிர்வினையாற்றுதல்**

`opened_orders_tickets()` மாற்றங்களைக் கண்காணிக்கத் தேவையான குறைந்தபட்சத் தரவை வழங்குகிறது; கண்காணிப்பு மற்றும் விளக்க logic அனைத்தும் user code-இல் செயல்படுத்தப்படுகிறது.
