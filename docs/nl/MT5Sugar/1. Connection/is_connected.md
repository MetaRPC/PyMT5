# De verbindingsstatus controleren (`is_connected`)

> **Sugar-methode:** controleert of de gRPC-verbinding met de MT5-server actief is.

**API-informatie:**

* **Methode:** `sugar.is_connected()`
* **Geeft terug:** `True` als er verbinding is, anders `False`
* **Laag:** HOOG (MT5Sugar)
* **Type:** synchrone methode (geen async/await)

---

## Methodesignatuur

```python
def is_connected(self) -> bool
```

---

## 🔽 Invoerparameters

Geen

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `bool` | `True` als het gRPC-kanaal READY of IDLE is, anders `False` |

---

## 🏛️ Essentie

**Wat het doet:**

- Controleert de connectiviteitsstatus van het gRPC-kanaal
- Geeft True terug bij de status READY of IDLE
- Geeft False terug als het kanaal niet beschikbaar is of zich in een foutstatus bevindt
- Probeert niet te verbinden (niet-blokkerende controle)

**Belangrijkste gedrag:**

- Synchrone methode (geen await nodig)
- Veilig om op elk moment aan te roepen (vangt exceptions op)
- Wijzigt de verbindingsstatus niet
- Geeft False terug bij elke exception

---

## ⚡ Onder de motorkap

```
MT5Sugar.is_connected()
    ↓ benadert
MT5Service.get_account()
    ↓ controleert de kanaalstatus
grpc.Channel.get_state(try_to_connect=False)
    ↓ geeft terug
ChannelConnectivity enum (READY/IDLE/...)
```

**Aanroepketen:**

1. Sugar benadert de onderliggende MT5Account vanuit de service
2. Controleert of het account het attribuut channel heeft
3. Roept channel.get_state() aan met try_to_connect=False
4. Vergelijkt de status met READY of IDLE
5. Geeft True terug als er verbinding is, anders False
6. Vangt alle exceptions op en geeft False terug

**Gerelateerde bestanden:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Wanneer te gebruiken

**Gebruik `is_connected()` wanneer:**

- je de verbinding wilt controleren vóór bewerkingen
- je de gezondheid van de verbinding wilt bewaken
- je de status wilt valideren vóór kritieke bewerkingen
- je logica voor opnieuw verbinden bouwt

**Gebruik het niet wanneer:**

- je de server wilt pingen (gebruik `ping()`)
- je wilt testen of de server daadwerkelijk reageert
- je een verbinding tot stand wilt brengen (gebruik quick_connect())

---

## 🔗 Voorbeelden

### Voorbeeld 1: Basiscontrole van de verbinding

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Maak een MT5Sugar-instantie
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Controleer de verbinding (geen await nodig - synchroon)
if sugar.is_connected():
    print("Verbonden met MT5-server")
else:
    print("Niet verbonden")

# Uitvoer:
# Verbonden met MT5-server
```

### Voorbeeld 2: Voorwaardelijke bewerkingen

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Maak eerst verbinding
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Controleer vóór de bewerking
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("Kan saldo niet ophalen - geen verbinding")
```

### Voorbeeld 3: Lus voor verbindingsbewaking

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

    # Bewaak de verbinding elke 10 seconden
    while True:
        if sugar.is_connected():
            print("Verbinding OK")
        else:
            print("Verbinding verloren - opnieuw verbinden...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Verwarring met ping**
```python
# is_connected() controleert alleen de kanaalstatus, niet de gezondheid van de server
if sugar.is_connected():
    # Het kanaal is open, maar de server reageert mogelijk niet
    pass
```

**Oplossing:** gebruik ping() om de daadwerkelijke gezondheid van de server te controleren
```python
# Controleer de kanaalstatus
channel_ok = sugar.is_connected()

# Controleer of de server reageert
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Volledig verbonden en reagerend")
```

**Valkuil 2: await gebruiken (het is synchroon)**
```python
# ERROR: is_connected() is NIET async
connected = await sugar.is_connected()  # SyntaxError
```

**Oplossing:** roep aan zonder await
```python
# Correct: synchrone aanroep
connected = sugar.is_connected()
```

**Valkuil 3: Aannemen dat False een permanente fout betekent**
```python
if not sugar.is_connected():
    print("Verbinding permanent verloren")
    # Niet noodzakelijk waar - wordt mogelijk nog geïnitialiseerd
```

**Oplossing:** combineer met logica voor opnieuw proberen
```python
if not sugar.is_connected():
    print("Geen verbinding - bezig met verbinden")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Pro-tips

**Tip 1: Snelle controle vooraf**
```python
# Controleer vóór kritieke bewerkingen
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Ga verder met de bewerkingen
balance = await sugar.get_balance()
```

**Tip 2: Gebruik in een assertion om te debuggen**
```python
# Zorg voor verbinding in tests
assert sugar.is_connected(), "Moet verbonden zijn vóór de test"

# Voer testbewerkingen uit
await sugar.buy_market(volume=0.01)
```

**Tip 3: Log wijzigingen in de verbindingsstatus**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Verbinding hersteld")
        else:
            print("Verbinding verloren")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Zie ook

- [ping](ping.md) - test of de server reageert
- [quick_connect](quick_connect.md) - verbind met het MT5-cluster
