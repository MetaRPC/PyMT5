## symbol_info_integer — Come funziona

---

## 📌 Panoramica

Questo esempio illustra come recuperare **le proprietà intere di un simbolo di trading** utilizzando il metodo asincrono di basso livello `symbol_info_integer()`.

Il metodo viene usato per leggere i parametri del simbolo che in MetaTrader sono rappresentati come interi: numero di cifre decimali, spread, modalità di trading e altre caratteristiche numeriche.

Ogni chiamata al metodo richiede **una specifica proprietà intera di un simbolo**.

---

## Firma del metodo

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e deve essere chiamato con `await`
* `symbol` — nome del simbolo di trading (ad esempio `"EURUSD"`)
* `property` specifica **quale proprietà intera del simbolo** recuperare
* `deadline` e `cancellation_event` controllano il tempo di esecuzione
* Il metodo restituisce un oggetto con il valore della proprietà intera

---

## 🧩 Esempio di codice — Ottenere Digits e Spread

```python
# Ottenere i digits (cifre decimali)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Ottenere lo spread in points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

In questo esempio, `symbol_info_integer()` viene usato per recuperare i parametri che influenzano direttamente i calcoli dei prezzi e le condizioni di trading del simbolo.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Richiedere il numero di cifre decimali

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

In questo passaggio viene eseguita una chiamata asincrona.

* Il nome del simbolo viene passato al metodo
* Il secondo argomento specifica il tipo di proprietà intera (`SYMBOL_DIGITS`)
* Il terminale restituisce un oggetto di risposta con il risultato

Il valore numerico vero e proprio si trova nel campo `result.value`.

---

### 2️⃣ Usare il valore recuperato

```python
print(f"Digits: {result.value}")
```

* `result.value` — numero di cifre decimali
* Tipo del valore — `int`
* Il valore può essere usato direttamente nei calcoli dei prezzi

In questa fase non avvengono ulteriori chiamate all'API.

---

### 3️⃣ Richiedere lo spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Il metodo viene chiamato di nuovo per lo stesso simbolo, ma con una proprietà diversa.

Importante:

* Ogni chiamata recupera **esattamente una proprietà**
* I valori non vengono memorizzati automaticamente nella cache
* Ogni proprietà viene richiesta con una chiamata separata

---

### 4️⃣ Lavorare con il valore dello spread

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread in points
* Il valore è un intero
* Usato direttamente, senza conversioni

---

## Riepilogo

In questo esempio, `symbol_info_integer()` viene usato come fonte di parametri interi dei simboli di trading.

Il metodo viene chiamato separatamente per ogni proprietà richiesta, e tutta la logica per l'utilizzo dei valori recuperati rimane dal lato del codice chiamante.
