# Rask tilkobling til MT5-klynge (`quick_connect`)

> **Sugar-metode:** enkleste måte å koble til MT5-serveren på, med klyngenavn.

**API-informasjon:**

* **Metode:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Returverdi:** `None` (kaster unntak ved feil)
* **Lag:** høyt (MT5Sugar)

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

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `cluster_name` | `str` | Ja | - | Identifikator for MT5-klyngen (f.eks. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Nei | `30` | Sekunder å vente til terminalen er klar |
| `**kwargs` | - | Nei | - | Reservert for tilkoblingsvalg i senere versjoner |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `None` | Returnerer ingenting ved suksess, kaster unntak ved feil |

**Kaster:**

- `RuntimeError` hvis påloggingsopplysningene ikke er tilgjengelige i MT5Account
- `Exception` hvis tilkoblingen til klyngen feiler

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Kobler til MT5-serveren med klyngenavn
- Bruker påloggingsopplysningene fra MT5Account
- Validerer tilkoblingen mot terminalen
- Venter opptil 30 sekunder til terminalen er klar
- Oppdaterer økt-GUID fra serveren

**Viktig oppførsel:**

- Enkleste tilkoblingsmetode (bare klyngenavn)
- Bruker connect_by_server_name internt
- Blokkerer til terminalen er klar, eller til tidsavbruddet
- Passer godt når du kobler til på nytt eller bytter konto

---

## ⚡ Under panseret

```
MT5Sugar.quick_connect()
    ↓ validates credentials
    ↓ calls
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ waits for terminal ready (30s timeout)
    ↓ updates session GUID
```

**Kallkjede:**

1. Sugar henter den underliggende MT5Account
2. Sjekker at attributtene user og password finnes
3. Kaller Account.connect_by_server_name() med klyngenavn
4. Account sender en ConnectEx gRPC-forespørsel til terminalen
5. Terminalen validerer påloggingsopplysningene og kobler til
6. Venter på terminal_is_alive med 30 sekunders tidsavbrudd
7. Oppdaterer økt-GUID fra serversvaret
8. Returnerer ved suksess, eller kaster unntak

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Når du bruker den

**Bruk `quick_connect()` når:**

- du kobler til MT5-serveren for første gang
- du kobler til på nytt etter frakobling
- du bytter mellom demo- og live-klynger
- du vil ha en enkel tilkobling uten komplisert oppsett

**Ikke bruk den når:**

- du trenger egne tilkoblingsparametere
- du ikke kjenner klyngenavnet
- du vil ha en tilkobling som ikke blokkerer

---

## 🔗 Eksempler

### Eksempel 1: enkel tilkobling

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Opprett konto med påloggingsopplysninger
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Koble til FxPro-demoklyngen
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Tilkoblingen lyktes")

    # Sjekk tilkoblingen
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```

### Eksempel 2: tilkobling med eget tidsavbrudd

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Gi terminalen opptil 60 sekunder på å bli klar
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Tilkoblet")
```

### Eksempel 3: koble til på nytt ved feil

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
            print(f"Tilkoblingsforsøk {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Tilkoblingen lyktes")
            break

        except Exception as e:
            print(f"Forsøk {attempt} feilet: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 sekunder
                print(f"Prøver igjen om {wait_time} sekunder...")
                await asyncio.sleep(wait_time)
            else:
                print("Alle tilkoblingsforsøk feilet")
                raise

    # Bekreft tilkoblingen
    if await sugar.ping():
        print("Serveren svarer")
```

---

## Vanlige feil

**Feil 1: feil klyngenavn**
```python
# FEIL: klyngenavnet finnes ikke, eller det er en skrivefeil
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # feil bindestrek
except Exception as e:
    print(e)  # tilkoblingen feilet
```

**Løsning:** bruk nøyaktig klyngenavn fra broker
```python
# Hent klyngenavnet fra brokerens dokumentasjon
await sugar.quick_connect("FxPro-MT5 Demo")  # riktig
```

**Feil 2: påloggingsopplysninger er ikke satt**
```python
# FEIL: MT5Account er opprettet uten påloggingsopplysninger
account = MT5Account(id_=uuid4())  # ingen user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Løsning:** bruk alltid create() med påloggingsopplysninger
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Feil 3: tilkoblingsfeil håndteres ikke**

```python
# Ingen feilhåndtering
await sugar.quick_connect("FxPro-MT5 Demo")
# Hvis det feiler, krasjer programmet
```

**Løsning:** pakk inn i try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Tilkoblet")
except Exception as e:
    print(f"Tilkoblingen feilet: {e}")
    # Håndter feilen kontrollert
```

---

## Tips

**Tips 1: lagre klyngenavnet i konfigurasjonen**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Tips 2: bekreft tilkoblingen etterpå**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Sjekk både kanal og server
assert sugar.is_connected(), "Kanalen er ikke tilkoblet"
assert await sugar.ping(), "Serveren svarer ikke"

print("Fullt tilkoblet og bekreftet")
```

**Tips 3: bytt mellom demo og live**
```python
# Koble til demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Handler på DEMO")

# Senere: bytt til live (hvis du bruker en annen konto)
# Merk: du må opprette en ny MT5Account med live-påloggingsopplysninger
# quick_connect() bruker de eksisterende påloggingsopplysningene
```

**Tips 4: bruk kontekst for automatisk opprydding**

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

        # Gjør handelsoperasjoner
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Rydd opp om nødvendig
        print("Økten er avsluttet")
```

---

## 📚 Se også

- [is_connected](is_connected.md) — sjekk kanalstatus
- [ping](ping.md) — test om serveren svarer
