## symbol_info_margin_rate — Come funziona

---

## 📌 Panoramica

Questo esempio illustra come recuperare i **requisiti di margine di un simbolo di trading** in base alla direzione dell'operazione utilizzando il metodo asincrono di basso livello `symbol_info_margin_rate()`.

A differenza dei parametri del simbolo che non dipendono dalla direzione (digits, spread, swap, ecc.), i requisiti di margine possono **differire tra BUY e SELL**.

Il metodo viene usato quando serve capire:

* Quanto margine è richiesto per aprire una posizione
* Se le condizioni sono le stesse per l'acquisto e la vendita
* In che modo il tipo di account o lo strumento influisce sui calcoli del margine

---

## Firma del metodo

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e deve essere chiamato con `await`
* `symbol` — nome del simbolo di trading (ad esempio `"XAUUSD"`)
* `order_type` specifica la direzione dell'operazione (`BUY`, `SELL`, ecc.)
* `deadline` e `cancellation_event` controllano il tempo di esecuzione
* Il metodo restituisce un oggetto con i coefficienti di margine

---

## 🧩 Esempio di codice — Confrontare il margine per BUY e SELL

```python
# Ottenere i tassi di margine per BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Ottenere i tassi di margine per SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Tassi di margine di XAUUSD:")
print(f"  BUY  - Iniziale: {buy_rates.initial_margin_rate}, Mantenimento: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Iniziale: {sell_rates.initial_margin_rate}, Mantenimento: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Stessi tassi di margine per entrambe le direzioni (account hedge)")
else:
    print("  Tassi di margine diversi (controlla il tipo di account)")
```

In questo esempio, il metodo viene chiamato due volte per lo stesso simbolo ma con direzioni di operazione diverse.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Richiedere i parametri di margine per BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

In questo passaggio:

* Viene eseguita una chiamata asincrona
* Il nome del simbolo e il tipo di ordine BUY vengono passati al terminale
* Viene restituito un oggetto con i parametri di margine per l'acquisto

L'oggetto restituito contiene i coefficienti che il terminale utilizza nel calcolo del margine per una posizione BUY.

---

### 2️⃣ Richiedere i parametri di margine per SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Il metodo viene chiamato di nuovo:

* Stesso simbolo
* Stesso metodo
* Direzione dell'operazione diversa

Il risultato è un secondo oggetto con i parametri di margine — questa volta per una posizione SELL.

Ogni chiamata:

* È indipendente
* Viene eseguita con una richiesta separata
* Restituisce i dati solo per la direzione specificata

---

### 3️⃣ Lavorare con i dati recuperati

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Entrambi gli oggetti (`buy_rates` e `sell_rates`) contengono gli stessi campi:

* `initial_margin_rate` — coefficiente di margine iniziale
* `maintenance_margin_rate` — coefficiente di margine di mantenimento

Si tratta di valori numerici che possono essere:

* Confrontati
* Registrati nei log
* Usati nei propri calcoli

---

### 4️⃣ Confrontare i requisiti di margine

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Inizia la logica applicativa.

Nell'esempio, viene confrontato il **margine iniziale** per BUY e SELL:

* Se i valori sono uguali — le condizioni di margine sono simmetriche
* Se differiscono — i requisiti dipendono dalla direzione dell'operazione

Questo confronto non fa parte dell'API — è una decisione del codice utente.

---

### 5️⃣ Interpretare i risultati

```python
print("Stessi tassi di margine per entrambe le direzioni (account hedge)")
```

Quando i valori coincidono, di solito si può concludere che:

* L'account opera in modalità hedge
* I requisiti di margine sono gli stessi per BUY e SELL

---

```python
print("Tassi di margine diversi (controlla il tipo di account)")
```

Se i valori differiscono:

* Il margine dipende dalla direzione della posizione
* Ciò può essere legato al tipo di account o allo strumento

Il codice non fa supposizioni, si limita a registrare il fatto della differenza.

---

## Riepilogo

In questo esempio, `symbol_info_margin_rate()` viene usato per recuperare e confrontare i requisiti di margine di un simbolo tra direzioni di operazione diverse.

Il metodo restituisce i coefficienti di margine per il simbolo e il tipo di ordine specificati, e tutta la logica di analisi e interpretazione rimane dal lato del codice chiamante.
