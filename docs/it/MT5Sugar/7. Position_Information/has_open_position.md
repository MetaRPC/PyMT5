# Verificare se esistono posizioni (`has_open_position`)

> **Metodo Sugar:** controllo rapido per sapere se ci sono posizioni aperte (con filtro opzionale per simbolo).

**Informazioni sull'API:**

* **Metodo:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Restituisce:** `True` se esistono posizioni, `False` in caso contrario
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Filtra per simbolo (None = controlla qualsiasi simbolo) |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `bool` | `True` se esistono posizioni (corrispondenti al filtro), `False` in caso contrario |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Controlla se esistono posizioni aperte
- Se indicato, filtra per simbolo
- Restituisce un valore booleano (True/False)
- Controllo efficiente senza recuperare tutti i dettagli

**Comportamento principale:**

- Senza simbolo: controlla QUALSIASI posizione aperta
- Con simbolo: controlla solo le posizioni di quel simbolo
- La corrispondenza del simbolo distingue maiuscole e minuscole
- Restituisce False se non ci sono posizioni

---

## ⚡ Cosa succede internamente

```
MT5Sugar.has_open_position()
    ↓ chiama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ controlla len(position_infos) > 0
    ↓ oppure any(pos.symbol == symbol)
    ↓ restituisce un valore booleano
```

**Catena di chiamate:**

1. Sugar chiama Service.get_opened_orders()
2. Se non c'è simbolo: controlla se la lunghezza di position_infos > 0
3. Se è fornito il simbolo: controlla se qualche posizione corrisponde al simbolo
4. Restituisce True se trovata, False in caso contrario

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando usarlo

**Usa `has_open_position()` quando:**

- Controllo rapido di esistenza prima delle operazioni
- Verifichi che non ci siano posizioni prima di un'azione
- Logica condizionale basata sulle posizioni
- Controlli preliminari

**Non usarlo quando:**

- Ti serve il conteggio delle posizioni (usa `count_open_positions()`)
- Ti servono i dettagli delle posizioni (usa `get_open_positions()`)
- Ti serve una posizione specifica (usa `get_position_by_ticket()`)

---

## 🔗 Esempi

### Esempio 1: controllo prima dell'apertura

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Apri solo se non ci sono posizioni
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posizione aperta #{ticket}")
    else:
        print("Ci sono già posizioni aperte, salto")
```

### Esempio 2: controllo per simbolo

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Controlla un simbolo specifico
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Posizioni EURUSD: {'Sì' if has_eurusd else 'No'}")
    print(f"Posizioni GBPUSD: {'Sì' if has_gbpusd else 'No'}")

    # Apri solo se non c'è EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Esempio 3: attendere finché tutte sono chiuse

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Chiudi tutte le posizioni
    await sugar.close_all_positions()

    print("In attesa della chiusura di tutte le posizioni...")

    # Attendi finché non resta alcuna posizione
    while await sugar.has_open_position():
        print("Ci sono ancora posizioni aperte...")
        await asyncio.sleep(2)

    print("Tutte le posizioni chiuse")
```

---

## Insidie comuni

**Insidia 1: simbolo sensibile a maiuscole/minuscole**
```python
# ERRORE: le maiuscole/minuscole del simbolo contano
has_pos = await sugar.has_open_position("eurusd")
# Restituisce False se le posizioni sono "EURUSD"
```

**Soluzione:** usa i simboli in maiuscolo
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Insidia 2: confondere con il conteggio**
```python
# has_open_position restituisce un bool, non un conteggio
if await sugar.has_open_position():
    # Non sai QUANTE posizioni
    pass
```

**Soluzione:** usa il conteggio se ti serve il numero
```python
count = await sugar.count_open_positions()
print(f"Ci sono {count} posizioni")
```

**Insidia 3: non usare await (metodo async)**
```python
# ERRORE: dimenticare await
if sugar.has_open_position():  # await mancante
    pass
```

**Soluzione:** usa sempre await con i metodi async
```python
if await sugar.has_open_position():
    pass
```

---

## Consigli utili

**Consiglio 1: pattern di controllo preliminare rapido**
```python
# Pattern comune: controlla prima dell'azione
if await sugar.has_open_position("EURUSD"):
    print("Sto già operando su EURUSD")
else:
    # Sicuro aprire una nuova posizione
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Consiglio 2: controllo di più simboli**
```python
# Controlla più simboli in modo efficiente
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: in posizione")
    else:
        print(f"{symbol}: nessuna posizione")
```

**Consiglio 3: usa come asserzione**
```python
# Assicurati che non ci siano posizioni prima del test
assert not await sugar.has_open_position(), "Deve iniziare senza posizioni"

# Esegui la logica del test
ticket = await sugar.buy_market(volume=0.01)

# Verifica che la posizione sia aperta
assert await sugar.has_open_position(), "La posizione dovrebbe essere aperta"
```

---

## 📚 Vedi anche

- [count_open_positions](count_open_positions.md) - Ottiene il conteggio delle posizioni
- [get_open_positions](get_open_positions.md) - Ottiene tutte le posizioni
- [get_positions_by_symbol](get_positions_by_symbol.md) - Ottiene le posizioni di un simbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Chiude tutte
