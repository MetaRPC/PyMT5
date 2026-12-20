# Ottenere le posizioni per simbolo (`get_positions_by_symbol`)

> **Metodo Sugar:** restituisce tutte le posizioni di un simbolo specifico.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_positions_by_symbol(symbol)`
* **Restituisce:** lista di posizioni del simbolo (può essere vuota)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sì | - | Simbolo di trading (es. "EURUSD") |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `list[PositionInfo]` | Lista di posizioni del simbolo (lista vuota se nessuna) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Filtra tutte le posizioni aperte per simbolo
- Restituisce la lista delle posizioni corrispondenti
- Restituisce una lista vuota se non ci sono corrispondenze
- La corrispondenza del simbolo distingue maiuscole e minuscole

**Comportamento principale:**

- Restituisce una lista (può essere vuota)
- Richiede la corrispondenza esatta del simbolo
- Include sia le posizioni BUY sia quelle SELL
- Supporta più posizioni per lo stesso simbolo

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_positions_by_symbol()
    ↓ chiama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtra position_infos
    ↓ pos.symbol == symbol
    ↓ restituisce la lista filtrata
```

**Catena di chiamate:**

1. Sugar chiama Service.get_opened_orders()
2. Sugar filtra position_infos per simbolo
3. Restituisce la lista delle posizioni corrispondenti
4. Restituisce una lista vuota se non ci sono corrispondenze

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando usarlo

**Usa `get_positions_by_symbol()` quando:**

- Gestisci le posizioni di un simbolo specifico
- Calcoli l'esposizione di un simbolo specifico
- Chiudi tutte le posizioni di un simbolo
- Strategie focalizzate su un simbolo

**Non usarlo quando:**

- Ti servono tutte le posizioni (usa `get_open_positions()`)
- Ti serve solo il conteggio (usa `count_open_positions(symbol)`)
- Controlli solo l'esistenza (usa `has_open_position(symbol)`)

---

## 🔗 Esempi

### Esempio 1: ottenere le posizioni EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni tutte le posizioni EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Nessuna posizione EURUSD")
    else:
        print(f"Posizioni EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# Posizioni EURUSD: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Esempio 2: chiudere tutte le posizioni di un simbolo

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Ottieni tutte le posizioni GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Chiusura di {len(positions)} posizioni {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Chiusa #{pos.ticket}")

    print(f"Chiuse {closed}/{len(positions)} posizioni")
```

### Esempio 3: analisi dell'esposizione per simbolo

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Calcola l'esposizione netta
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Calcola il P&L
        total_profit = sum(p.profit for p in positions)

        print(f"Esposizione {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NETTO: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Insidie comuni

**Insidia 1: distinzione tra maiuscole e minuscole**
```python
# ERRORE: le maiuscole/minuscole del simbolo contano
positions = await sugar.get_positions_by_symbol("eurusd")
# Restituisce [] se le posizioni sono "EURUSD"
```

**Soluzione:** usa i nomi dei simboli in maiuscolo
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# oppure
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Insidia 2: supporre che la lista non sia mai vuota**
```python
# ERRORE: va in crash se non ci sono posizioni
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError se vuota
```

**Soluzione:** controlla se la lista è vuota
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Nessuna posizione EURUSD")
```

**Insidia 3: modificare durante l'iterazione**
```python
# ERRORE: chiudere posizioni durante l'iterazione
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # La lista non si aggiorna durante l'iterazione
```

**Soluzione:** raccogli prima i ticket
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Consigli utili

**Consiglio 1: calcola la posizione netta**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Calcola l'esposizione netta (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Netto LONG: {net} lots")
elif net < 0:
    print(f"Netto SHORT: {abs(net)} lots")
else:
    print("Flat (con copertura)")
```

**Consiglio 2: trova la posizione più grande**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Posizione più grande: #{largest.ticket} ({largest.volume} lots)")
```

**Consiglio 3: controlla tutti i simboli in una volta**
```python
async def analyze_all_symbols(sugar):
    """Analizza l'esposizione di tutti i simboli operati."""
    all_positions = await sugar.get_open_positions()

    # Raggruppa per simbolo
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Vedi anche

- [get_open_positions](get_open_positions.md) - Ottiene tutte le posizioni
- [get_position_by_ticket](get_position_by_ticket.md) - Ottiene una posizione specifica
- [count_open_positions](count_open_positions.md) - Conta per simbolo
- [get_profit_by_symbol](get_profit_by_symbol.md) - Profitto per simbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Chiude tutte quelle di un simbolo
