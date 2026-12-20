# MT5Account - Posizioni e ordini - Panoramica

> Gestisci posizioni aperte, ordini pendenti e dati storici di trading. Interroga i valori di tick e analizza le performance di trading.

## 📁 Cosa si trova qui

* **[positions_total](./positions_total.md)** - **solo il conteggio** delle posizioni aperte (controllo leggero).
* **[opened_orders](./opened_orders.md)** - **dettagli completi** di tutti gli ordini pendenti e delle posizioni aperte.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **solo gli ID dei ticket** degli ordini/posizioni aperti (più leggero dei dettagli completi).
* **[order_history](./order_history.md)** - **ordini e operazioni storici** entro un intervallo di tempo, con paginazione.
* **[positions_history](./positions_history.md)** - **posizioni storiche chiuse** filtrate per orario di apertura.
* **[tick_value_with_size](./tick_value_with_size.md)** - **valori di tick e dimensioni del contratto** per più simboli (per il calcolo del P&L).

---

## 📚 Tutorial passo passo

Vuoi spiegazioni dettagliate con un'analisi del codice riga per riga? Consulta queste guide:

* **[positions_total - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 In parole semplici

* **positions_total** - **conteggio** rapido di quante posizioni sono aperte (senza dettagli).
* **opened_orders** - ottieni uno **snapshot completo** di tutti gli ordini pendenti e delle posizioni aperte.
* **opened_orders_tickets** - ottieni **solo gli ID dei ticket** (più efficiente dei dettagli completi).
* **order_history** - ottieni **ordini/operazioni passati** entro un intervallo di date.
* **positions_history** - ottieni **posizioni chiuse** con i dati di profitto/perdita.
* **tick_value_with_size** - ottieni i **valori di tick** per calcolare il profitto per pip.

> Regola pratica: se serve **solo il conteggio** - `positions_total()`; se servono gli **ID dei ticket** - `opened_orders_tickets()`; se servono i **dettagli completi** - `opened_orders()`; se serve lo **storico** - `order_history()` o `positions_history()`.

---

## Scelta rapida

| Se ti serve                                          | Usa                       | Restituisce                | Input principali                    |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Conteggio delle posizioni aperte                     | `positions_total`         | PositionsTotalData (conteggio) | *(nessuno)*                     |
| Dettagli completi degli ordini/posizioni aperti      | `opened_orders`           | OpenedOrdersData (liste)   | Modalità di ordinamento (opzionale) |
| Solo gli ID dei ticket degli elementi aperti         | `opened_orders_tickets`   | Liste di ID dei ticket     | *(nessuno)*                         |
| Ordini storici entro un intervallo di tempo          | `order_history`           | OrdersHistoryData          | from_dt, to_dt, modalità di ordinamento, pagina |
| Posizioni storiche chiuse                            | `positions_history`       | PositionsHistoryData       | sort_type, intervallo orario di apertura, pagina |
| Valori di tick e dimensioni del contratto            | `tick_value_with_size`    | TickValueWithSizeData      | Lista di nomi di simboli            |

---

## ℹ️ Riferimenti incrociati e insidie

* **positions_total** - il modo più veloce per verificare se esistono posizioni (solo conteggio, senza dettagli).
* **opened_orders vs opened_orders_tickets** - usa la versione con i ticket per un payload più leggero quando ti servono solo gli ID.
* **order_history vs positions_history** - order_history ottiene ordini/operazioni; positions_history ottiene posizioni chiuse.
* **Paginazione** - order_history e positions_history supportano la paginazione per grandi insiemi di dati (usa i parametri page e size).
* **Filtri temporali** - order_history usa l'orario di chiusura; positions_history usa l'orario di apertura.
* **Valore del tick** - necessario per calcolare il P&L per pip/tick; moltiplicalo per il movimento in pip e la dimensione del lotto.
* **Dimensione del contratto** - di solito 100.000 per le principali coppie forex, 100 per i metalli (varia a seconda del simbolo).

---

## 🟢 Snippet minimi

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Ottieni il conteggio delle posizioni aperte
data = await account.positions_total()
print(f"Posizioni aperte: {data.total_positions}")
```

```python
# Ottieni tutti gli ordini e le posizioni aperti
data = await account.opened_orders()

print(f"Ordini pendenti: {len(data.opened_orders)}")
print(f"Posizioni aperte: {len(data.position_infos)}")

# Mostra le posizioni
for pos in data.position_infos:
    print(f"Posizione #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Ottieni solo gli ID dei ticket (leggero)
data = await account.opened_orders_tickets()

print(f"Ticket degli ordini: {data.opened_orders_tickets}")
print(f"Ticket delle posizioni: {data.opened_position_tickets}")
```

```python
# Ottieni lo storico degli ordini degli ultimi 7 giorni
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Ordini totali: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Operazione: ${item.history_deal.profit:.2f}")
```

```python
# Ottieni le posizioni chiuse degli ultimi 30 giorni
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Posizioni chiuse: {len(data.history_positions)}")
print(f"Profitto totale: ${total_profit:+.2f}")
```

```python
# Ottieni i valori di tick per i simboli
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Valore del tick=${info.TradeTickValue:.2f}, "
          f"Dimensione del contratto={info.TradeContractSize:.0f}")
```

```python
# Verifica se è possibile aprire una nuova posizione (limite di posizioni)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Limite di posizioni raggiunto!")
else:
    print(f"[OK] È possibile aprire ancora {max_positions - data.total_positions} posizione/i")
```

```python
# Calcola il P&L flottante totale
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"P&L flottante totale: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Conto in drawdown")
```

```python
# Monitora le nuove posizioni
async def monitor_positions(interval: float = 5.0):
    """Monitora i cambiamenti nelle posizioni"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Nuova posizione: #{ticket}")
        for ticket in closed:
            print(f"[-] Posizione chiusa: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analizza le performance di trading
async def analyze_performance(days: int = 30):
    """Analizza le performance di trading degli ultimi N giorni"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nPerformance (ultimi {days} giorni):")
    print(f"  Operazioni totali: {total}")
    print(f"  Vincenti: {wins} ({win_rate:.1f}%)")
    print(f"  Perdenti: {losses}")
    print(f"  Profitto netto: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Calcola il profitto per pip per il dimensionamento della posizione
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Calcola la dimensione della posizione in base al rischio"""
    # Ottieni il valore del tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Supponendo 1 lotto
    profit_per_pip = info.TradeTickValue * 10  # 10 tick per pip

    # Calcola la dimensione del lotto
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Dimensionamento della posizione per {symbol}:")
    print(f"  Rischio: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Dimensione del lotto: {lots:.2f}")

    return lots

# Utilizzo:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Vedi anche

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - ottieni saldo, equity e leva del conto
* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - ottieni prezzi e parametri dei simboli
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - inserisci e gestisci le operazioni
