# MT5 கிளஸ்டருடன் விரைவாக இணைத்தல் (`quick_connect`)

> கிளஸ்டரின் பெயரைக் கொண்டு MT5 சேவையகத்துடன் இணைகிறது.

**API தகவல்:**

* **முறை:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **திருப்பும் மதிப்பு:** `None`; தோல்வியடைந்தால் exception எழுப்பும்
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா? | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | ஆம் | - | MT5 cluster அடையாளம் (எ.கா., "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | இல்லை | `30` | terminal தயாராகும் வரை காத்திருக்கும் நேரம் (விநாடிகளில்) |
| `**kwargs` | - | இல்லை | - | எதிர்கால இணைப்பு விருப்பங்களுக்காக ஒதுக்கப்பட்டுள்ளது. தற்போதைய செயலாக்கம் இந்த மதிப்புகளைப் பயன்படுத்துவதில்லை. |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `None` | வெற்றியடைந்தால் எதையும் திருப்பாது; தோல்வியடைந்தால் exception எழுப்பும் |

**Exceptions:**

- `MT5Account`-இல் `user` அல்லது `password` பண்பு இல்லாவிட்டால் `RuntimeError` எழும்.
- கிளஸ்டருடனான இணைப்பு தோல்வியடைந்தால் கீழ்நிலை அழைப்பின் exception மேலே அனுப்பப்படும்.

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- cluster பெயரைப் பயன்படுத்தி MT5 server-உடன் இணைகிறது
- MT5Account-இல் உள்ள credentials-ஐப் பயன்படுத்துகிறது
- terminal-உடனான இணைப்பைச் சரிபார்க்கிறது
- terminal தயாராவதற்கான காலக்கெடுவை `timeout_seconds` மூலம் குறிப்பிடுகிறது. இயல்புநிலை 30 விநாடிகள்.
- server வழங்கும் session GUID-ஐப் புதுப்பிக்கிறது

**முக்கிய அம்சங்கள்:**

- cluster பெயர் மட்டும் தேவைப்படும் எளிய இணைப்பு முறை
- உள்ளமைவில் `connect_by_server_name` பயன்படுத்துகிறது
- terminal தயாராகும் வரை அல்லது timeout வரை காத்திருக்கிறது
- அதே `MT5Account` பொருளில் உள்ள உள்நுழைவு விவரங்களைக் கொண்டு மீண்டும் இணைக்கலாம்.

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.quick_connect()
    ↓ credentials-ஐச் சரிபார்க்கிறது
    ↓ அழைக்கிறது
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ terminal தயாராகும் வரை காத்திருக்கிறது (30s timeout)
    ↓ session GUID-ஐப் புதுப்பிக்கிறது
```

**அழைப்பு வரிசை:**

1. Sugar அடிப்படை `MT5Account`-ஐ அணுகுகிறது
2. `user`, `password` attributes உள்ளனவா எனச் சரிபார்க்கிறது
3. cluster பெயருடன் `Account.connect_by_server_name()`-ஐ அழைக்கிறது
4. Account, terminal-க்கு `ConnectEx` gRPC request அனுப்புகிறது
5. Terminal credentials-ஐச் சரிபார்த்து இணைகிறது
6. `timeout_seconds` காலக்கெடுவுடன் terminal தயாராகும் வரை காத்திருக்கும் விருப்பத்தை `connect_by_server_name()`-க்கு வழங்குகிறது.
7. சேவையகப் பதிலில் அமர்வு GUID இருந்தால் அதைப் புதுப்பிக்கிறது
8. வெற்றியடைந்தால் திரும்புகிறது; இல்லையெனில் exception எழுப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:480`

---

## எப்போது பயன்படுத்துவது?

**`quick_connect()` பயன்படுத்த வேண்டிய சூழல்கள்:**

- MT5 server-உடன் முதன்முறையாக இணைக்கும்போது
- இணைப்பு துண்டிக்கப்பட்ட பிறகு மீண்டும் இணைக்கும்போது
- demo/live clusters இடையே மாறும்போது
- சிக்கலான அமைப்புகள் இல்லாமல் இணைக்கும்போது

**பின்வரும் தேவைகளுக்கு இதைப் பயன்படுத்த வேண்டாம்:**

- தனிப்பயன் connection parameters தேவைப்பட்டால்
- cluster பெயர் தெரியாவிட்டால்
- இணைப்பு முடியும் வரை காத்திருக்காமல் செயல்பட வேண்டுமெனில்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை இணைப்பு

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # உள்நுழைவு விவரங்களைக் கொண்டு கணக்குப் பொருளை உருவாக்குதல்
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # FxPro demo cluster-உடன் இணைத்தல்
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("வெற்றிகரமாக இணைக்கப்பட்டது")

    # இணைப்பைச் சரிபார்த்தல்
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"இருப்பு: ${balance}")
```

### எடுத்துக்காட்டு 2: தனிப்பயன் timeout உடன் இணைத்தல்

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # terminal தயாராக 60 விநாடிகள் வரை அனுமதித்தல்
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("இணைக்கப்பட்டுள்ளது")
```

