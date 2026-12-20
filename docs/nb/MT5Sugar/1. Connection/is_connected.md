# Sjekk tilkoblingsstatus (`is_connected`)

> **Sugar-metode:** sjekker om gRPC-tilkoblingen til MT5-serveren er aktiv.

**API-informasjon:**

* **Metode:** `sugar.is_connected()`
* **Returverdi:** `True` hvis tilkoblet, ellers `False`
* **Lag:** høyt (MT5Sugar)
* **Type:** synkron metode (ingen async/await)

---

## Metodesignatur

```python
def is_connected(self) -> bool
```

---

## 🔽 Inndataparametere

Ingen

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis gRPC-kanalen er READY eller IDLE, ellers `False` |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Sjekker tilkoblingstilstanden til gRPC-kanalen
- Returnerer True for READY eller IDLE
- Returnerer False hvis kanalen ikke er tilgjengelig, eller er i feiltilstand
- Prøver ikke å koble til (sjekken blokkerer ikke)

**Viktig oppførsel:**

- Synkron metode (ingen await)
- Trygg å kalle når som helst (fanger unntak)
- Endrer ikke tilkoblingstilstanden
- Returnerer False ved ethvert unntak

---

## ⚡ Under panseret

```
MT5Sugar.is_connected()
    ↓ accesses
MT5Service.get_account()
    ↓ checks channel state
grpc.Channel.get_state(try_to_connect=False)
    ↓ returns
ChannelConnectivity enum (READY/IDLE/...)
```

**Kallkjede:**

1. Sugar henter den underliggende MT5Account fra service
2. Sjekker om kontoen har attributtet channel
3. Kaller channel.get_state() med try_to_connect=False
4. Sammenligner tilstanden med READY eller IDLE
5. Returnerer True hvis tilkoblet, ellers False
6. Fanger alle unntak og returnerer False

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Når du bruker den

**Bruk `is_connected()` når:**

- du skal sjekke tilkoblingen før operasjoner
- du overvåker tilkoblingens helse
- du skal validere tilstanden før noe kritisk
- du bygger logikk for å prøve tilkoblingen på nytt

**Ikke bruk den når:**

- du vil pinge serveren (bruk `ping()`)
- du må teste om serveren faktisk svarer
- du vil opprette tilkoblingen (bruk `quick_connect()`)

---

## 🔗 Eksempler

### Eksempel 1: enkel tilkoblingssjekk

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Opprett en MT5Sugar-instans
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Sjekk tilkoblingen (ingen await — metoden er synkron)
if sugar.is_connected():
    print("Koblet til MT5-serveren")
else:
    print("Ikke tilkoblet")

# Utdata:
# Koblet til MT5-serveren
```

### Eksempel 2: betingede operasjoner

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Koble til først
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Sjekk før operasjonen
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("Kan ikke hente saldo — ikke tilkoblet")
```

### Eksempel 3: løkke som overvåker tilkoblingen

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

    # Overvåk tilkoblingen hvert 10. sekund
    while True:
        if sugar.is_connected():
            print("Tilkobling OK")
        else:
            print("Tilkoblingen er borte — kobler til på nytt...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Vanlige feil

**Feil 1: forveksling med ping**
```python
# is_connected() sjekker bare kanaltilstanden, ikke om serveren svarer
if sugar.is_connected():
    # Kanalen er åpen, men serveren svarer kanskje ikke
    pass
```

**Løsning:** bruk ping() for en ekte sjekk av om serveren svarer
```python
# Sjekk kanaltilstanden
channel_ok = sugar.is_connected()

# Sjekk om serveren svarer
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Fullt tilkoblet, og serveren svarer")
```

**Feil 2: await på en synkron metode**
```python
# FEIL: is_connected() er IKKE async
connected = await sugar.is_connected()  # SyntaxError
```

**Løsning:** kall uten await
```python
# Riktig: synkront kall
connected = sugar.is_connected()
```

**Feil 3: False tas som varig feil**
```python
if not sugar.is_connected():
    print("Tilkoblingen er borte for godt")
    # Ikke nødvendigvis sant — den kan bare være under oppstart
```

**Løsning:** kombiner med nytt forsøk
```python
if not sugar.is_connected():
    print("Ikke tilkoblet — prøver å koble til")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Tips

**Tips 1: rask sjekk i forkant**
```python
# Sjekk før kritiske operasjoner
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Gå videre med operasjonene
balance = await sugar.get_balance()
```

**Tips 2: bruk assert ved feilsøking**
```python
# Sørg for tilkobling i tester
assert sugar.is_connected(), "Må være tilkoblet før testen"

# Kjør testoperasjonene
await sugar.buy_market(volume=0.01)
```

**Tips 3: logg endringer i tilkoblingstilstand**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Tilkoblingen er tilbake")
        else:
            print("Tilkoblingen er borte")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Se også

- [ping](ping.md) — test om serveren svarer
- [quick_connect](quick_connect.md) — koble til en MT5-klynge
