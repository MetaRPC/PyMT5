# Chiudere tutte le posizioni (`close_all_positions`)

> **Metodo Sugar:** chiude tutte le posizioni aperte, con la possibilità di filtrare per simbolo.

**Informazioni sull'API:**

* **Metodo:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Restituisce:** numero di posizioni chiuse (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Se specificato, chiude solo le posizioni di questo simbolo |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `int` | Numero di posizioni chiuse correttamente |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Recupera dal terminale tutte le posizioni aperte
- Chiude ogni posizione una alla volta
- Se indicato, filtra per simbolo
- Continua a chiudere anche se alcune falliscono

**Comportamento principale:**

- Restituisce il numero di posizioni chiuse correttamente
- Filtra per simbolo se fornito
- Prosegue in caso di fallimenti singoli (l'errore viene registrato)
- Sicuro con una lista di posizioni vuota (restituisce 0)

---

## ⚡ Cosa succede internamente

```
MT5Sugar.close_all_positions()
    ↓ recupera tutte le posizioni
MT5Service.get_opened_orders()
    ↓ itera e chiude ciascuna
MT5Sugar.close_position() (per ciascuna)
    ↓ chiama
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ terminale MT5
```

**Catena di chiamate:**

1. Sugar chiama Service.get_opened_orders() per recuperare tutte le posizioni
2. Sugar itera sulla lista position_infos
3. Se è fornito il filtro symbol, salta le posizioni che non corrispondono al simbolo
4. Per ogni posizione, chiama internamente close_position()
5. Conta le chiusure riuscite (quando close_position ha restituito True)
6. Prosegue anche se singole chiusure falliscono (registra l'errore)
7. Restituisce il numero totale di chiusure riuscite

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Chiusura interna: `src/pymt5/mt5_sugar.py:1141`

---

## Quando usarlo

**Usa `close_all_positions()` quando:**

- Pulizia a fine giornata/sessione di trading
- Uscita d'emergenza da tutte le posizioni
- Reset o riavvio di una strategia
- Gestione del rischio a livello di tutto il conto

**Non usarlo quando:**

- Vuoi chiudere una posizione specifica (usa `close_position()`)
- Ti servono chiusure parziali (usa `close_position_partial()`)
- Vuoi mantenere aperte alcune posizioni

---

## 🔗 Esempi

### Esempio 1: chiudere tutte le posizioni (senza filtro)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri diverse posizioni
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Posizioni aperte: #{ticket1}, #{ticket2}, #{ticket3}")

    # Chiudi tutte le posizioni
    closed_count = await sugar.close_all_positions()

    print(f"Chiuse {closed_count} posizioni")

# Output:
# Posizioni aperte: #123456, #123457, #123458
# Chiuse 3 posizioni
```

### Esempio 2: chiudere le posizioni di un simbolo specifico

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Apri posizioni su simboli diversi
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Chiudi solo le posizioni EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Chiuse {eurusd_closed} posizioni EURUSD")
    print("Posizione GBPUSD ancora aperta")

# Output:
# Chiuse 2 posizioni EURUSD
# Posizione GBPUSD ancora aperta
```

### Esempio 3: pulizia a fine giornata

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Logica di trading durante la giornata...
    # (apertura posizioni, monitoraggio, ecc.)

    # Alle 17:00, chiudi tutte le posizioni
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00

        if now >= close_time:
            print("Fine giornata: chiusura di tutte le posizioni")

            closed_count = await sugar.close_all_positions()
            print(f"Chiuse {closed_count} posizioni")

            # Mostra il saldo finale
            balance = await sugar.get_balance()
            print(f"Saldo finale: ${balance}")

            break

        await asyncio.sleep(60)  # Controlla ogni minuto
```

---

## Insidie comuni

**Insidia 1: aspettarsi che tutte le posizioni si chiudano**
```python
# Alcune posizioni potrebbero non chiudersi
closed = await sugar.close_all_positions()

# Se avevi 5 posizioni, closed potrebbe essere 4 o 3
# (alcune possono fallire per le condizioni di mercato, ecc.)
```

**Soluzione:** controlla il valore restituito e verifica
```python
# Ottieni il conteggio prima di chiudere
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Chiudi tutte
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Attenzione: chiuse solo {closed_count}/{initial_count}")
    # Riprova o indaga
```

**Insidia 2: chiudere posizioni con ordini pendenti**
```python
# close_all_positions() chiude solo le POSIZIONI, non gli ORDINI PENDENTI
await sugar.buy_limit(price=1.0840)  # Ordine pendente
await sugar.buy_market()              # Posizione aperta

closed = await sugar.close_all_positions()  # Chiude solo la posizione
# L'ordine pendente è ancora attivo!
```

**Soluzione:** cancella gli ordini pendenti separatamente
```python
# Chiudi le posizioni
await sugar.close_all_positions()

# Nota: close_all_positions() chiude solo le posizioni aperte; gli ordini
# pendenti non sono interessati e vanno cancellati tramite il livello service/account.
```

**Insidia 3: non gestire i fallimenti parziali**
```python
# Se 1 su 5 fallisce, potresti non accorgertene
closed = await sugar.close_all_positions()
# Prosegue silenziosamente, restituisce 4 invece di 5
```

**Soluzione:** registra e controlla
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Impossibile chiudere {initial - closed} posizioni")

    # Controlla quali posizioni rimangono
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Posizione #{pos.ticket} ancora aperta")
```

---

## Consigli utili

**Consiglio 1: ottieni il profitto totale prima di chiudere**
```python
# Controlla profitti/perdite totali prima di chiudere tutto
total_profit = await sugar.get_floating_profit()

print(f"P&L totale: ${total_profit:.2f}")

# Chiudi tutte le posizioni
closed = await sugar.close_all_positions()

print(f"Chiuse {closed} posizioni con ${total_profit:.2f} di P&L")
```

**Consiglio 2: chiudi per simbolo in sequenza**
```python
# Chiudi le posizioni simbolo per simbolo per un controllo migliore
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: chiuse {count} posizioni")
    total_closed += count

print(f"Totale chiuse: {total_closed}")
```

**Consiglio 3: riprova in caso di fallimento parziale**
```python
# Riprova a chiudere le posizioni rimanenti
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Tutte le posizioni chiuse")
        break

    print(f"Tentativo {attempt + 1}: chiusura di {remaining} posizioni")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Tutte le posizioni chiuse")
        break

    await asyncio.sleep(2)  # Attendi prima di riprovare
```

---

## 📚 Vedi anche

- [close_position](close_position.md) - Chiude una posizione specifica tramite ticket
- [close_position_partial](close_position_partial.md) - Chiude parzialmente una posizione
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Ottiene il profitto totale non realizzato
