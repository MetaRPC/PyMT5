## symbol_is_synchronized — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `symbol_is_synchronized()` per determinare **se un simbolo è pronto per l'uso**, e come implementare su questa base l'attesa della sincronizzazione del simbolo con il server.

La sincronizzazione del simbolo significa che:

* il terminale ha caricato i dati dello strumento
* il simbolo è disponibile per recuperare quotazioni, sessioni e tick

Finché la sincronizzazione non è completata, molti metodi di mercato possono restituire dati vuoti o errati.

---

## Firma del metodo

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e viene chiamato con `await`
* `symbol` — nome del simbolo di trading
* Il metodo restituisce un oggetto con il flag di sincronizzazione
* Il metodo non avvia la sincronizzazione, si limita a riportare lo stato attuale

---

## 🧩 Esempio di codice — Attendere la sincronizzazione del simbolo

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} già sincronizzato")
        return True

    print(f"Selezione di {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} sincronizzato dopo {attempt + 1} tentativo/i")
            return True

        print(f"Tentativo {attempt + 1}/{max_retries}: ancora in attesa...")

    print(f"Sincronizzazione di {symbol} non riuscita dopo {max_retries} tentativi")
    return False
```

Questo esempio mostra uno schema tipico: **controllo → avvio → attesa → nuovo controllo**.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Controllare lo stato di sincronizzazione attuale

```python
result = await account.symbol_is_synchronized(symbol)
```

In questo passaggio:

* viene eseguita una chiamata asincrona
* il server riporta se il simbolo è sincronizzato
* il risultato è disponibile nel campo `result.synchronized`

Se il valore è `True`, non è necessario alcun lavoro aggiuntivo.

---

### 2️⃣ Selezionare il simbolo nel terminale

```python
await account.symbol_select(symbol, True)
```

Se il simbolo non è ancora sincronizzato:

* viene forzatamente selezionato (aggiunto) alla Market Watch
* questo avvia il processo di caricamento dei dati del simbolo

Importante: la sincronizzazione non avviene istantaneamente.

---

### 3️⃣ Controlli ripetuti con attesa

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Viene implementata un'attesa con ritardo crescente:

* primo tentativo — dopo 0,5 secondi
* in seguito il ritardo aumenta gradualmente

Questo consente al server di completare il caricamento dei dati.

---

### 4️⃣ Controllare il risultato dopo l'attesa

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Dopo ogni pausa:

* viene eseguito un nuovo controllo
* se la sincronizzazione è completata, la funzione restituisce `True`

---

### 5️⃣ Gestire la sincronizzazione non riuscita

```python
print(f"Sincronizzazione di {symbol} non riuscita dopo {max_retries} tentativi")
return False
```

Se dopo tutti i tentativi il simbolo non è sincronizzato:

* viene considerato non disponibile
* non viene eseguito alcun ulteriore lavoro con esso

---

## Il ruolo del metodo di basso livello

Confine netto delle responsabilità:

**`symbol_is_synchronized()`**:

* riporta lo stato di sincronizzazione attuale del simbolo
* non avvia il caricamento dei dati
* non attende il completamento della sincronizzazione

**`ensure_symbol_synchronized()`**:

* decide cosa fare quando la sincronizzazione è assente
* avvia la selezione del simbolo
* implementa l'attesa e i nuovi tentativi
* prende la decisione finale

---

## Riepilogo

Questo esempio illustra uno schema tipico del lavoro con gli stati in un'API di basso livello:

> **controllare lo stato → avviare un'azione → ricontrollare → decisione**

Il metodo `symbol_is_synchronized()` fornisce solo informazioni sullo stato attuale, mentre tutta la logica per l'attesa e la gestione del processo di sincronizzazione è implementata dal lato del codice utente.
