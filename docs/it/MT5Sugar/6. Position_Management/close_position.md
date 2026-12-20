# Chiudere completamente una posizione (`close_position`)

> **Metodo Sugar:** chiude una posizione aperta tramite il numero di ticket in una sola chiamata.

**Informazioni sull'API:**

* **Metodo:** `sugar.close_position(ticket: int)`
* **Restituisce:** `True` se chiusa correttamente, `False` in caso contrario
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sì | - | Numero di ticket della posizione da chiudere |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `bool` | `True` se la posizione è chiusa (return_code == 10009), `False` in caso contrario |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Chiude l'intera posizione tramite il numero di ticket
- Crea automaticamente un ordine di mercato opposto (BUY→SELL, SELL→BUY)
- Restituisce lo stato di esito come valore booleano
- Verifica il codice di ritorno del terminale

**Comportamento principale:**

- Le posizioni BUY si chiudono con SELL al prezzo BID
- Le posizioni SELL si chiudono con BUY al prezzo ASK
- Restituisce False se la chiusura fallisce (nessuna eccezione)
- In caso di successo la posizione viene rimossa dal terminale

---

## ⚡ Cosa succede internamente

```
MT5Sugar.close_position()
    ↓ costruisce OrderCloseRequest
MT5Service.close_order()
    ↓ chiama
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ terminale MT5
```

**Catena di chiamate:**

1. Sugar crea OrderCloseRequest con il ticket
2. Sugar chiama Service.close_order()
3. Service inoltra a Account.order_close()
4. Account invia la richiesta gRPC al terminale
5. Il terminale crea un ordine di mercato opposto per chiudere la posizione
6. Sugar verifica return_code == 10009 (TRADE_RETCODE_DONE)
7. Restituisce True in caso di successo, False in caso di fallimento

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Quando usarlo

**Usa `close_position()` quando:**

- Devi uscire completamente da una posizione
- Prendi profitto o limiti le perdite manualmente
- Chiusura d'emergenza di una posizione
- Pulizia a fine sessione di trading

**Non usarlo quando:**

- Vuoi una chiusura parziale (usa `close_position_partial()`)
- Vuoi chiudere tutte le posizioni (usa `close_all_positions()`)
- La posizione è già chiusa

---

## 🔗 Esempi

### Esempio 1: chiusura base di una posizione

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posizione aperta: #{ticket}")

    # Chiudi la posizione
    success = await sugar.close_position(ticket)

    if success:
        print(f"Posizione #{ticket} chiusa correttamente")
    else:
        print(f"Impossibile chiudere la posizione #{ticket}")
```

### Esempio 2: chiusura con controllo del profitto

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione
    ticket = await sugar.buy_market(volume=0.1)

    # Monitora il profitto
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Profitto attuale: ${profit:.2f}")

        # Chiudi se profitto >= $50 o perdita >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Posizione chiusa a ${profit:.2f}")
                break
            else:
                print("Chiusura fallita, nuovo tentativo...")

        await asyncio.sleep(5)
```

### Esempio 3: chiudere più posizioni

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri più posizioni
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Posizione {i+1}: #{ticket}")

    # Chiudi ogni posizione
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Chiusa #{ticket}")
        else:
            print(f"Fallita #{ticket}")
```

---

## Insidie comuni

**Insidia 1: non controllare il valore restituito**
```python
# SBAGLIATO: dare per scontato che la chiusura riesca sempre
await sugar.close_position(ticket)
# La posizione potrebbe essere ancora aperta se la chiusura è fallita!
```

**Soluzione:** controlla sempre il valore restituito
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Impossibile chiudere la posizione {ticket}")
    # Gestisci il fallimento (riprova, avvisa, ecc.)
```

**Insidia 2: provare a chiudere una posizione già chiusa**
```python
# Chiudi la posizione
await sugar.close_position(ticket)

# ERRORE: provare a chiudere di nuovo
await sugar.close_position(ticket)  # Restituisce False
```

**Soluzione:** tieni traccia delle posizioni chiuse
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Più tardi: controlla prima di chiudere
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Insidia 3: ignorare le condizioni di mercato**
```python
# Mercato chiuso nel fine settimana
success = await sugar.close_position(ticket)  # Restituisce False
```

**Soluzione:** controlla gli orari di mercato o gestisci l'errore con eleganza
```python
success = await sugar.close_position(ticket)

if not success:
    # Potrebbe essere mercato chiuso, problema di connessione, ecc.
    print("Chiusura fallita - controlla lo stato del mercato")
```

---

## Consigli utili

**Consiglio 1: usa try-except per maggiore robustezza**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Posizione chiusa")
    else:
        print("La chiusura ha restituito False")

except Exception as e:
    print(f"Eccezione durante la chiusura: {e}")
```

**Consiglio 2: combina con un controllo del profitto della posizione**
```python
# Ottieni il profitto finale prima di chiudere
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Chiusa con profitto: ${profit:.2f}")
```

**Consiglio 3: chiudi le posizioni per magic number**
```python
# Ottieni tutte le posizioni
positions_data = await sugar._service.get_opened_orders()

# Chiudi solo le posizioni con un magic specifico
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Chiusa magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Vedi anche

- [close_all_positions](close_all_positions.md) - Chiude tutte le posizioni aperte
- [close_position_partial](close_position_partial.md) - Chiude parzialmente una posizione
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Apre una posizione BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Apre una posizione SELL
