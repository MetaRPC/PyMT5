## order_history — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `order_history()` per recuperare **i dati storici di trading di un intervallo di tempo determinato** ed eseguire **un'analisi personalizzata delle operazioni** lato client.

In questo scenario, il metodo viene utilizzato come fonte di dati grezzi per calcolare:

* il numero di operazioni vincenti
* il numero di operazioni in perdita
* il tasso di successo
* il profitto e la perdita totali

Tutta la logica di analisi è implementata nel codice dell'applicazione.

---

## Firma del metodo

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e viene chiamato con `await`
* `from_dt` / `to_dt` definiscono l'intervallo di tempo per il recupero dello storico
* `items_per_page=0` disattiva la paginazione e restituisce tutti i dati in una volta sola
* Il metodo restituisce i record storici senza alcuna analisi

---

## 🧩 Esempio di codice — Analisi delle operazioni vincenti e in perdita

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analizza le operazioni vincenti e quelle in perdita"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Statistiche di trading:")
    print(f"  Totale operazioni: {total_trades}")
    print(f"  Vincenti: {wins} ({win_rate:.1f}%)")
    print(f"  In perdita: {losses}")
    print(f"  Profitto delle vincenti: ${total_win_profit:.2f}")
    print(f"  Risultato delle operazioni in perdita: ${total_loss_profit:.2f}")
    print(f"  Profitto netto: ${result['net_profit']:+.2f}")

    return result
```

Questo esempio mostra un flusso di analisi completo a livello di applicazione, costruito sopra i dati storici grezzi.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Chiamare il metodo order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

In questo passaggio:

* viene eseguita una richiesta asincrona
* il server restituisce tutti i record storici compresi nell'intervallo di tempo indicato
* non viene applicato alcun filtraggio, aggregazione o classificazione

Il risultato rappresenta **dati storici di trading grezzi**.

---

### 2️⃣ Inizializzare i contatori e gli accumulatori

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Queste variabili fanno parte della logica dell'applicazione:

* l'API non tiene traccia delle statistiche di vittorie/perdite
* tutti i contatori vengono inizializzati manualmente

---

### 3️⃣ Iterare sui record storici

```python
for item in data.history_data:
```

`history_data` è un elenco di record storici.

Ogni record può rappresentare entità diverse (ordini, operazioni, ecc.), quindi il codice dell'applicazione deve decidere cosa elaborare.

---

### 4️⃣ Filtrare solo le operazioni eseguite

```python
if item.history_deal:
```

In questo esempio:

* vengono analizzate solo le operazioni eseguite
* i record senza un'operazione vengono ignorati

Questa regola di filtraggio è interamente definita dall'applicazione.

---

### 5️⃣ Classificare le operazioni in base al profitto

```python
profit = item.history_deal.profit
```

Il valore del profitto viene quindi classificato:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

L'API non definisce cosa costituisca una vincita o una perdita.

---

### 6️⃣ Calcolare le statistiche finali

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Tutti i calcoli statistici, compresa la gestione dei casi limite, vengono eseguiti nel codice dell'applicazione.

---

### 7️⃣ Costruire l'oggetto del risultato

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Il risultato analitico finale è un costrutto puramente lato client.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`order_history()`**:

* recupera i record storici di trading
* filtra per intervallo di tempo
* supporta l'ordinamento e la paginazione
* non analizza né aggrega i dati

**Codice dell'applicazione**:

* seleziona quali record elaborare
* definisce la logica di vincita/perdita
* calcola le statistiche
* produce l'output analitico

---

## Riepilogo

Questo esempio illustra lo schema standard per lavorare con i dati storici:

> **recuperare lo storico grezzo → filtrare i record → analizzare i risultati → costruire le statistiche**

Il metodo `order_history()` fornisce l'accesso ai dati storici, mentre tutta la logica di analisi e di decisione resta a carico dell'applicazione.
