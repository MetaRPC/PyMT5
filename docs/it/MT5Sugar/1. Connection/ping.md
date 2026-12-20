# Ping del server MT5 (`ping`)

> **Metodo Sugar:** testa la reattività del server con una richiesta leggera.

**Informazioni sull'API:**

* **Metodo:** `sugar.ping(timeout: float = 5.0)`
* **Restituisce:** `True` se il server risponde, `False` in caso contrario
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Parametri di input

| Parametro | Tipo | Obbligatorio | Predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | No | `5.0` | Timeout in secondi per il tentativo di ping |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `bool` | `True` se il server risponde entro il timeout, `False` in caso contrario |

---

## 🏛️ Essenziale

**Cosa fa:**

- Invia una richiesta leggera al server MT5
- Attende una risposta entro il periodo di timeout
- Testa l'effettivo stato di salute del server (non solo lo stato del canale)
- Restituisce False in caso di timeout o qualsiasi errore

**Comportamenti chiave:**

- Usa get_symbols_total() come richiesta di ping
- Timeout predefinito di 5 secondi
- Cattura TimeoutError e tutte le eccezioni
- Non modifica alcuno stato

---

## ⚡ Sotto il cofano

```
MT5Sugar.ping()
    ↓ wraps with asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ calls
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**Catena di chiamate:**

1. Sugar avvolge la richiesta in un contesto asyncio.timeout
2. Chiama Service.get_symbols_total() con selected_only=True
3. Il Service inoltra la chiamata ad Account.symbols_total()
4. L'Account invia una richiesta gRPC al terminale
5. Se la risposta arriva entro il timeout, restituisce True
6. In caso di timeout o eccezione, restituisce False

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Quando usarlo

**Usa `ping()` quando:**

- Testi l'effettiva reattività del server
- Validi la connessione dopo un timeout
- Effettui controlli di stato in sistemi di monitoraggio
- Prima di operazioni critiche

**Non usarlo quando:**

- Ti serve solo lo stato del canale (usa `is_connected()`)
- Esegui operazioni effettive (non è necessario fare prima il ping)
- Effettui controlli ad alta frequenza (troppo overhead)

---

## 🔗 Esempi

### Esempio 1: ping di base al server

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping del server
    responsive = await sugar.ping()

    if responsive:
        print("Il server risponde")
    else:
        print("Il server non risponde")

# Output:
# Il server risponde
```

### Esempio 2: ping con timeout personalizzato

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping rapido con timeout di 2 secondi
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Il server ha risposto entro 2 secondi")
    else:
        print("Server lento o non risponde")
```

### Esempio 3: monitor dello stato di salute della connessione

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Controlla sia il canale sia il server
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Stato: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Stato: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Riconnessione...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Insidie comuni

**Insidia 1: usarlo per ogni operazione**
```python
# MALE: fare il ping prima di ogni operazione
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Troppo overhead!
```

**Soluzione:** fai il ping periodicamente, non prima di ogni operazione
```python
# Ping una volta all'inizio
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Poi esegui le operazioni senza fare il ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**Insidia 2: timeout troppo breve**
```python
# ERRORE: un timeout di 0,1 secondi è troppo breve
responsive = await sugar.ping(timeout=0.1)
# Può fallire anche con una buona connessione
```

**Soluzione:** usa un timeout ragionevole (2-5 secondi)
```python
# Dai abbastanza tempo per il round-trip di rete
responsive = await sugar.ping(timeout=3.0)
```

**Insidia 3: non gestire il risultato False**
```python
# Nessuna azione quando il ping fallisce
if not await sugar.ping():
    pass  # E adesso?
```

**Soluzione:** implementa una logica di recupero
```python
if not await sugar.ping():
    print("Ping fallito - tentativo di riconnessione")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Riconnessione fallita: {e}")
```

---

## Consigli dei professionisti

**Consiglio 1: combinalo con is_connected per un controllo completo**

```python
# Controllo completo della connessione
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Controllo rapido del canale
    server_ok = await sugar.ping()     # Test effettivo del server

    return channel_ok and server_ok

# Usalo prima di operazioni critiche
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Consiglio 2: usa timeout progressivi**
```python
# Prova prima un ping rapido, poi uno più lungo
async def smart_ping(sugar):
    # Tentativo rapido (1 secondo)
    if await sugar.ping(timeout=1.0):
        return True

    # Tentativo più lento (5 secondi)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Consiglio 3: registra la latenza del ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: timeout")

    return responsive
```

---

## 📚 Vedi anche

- [is_connected](is_connected.md) - Controlla lo stato del canale
- [quick_connect](quick_connect.md) - Connetti al cluster MT5
