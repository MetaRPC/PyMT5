## symbol_params_many — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `symbol_params_many()` per recuperare **i parametri di tutti i simboli** tramite caricamento con paginazione.

Il metodo `symbol_params_many()` è progettato per il recupero in blocco delle informazioni di più simboli contemporaneamente. Poiché il numero di simboli può essere elevato, l'API usa la **paginazione**.

---

## Firma del metodo

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e viene chiamato con `await`
* I parametri della richiesta vengono passati tramite un oggetto `SymbolParamsManyRequest`
* Le impostazioni di paginazione vengono specificate nella richiesta
* Il metodo restituisce una pagina di dati per chiamata

---

## 🧩 Esempio di codice — Iterare tutte le pagine

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Pagina {page_number}: recuperati {len(data.symbol_infos)} simboli")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Totale simboli recuperati: {len(all_symbols)}")
    return all_symbols
```

In questo esempio, il metodo `symbol_params_many()` viene usato all'interno di un ciclo per recuperare in sequenza tutte le pagine.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Inizializzare i parametri di paginazione

```python
page_number = 0
items_per_page = 100
```

* `page_number` specifica il numero della pagina (la numerazione parte da `0`)
* `items_per_page` determina il numero massimo di simboli per pagina

La dimensione della pagina viene scelta dall'utente in base all'equilibrio tra velocità e volume di dati.

---

### 2️⃣ Formare la richiesta

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

A ogni passaggio del ciclo:

* viene creato un nuovo oggetto richiesta
* vi vengono impostati i parametri della pagina corrente

Il metodo non memorizza lo stato della paginazione — tutta la gestione delle pagine è dal lato del codice utente.

---

### 3️⃣ Recuperare una pagina di dati

```python
data = await account.symbol_params_many(request)
```

In questo passaggio:

* viene eseguita una chiamata asincrona
* il server restituisce una pagina di simboli
* la risposta contiene:

  * l'elenco dei parametri dei simboli per la pagina corrente
  * il numero totale di simboli (`symbols_total`)

---

### 4️⃣ Accumulare i risultati

```python
all_symbols.extend(data.symbol_infos)
```

I dati recuperati vengono aggiunti all'elenco complessivo.

L'API non aggrega automaticamente le pagine — questo viene fatto manualmente nel codice utente.

---

### 5️⃣ Condizioni di uscita dal ciclo

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Il ciclo termina quando:

* il numero di simboli raccolti raggiunge il conteggio totale

---

```python
if len(data.symbol_infos) == 0:
    break
```

Controllo di sicurezza aggiuntivo:

* se il server ha restituito una pagina vuota
* ulteriori richieste non hanno senso

---

### 6️⃣ Passare alla pagina successiva

```python
page_number += 1
```

Dopo aver elaborato la pagina corrente, il numero viene incrementato e il ciclo continua.

---

## Il ruolo del metodo di basso livello

Confine netto delle responsabilità:

**`symbol_params_many()`**:

* restituisce una pagina di parametri dei simboli
* riporta il numero totale di simboli
* non gestisce la paginazione
* non aggrega i dati

**`get_all_symbols()`**:

* gestisce i numeri di pagina
* accumula i risultati
* determina le condizioni di terminazione
* forma l'elenco finale

---

## Riepilogo

Questo esempio mostra lo schema standard del lavoro con i metodi di basso livello paginati:

> **richiedere la pagina → elaborare i dati → controllare le condizioni → richiedere la pagina successiva**

Il metodo `symbol_params_many()` fornisce l'accesso ai dati per pagine, mentre tutta la logica di iterazione e aggregazione è implementata dal lato del codice utente.
