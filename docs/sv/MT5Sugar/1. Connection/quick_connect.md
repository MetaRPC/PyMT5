# Snabbanslut till MT5-klustret (`quick_connect`)

> **Sugar-metod:** Enklaste sättet att ansluta till MT5-servern med klusternamn.

**API-information:**

* **Metod:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Returnerar:** None (väcker ett undantag vid fel)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standardvärde | Beskrivning |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Ja | - | MT5-klustrets identifierare (t.ex. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Nej | `30` | Sekunder att vänta på att terminalen blir redo |
| `**kwargs` | - | Nej | - | Reserverad för framåtkompatibla anslutningsalternativ |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `None` | Returnerar inget vid lyckat resultat, väcker ett undantag vid fel |

**Väcker:**

- `RuntimeError` om inloggningsuppgifterna inte är åtkomliga i MT5Account
- `Exception` om anslutningen till klustret misslyckas

---

## 🏛️ Grunderna

**Vad den gör:**

- Ansluter till MT5-servern med ett klusternamn
- Använder inloggningsuppgifterna från MT5Account
- Validerar anslutningen med terminalen
- Väntar upp till 30 sekunder på att terminalen blir redo
- Uppdaterar sessionens GUID från servern

**Viktiga beteenden:**

- Enklaste anslutningsmetoden (bara klusternamn)
- Använder connect_by_server_name internt
- Blockerar tills terminalen är redo eller tidsgränsen nås
- Perfekt för att återansluta eller byta konto

---

## ⚡ Under huven

```
MT5Sugar.quick_connect()
    ↓ validerar inloggningsuppgifter
    ↓ anropar
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ väntar på att terminalen blir redo (30 s tidsgräns)
    ↓ uppdaterar sessionens GUID
```

**Anropskedja:**

1. Sugar använder det underliggande MT5Account
2. Validerar att attributen user och password finns
3. Anropar Account.connect_by_server_name() med klusternamnet
4. Account skickar en ConnectEx gRPC-begäran till terminalen
5. Terminalen validerar inloggningsuppgifterna och ansluter
6. Väntar på terminal_is_alive med 30 sekunders tidsgräns
7. Uppdaterar sessionens GUID från serverns svar
8. Returnerar vid lyckat resultat eller väcker ett undantag

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## När du ska använda den

**Använd `quick_connect()` när du:**

- Ansluter till MT5-servern första gången
- Återansluter efter en frånkoppling
- Byter mellan demo-/live-kluster
- Vill ha en enkel anslutning utan komplex konfiguration

**Använd den inte när:**

- Du behöver anpassade anslutningsparametrar
- Du inte vet klusternamnet
- Du vill ha en icke-blockerande anslutning

---

## 🔗 Exempel

### Exempel 1: Grundläggande anslutning

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Skapa ett konto med inloggningsuppgifter
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Anslut till FxPro-demoklustret
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Anslutningen lyckades")

    # Kontrollera anslutningen
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```

### Exempel 2: Anslut med en anpassad tidsgräns

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Tillåt upp till 60 sekunder för att terminalen ska bli redo
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Ansluten")
```

### Exempel 3: Automatisk återanslutning vid fel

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
            print(f"Anslutningsförsök {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Anslutningen lyckades")
            break

        except Exception as e:
            print(f"Försök {attempt} misslyckades: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 sekunder
                print(f"Försöker igen om {wait_time} sekunder...")
                await asyncio.sleep(wait_time)
            else:
                print("Alla anslutningsförsök misslyckades")
                raise

    # Verifiera anslutningen
    if await sugar.ping():
        print("Servern svarar")
```

---

## Vanliga fallgropar

**Fallgrop 1: Fel klusternamn**
```python
# ERROR: Klustret finns inte eller så är namnet felstavat
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Fel bindestreck
except Exception as e:
    print(e)  # Anslutningen misslyckades
```

**Lösning:** Använd det exakta klusternamnet från brokern
```python
# Hämta klusternamnet från brokerns dokumentation
await sugar.quick_connect("FxPro-MT5 Demo")  # Korrekt
```

**Fallgrop 2: Inloggningsuppgifter inte angivna**
```python
# ERROR: MT5Account skapat utan inloggningsuppgifter
account = MT5Account(id_=uuid4())  # Ingen user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Lösning:** Använd alltid create() med inloggningsuppgifter
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Fallgrop 3: Att inte hantera anslutningsfel**

```python
# Ingen felhantering
await sugar.quick_connect("FxPro-MT5 Demo")
# Om det misslyckas kraschar programmet
```

**Lösning:** Omslut med try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Ansluten")
except Exception as e:
    print(f"Anslutningen misslyckades: {e}")
    # Hantera det på ett kontrollerat sätt
```

---

## Proffstips

**Tips 1: Spara klusternamnet i konfigurationen**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Tips 2: Verifiera anslutningen efter att du anslutit**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Kontrollera både kanalen och servern
assert sugar.is_connected(), "Kanalen är inte ansluten"
assert await sugar.ping(), "Servern svarar inte"

print("Helt ansluten och verifierad")
```

**Tips 3: Byt mellan demo och live**
```python
# Anslut till demomiljön
await sugar.quick_connect("FxPro-MT5 Demo")
print("Handlar på DEMO")

# Senare: byt till live (om du använder ett annat konto)
# Obs: Du måste skapa ett nytt MT5Account med live-inloggningsuppgifter
# quick_connect() använder de befintliga inloggningsuppgifterna
```

**Tips 4: Använd en kontext för automatisk upprensning**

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

        # Utför handelsoperationer
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Rensa upp vid behov
        print("Sessionen avslutades")
```

---

## 📚 Se även

- [is_connected](is_connected.md) - Kontrollera anslutningsstatus
- [ping](ping.md) - Testa serverns svarsförmåga
