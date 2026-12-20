# Kontrollera anslutningsstatus (`is_connected`)

> **Sugar-metod:** Kontrollerar om gRPC-anslutningen till MT5-servern är aktiv.

**API-information:**

* **Metod:** `sugar.is_connected()`
* **Returnerar:** `True` om ansluten, annars `False`
* **Lager:** HÖG (MT5Sugar)
* **Typ:** Synkron metod (ingen async/await)

---

## Metodsignatur

```python
def is_connected(self) -> bool
```

---

## 🔽 Indataparametrar

Ingen

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `bool` | `True` om gRPC-kanalen är READY eller IDLE, annars `False` |

---

## 🏛️ Grunderna

**Vad den gör:**

- Kontrollerar gRPC-kanalens anslutningstillstånd
- Returnerar True för tillstånden READY eller IDLE
- Returnerar False om kanalen inte är tillgänglig eller är i ett feltillstånd
- Försöker inte ansluta (icke-blockerande kontroll)

**Viktiga beteenden:**

- Synkron metod (inget await behövs)
- Säker att anropa när som helst (fångar undantag)
- Ändrar inte anslutningstillståndet
- Returnerar False vid alla undantag

---

## ⚡ Under huven

```
MT5Sugar.is_connected()
    ↓ använder
MT5Service.get_account()
    ↓ kontrollerar kanaltillstånd
grpc.Channel.get_state(try_to_connect=False)
    ↓ returnerar
ChannelConnectivity enum (READY/IDLE/...)
```

**Anropskedja:**

1. Sugar använder det underliggande MT5Account-objektet från tjänsten
2. Kontrollerar om kontot har attributet channel
3. Anropar channel.get_state() med try_to_connect=False
4. Jämför tillståndet mot READY eller IDLE
5. Returnerar True om ansluten, annars False
6. Fångar alla undantag och returnerar False

**Relaterade filer:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## När du ska använda den

**Använd `is_connected()` när du:**

- Kontrollerar anslutningen före operationer
- Implementerar övervakning av anslutningens hälsa
- Validerar tillståndet före kritiska operationer
- Bygger logik för återanslutningsförsök

**Använd den inte när:**

- Du vill pinga servern (använd `ping()`)
- Du behöver testa serverns faktiska svarsförmåga
- Du vill upprätta en anslutning (använd quick_connect())

---

## 🔗 Exempel

### Exempel 1: Grundläggande anslutningskontroll

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Skapa en MT5Sugar-instans
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Kontrollera anslutningen (inget await behövs - synkron)
if sugar.is_connected():
    print("Ansluten till MT5-servern")
else:
    print("Inte ansluten")

# Utdata:
# Ansluten till MT5-servern
```

### Exempel 2: Villkorliga operationer

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Anslut först
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Kontrollera före operationen
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("Kan inte hämta saldot - inte ansluten")
```

### Exempel 3: Loop för anslutningsövervakning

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

    # Övervaka anslutningen var 10:e sekund
    while True:
        if sugar.is_connected():
            print("Anslutning OK")
        else:
            print("Anslutning förlorad - återansluter...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Vanliga fallgropar

**Fallgrop 1: Förväxla med ping**
```python
# is_connected() kontrollerar bara kanaltillståndet, inte serverns hälsa
if sugar.is_connected():
    # Kanalen är öppen, men servern kanske inte svarar
    pass
```

**Lösning:** Använd ping() för en faktisk kontroll av serverns hälsa
```python
# Kontrollera kanaltillståndet
channel_ok = sugar.is_connected()

# Kontrollera serverns svarsförmåga
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Helt ansluten och svarar")
```

**Fallgrop 2: Använda await (metoden är synkron)**
```python
# ERROR: is_connected() är INTE asynkron
connected = await sugar.is_connected()  # SyntaxError
```

**Lösning:** Anropa utan await
```python
# Korrekt: synkront anrop
connected = sugar.is_connected()
```

**Fallgrop 3: Att anta att False betyder permanent fel**
```python
if not sugar.is_connected():
    print("Anslutningen permanent förlorad")
    # Inte nödvändigtvis sant - kanske bara initierar
```

**Lösning:** Kombinera med logik för återförsök
```python
if not sugar.is_connected():
    print("Inte ansluten - försöker ansluta")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Proffstips

**Tips 1: Snabb förkontroll**
```python
# Kontrollera före kritiska operationer
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Fortsätt med operationerna
balance = await sugar.get_balance()
```

**Tips 2: Använd i en assertion för felsökning**
```python
# Säkerställ anslutning i tester
assert sugar.is_connected(), "Måste vara ansluten före testet"

# Kör testoperationerna
await sugar.buy_market(volume=0.01)
```

**Tips 3: Logga ändringar i anslutningstillståndet**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Anslutning återställd")
        else:
            print("Anslutning förlorad")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Se även

- [ping](ping.md) - Testa serverns svarsförmåga
- [quick_connect](quick_connect.md) - Anslut till MT5-klustret
