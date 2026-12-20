## symbols_total — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `symbols_total()` per ottenere **il numero di simboli di trading** e calcolare su questa base l'utilizzo della Market Watch.

Il metodo `symbols_total()` restituisce solo un valore numerico — il numero totale di simboli. Tutta l'analisi e l'interpretazione vengono eseguite dal lato del codice utente.

---

## Firma del metodo

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e viene chiamato con `await`
* `selected_only=True` — conta solo i simboli dalla Market Watch
* `selected_only=False` — conta tutti i simboli disponibili sul server
* Il metodo restituisce un oggetto con il valore numerico `total`

---

## 🧩 Esempio di codice — Calcolo dell'utilizzo della Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Utilizzo della Market Watch:")
    print(f"  In uso {used} di {total} simboli ({usage_pct:.1f}%)")

    return result
```

In questo esempio, il metodo viene chiamato due volte con parametri diversi per confrontare il numero totale di simboli e il numero di simboli aggiunti alla Market Watch.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Ottenere il numero totale di simboli

```python
all_data = await account.symbols_total(selected_only=False)
```

In questo passaggio:

* viene eseguita una chiamata asincrona
* il server restituisce il conteggio di tutti i simboli disponibili sulla piattaforma
* il valore è disponibile nel campo `all_data.total`

---

### 2️⃣ Ottenere il numero di simboli della Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Qui il metodo viene usato di nuovo, ma per una porzione di dati diversa:

* vengono contati solo i simboli aggiunti alla Market Watch
* il risultato viene restituito anche nel campo `mw_data.total`

---

### 3️⃣ Estrarre i valori numerici

```python
total = all_data.total
used = mw_data.total
```

In questa fase:

* l'API non viene più usata
* segue il normale lavoro con i numeri in Python

---

### 4️⃣ Calcolare la percentuale di utilizzo

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Il codice utente:

* protegge dalla divisione per zero
* calcola la percentuale di simboli aggiunti alla Market Watch

---

### 5️⃣ Formare il risultato

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Il metodo `symbols_total()` restituisce solo un numero, mentre la struttura del risultato viene formata interamente dal lato dell'utente.

---

## Il ruolo del metodo di basso livello

Confine netto delle responsabilità:

**`symbols_total()`**:

* restituisce il numero di simboli
* non confronta i valori
* non calcola percentuali
* non trae conclusioni

**`calculate_mw_usage()`**:

* chiama il metodo con parametri diversi
* confronta i risultati
* esegue i calcoli
* forma le statistiche

---

## Riepilogo

Questo esempio illustra uno schema semplice ma importante del lavoro con un'API di basso livello:

> **ottenere valori numerici → eseguire un calcolo → interpretare il risultato**

Il metodo `symbols_total()` fornisce i dati di base, mentre tutta l'analisi e le conclusioni rimangono dal lato del codice utente.
