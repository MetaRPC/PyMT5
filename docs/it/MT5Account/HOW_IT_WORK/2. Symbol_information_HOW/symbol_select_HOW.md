## symbol_select — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `symbol_select()` per **gestire il contenuto della Market Watch** — aggiungere e rimuovere simboli.

L'esempio implementa un compito pratico: ripulire la Market Watch da tutti i simboli tranne un elenco predefinito.

---

## Firma del metodo

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e viene chiamato con `await`
* `symbol` — nome del simbolo di trading
* `select=True` aggiunge il simbolo alla Market Watch
* `select=False` rimuove il simbolo dalla Market Watch
* Il metodo restituisce il risultato dell'operazione

---

## 🧩 Esempio di codice — Pulizia della Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Rimosso: {symbol}")

    print(f"Rimossi {len(removed)} simboli dalla Market Watch")
    return removed
```

Questo esempio mostra l'uso pratico di `symbol_select()` per gestire l'elenco dei simboli visualizzati.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Ottenere il numero di simboli selezionati

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

In questo passaggio:

* viene richiesto il numero di simboli nella Market Watch
* questo valore viene usato come limite dell'iterazione

---

### 2️⃣ Iterare i simboli per indice

```python
for i in range(total):
```

Il codice itera in sequenza su tutti i simboli attualmente aggiunti alla Market Watch.

---

### 3️⃣ Ottenere il nome del simbolo

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

In questo passaggio:

* il nome del simbolo viene ottenuto per indice
* il nome viene usato per decidere sulla rimozione

---

### 4️⃣ Rimuovere il simbolo dalla Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Se il simbolo non è nell'elenco `keep_symbols`:

* `symbol_select()` viene chiamato con `select=False`
* viene inviato al terminale un comando per rimuovere il simbolo dalla Market Watch

---

### 5️⃣ Controllare il risultato dell'operazione

```python
if data.success:
```

Il metodo restituisce un oggetto con un flag `success`:

* `True` — operazione completata con successo
* `False` — operazione non completata

Il codice utente decide come interpretare il risultato.

---

## Il ruolo del metodo di basso livello

Confine netto delle responsabilità:

**`symbol_select()`**:

* aggiunge o rimuove un simbolo dalla Market Watch
* esegue una specifica operazione
* restituisce il risultato dell'operazione

**`cleanup_market_watch()`**:

* determina quali simboli mantenere
* gestisce l'iterazione dell'elenco
* decide sulla rimozione
* aggrega il risultato

---

## Riepilogo

Questo esempio illustra lo schema di gestione dello stato tramite un'API di basso livello:

> **ottenere lo stato attuale → prendere una decisione → modificare lo stato → controllare il risultato**

Il metodo `symbol_select()` esegue un'operazione atomica di aggiunta o rimozione di un simbolo, mentre tutta la logica di gestione della Market Watch è implementata dal lato del codice utente.
