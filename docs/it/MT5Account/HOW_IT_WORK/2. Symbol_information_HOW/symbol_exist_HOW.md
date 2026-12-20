## symbol_exist — Come funziona

---

## 📌 Panoramica

Questo esempio illustra come verificare **se un simbolo di trading esiste nel terminale** utilizzando il metodo asincrono di basso livello `symbol_exist()`.

Il metodo viene usato per una validazione di base dei dati di input: prima di una sottoscrizione, prima di operare o prima di caricare i parametri di un simbolo.

Risponde a una sola domanda:

> *Un simbolo con questo nome è noto al terminale?*

---

## Firma del metodo

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e deve essere chiamato con `await`
* `symbol` — nome del simbolo come stringa (ad esempio `"EURUSD"`)
* `deadline` e `cancellation_event` controllano il tempo di esecuzione
* Il metodo restituisce un oggetto con le informazioni sull'esistenza del simbolo

---

## 🧩 Esempio di codice — Controllare più simboli

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'esiste' if exists else 'non trovato'}")

    return results
```

In questo esempio, `symbol_exist()` viene usato per controllare in sequenza un elenco di simboli.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Iterare l'elenco dei simboli

```python
for symbol in symbols:
```

La funzione itera su un elenco di stringhe, dove ogni stringa è il nome di un simbolo di trading.

I controlli vengono eseguiti **in sequenza**, per ogni simbolo separatamente.

---

### 2️⃣ Verificare l'esistenza del simbolo

```python
data = await account.symbol_exist(symbol=symbol)
```

In questo passaggio viene eseguita una chiamata asincrona.

* Il nome del simbolo viene passato al metodo
* Il terminale verifica se tale simbolo è noto
* Il risultato viene restituito come oggetto di risposta

Il metodo non genera un errore se il simbolo non viene trovato — questa informazione è restituita nei dati della risposta.

---

### 3️⃣ Estrarre il risultato del controllo

```python
results[symbol] = data.exists
```

L'oggetto di risposta contiene il campo `exists`.

* `True` — il simbolo esiste
* `False` — il simbolo non è stato trovato

Nel dizionario viene salvato solo questo dato, senza ulteriori informazioni sul simbolo.

---

### 4️⃣ Elaborare i risultati

```python
for symbol, exists in results.items():
```

Dopo aver completato tutti i controlli, i risultati vengono elaborati separatamente.

Questo consente di:

* Raccogliere prima i dati
* Prendere poi decisioni o mostrare informazioni

---

### 5️⃣ Mostrare le informazioni

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'esiste' if exists else 'non trovato'}")
```

Qui viene usata la normale logica applicativa:

* Viene formato uno status leggibile
* Vengono mostrati il nome del simbolo e il risultato del controllo

Questo codice non influisce sul controllo stesso — serve solo per comodità.

---

## Riepilogo

In questo esempio, `symbol_exist()` viene usato come modo semplice per verificare la correttezza dei nomi dei simboli.

Il metodo viene chiamato per ogni simbolo separatamente, restituisce le informazioni sulla sua esistenza, e tutta la logica di elaborazione dei risultati rimane dal lato del codice chiamante.
