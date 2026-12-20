## on_trade_transaction — Come funziona

---

## 📌 Panoramica

`on_trade_transaction()` è un metodo di streaming di basso livello per ricevere **transazioni di trading atomiche** in tempo reale.

Ogni transazione riflette **una specifica azione di trading o transizione di stato**, ad esempio:

* la comparsa di un ordine
* il cambiamento di stato di un ordine
* un'esecuzione
* una chiusura

A differenza degli stream di trading aggregati, questo metodo è pensato per **l'audit, il debug e la ricostruzione della cronologia completa degli eventi**.

In questo esempio, `on_trade_transaction()` viene usato per **tracciare il ciclo di vita degli ordini**, registrando tutti i loro stati tramite `order_ticket`.

---

## Firma del metodo

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Caratteristiche principali:

* stream asincrono (`async for`)
* restituisce transazioni di trading atomiche
* non aggrega gli eventi
* non memorizza la cronologia
* pensato per l'analisi dettagliata dei processi di trading

---

## 🧩 Esempio di codice — Tracker del ciclo di vita degli ordini

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> lista degli stati

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[CICLO DI VITA] Ordine #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Stato: {state['state']}, "
                          f"Tipo: {state['type']}, "
                          f"Prezzo: {state['price']}")

    except KeyboardInterrupt:
        print("\nArresto del tracker del ciclo di vita...")
        print(f"\nOrdini tracciati: {len(order_states)}")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Iscriversi allo stream delle transazioni di trading

```python
async for tx_data in account.on_trade_transaction():
```

Viene creata un'iscrizione allo stream di trading di basso livello:

* il server invia ogni transazione di trading
* gli eventi arrivano man mano che si verificano
* lo stream non aggrega né filtra i dati

Ogni iterazione del ciclo è **un evento atomico**.

---

### 2️⃣ Estrarre la transazione

```python
tx = tx_data.trade_transaction
```

`trade_transaction` descrive una singola azione di trading e contiene:

* l'identificatore dell'ordine (`order_ticket`)
* lo stato corrente dell'ordine (`order_state`)
* il tipo di operazione
* il prezzo e il volume

Questa è l'unità minima della cronologia di trading.

---

### 3️⃣ Filtrare le transazioni degli ordini

```python
if tx.order_ticket > 0:
```

Non tutte le transazioni di trading riguardano gli ordini.

Il filtro permette di:

* escludere gli eventi di servizio e quelli irrilevanti
* concentrarsi sul ciclo di vita degli ordini
* non mischiare diversi tipi di entità di trading

---

### 4️⃣ Inizializzare la cronologia dell'ordine

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Alla prima comparsa di `order_ticket`:

* viene creato un nuovo record
* inizia la raccolta della cronologia degli stati
* gli eventi successivi vengono aggiunti in sequenza

---

### 5️⃣ Registrare lo stato dell'ordine

```python
order_states[tx.order_ticket].append({...})
```

Ogni transazione viene salvata come una fase del ciclo di vita:

* lo stato dell'ordine
* il tipo di operazione
* i parametri dell'operazione

Il metodo `on_trade_transaction()` non memorizza la cronologia — questa è responsabilità dell'utente.

---

### 6️⃣ Ricostruire il ciclo di vita

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

La cronologia dell'ordine viene visualizzata completamente a ogni nuovo evento:

* la sequenza delle transizioni è visibile
* comodo per analizzare il comportamento dell'ordine
* utile per la diagnostica e l'audit

Questa è una tecnica diagnostica, non un pattern obbligatorio.

---

### 7️⃣ Terminazione dello stream

In questo esempio, lo stream viene eseguito all'infinito:

* la terminazione è manuale (`Ctrl+C`)
* `KeyboardInterrupt` viene catturato
* la connessione viene chiusa correttamente

---

## Modello finale delle responsabilità

**`on_trade_transaction()`**:

* fornisce transazioni di trading atomiche
* riflette ogni fase del processo di trading
* non aggrega né interpreta gli eventi
* non memorizza la cronologia

**Codice dell'utente**:

* raggruppa le transazioni
* ricostruisce i cicli di vita
* esegue audit e analisi
* costruisce strumenti diagnostici

---

## Riepilogo

Questo esempio illustra il pattern di event sourcing a livello di transazione:

**iscriversi → ricevere eventi atomici → raggruppare per entità → ricostruire il ciclo di vita**

Punti chiave:

* `on_trade_transaction()` fornisce eventi di trading atomici, non uno stato aggregato
* ogni evento rappresenta una singola fase del processo di trading
* il codice dell'utente è responsabile di:
  * raggruppare gli eventi (per `order_ticket`)
  * preservarne l'ordine
  * ricostruire il significato di livello superiore (il ciclo di vita dell'ordine)

L'API funge esclusivamente da fonte di fatti, mentre tutta l'interpretazione, la costruzione della cronologia e l'analisi rimangono interamente sul lato dell'utente.
