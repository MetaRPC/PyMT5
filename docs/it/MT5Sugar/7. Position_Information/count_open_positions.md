# Contare le posizioni aperte (`count_open_positions`)

> **Metodo Sugar:** restituisce il numero di posizioni aperte (con filtro opzionale per simbolo).

**Informazioni sull'API:**

* **Metodo:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Restituisce:** numero di posizioni come intero
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Filtra per simbolo (None = conta tutte) |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `int` | Numero di posizioni aperte (0 se nessuna) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Conta le posizioni aperte
- Se indicato, filtra per simbolo
- Restituisce un conteggio intero
- Restituisce 0 se non ci sono posizioni

**Comportamento principale:**

- Senza simbolo: conta TUTTE le posizioni
- Con simbolo: conta solo quel simbolo
- La corrispondenza del simbolo distingue maiuscole e minuscole
- Restituisce sempre un intero (mai None)

---

## ⚡ Cosa succede internamente

```
MT5Sugar.count_open_positions()
    ↓ chiama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ conta len(position_infos)
    ↓ oppure sum(1 for pos if pos.symbol == symbol)
    ↓ restituisce il conteggio
```

**Catena di chiamate:**

1. Sugar chiama Service.get_opened_orders()
2. Se non c'è simbolo: restituisce len(position_infos)
3. Se è fornito il simbolo: conta le posizioni corrispondenti
4. Restituisce un conteggio intero

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando usarlo

**Usa `count_open_positions()` quando:**

- Ti serve il numero di posizioni
- Limiti il numero massimo di posizioni
- Monitori il conteggio delle posizioni
- Statistiche e report

**Non usarlo quando:**

- Controlli solo l'esistenza (usa `has_open_position()`)
- Ti servono i dettagli delle posizioni (usa `get_open_positions()`)
- Ti serve una posizione specifica (usa `get_position_by_ticket()`)

---

## 🔗 Esempi

### Esempio 1: conteggio base delle posizioni

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Conta tutte le posizioni
    total = await sugar.count_open_positions()
    print(f"Posizioni aperte totali: {total}")

    # Conta per simbolo
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Esempio 2: limitare il numero massimo di posizioni

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Controlla prima di aprire
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posizione aperta #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Numero massimo di posizioni raggiunto ({max_positions})")
```

### Esempio 3: limiti per simbolo

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Conta le posizioni EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Posizione {symbol} aperta ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Numero massimo di posizioni {symbol} raggiunto")
```

---

## Insidie comuni

**Insidia 1: simbolo sensibile a maiuscole/minuscole**
```python
# ERRORE: le maiuscole/minuscole del simbolo contano
count = await sugar.count_open_positions("eurusd")
# Restituisce 0 se le posizioni sono "EURUSD"
```

**Soluzione:** usa i simboli in maiuscolo
```python
count = await sugar.count_open_positions("EURUSD")
```

**Insidia 2: aspettarsi None invece di 0**
```python
# count_open_positions restituisce 0, non None
count = await sugar.count_open_positions()

if count:  # Funziona (0 è falsy)
    print("Ci sono posizioni")
```

**Soluzione:** confronta esplicitamente o usa la truthiness
```python
# Entrambi funzionano
if count > 0:
    print("Ci sono posizioni")

if count:
    print("Ci sono posizioni")
```

**Insidia 3: non memorizzare il conteggio in cache**
```python
# Inefficiente: conteggio ripetuto in un ciclo
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Recupera tutte le posizioni a ogni iterazione
        pass
```

**Soluzione:** metti in cache il conteggio se lo controlli più volte
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Usa il valore in cache
        pass
```

---

## Consigli utili

**Consiglio 1: controllo della capacità di posizioni**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Ottieni quante altre posizioni possono essere aperte."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Utilizzo
remaining = await get_remaining_capacity(sugar)
print(f"Puoi aprire altre {remaining} posizioni")
```

**Consiglio 2: analisi della distribuzione per simbolo**
```python
# Analizza la distribuzione delle posizioni tra i simboli
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} posizioni")
```

**Consiglio 3: attendi finché il conteggio raggiunge il target**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Attendi finché il conteggio delle posizioni raggiunge quello atteso."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Raggiunte {current} posizioni")
            break

        print(f"In attesa... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Vedi anche

- [has_open_position](has_open_position.md) - Controlla se esistono posizioni
- [get_open_positions](get_open_positions.md) - Ottiene tutte le posizioni
- [get_positions_by_symbol](get_positions_by_symbol.md) - Ottiene le posizioni di un simbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Chiude tutte
