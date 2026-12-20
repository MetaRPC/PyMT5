# Hurtig forbindelse til MT5-cluster (`quick_connect`)

> **Sugar-metode:** Den nemmeste måde at oprette forbindelse til MT5-serveren på via cluster-navn.

**API-information:**

* **Metode:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Returnerer:** None (kaster en exception ved fejl)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Input-parametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Ja | - | MT5-cluster-identifikator (f.eks. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Nej | `30` | Sekunder at vente på, at terminalen bliver klar |
| `**kwargs` | - | Nej | - | Reserveret til fremadkompatible forbindelsesindstillinger |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `None` | Returnerer intet ved succes, kaster en exception ved fejl |

**Kaster:**

- `RuntimeError` hvis loginoplysninger ikke er tilgængelige i MT5Account
- `Exception` hvis forbindelsen til clusteret fejler

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Opretter forbindelse til MT5-serveren via cluster-navn
- Bruger loginoplysninger fra MT5Account
- Validerer forbindelsen med terminalen
- Venter op til 30 sekunder på, at terminalen er klar
- Opdaterer sessions-GUID fra serveren

**Vigtige adfærdstræk:**

- Den enkleste forbindelsesmetode (kun cluster-navn)
- Bruger connect_by_server_name internt
- Blokerer, indtil terminalen er klar eller timeout
- Perfekt til at genoprette forbindelse eller skifte konto

---

## ⚡ Under motorhjelmen

```
MT5Sugar.quick_connect()
    ↓ validerer loginoplysninger
    ↓ kalder
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ venter på, at terminalen er klar (30s timeout)
    ↓ opdaterer sessions-GUID
```

**Kaldekæde:**

1. Sugar tilgår den underliggende MT5Account
2. Validerer, at attributterne user og password findes
3. Kalder Account.connect_by_server_name() med cluster-navnet
4. Account sender en ConnectEx gRPC-anmodning til terminalen
5. Terminalen validerer loginoplysninger og opretter forbindelse
6. Venter på terminal_is_alive med 30 sekunders timeout
7. Opdaterer sessions-GUID fra serverens svar
8. Returnerer ved succes eller kaster en exception

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Hvornår bruges den

**Brug `quick_connect()` når:**

- Du opretter forbindelse til MT5-serveren første gang
- Du genopretter forbindelse efter en afbrydelse
- Du skifter mellem demo-/live-clustere
- Du vil have en enkel forbindelse uden kompleks opsætning

**Brug den ikke når:**

- Du har brug for brugerdefinerede forbindelsesparametre
- Du ikke kender cluster-navnet
- Du vil have en ikke-blokerende forbindelse

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende forbindelse

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Opret konto med loginoplysninger
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Opret forbindelse til FxPro-democlusteret
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Forbindelse oprettet")

    # Tjek forbindelse
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```

### Eksempel 2: Forbindelse med en brugerdefineret timeout

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Tillad op til 60 sekunder for, at terminalen bliver klar
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Forbundet")
```

### Eksempel 3: Automatisk genforbindelse ved fejl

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
            print(f"Forbindelsesforsøg {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Forbindelse oprettet")
            break

        except Exception as e:
            print(f"Forsøg {attempt} fejlede: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 sekunder
                print(f"Prøver igen om {wait_time} sekunder...")
                await asyncio.sleep(wait_time)
            else:
                print("Alle forbindelsesforsøg fejlede")
                raise

    # Bekræft forbindelse
    if await sugar.ping():
        print("Serveren er responsiv")
```

---

## Almindelige faldgruber

**Faldgrube 1: Forkert cluster-navn**
```python
# FEJL: Cluster-navnet findes ikke eller er en tastefejl
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Forkert bindestreg
except Exception as e:
    print(e)  # Forbindelse fejlede
```

**Løsning:** Brug det nøjagtige cluster-navn fra din broker
```python
# Hent cluster-navnet fra din brokers dokumentation
await sugar.quick_connect("FxPro-MT5 Demo")  # Korrekt
```

**Faldgrube 2: Loginoplysninger ikke angivet**
```python
# FEJL: MT5Account oprettet uden loginoplysninger
account = MT5Account(id_=uuid4())  # Ingen user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Løsning:** Brug altid create() med loginoplysninger
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Faldgrube 3: Ikke at håndtere forbindelsesfejl**

```python
# Ingen fejlhåndtering
await sugar.quick_connect("FxPro-MT5 Demo")
# Hvis det fejler, går programmet ned
```

**Løsning:** Pak ind i try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Forbundet")
except Exception as e:
    print(f"Forbindelse fejlede: {e}")
    # Håndter pænt
```

---

## Pro-tips

**Tip 1: Gem cluster-navnet i config**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Tip 2: Bekræft forbindelsen efter connect**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Bekræft både kanal og server
assert sugar.is_connected(), "Channel not connected"
assert await sugar.ping(), "Server not responding"

print("Fuldt forbundet og bekræftet")
```

**Tip 3: Skift mellem demo og live**
```python
# Opret forbindelse til demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Handler på DEMO")

# Senere: skift til live (hvis du bruger en anden konto)
# Bemærk: Du skal oprette en ny MT5Account med live-loginoplysninger
# quick_connect() bruger eksisterende loginoplysninger
```

**Tip 4: Brug kontekst til automatisk oprydning**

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

        # Udfør handelsoperationer
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Oprydning om nødvendigt
        print("Session afsluttet")
```

---

## 📚 Se også

- [is_connected](is_connected.md) - Tjek forbindelsesstatus
- [ping](ping.md) - Test serverens responsivitet
