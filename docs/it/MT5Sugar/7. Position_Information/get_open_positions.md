# Ottenere tutte le posizioni aperte (`get_open_positions`)

> **Metodo Sugar:** restituisce la lista di tutte le posizioni attualmente aperte.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_open_positions()`
* **Restituisce:** lista di oggetti posizione
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_open_positions(self)
```

---

## 🔽 Parametri di ingresso

Nessuno

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `list[PositionInfo]` | Lista di tutte le posizioni aperte (lista vuota se nessuna) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Recupera dal terminale tutte le posizioni attualmente aperte
- Restituisce una lista Python
- Ogni posizione contiene tutte le informazioni (ticket, symbol, volume, profit, ecc.)
- Restituisce una lista vuota se non ci sono posizioni aperte

**Comportamento principale:**

- Restituisce gli oggetti posizione effettivi (non un riepilogo)
- La lista può essere vuota (nessuna posizione)
- Ogni posizione ha: ticket, symbol, type, volume, price_open, profit, sl, tp, ecc.
- Ordinate secondo la modalità di ordinamento predefinita (0)

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_open_positions()
    ↓ chiama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ chiama
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ terminale MT5
    ↓ restituisce la lista position_infos
```

**Catena di chiamate:**

1. Sugar chiama Service.get_opened_orders() con sort_mode=0
2. Service inoltra a Account.opened_orders()
3. Account invia la richiesta gRPC al terminale
4. Il terminale restituisce tutte le posizioni aperte
5. Sugar converte position_infos in una lista Python
6. Restituisce la lista (può essere vuota)

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Quando usarlo

**Usa `get_open_positions()` quando:**

- Devi iterare su tutte le posizioni
- Controlli i dettagli delle posizioni
- Crei filtri personalizzati sulle posizioni
- Monitori tutte le operazioni attive

**Non usarlo quando:**

- Ti serve solo il conteggio delle posizioni (usa `count_open_positions()`)
- Controlli solo se esistono posizioni (usa `has_open_position()`)
- Ti serve solo una posizione specifica (usa `get_position_by_ticket()`)

---

## 🔗 Esempi

### Esempio 1: elencare tutte le posizioni

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni tutte le posizioni
    positions = await sugar.get_open_positions()

    if not positions:
        print("Nessuna posizione aperta")
    else:
        print(f"Posizioni aperte: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Profitto: ${pos.profit:.2f}")

# Output:
# Posizioni aperte: 3
# #123456: EURUSD 0.1 lots, Profitto: $12.50
# #123457: GBPUSD 0.05 lots, Profitto: -$5.30
# #123458: USDJPY 0.2 lots, Profitto: $25.80
```

### Esempio 2: calcolare statistiche

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Calcola le statistiche
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Posizioni totali: {len(positions)}")
        print(f"Volume totale: {total_volume} lots")
        print(f"Profitto totale: ${total_profit:.2f}")
        print(f"In profitto: {profitable}, In perdita: {losing}")
```

### Esempio 3: chiudere tutte le posizioni in profitto

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Chiusa #{pos.ticket} con ${pos.profit:.2f} di profitto")

    print(f"Chiuse {closed_count} posizioni in profitto")
```

---

## Insidie comuni

**Insidia 1: supporre che la lista delle posizioni non sia mai vuota**
```python
# ERRORE: va in crash se non ci sono posizioni
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError se vuota
```

**Soluzione:** controlla sempre se la lista è vuota
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Nessuna posizione aperta")
```

**Insidia 2: modificare durante l'iterazione**
```python
# ERRORE: modificare la lista durante l'iterazione
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # La lista potrebbe cambiare durante l'iterazione
```

**Soluzione:** itera su una copia o raccogli prima i ticket
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Insidia 3: non gestire i tipi di posizione**
```python
# Trattare tutte le posizioni come BUY
for pos in positions:
    # pos.type potrebbe essere SELL!
    pass
```

**Soluzione:** controlla il tipo di posizione
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Posizione BUY: {pos.symbol}")
    else:  # SELL
        print(f"Posizione SELL: {pos.symbol}")
```

---

## Consigli utili

**Consiglio 1: filtra per più criteri**
```python
positions = await sugar.get_open_positions()

# Ottieni le grandi posizioni EUR in profitto
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Trovate {len(eur_profitable)} grandi posizioni EUR in profitto")
```

**Consiglio 2: raggruppa per simbolo**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Raggruppa le posizioni per simbolo
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Consiglio 3: ordina per profitto**

```python
positions = await sugar.get_open_positions()

# Ordina per profitto (decrescente)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Migliori performance:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Vedi anche

- [get_position_by_ticket](get_position_by_ticket.md) - Ottiene una posizione specifica
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtra per simbolo
- [count_open_positions](count_open_positions.md) - Ottiene il conteggio delle posizioni
- [has_open_position](has_open_position.md) - Controlla se esistono posizioni
