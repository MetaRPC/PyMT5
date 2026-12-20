# Tjek forbindelsesstatus (`is_connected`)

> **Sugar-metode:** Tjekker, om gRPC-forbindelsen til MT5-serveren er aktiv.

**API-information:**

* **Metode:** `sugar.is_connected()`
* **Returnerer:** `True` hvis forbundet, ellers `False`
* **Lag:** HIGH (MT5Sugar)
* **Type:** Synkron metode (ingen async/await)

---

## Metodesignatur

```python
def is_connected(self) -> bool
```

---

## 🔽 Input-parametre

Ingen

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis gRPC-kanalen er READY eller IDLE, ellers `False` |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Tjekker gRPC-kanalens forbindelsestilstand
- Returnerer True for tilstandene READY eller IDLE
- Returnerer False hvis kanalen er utilgængelig eller i fejltilstand
- Forsøger ikke at oprette forbindelse (ikke-blokerende tjek)

**Vigtige adfærdstræk:**

- Synkron metode (ingen await nødvendig)
- Sikker at kalde når som helst (fanger exceptions)
- Ændrer ikke forbindelsestilstanden
- Returnerer False ved enhver exception

---

## ⚡ Under motorhjelmen

```
MT5Sugar.is_connected()
    ↓ tilgår
MT5Service.get_account()
    ↓ tjekker kanaltilstand
grpc.Channel.get_state(try_to_connect=False)
    ↓ returnerer
ChannelConnectivity enum (READY/IDLE/...)
```

**Kaldekæde:**

1. Sugar tilgår den underliggende MT5Account fra service
2. Tjekker, om kontoen har en channel-attribut
3. Kalder channel.get_state() med try_to_connect=False
4. Sammenligner tilstanden med READY eller IDLE
5. Returnerer True hvis forbundet, ellers False
6. Fanger alle exceptions og returnerer False

**Relaterede filer:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Hvornår bruges den

**Brug `is_connected()` når:**

- Du tjekker forbindelsen før operationer
- Du implementerer overvågning af forbindelsens tilstand
- Du validerer tilstanden før kritiske operationer
- Du bygger logik til genforbindelsesforsøg

**Brug den ikke når:**

- Du vil pinge serveren (brug `ping()`)
- Du skal teste serverens faktiske responsivitet
- Du vil oprette forbindelse (brug quick_connect())

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende forbindelsestjek

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Opret MT5Sugar-instans
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Tjek forbindelse (ingen await nødvendig - synkron)
if sugar.is_connected():
    print("Forbundet til MT5-serveren")
else:
    print("Ikke forbundet")

# Output:
# Forbundet til MT5-serveren
```

### Eksempel 2: Betingede operationer

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Opret forbindelse først
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tjek før operation
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("Kan ikke hente saldo - ikke forbundet")
```

### Eksempel 3: Løkke til forbindelsesovervågning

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

    # Overvåg forbindelsen hvert 10. sekund
    while True:
        if sugar.is_connected():
            print("Forbindelse OK")
        else:
            print("Forbindelse tabt - genopretter...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Almindelige faldgruber

**Faldgrube 1: Forveksling med ping**
```python
# is_connected() tjekker kun kanaltilstand, ikke serverens tilstand
if sugar.is_connected():
    # Kanalen er åben, men serveren svarer måske ikke
    pass
```

**Løsning:** Brug ping() til et faktisk tjek af serverens tilstand
```python
# Tjek kanaltilstand
channel_ok = sugar.is_connected()

# Tjek serverens responsivitet
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Fuldt forbundet og responsiv")
```

**Faldgrube 2: Brug af await (den er synkron)**
```python
# FEJL: is_connected() er IKKE async
connected = await sugar.is_connected()  # SyntaxError
```

**Løsning:** Kald uden await
```python
# Korrekt: synkront kald
connected = sugar.is_connected()
```

**Faldgrube 3: At antage at False betyder permanent fejl**
```python
if not sugar.is_connected():
    print("Forbindelse permanent tabt")
    # Ikke nødvendigvis sandt - initialiserer måske bare
```

**Løsning:** Kombiner med genforsøgslogik
```python
if not sugar.is_connected():
    print("Ikke forbundet - forsøger at oprette forbindelse")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Pro-tips

**Tip 1: Hurtigt forhåndstjek**
```python
# Tjek før kritiske operationer
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Fortsæt med operationer
balance = await sugar.get_balance()
```

**Tip 2: Brug i assertion til debugging**
```python
# Sikr forbindelse i tests
assert sugar.is_connected(), "Must be connected before test"

# Kør testoperationer
await sugar.buy_market(volume=0.01)
```

**Tip 3: Log ændringer i forbindelsestilstand**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Forbindelse genoprettet")
        else:
            print("Forbindelse tabt")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Se også

- [ping](ping.md) - Test serverens responsivitet
- [quick_connect](quick_connect.md) - Opret forbindelse til MT5-cluster
