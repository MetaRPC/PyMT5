# இணைப்பு நிலையைச் சரிபார்த்தல் (`is_connected`)

> gRPC சேனலின் தற்போதைய நிலையைச் சரிபார்க்கிறது. சேவையகத்துக்குக் கோரிக்கை அனுப்புவதில்லை.

**API தகவல்:**

* **முறை:** `sugar.is_connected()`
* **திருப்பும் மதிப்பு:** சேனல் `READY` அல்லது `IDLE` நிலையில் இருந்தால் `True`. பிற நிலைகளில் `False`.
* **அடுக்கு:** மேல்நிலை (MT5Sugar)
* **வகை:** ஒத்திசைவு செயல்முறை (`async` அல்லது `await` தேவையில்லை)

---

## செயல்முறையின் கையொப்பம்

```python
def is_connected(self) -> bool
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

இல்லை

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `bool` | gRPC channel READY அல்லது IDLE நிலையில் இருந்தால் `True`, இல்லையெனில் `False` |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- gRPC சேனலின் நிலையைப் படிக்கிறது
- `READY` அல்லது `IDLE` நிலையில் `True` வழங்குகிறது
- சேனல் கிடைக்காவிட்டாலோ பிழை ஏற்பட்டாலோ `False` வழங்குகிறது
- இது புதிய இணைப்பை ஏற்படுத்த முயலாது. தற்போதைய நிலையை உடனே வழங்கும்

**முக்கிய அம்சங்கள்:**

- நேரடியாக அழைக்கலாம். `await` தேவையில்லை.
- எந்த நேரத்திலும் அழைக்கலாம். exceptions ஏற்பட்டாலும் அவற்றைக் கையாளும்
- இணைப்பு நிலையை மாற்றுவதில்லை
- exception ஏற்பட்டால் `False` திருப்புகிறது

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.is_connected()
    ↓ அணுகுகிறது
MT5Service.get_account()
    ↓ channel நிலையைச் சரிபார்க்கிறது
grpc.Channel.get_state(try_to_connect=False)
    ↓ திருப்புகிறது
ChannelConnectivity enum (READY/IDLE/...)
```

**அழைப்பு வரிசை:**

1. Sugar, service-இலிருந்து அடிப்படை `MT5Account`-ஐ அணுகுகிறது
2. account-இல் `channel` attribute உள்ளதா எனச் சரிபார்க்கிறது
3. `try_to_connect=False` உடன் `channel.get_state()`-ஐ அழைக்கிறது
4. நிலை READY அல்லது IDLE ஆக உள்ளதா என ஒப்பிடுகிறது
5. சேனல் `READY` அல்லது `IDLE` நிலையில் இருந்தால் `True`. பிற நிலைகளில் `False`. திருப்புகிறது
6. exception ஏற்பட்டால் அதைக் கையாண்டு `False` வழங்குகிறது

**தொடர்புடைய கோப்புகள்:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## எப்போது பயன்படுத்துவது?

**`is_connected()` பயன்படுத்த வேண்டிய சூழல்கள்:**

- செயல்பாடுகளுக்கு முன் இணைப்பைச் சரிபார்க்க
- இணைப்பு நிலைக் கண்காணிப்பைச் செயல்படுத்த
- முக்கியமான செயல்பாடுகளுக்கு முன் நிலையைச் சரிபார்க்க
- மீண்டும் எப்போது இணைக்க முயல்வது என்பதைத் தீர்மானிக்க

**பின்வரும் தேவைகளுக்கு இதைப் பயன்படுத்த வேண்டாம்:**

- server-ஐ ping செய்ய `ping()` பயன்படுத்தவும்
- server உண்மையில் பதிலளிக்கிறதா எனச் சோதிக்க
- இணைப்பை ஏற்படுத்த `quick_connect()` பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை இணைப்புச் சரிபார்ப்பு

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# MT5Sugar instance-ஐ உருவாக்குதல்
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# இணைப்பைச் சரிபார்த்தல் (`await` தேவையில்லை; இது synchronous)
if sugar.is_connected():
    print("MT5 சேவையகத்துடன் இணைக்கப்பட்டுள்ளது")
