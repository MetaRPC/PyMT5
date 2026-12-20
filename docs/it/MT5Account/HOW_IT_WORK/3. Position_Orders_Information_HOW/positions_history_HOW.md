## positions_history — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `positions_history()` per recuperare **lo storico delle posizioni chiuse di un dato periodo** e utilizzarlo per **esportare i dati in un formato esterno (CSV)**.

In questo scenario, il metodo funge da fonte di dati storici, mentre tutta la logica di formattazione, calcolo e salvataggio del risultato è implementata a carico del codice dell'applicazione.

---

## Firma del metodo

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* il metodo è asincrono e viene chiamato con `await`
* `open_from` / `open_to` definiscono l'intervallo di tempo di apertura delle posizioni
* `size=0` significa che tutti i record vengono restituiti in un'unica risposta
* il metodo restituisce solo i dati storici senza alcuna aggregazione

---

## 🧩 Esempio di codice — Esportare lo storico delle posizioni in CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Esporta le posizioni chiuse in CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Simbolo', 'Ora di apertura', 'Ora di chiusura',
            'Volume', 'Prezzo di apertura', 'Prezzo di chiusura',
            'Profitto', 'Commissione', 'Swap', 'Totale'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Esportate {len(data.history_positions)} posizioni in {filename}")
```

Questo esempio mostra uno scenario completo di esportazione dei dati a livello di applicazione, costruito sopra un metodo di basso livello.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Chiamare il metodo positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

In questo passaggio:

* viene effettuata una richiesta asincrona al server
* il server filtra le posizioni storiche in base all'orario di apertura
* i dati vengono restituiti come elenco `history_positions`

Il metodo non esegue alcun calcolo né modifica i dati.

---

### 2️⃣ Preparare il file CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Questa è interamente logica dell'applicazione:

* la scelta del formato (CSV)
* la codifica
* il metodo di scrittura dei dati

L'API non partecipa a questo processo.

---

### 3️⃣ Scrivere l'intestazione

```python
writer.writerow([
    'Ticket', 'Simbolo', 'Ora di apertura', 'Ora di chiusura',
    'Volume', 'Prezzo di apertura', 'Prezzo di chiusura',
    'Profitto', 'Commissione', 'Swap', 'Totale'
])
```

Le intestazioni delle colonne:

* sono definite dall'applicazione
* riflettono l'insieme di campi selezionato

---

### 4️⃣ Iterare sulle posizioni storiche

```python
for pos in data.history_positions:
```

Ogni elemento `pos` rappresenta una posizione chiusa e contiene:

* identificatori
* prezzi di apertura e di chiusura
* metriche finanziarie

---

### 5️⃣ Conversione dell'orario

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

I valori di tempo:

* arrivano in formato protobuf
* vengono convertiti in `datetime` per una formattazione comoda

---

### 6️⃣ Calcoli dell'applicazione

```python
total = pos.profit - pos.commission + pos.swap
```

Il calcolo del risultato finale della posizione:

* viene eseguito lato client
* l'API non calcola valori aggregati

---

### 7️⃣ Scrivere una riga nel CSV

```python
writer.writerow([...])
```

In questo passaggio:

* vengono selezionati i campi necessari della posizione
* i dati vengono convertiti in formato stringa
* viene formata una riga del file CSV

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`positions_history()`**:

* restituisce lo storico delle posizioni in base ai filtri specificati
* esegue l'ordinamento e il filtraggio temporale
* non analizza né formatta i dati

**Codice dell'applicazione**:

* definisce il formato di esportazione
* esegue i calcoli
* gestisce l'output dei dati

---

## Riepilogo

Questo esempio illustra lo schema standard per lavorare con i dati storici:

> **recuperare lo storico → trasformare i dati → salvare in un formato esterno**

Il metodo `positions_history()` fornisce l'accesso alle posizioni storiche, mentre tutta la logica di esportazione e di elaborazione dei dati è implementata interamente a carico dell'applicazione.