### எடுத்துக்காட்டு 3: தோல்வியடைந்தால் தானாக மீண்டும் இணைத்தல்

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"இணைப்பு முயற்சி {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("வெற்றிகரமாக இணைக்கப்பட்டது")
            break

        except Exception as e:
            print(f"முயற்சி {attempt} தோல்வியடைந்தது: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 விநாடிகள்
                print(f"{wait_time} விநாடிகளில் மீண்டும் முயற்சிக்கிறது...")
                await asyncio.sleep(wait_time)
            else:
                print("எல்லா இணைப்பு முயற்சிகளும் தோல்வியடைந்தன")
                raise

    # இணைப்பை உறுதிசெய்தல்
    if await sugar.ping():
        print("சேவையகம் பதிலளிக்கிறது")
```

---

## பொதுவான தவறுகள்

**தவறு 1: தவறான cluster பெயர்**
```python
# தவறு: கிளஸ்டரின் பெயர் விடுபட்டுள்ளது அல்லது தவறாக எழுதப்பட்டுள்ளது
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # தவறான hyphen
except Exception as e:
    print(e)  # இணைப்பு தோல்வியடைந்தது
```

**தீர்வு:** தரகர் கொடுத்துள்ள கிளஸ்டர் பெயரை அப்படியே பயன்படுத்துங்கள்.
```python
# broker ஆவணங்களிலிருந்து cluster பெயரைப் பெறுதல்
await sugar.quick_connect("FxPro-MT5 Demo")  # சரியானது
```

**தவறு 2: Credentials அமைக்கப்படவில்லை**
```python
# தவறு: உள்நுழைவு விவரங்களின்றி MT5Account உருவாக்கப்பட்டது
account = MT5Account(id_=uuid4())  # user/password இல்லை
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # உள்நுழைவு விவரங்கள் கிடைக்காததால் இணைக்க முடியவில்லை.
```

**தீர்வு:** `create()` மூலம் கணக்கை அமைக்கும்போது உள்நுழைவு எண்ணையும் கடவுச்சொல்லையும் கொடுங்கள்.
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**தவறு 3: இணைப்புத் தோல்வியைக் கையாளாமல் விடுதல்**

```python
# பிழையைக் கையாளும் ஏற்பாடு இல்லை
await sugar.quick_connect("FxPro-MT5 Demo")
# இணைப்பு தோல்வியடைந்தால் நிரல் நின்றுவிடும்
```

**தீர்வு:** `try-except` மூலம் exception-ஐக் கையாளவும்
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("இணைக்கப்பட்டுள்ளது")
except Exception as e:
    print(f"இணைப்பு தோல்வியடைந்தது: {e}")
    # இணைப்புப் பிழையைக் கையாளுதல்
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: cluster பெயரை config-இல் சேமித்தல்**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**குறிப்பு 2: இணைத்த பிறகு சரிபார்த்தல்**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# சேனலின் நிலையையும் சேவையகத்தின் பதிலையும் சரிபார்த்தல்
assert sugar.is_connected(), "Channel இணைக்கப்படவில்லை"
assert await sugar.ping(), "சேவையகம் பதிலளிக்கவில்லை"

print("இணைப்பு உறுதிசெய்யப்பட்டது. சேவையகம் பதிலளிக்கிறது.")
```

**குறிப்பு 3: demo மற்றும் live இடையே மாறுதல்**
```python
# Demo-உடன் இணைத்தல்
await sugar.quick_connect("FxPro-MT5 Demo")
print("சோதனைக் கணக்கில் வர்த்தகம் நடைபெறுகிறது")

# பின்னர்: வேறு account என்றால் live-க்கு மாறுதல்
# குறிப்பு: live credentials உடன் புதிய MT5Account உருவாக்க வேண்டும்
# quick_connect() ஏற்கெனவே உள்ள credentials-ஐப் பயன்படுத்துகிறது
```

**குறிப்பு 4: cleanup தானாக நடைபெற context பயன்படுத்துதல்**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Trading செயல்பாடுகளை மேற்கொள்ளுதல்
        balance = await sugar.get_balance()
        print(f"இருப்பு: ${balance}")

    finally:
        # தேவைப்பட்டால் cleanup செய்தல்
        print("அமர்வு முடிந்தது")
```

---

## 📚 மேலும் படிக்க

- [is_connected](is_connected.md) - இணைப்பு நிலையைச் சரிபார்த்தல்
- [ping](ping.md) - server பதிலளிக்கிறதா எனச் சோதித்தல்
