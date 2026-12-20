## opened_orders — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `opened_orders()` per ottenere **un'istantanea dello stato attuale dell'account di trading**:

* l'elenco degli ordini pendenti
* l'elenco delle posizioni aperte

Il metodo viene utilizzato per monitorare l'account, visualizzare lo stato di trading e prendere decisioni successive.

---

## Firma del metodo

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e viene chiamato con `await`
* `sort_mode` influisce **solo sull'ordine degli ordini pendenti**
* le posizioni vengono restituite senza ordinamento
* Il metodo restituisce un unico oggetto con lo stato aggregato

---

## 🧩 Esempio di codice — Ottenere gli ordini pendenti e le posizioni aperte

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Ordini pendenti: {len(data.opened_orders)}")
print(f"Posizioni aperte: {len(data.position_infos)}")

# Mostra le posizioni
for pos in data.position_infos:
    print(
        f"Posizione #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P&L: ${pos.profit:.2f}"
    )

# Mostra gli ordini
for order in data.opened_orders:
    print(
        f"Ordine #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Questo esempio mostra come lavorare con il risultato senza filtri o trasformazioni aggiuntive.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Chiamare il metodo opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

In questo passaggio:

* viene eseguita una richiesta asincrona
* il server forma lo stato di trading attuale dell'account
* i dati vengono restituiti in un unico oggetto

Questo oggetto rappresenta **un'istantanea dello stato in un momento preciso**.

---

### 2️⃣ Struttura del risultato

La risposta contiene due elenchi indipendenti:

```python
data.opened_orders     # ordini pendenti
data.position_infos    # posizioni aperte
```

Sono entità profondamente diverse:

* le posizioni — operazioni già aperte
* gli ordini — istruzioni in attesa di esecuzione

Vengono restituiti insieme perché riflettono lo stesso stato dell'account.

---

### 3️⃣ Contare gli ordini e le posizioni

```python
len(data.opened_orders)
len(data.position_infos)
```

Qui:

* gli elenchi sono già formati dal server
* il client si limita a contarne gli elementi

Il metodo non filtra né nasconde i dati.

---

### 4️⃣ Iterare sulle posizioni aperte

```python
for pos in data.position_infos:
```

Ogni elemento dell'elenco delle posizioni contiene un insieme di campi, come:

* `ticket` — identificatore della posizione
* `symbol` — strumento di trading
* `volume` — volume della posizione
* `price_open` — prezzo di apertura
* `profit` — profitto o perdita attuale

Il codice dell'applicazione:

* seleziona i campi necessari
* formatta l'output
* decide cosa considerare importante

---

### 5️⃣ Iterare sugli ordini pendenti

```python
for order in data.opened_orders:
```

Gli ordini pendenti:

* non hanno un profitto attuale
* usano `volume_initial` invece di `volume`
* esistono separatamente dalle posizioni

Questo evidenzia perché il metodo restituisce due elenchi diversi.

---

### 6️⃣ Il ruolo del parametro sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Importante:

* l'ordinamento si applica **solo agli ordini pendenti**
* le posizioni non vengono ordinate
* l'ordinamento viene eseguito lato server

Il client riceve un elenco di ordini già ordinato.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`opened_orders()`**:

* restituisce lo stato attuale di ordini e posizioni
* aggrega i dati lato server
* non li filtra né li analizza
* non prende decisioni di trading

**Codice dell'applicazione**:

* decide quali campi utilizzare
* come visualizzare i dati
* quali azioni eseguire successivamente

---

## Riepilogo

Questo esempio illustra lo schema di base per lavorare con i metodi aggreganti di basso livello:

> **ottenere un'istantanea dello stato → analizzare i dati → prendere una decisione**

Il metodo `opened_orders()` fornisce lo stato di trading attuale, mentre tutta la logica di analisi e le azioni successive restano a carico del codice dell'applicazione.
