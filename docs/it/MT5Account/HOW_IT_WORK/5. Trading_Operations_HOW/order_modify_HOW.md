## order_modify — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo di basso livello `order_modify()` per **modificare i parametri di un ordine già esistente**, nello specifico — **cambiare il prezzo di entrata di un ordine pendente**.

Importante da capire:

* l'ordine **esiste già**
* ha un `ticket`
* il metodo **non crea un nuovo ordine**
* il metodo **non apre una posizione**

Viene usato quando è necessario adattare un ordine già piazzato alla situazione di mercato corrente.

---

## Firma del metodo

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Punti chiave:

* il metodo è asincrono
* esegue un'azione di trading reale
* opera su un ordine esistente tramite `ticket`
* modifica **solo i parametri specificati esplicitamente**

---

## 🧩 Esempio di codice — Modificare il prezzo di un ordine pendente

```python
# Ottenere il prezzo corrente dello strumento
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Calcolare il nuovo prezzo (15 pips sotto il mercato)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Creare la richiesta di modifica dell'ordine
request = OrderModifyRequest(
    ticket=789012,      # ticket dell'ordine pendente esistente
    stop_loss=0,        # l'SL non viene modificato
    take_profit=0,      # il TP non viene modificato
    price=new_price     # nuovo prezzo di entrata
)

result = await account.order_modify(request)
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Ottenere il prezzo di mercato corrente

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

In questo passaggio:

* viene richiesto l'ultimo tick per il simbolo
* viene usato il prezzo Bid corrente
* l'API restituisce solo dati di mercato, senza logica di trading

Il prezzo viene usato come base per calcolare il nuovo prezzo dell'ordine.

---

### 2️⃣ Calcolare il nuovo prezzo per l'ordine pendente

```python
new_price = current_bid - (15 * pip_size)
```

Questa è logica di trading dell'utente:

* l'ordine viene spostato sotto il prezzo corrente
* scenario tipico per un BUY LIMIT
* l'entità dello spostamento (15 pips) è stabilita dalla strategia

L'API non partecipa a questo passaggio.

---

### 3️⃣ Creare OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Punti chiave:

* `ticket` — identificatore dell'ordine da modificare
* **viene modificato solo il parametro `price`**
* i parametri SL e TP sono indicati esplicitamente come non modificati

Il metodo `order_modify()` non fa supposizioni e non modifica i parametri che non sono stati passati.

---

### 4️⃣ Inviare il comando di modifica

```python
result = await account.order_modify(request)
```

In questa fase:

* viene inviato un comando di trading al server
* il server verifica la validità del nuovo prezzo
* vengono prese in considerazione le restrizioni del broker e le regole di trading

L'ordine viene modificato oppure l'operazione viene rifiutata.

---

### 5️⃣ Risultato dell'operazione

La risposta contiene:

* il codice di esecuzione dell'operazione
* la descrizione del risultato
* le informazioni aggiornate dell'ordine

Il risultato **deve essere verificato** dal codice dell'utente.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`order_modify()`**:

* accetta la richiesta di modifica dell'ordine
* tenta di applicare le modifiche sul server
* restituisce il risultato tecnico
* non calcola la logica di trading

**Codice dell'utente**:

* decide quando e perché cambiare l'ordine
* calcola il nuovo prezzo
* seleziona i parametri da modificare
* analizza il risultato dell'operazione

---

## Riepilogo

Il metodo `order_modify()` viene usato per la **modifica precisa dei parametri di un ordine esistente**.

Pattern di utilizzo corretto:

> **ottenere i dati di mercato → calcolare i nuovi parametri → inviare la modifica → verificare il risultato**

È uno strumento fondamentale per la gestione dinamica degli ordini pendenti nelle strategie di trading automatizzato.