else:
    print("இணைப்பு இல்லை")

# வெளியீடு:
# MT5 சேவையகத்துடன் இணைக்கப்பட்டுள்ளது
```

### எடுத்துக்காட்டு 2: நிபந்தனை அடிப்படையிலான செயல்பாடுகள்

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # முதலில் இணைத்தல்
    await sugar.quick_connect("FxPro-MT5 Demo")

    # செயல்பாட்டுக்கு முன் சரிபார்த்தல்
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"இருப்பு: ${balance}")
    else:
        print("இணைப்பு இல்லாததால் இருப்பைப் பெற முடியவில்லை")
```

### எடுத்துக்காட்டு 3: இணைப்பைக் கண்காணிக்கும் loop

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 10 விநாடிகளுக்கு ஒருமுறை இணைப்பைக் கண்காணித்தல்
    while True:
        if sugar.is_connected():
            print("இணைப்பு சரியாக உள்ளது")
        else:
            print("இணைப்பு துண்டிக்கப்பட்டது; மீண்டும் இணைக்கிறது...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## பொதுவான தவறுகள்

**தவறு 1: ping எனக் கருதுதல்**
```python
# is_connected() channel நிலையை மட்டும் சரிபார்க்கிறது; server செயல்நிலையை அல்ல
if sugar.is_connected():
    # Channel திறந்திருந்தாலும் server பதிலளிக்காமல் இருக்கலாம்
    pass
```

**தீர்வு:** சேவையகம் பதிலளிக்கிறதா என அறிய `ping()` பயன்படுத்துங்கள்.
```python
# சேனலின் நிலையைச் சரிபார்த்தல்
channel_ok = sugar.is_connected()

# சேவையகம் பதிலளிக்கிறதா என்று சரிபார்த்தல்
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("இணைப்பு உள்ளது; server பதிலளிக்கிறது")
```

**தவறு 2: `await` பயன்படுத்துதல் (இது synchronous method)**
```python
# தவறு: is_connected() அழைப்புக்கு await தேவையில்லை.
connected = await sugar.is_connected()  # SyntaxError
```

**தீர்வு:** `await` இல்லாமல் அழைக்கவும்
```python
# சரி: await இல்லாமல் நேரடியாக அழையுங்கள்
connected = sugar.is_connected()
```

**தவறு 3: `False` என்றால் நிரந்தரத் தோல்வி எனக் கருதுதல்**
```python
if not sugar.is_connected():
    print("இணைப்பு நிரந்தரமாகத் துண்டிக்கப்பட்டது")
    # அவ்வாறு இருக்க வேண்டியதில்லை; இணைப்பு தொடங்கிக்கொண்டிருக்கலாம்
```

**தீர்வு:** தற்காலிகத் துண்டிப்புக்குப் பிறகு, உங்கள் நிரலின் மீள்இணைப்பு விதிப்படி மீண்டும் முயலுங்கள்.
```python
if not sugar.is_connected():
    print("இணைப்பு இல்லை; இணைக்க முயற்சிக்கிறது")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: தொடங்கும் முன் விரைவான சரிபார்ப்பு**
```python
# முக்கியமான செயல்பாடுகளுக்கு முன் சரிபார்த்தல்
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# செயல்பாடுகளைத் தொடருதல்
balance = await sugar.get_balance()
```

**குறிப்பு 2: Debugging-க்கு assertion பயன்படுத்துதல்**
```python
# சோதனைகளுக்கு முன் இணைப்பை உறுதிசெய்தல்
assert sugar.is_connected(), "Must be connected before test"

# சோதனைச் செயல்பாடுகளை மேற்கொள்ளுதல்
await sugar.buy_market(volume=0.01)
```

**குறிப்பு 3: இணைப்பு நிலை மாற்றங்களைப் பதிவு செய்தல்**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("இணைப்பு மீண்டும் கிடைத்தது")
        else:
            print("இணைப்பு துண்டிக்கப்பட்டது")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 மேலும் படிக்க

- [ping](ping.md) - server பதிலளிக்கிறதா எனச் சோதித்தல்
- [quick_connect](quick_connect.md) - MT5 cluster-உடன் இணைத்தல்
