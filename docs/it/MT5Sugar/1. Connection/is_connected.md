# Verifica dello stato della connessione (`is_connected`)

> **Metodo Sugar:** verifica se la connessione gRPC al server MT5 è attiva.

**Informazioni sull'API:**

* **Metodo:** `sugar.is_connected()`
* **Restituisce:** `True` se connesso, `False` in caso contrario
* **Livello:** HIGH (MT5Sugar)
* **Tipo:** metodo sincrono (niente async/await)

---

## Firma del metodo

```python
def is_connected(self) -> bool
```

---

## 🔽 Parametri di input

Nessuno

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `bool` | `True` se il canale gRPC è READY o IDLE, `False` in caso contrario |

---

## 🏛️ Essenziale

**Cosa fa:**

- Verifica lo stato di connettività del canale gRPC
- Restituisce True per gli stati READY o IDLE
- Restituisce False se il canale non è disponibile o è in stato di errore
- Non tenta di connettersi (controllo non bloccante)

**Comportamenti chiave:**

- Metodo sincrono (nessun await necessario)
- Può essere chiamato in sicurezza in qualsiasi momento (cattura le eccezioni)
- Non modifica lo stato della connessione
- Restituisce False in caso di qualsiasi eccezione

---

## ⚡ Sotto il cofano

```
MT5Sugar.is_connected()
    ↓ accesses
MT5Service.get_account()
    ↓ checks channel state
grpc.Channel.get_state(try_to_connect=False)
    ↓ returns
ChannelConnectivity enum (READY/IDLE/...)
```

**Catena di chiamate:**

1. Sugar accede all'MT5Account sottostante dal service
2. Verifica se l'account ha l'attributo channel
3. Chiama channel.get_state() con try_to_connect=False
4. Confronta lo stato con READY o IDLE
5. Restituisce True se connesso, False in caso contrario
6. Cattura tutte le eccezioni e restituisce False

**File correlati:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Quando usarlo

**Usa `is_connected()` quando:**

- Controlli la connessione prima delle operazioni
- Implementi il monitoraggio dello stato di salute della connessione
- Validi lo stato prima di operazioni critiche
- Costruisci la logica di retry della connessione

**Non usarlo quando:**

- Vuoi fare il ping del server (usa `ping()`)
- Devi testare l'effettiva reattività del server
- Vuoi stabilire una connessione (usa quick_connect())

---

## 🔗 Esempi

### Esempio 1: controllo di base della connessione

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Crea l'istanza MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Controlla la connessione (nessun await necessario - sincrono)
if sugar.is_connected():
    print("Connesso al server MT5")
else:
    print("Non connesso")

# Output:
# Connesso al server MT5
```

### Esempio 2: operazioni condizionali

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Connettiti prima
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Controlla prima dell'operazione
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("Impossibile ottenere il saldo - non connesso")
```

### Esempio 3: ciclo di monitoraggio della connessione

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

    # Monitora la connessione ogni 10 secondi
    while True:
        if sugar.is_connected():
            print("Connessione OK")
        else:
            print("Connessione persa - riconnessione...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Insidie comuni

**Insidia 1: confonderlo con ping**
```python
# is_connected() controlla solo lo stato del canale, non lo stato di salute del server
if sugar.is_connected():
    # Il canale è aperto, ma il server potrebbe non rispondere
    pass
```

**Soluzione:** usa ping() per un vero controllo dello stato di salute del server
```python
# Controlla lo stato del canale
channel_ok = sugar.is_connected()

# Controlla la reattività del server
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Pienamente connesso e reattivo")
```

**Insidia 2: usare await (è sincrono)**
```python
# ERRORE: is_connected() NON è async
connected = await sugar.is_connected()  # SyntaxError
```

**Soluzione:** chiama senza await
```python
# Corretto: chiamata sincrona
connected = sugar.is_connected()
```

**Insidia 3: supporre che False significhi un guasto permanente**
```python
if not sugar.is_connected():
    print("Connessione persa definitivamente")
    # Non necessariamente vero - potrebbe essere solo in fase di inizializzazione
```

**Soluzione:** combinalo con la logica di retry
```python
if not sugar.is_connected():
    print("Non connesso - tentativo di connessione")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Consigli dei professionisti

**Consiglio 1: controllo rapido pre-volo**
```python
# Controlla prima delle operazioni critiche
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Procedi con le operazioni
balance = await sugar.get_balance()
```

**Consiglio 2: usalo in un'asserzione per il debug**
```python
# Assicurati che ci sia connessione nei test
assert sugar.is_connected(), "Deve essere connesso prima del test"

# Esegui le operazioni di test
await sugar.buy_market(volume=0.01)
```

**Consiglio 3: registra i cambiamenti di stato della connessione**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Connessione ripristinata")
        else:
            print("Connessione persa")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Vedi anche

- [ping](ping.md) - Testa la reattività del server
- [quick_connect](quick_connect.md) - Connetti al cluster MT5
