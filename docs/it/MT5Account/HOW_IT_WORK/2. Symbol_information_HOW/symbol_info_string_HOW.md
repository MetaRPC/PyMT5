## symbol_info_string — Come funziona (SYMBOL_PATH)

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `symbol_info_string()` per recuperare una proprietà stringa di un simbolo e analizzarla a livello di codice applicativo.

L'esempio usa la proprietà `SYMBOL_PATH`, che descrive la posizione del simbolo nella gerarchia della Market Watch del terminale MetaTrader.

---

## Firma del metodo

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e viene chiamato con `await`
* `symbol` — nome del simbolo di trading
* `property` specifica quale proprietà stringa del simbolo recuperare
* Il metodo restituisce un oggetto che contiene il valore della proprietà stringa

---

## 🧩 Esempio di codice — Recuperare e analizzare il percorso del simbolo

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Percorso del simbolo: {path}")
print(f"Gerarchia: {' > '.join(folders)}")
```

In questo esempio, il metodo `symbol_info_string()` viene usato per recuperare il percorso del simbolo, dopodiché la stringa viene analizzata in livelli separati.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Richiedere una proprietà stringa del simbolo

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

In questo passaggio:

* viene eseguita una chiamata asincrona
* il nome del simbolo e il tipo di proprietà stringa vengono passati al terminale
* viene restituito un oggetto di risposta

Il metodo stesso non interpreta il valore — restituisce solo la stringa associata al simbolo.

---

### 2️⃣ Estrarre il valore

```python
path = result.value
```

Qui:

* `result.value` — normale stringa di Python
* valore di esempio:

```
Forex\\Majors\\EURUSD
```

Dopo questa riga il lavoro con l'API è concluso, viene usato solo il valore locale.

---

### 3️⃣ Analizzare la stringa in livelli

```python
folders = path.split("\\")
```

Il separatore dei livelli è il carattere `\\`.

Il risultato è un elenco di stringhe:

```python
["Forex", "Majors", "EURUSD"]
```

L'analisi della stringa viene eseguita interamente dal lato del codice utente.

---

### 4️⃣ Rappresentazione leggibile

```python
print(f"Gerarchia: {' > '.join(folders)}")
```

Questo passaggio non è legato all'API.

Serve solo per:

* la visualizzazione della gerarchia
* il debug
* l'output nell'interfaccia

---

## Cosa significa SYMBOL_PATH

`SYMBOL_PATH` è una descrizione testuale di **dove si trova il simbolo nell'albero della Market Watch** del terminale MetaTrader.

L'ultimo elemento del percorso corrisponde sempre al simbolo stesso, mentre tutti gli elementi precedenti sono i gruppi in cui viene visualizzato.

Ad esempio:

```
Forex\\Majors\\EURUSD
```

significa:

> il simbolo `EURUSD` si trova nel gruppo `Majors`, che è nel gruppo `Forex`

---

## Nota importante

La struttura di `SYMBOL_PATH`:

* non è standardizzata
* può differire tra i broker
* può avere profondità diversa

Pertanto, il percorso va considerato come **metadato descrittivo**, non come un formato rigido.

---

## Riepilogo

In questo esempio, `symbol_info_string()` viene usato per recuperare una proprietà stringa di un simbolo e analizzarla nel codice applicativo.

Il metodo restituisce la stringa senza interpretarla, mentre tutta la logica per analizzare e usare il valore è interamente dal lato dell'utente.
