## symbol_name — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come recuperare **i nomi dei simboli di trading per indice** utilizzando il metodo asincrono di basso livello `symbol_name()` e come costruire su questa base, in modo sicuro, un elenco di simboli con gestione degli errori.

Il metodo `symbol_name()` in sé è molto semplice — restituisce il nome del simbolo per un dato indice. Tuttavia, in pratica, viene quasi sempre usato **in coppia con `symbols_total()`** e all'interno di un ciclo.

---

## Firma del metodo

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e viene chiamato con `await`
* `index` — indice del simbolo (la numerazione parte da `0`)
* `selected` determina da dove viene preso l'elenco dei simboli:

  * `True` — solo i simboli dalla Market Watch
  * `False` — tutti i simboli disponibili
* Il metodo restituisce un oggetto con il nome del simbolo

---

## 🧩 Esempio di codice — Recupero sicuro dell'elenco dei simboli

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Errore nel recupero del simbolo all'indice {i}: {e}")
                continue

        print(f"Recuperati con successo {len(symbols)} simboli su {total}")

    except Exception as e:
        print(f"Errore nel recupero del numero di simboli: {e}")

    return symbols
```

Questo esempio mostra un modo resistente agli errori per iterare l'elenco dei simboli.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Ottenere il numero di simboli

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

In questo passaggio:

* viene eseguita una chiamata di basso livello separata
* il server restituisce il numero totale di simboli
* questo valore viene usato come limite del ciclo

Senza questo passaggio, è impossibile usare correttamente `symbol_name()`.

---

### 2️⃣ Iterare gli indici

```python
for i in range(total):
```

Il codice itera su tutti gli indici possibili:

* ogni indice corrisponde a un simbolo
* l'ordine è determinato dal server

Gli indici non sono identificatori stabili dei simboli.

---

### 3️⃣ Ottenere il nome del simbolo per indice

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

In questo passaggio:

* viene eseguita una chiamata asincrona
* il server restituisce il nome del simbolo per l'indice indicato
* il nome è disponibile nel campo `symbol_data.name`

Il metodo non restituisce alcuna informazione aggiuntiva sul simbolo.

---

### 4️⃣ Gestione locale degli errori

```python
except Exception as e:
    print(f"Errore nel recupero del simbolo all'indice {i}: {e}")
    continue
```

Qui viene implementata un'importante logica di protezione:

* un errore nel recupero di un simbolo non interrompe l'intero processo
* l'indice problematico viene semplicemente saltato
* il ciclo continua

Questo è particolarmente importante quando si lavora con elenchi di simboli di grandi dimensioni.

---

### 5️⃣ Gestione dell'errore sul numero di simboli

```python
except Exception as e:
    print(f"Errore nel recupero del numero di simboli: {e}")
```

Se non è stato possibile recuperare il numero totale di simboli:

* ogni ulteriore iterazione è impossibile
* la funzione restituisce un elenco vuoto

---

## Il ruolo del metodo di basso livello

Confine netto delle responsabilità:

**`symbol_name()`**:

* restituisce il nome del simbolo per indice
* non conosce il numero totale di simboli
* non gestisce l'iterazione dell'elenco
* non gestisce gli errori di iterazione

**`get_symbols_safe()`**:

* recupera il numero di simboli
* gestisce il ciclo
* gestisce gli errori
* forma l'elenco finale

---

## Riepilogo

Questo esempio illustra lo schema standard del lavoro con i metodi di basso livello basati su indice:

> **ottenere la dimensione → iterare → gestire gli errori → raccogliere il risultato**

Il metodo `symbol_name()` fornisce un accesso minimo ai dati, mentre tutta la logica di iterazione e di resilienza è implementata dal lato del codice utente.
