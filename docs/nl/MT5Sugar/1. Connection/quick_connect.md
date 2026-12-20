# Snel verbinden met het MT5-cluster (`quick_connect`)

> **Sugar-methode:** de eenvoudigste manier om via clusternaam verbinding te maken met de MT5-server.

**API-informatie:**

* **Methode:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Geeft terug:** niets (gooit een exception bij mislukking)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Invoerparameters

| Parameter | Type | Verplicht | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Ja | - | MT5-clusteridentificatie (bijv. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Nee | `30` | Seconden om te wachten tot de terminal gereed is |
| `**kwargs` | - | Nee | - | Gereserveerd voor voorwaarts-compatibele verbindingsopties |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `None` | Geeft bij succes niets terug, gooit een exception bij mislukking |

**Gooit:**

- `RuntimeError` als de credentials niet toegankelijk zijn in MT5Account
- `Exception` als de verbinding met het cluster mislukt

---

## 🏛️ Essentie

**Wat het doet:**

- Maakt verbinding met de MT5-server via de clusternaam
- Gebruikt credentials uit MT5Account
- Valideert de verbinding met de terminal
- Wacht tot 30 seconden tot de terminal gereed is
- Werkt de sessie-GUID bij vanuit de server

**Belangrijkste gedrag:**

- Eenvoudigste verbindingsmethode (alleen clusternaam)
- Gebruikt intern connect_by_server_name
- Blokkeert tot de terminal gereed is of de time-out verstrijkt
- Perfect voor opnieuw verbinden of wisselen van account

---

## ⚡ Onder de motorkap

```
MT5Sugar.quick_connect()
    ↓ valideert de credentials
    ↓ roept aan
MT5Account.connect_by_server_name()
    ↓ gRPC-protobuf
AccountHelperService.ConnectEx()
    ↓ MT5-terminal
    ↓ wacht tot de terminal gereed is (time-out van 30 s)
    ↓ werkt de sessie-GUID bij
```

**Aanroepketen:**

1. Sugar benadert de onderliggende MT5Account
2. Valideert dat de attributen user en password bestaan
3. Roept Account.connect_by_server_name() aan met de clusternaam
4. Het account stuurt een ConnectEx-gRPC-verzoek naar de terminal
5. De terminal valideert de credentials en maakt verbinding
6. Wacht op terminal_is_alive met een time-out van 30 seconden
7. Werkt de sessie-GUID bij vanuit het serverantwoord
8. Geeft terug bij succes of gooit een exception

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Wanneer te gebruiken

**Gebruik `quick_connect()` wanneer:**

- het de eerste verbinding met de MT5-server is
- je opnieuw verbindt na een verbroken verbinding
- je wisselt tussen demo-/live-clusters
- je een eenvoudige verbinding wilt zonder complexe configuratie

**Gebruik het niet wanneer:**

- je aangepaste verbindingsparameters nodig hebt
- je de clusternaam niet kent
- je een niet-blokkerende verbinding wilt

---

## 🔗 Voorbeelden

### Voorbeeld 1: Basisverbinding

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Maak een account aan met credentials
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Maak verbinding met het FxPro-democluster
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Verbinding succesvol tot stand gebracht")

    # Controleer de verbinding
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```

### Voorbeeld 2: Verbinden met een aangepaste time-out

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Sta tot 60 seconden toe totdat de terminal gereed is
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Verbonden")
```

### Voorbeeld 3: Automatisch opnieuw verbinden bij een fout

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
            print(f"Verbindingspoging {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Verbinding succesvol tot stand gebracht")
            break

        except Exception as e:
            print(f"Poging {attempt} mislukt: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 seconden
                print(f"Opnieuw proberen over {wait_time} seconden...")
                await asyncio.sleep(wait_time)
            else:
                print("Alle verbindingspogingen zijn mislukt")
                raise

    # Verifieer de verbinding
    if await sugar.ping():
        print("De server reageert")
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Verkeerde clusternaam**
```python
# ERROR: clusternaam bestaat niet of een typefout
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Verkeerd koppelteken
except Exception as e:
    print(e)  # Verbinding mislukt
```

**Oplossing:** gebruik de exacte clusternaam van de broker
```python
# Haal de clusternaam uit de documentatie van je broker
await sugar.quick_connect("FxPro-MT5 Demo")  # Correct
```

**Valkuil 2: Credentials niet ingesteld**
```python
# ERROR: MT5Account aangemaakt zonder credentials
account = MT5Account(id_=uuid4())  # Geen user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Oplossing:** gebruik altijd create() met credentials
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Valkuil 3: Verbindingsfout niet afhandelen**

```python
# Geen foutafhandeling
await sugar.quick_connect("FxPro-MT5 Demo")
# Als het mislukt, crasht het programma
```

**Oplossing:** verpak in try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Verbonden")
except Exception as e:
    print(f"Verbinding mislukt: {e}")
    # Handel netjes af
```

---

## Pro-tips

**Tip 1: Bewaar de clusternaam in de configuratie**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Tip 2: Verifieer de verbinding na het verbinden**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Controleer zowel het kanaal als de server
assert sugar.is_connected(), "Kanaal niet verbonden"
assert await sugar.ping(), "Server reageert niet"

print("Volledig verbonden en geverifieerd")
```

**Tip 3: Wisselen tussen demo en live**
```python
# Maak verbinding met demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Handelen op DEMO")

# Later: wissel naar live (als je een ander account gebruikt)
# Let op: je moet een nieuwe MT5Account maken met live-credentials
# quick_connect() gebruikt de bestaande credentials
```

**Tip 4: Gebruik een context voor automatische opschoning**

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

        # Voer handelsbewerkingen uit
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Opschonen indien nodig
        print("Sessie beëindigd")
```

---

## 📚 Zie ook

- [is_connected](is_connected.md) - controleer de verbindingsstatus
- [ping](ping.md) - test of de server reageert
