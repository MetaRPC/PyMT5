## on_symbol_tick — Come funziona

---

## 📌 Panoramica

`on_symbol_tick()` è un metodo di streaming di basso livello pensato per ricevere **dati tick grezzi in tempo reale** per uno o più simboli.

Il metodo fornisce accesso a ogni tick di mercato (bid / ask), ma **non esegue alcun calcolo e non mantiene alcuno stato**. Tutte le metriche derivate, le analisi e la logica di trading sono implementate esclusivamente sul lato dell'utente.

In questo esempio, lo stream di tick viene usato per **raccogliere le statistiche dello spread bid-ask** su un periodo di tempo prestabilito.

---

## Firma del metodo

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Caratteristiche principali:

* metodo di streaming asincrono (`async for`)
* restituisce uno stream di aggiornamenti dei tick
* non ha un meccanismo di arresto integrato
* la durata è controllata interamente dall'utente

---

## 🧩 Esempio di codice — Tracciare le statistiche dello spread bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Statistiche dello spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Tick ricevuti: {len(values)}")
            print(f"  Spread medio: {avg_spread * 10000:.1f} pips")
            print(f"  Spread minimo: {min(values) * 10000:.1f} pips")
            print(f"  Spread massimo: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Preparazione dell'archiviazione dei dati

```python
spreads = defaultdict(list)
```

Viene creata una struttura per accumulare i dati dell'utente:

* chiave — nome del simbolo di trading
* valore — lista dei valori di spread registrati

Il metodo `on_symbol_tick()` **non aggrega né memorizza la cronologia**, quindi tutte le statistiche vengono raccolte manualmente.

---

### 2️⃣ Gestione della durata dello stream

```python
cancel_event = asyncio.Event()
```

Lo stream non ha un meccanismo di terminazione integrato.

La durata dello stream è controllata interamente dall'utente tramite `cancellation_event`.

---

### 3️⃣ Terminazione basata su un timer asincrono

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Coroutine ausiliaria:

* viene eseguita in parallelo all'elaborazione dei tick
* attende l'intervallo di tempo specificato
* termina correttamente lo stream senza eccezioni

---

### 4️⃣ Iscriversi allo stream di tick

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

In questa fase:

* viene creata un'iscrizione per i simboli specificati
* il server inizia a inviare gli aggiornamenti dei tick
* ogni iterazione del ciclo corrisponde a un tick di mercato

Il metodo restituisce uno **stream di eventi**, non lo stato del mercato.

---

### 5️⃣ Elaborazione dei tick sul lato dell'utente

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

È qui che viene eseguita tutta la logica di business:

* calcolo dei valori derivati
* aggregazione dei dati
* preparazione delle analisi

In questo processo l'API funge esclusivamente da fonte di dati.

---

### 6️⃣ Terminazione dello stream ed elaborazione successiva

Dopo che `cancel_event` è stato impostato:

* lo stream di dati termina correttamente
* il codice dell'utente passa all'analisi
* vengono eseguiti tutti i calcoli necessari

---

### 7️⃣ Post-elaborazione e output delle statistiche

```python
print("\n=== Statistiche dello spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Tick ricevuti: {len(values)}")
    print(f"  Spread medio: {avg_spread * 10000:.1f} pips")
    print(f"  Spread minimo: {min(values) * 10000:.1f} pips")
    print(f"  Spread massimo: {max(values) * 10000:.1f} pips")
```

In questa fase, lo stream è già completato e il codice lavora **esclusivamente con i dati accumulati**.

Qui viene eseguito quanto segue:

* iterazione su tutti i simboli per cui sono stati ricevuti tick
* analisi dei valori di spread raccolti
* calcolo delle metriche aggregate

---

#### Numero di tick ricevuti

```python
len(values)
```

Mostra:

* quanti eventi di mercato sono stati ricevuti
* la densità effettiva dello stream
* una valutazione indiretta della liquidità del simbolo per il periodo selezionato

---

#### Spread medio

```python
avg_spread = sum(values) / len(values)
```

Il valore medio viene calcolato **dopo il completamento dello stream**:

* l'API non fornisce aggregati già pronti
* i calcoli vengono eseguiti sul lato dell'utente
* la formula può essere modificata per qualsiasi esigenza

Conversione in pips:

```python
avg_spread * 10000
```

— questa è una convenzione dell'utente, non fa parte dell'API.

---

#### Spread minimo e massimo

```python
min(values)
max(values)
```

Permette di:

* valutare l'intervallo di oscillazione dello spread
* individuare i valori estremi
* confrontare il comportamento di diversi simboli

---

## Modello finale delle responsabilità

**`on_symbol_tick()`**:

* fornisce eventi di mercato grezzi
* non interpreta i dati
* non gestisce la durata
* non memorizza la cronologia

**Codice dell'utente**:

* gestisce l'iscrizione
* determina la durata dell'elaborazione
* calcola le metriche
* costruisce analisi o strategie

---

## Riepilogo

Questo esempio illustra il pattern di streaming di dati grezzi:

**iscriversi → ricevere i tick grezzi → accumulare i dati → calcolare le statistiche**

Punti chiave:

* `on_symbol_tick()` fornisce i tick di mercato grezzi (bid/ask), non le metriche derivate
* ogni tick è un evento di mercato atomico
* il codice dell'utente è responsabile di:
  * memorizzare la cronologia dei tick
  * calcolare i valori derivati (spread, medie, min/max)
  * determinare la durata dello stream
  * elaborare successivamente i dati accumulati

L'API funge esclusivamente da fonte di dati, mentre tutte le analisi, l'aggregazione e l'interpretazione rimangono interamente sul lato dell'utente.
