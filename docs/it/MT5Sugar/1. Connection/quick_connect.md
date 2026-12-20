# Connessione rapida al cluster MT5 (`quick_connect`)

> **Metodo Sugar:** il modo più semplice per connettersi al server MT5 tramite il nome del cluster.

**Informazioni sull'API:**

* **Metodo:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Restituisce:** None (solleva un'eccezione in caso di errore)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Parametri di input

| Parametro | Tipo | Obbligatorio | Predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Sì | - | Identificatore del cluster MT5 (ad es. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | No | `30` | Secondi di attesa affinché il terminale sia pronto |
| `**kwargs` | - | No | - | Riservato per opzioni di connessione compatibili con le versioni future |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `None` | Non restituisce nulla in caso di successo, solleva un'eccezione in caso di errore |

**Solleva:**

- `RuntimeError` se le credenziali non sono accessibili in MT5Account
- `Exception` se la connessione al cluster fallisce

---

## 🏛️ Essenziale

**Cosa fa:**

- Si connette al server MT5 usando il nome del cluster
- Usa le credenziali di MT5Account
- Valida la connessione con il terminale
- Attende fino a 30 secondi che il terminale sia pronto
- Aggiorna il GUID di sessione dal server

**Comportamenti chiave:**

- Metodo di connessione più semplice (basta il nome del cluster)
- Usa internamente connect_by_server_name
- Blocca fino a quando il terminale è pronto o scade il timeout
- Ideale per riconnettersi o cambiare account

---

## ⚡ Sotto il cofano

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

**Catena di chiamate:**

1. Sugar accede all'MT5Account sottostante
2. Verifica che esistano gli attributi user e password
3. Chiama Account.connect_by_server_name() con il nome del cluster
4. L'Account invia la richiesta gRPC ConnectEx al terminale
5. Il terminale valida le credenziali e si connette
6. Attende terminal_is_alive con un timeout di 30 secondi
7. Aggiorna il GUID di sessione dalla risposta del server
8. Termina in caso di successo o solleva un'eccezione

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Quando usarlo

**Usa `quick_connect()` quando:**

- È la prima connessione al server MT5
- Ti riconnetti dopo una disconnessione
- Passi da cluster demo a live e viceversa
- Vuoi una connessione semplice senza configurazione complessa

**Non usarlo quando:**

- Ti servono parametri di connessione personalizzati
- Non conosci il nome del cluster
- Vuoi una connessione non bloccante

---

## 🔗 Esempi

### Esempio 1: connessione di base

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Crea l'account con le credenziali
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Connettiti al cluster demo di FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Connessione riuscita")

    # Controlla la connessione
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```

### Esempio 2: connessione con timeout personalizzato

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Consenti fino a 60 secondi affinché il terminale sia pronto
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Connesso")
```

### Esempio 3: riconnessione automatica in caso di errore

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
            print(f"Tentativo di connessione {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Connessione riuscita")
            break

        except Exception as e:
            print(f"Tentativo {attempt} fallito: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 secondi
                print(f"Nuovo tentativo tra {wait_time} secondi...")
                await asyncio.sleep(wait_time)
            else:
                print("Tutti i tentativi di connessione sono falliti")
                raise

    # Verifica la connessione
    if await sugar.ping():
        print("Il server risponde")
```

---

## Insidie comuni

**Insidia 1: nome del cluster errato**
```python
# ERRORE: il nome del cluster non esiste o contiene un refuso
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Trattino errato
except Exception as e:
    print(e)  # Connessione fallita
```

**Soluzione:** usa il nome esatto del cluster indicato dal broker
```python
# Ottieni il nome del cluster dalla documentazione del broker
await sugar.quick_connect("FxPro-MT5 Demo")  # Corretto
```

**Insidia 2: credenziali non impostate**
```python
# ERRORE: MT5Account creato senza credenziali
account = MT5Account(id_=uuid4())  # Niente user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Soluzione:** usa sempre create() con le credenziali
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Insidia 3: non gestire il fallimento della connessione**

```python
# Nessuna gestione degli errori
await sugar.quick_connect("FxPro-MT5 Demo")
# Se fallisce, il programma va in crash
```

**Soluzione:** avvolgi la chiamata in un try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Connesso")
except Exception as e:
    print(f"Connessione fallita: {e}")
    # Gestisci in modo controllato
```

---

## Consigli dei professionisti

**Consiglio 1: salva il nome del cluster nella configurazione**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Consiglio 2: verifica la connessione dopo esserti connesso**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Verifica sia il canale sia il server
assert sugar.is_connected(), "Canale non connesso"
assert await sugar.ping(), "Il server non risponde"

print("Pienamente connesso e verificato")
```

**Consiglio 3: passa da demo a live e viceversa**
```python
# Connettiti alla demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Trading su DEMO")

# Più tardi: passa a live (se usi un account diverso)
# Nota: devi creare un nuovo MT5Account con credenziali live
# quick_connect() usa le credenziali esistenti
```

**Consiglio 4: usa un contesto per la pulizia automatica**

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

        # Esegui le operazioni di trading
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Pulizia se necessaria
        print("Sessione terminata")
```

---

## 📚 Vedi anche

- [is_connected](is_connected.md) - Controlla lo stato della connessione
- [ping](ping.md) - Testa la reattività del server
