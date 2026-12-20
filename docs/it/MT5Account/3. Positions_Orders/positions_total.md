# Ottenere il numero totale di posizioni aperte

> **Richiesta:** conteggio totale delle posizioni attualmente aperte sul conto di trading.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.positions_total(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.TradeFunctions`
* **Definizione Proto:** `PositionsTotal` (definito in `mt5-term-api-trade-functions.proto`)
* **Enum in questo metodo:** 0 enum (solo un conteggio semplice)

### RPC

* **Servizio:** `mt5_term_api.TradeFunctions`
* **Metodo:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Client di basso livello (generato):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Che cos'è.** Ottieni il conteggio totale delle posizioni aperte senza recuperare i dati dettagliati delle posizioni.
* **Perché ti serve.** Controllo rapido delle posizioni aperte. Utile per la gestione del rischio e la logica di trading.
* **Quando usarlo.** Usalo quando ti serve solo il conteggio. Usa `opened_orders()` per i dettagli completi delle posizioni.

---

## 🎯 Scopo

Usalo per ottenere un semplice conteggio delle posizioni aperte:

* Verificare se ci sono posizioni aperte
* Monitorare il numero di posizioni prima di aprire nuove operazioni
* Implementare limiti di posizioni (massimo di posizioni simultanee)
* Controllo rapido dello stato senza caricare tutti i dati delle posizioni
* Efficiente - trasferimento minimo di dati

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [positions_total - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Firma del metodo

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Messaggio di richiesta:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Messaggio di risposta:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Input

| Parametro     | Tipo                    | Descrizione                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opzionale)  | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione           |

**Nessun parametro aggiuntivo** - questo metodo restituisce solo il conteggio totale.

**Opzioni di deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Con deadline (consigliato)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Con evento di cancellazione
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Senza deadline (usa il timeout predefinito se configurato)
result = await account.positions_total()
```

---

## ⬆️ Output - `PositionsTotalData`

| Campo             | Tipo    | Tipo Python | Descrizione                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Numero totale di posizioni attualmente aperte     |

**Valore di ritorno:** il metodo restituisce un oggetto `PositionsTotalData` con il campo `total_positions` accessibile come attributo.

**Accedere al conteggio:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Posizioni aperte: {count}")
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Leggero:** questo metodo restituisce solo un conteggio - usa `opened_orders()` per ottenere i dettagli completi delle posizioni.
* **Connessione necessaria:** devi chiamare `connect_by_host_port()` o `connect_by_server_name()` prima di usare questo metodo.
* **Conteggio in tempo reale:** il conteggio riflette lo stato attuale al momento della chiamata.
* **Thread safety:** tutti i metodi async possono essere chiamati in modo sicuro e simultaneo da più task asyncio.
* **Gestione UUID:** l'UUID dell'istanza del terminal viene generato automaticamente dal server se non fornito. Per un controllo esplicito (ad esempio, negli scenari di streaming), passa `id_=uuid4()` al costruttore.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere il numero totale di posizioni aperte

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Crea un'istanza del conto
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Prima connettiti
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Imposta la deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Ottieni il numero totale di posizioni
        data = await account.positions_total(deadline=deadline)

        print(f"Posizioni aperte totali: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Verificare se ci sono posizioni aperte

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Controlla se ci sono posizioni aperte.

    Returns:
        True se ci sono posizioni aperte
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} posizione/i aperta/e")
    else:
        print("[OK] Nessuna posizione aperta")

    return has_positions

# Utilizzo:
if await has_open_positions(account):
    print("Il conto ha posizioni attive")
else:
    print("Il conto non ha posizioni aperte")
```

### 3) Controllo del limite di posizioni

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Controlla se il numero attuale di posizioni è sotto il limite.

    Args:
        account: istanza di MT5Account
        max_positions: numero massimo di posizioni aperte consentite

    Returns:
        True se è possibile aprire altre posizioni
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Limite di posizioni raggiunto: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] È possibile aprire ancora {remaining} posizione/i")
    return True

# Utilizzo:
if await check_position_limit(account, max_positions=5):
    # Inserisci un nuovo ordine
    pass
else:
    print("Impossibile aprire una nuova posizione - limite raggiunto")
```

### 4) Monitorare il numero di posizioni

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Monitora il numero di posizioni ogni N secondi.

    Args:
        account: istanza di MT5Account
        interval: intervallo di aggiornamento in secondi
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Posizione aperta: {count} totali")
                else:
                    print(f"[-] Posizione chiusa: {count} totali")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Posizioni: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Utilizzo:
# await monitor_positions(account, interval=5.0)  # Aggiorna ogni 5 secondi
```

### 5) Validazione pre-trade

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Verifica che il conto possa accettare nuove posizioni.

    Args:
        account: istanza di MT5Account
        max_positions: numero massimo di posizioni simultanee consentite

    Returns:
        True se il trading è consentito
    """
    # Ottieni il numero di posizioni
    data = await account.positions_total()
    count = data.total_positions

    # Controlla il limite di posizioni
    if count >= max_positions:
        print(f"[ERROR] Limite di posizioni superato: {count}/{max_positions}")
        return False

    print(f"[OK] Posizioni attuali: {count}/{max_positions}")
    return True

# Utilizzo:
if await validate_can_trade(account, max_positions=10):
    # Inserisci un ordine
    pass
else:
    print("Trading bloccato - troppe posizioni")
```

### 6) Attendere la chiusura delle posizioni

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Attende finché tutte le posizioni non sono chiuse.

    Args:
        account: istanza di MT5Account
        timeout_seconds: tempo massimo di attesa
        check_interval: frequenza del controllo

    Raises:
        TimeoutError: se le posizioni non si chiudono entro il timeout
    """
    import time
    start_time = time.time()

    print("Attesa della chiusura di tutte le posizioni...")

    while True:
        # Controlla il timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(s) still open after {timeout_seconds}s"
            )

        # Ottieni il numero di posizioni
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Tutte le posizioni chiuse")
            return

        print(f"[INFO] Attesa... {count} posizione/i ancora aperta/e")
        await asyncio.sleep(check_interval)

# Utilizzo:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Sistema di avviso sul numero di posizioni

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Avvisa quando il numero di posizioni raggiunge le soglie.

    Args:
        account: istanza di MT5Account
        warning_threshold: avvisa a questo conteggio
        critical_threshold: critico a questo conteggio
        interval: intervallo di controllo in secondi
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} posizioni - al limite!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} posizioni - limite in avvicinamento")
            else:
                print(f"[OK] {count} posizioni")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Utilizzo:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Confrontare il numero di posizioni con un obiettivo

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Confronta il numero attuale di posizioni con l'obiettivo.

    Args:
        account: istanza di MT5Account
        target_positions: numero obiettivo di posizioni

    Returns:
        Dizionario con i dati del confronto
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Esattamente all'obiettivo: {current} posizioni")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} sopra l'obiettivo ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} sotto l'obiettivo ({current}/{target_positions})")

    return result

# Utilizzo:
result = await compare_with_target(account, target_positions=5)
print(f"Stato: {result['status']}")
```

---

## Pattern comuni

### Controllo rapido delle posizioni

```python
async def is_flat(account: MT5Account) -> bool:
    """Controlla se il conto non ha posizioni aperte"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Protezione del limite di posizioni

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Controlla se è possibile aprire un'altra posizione"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Controllo del rischio prima di operare

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Controllo completo del rischio prima di operare"""
    data = await account.positions_total()

    # Non più di 10 posizioni simultanee
    if data.total_positions >= 10:
        print("[ERROR] Troppe posizioni aperte")
        return False

    print(f"[OK] Controllo del rischio superato ({data.total_positions} posizioni)")
    return True
```

---

## 📚 Vedi anche

* [opened_orders](./opened_orders.md) - Ottieni i dettagli completi di tutti gli ordini e le posizioni aperti
* [opened_orders_tickets](./opened_orders_tickets.md) - Ottieni solo gli ID dei ticket (più leggero di opened_orders)
* [positions_history](./positions_history.md) - Ottieni le posizioni storiche chiuse
