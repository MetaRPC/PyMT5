## symbol_info_double — Come funziona

---

## 📌 Panoramica

Questo esempio illustra come recuperare una **proprietà numerica di un simbolo di trading** utilizzando il metodo asincrono di basso livello `symbol_info_double()`.

Il metodo viene usato per leggere i parametri del simbolo che in MetaTrader sono rappresentati come numeri a virgola mobile: swap, spread, passo del prezzo, distanze minime e altre caratteristiche di trading.

Ogni chiamata al metodo richiede **una specifica proprietà numerica di un simbolo**.

---

## Firma del metodo

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e deve essere chiamato con `await`
* `symbol` — nome del simbolo di trading (ad esempio `"GBPUSD"`)
* `property` specifica **quale proprietà numerica del simbolo** recuperare
* `deadline` e `cancellation_event` controllano il tempo di esecuzione
* Il metodo restituisce un oggetto con il valore della proprietà numerica

---

## 🧩 Esempio di codice — Ottenere i tassi di swap di un simbolo

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Ottenere lo swap per le posizioni lunghe
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Ottenere lo swap per le posizioni corte
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap per {symbol}:")
    print(f"  Lungo: {long_swap_data.value:.2f}")
    print(f"  Corto: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

In questo esempio, `symbol_info_double()` viene usato per recuperare i valori di swap per le posizioni lunghe e corte di un simbolo.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Richiedere una proprietà numerica del simbolo

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

In questo passaggio viene eseguita una chiamata asincrona.

* Il nome del simbolo viene passato al metodo
* Il secondo argomento specifica il tipo di proprietà numerica
* Viene eseguita una richiesta al terminale

Il risultato è un oggetto di risposta che contiene il valore della proprietà.

---

### 2️⃣ Chiamata ripetuta per un'altra proprietà

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Il metodo viene chiamato di nuovo, ma con un valore `property` diverso.

Importante:

* Ogni chiamata richiede **esattamente una proprietà**
* I valori non vengono memorizzati nella cache
* Ogni parametro viene recuperato con una richiesta separata

---

### 3️⃣ Estrarre il valore numerico

```python
long_swap_data.value
short_swap_data.value
```

L'oggetto restituito contiene un campo `value`.

* Questo campo contiene il valore numerico della proprietà
* Il tipo del valore è `float`

Dopo aver estratto `.value`, puoi lavorare con il numero come con un normale valore Python.

---

### 4️⃣ Usare i dati recuperati

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

I valori recuperati vengono combinati in un dizionario.

Questo viene fatto unicamente per comodità del codice chiamante — il metodo `symbol_info_double()`:

* Non combina le proprietà
* Non interpreta i valori
* Non sa come verranno utilizzati

---

## Riepilogo

In questo esempio, `symbol_info_double()` viene usato come fonte di parametri numerici dei simboli di trading.

Il metodo viene chiamato tante volte quante sono le proprietà da recuperare, e tutta la logica di elaborazione e combinazione dei dati viene eseguita dal lato dell'utente.
