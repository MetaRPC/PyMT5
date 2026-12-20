## on_trade — Come funziona

---

## 📌 Panoramica

`on_trade()` è un metodo di streaming di basso livello per iscriversi a **tutti gli eventi di trading del conto** in tempo reale.

Fornisce uno stream unificato di variazioni relative a:

* posizioni
* ordini
* operazioni

Il metodo non separa gli eventi in stream diversi e non esegue logica di business. Si limita a **registrare il fatto delle variazioni dello stato di trading**, lasciando interamente all'utente l'interpretazione e la reazione.

In questo esempio, `on_trade()` viene usato come **logger universale di trading**, che traccia e visualizza tutti i tipi di eventi di trading.

---

## Firma del metodo

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Caratteristiche principali:

* metodo di streaming asincrono (`async for`)
* restituisce uno stream di eventi di trading del conto
* combina posizioni, ordini e operazioni
* non ha un timeout integrato
* può essere fermato tramite `cancellation_event` o un'interruzione esterna

---

## 🧩 Esempio di codice — Logger di eventi di trading

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] POSIZIONE_NUOVA | Indice: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] POSIZIONE_CHIUSA | Indice: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] POSIZIONE_AGGIORNATA | Indice: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] ORDINE_NUOVO | Indice: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] CAMBIO_STATO_ORDINE | Indice: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] OPERAZIONE_NUOVA | Indice: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Eventi registrati in totale: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nArresto del logger. Totale eventi: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Iscriversi agli eventi di trading

```python
async for trade_data in account.on_trade():
```

Viene creata un'iscrizione allo stream delle variazioni di trading:

* il server invia aggiornamenti su qualsiasi evento di trading
* lo stream opera in modo continuo
* ogni iterazione è un **batch di variazioni**, non un singolo evento

---

### 2️⃣ Contenitore di eventi `event_data`

```python
event = trade_data.event_data
```

`event_data` contiene liste di variazioni raggruppate per tipo:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Ogni lista può essere vuota o contenere più elementi.

---

### 3️⃣ Elaborare gli eventi come liste

```python
for pos in event.new_positions:
```

Un singolo aggiornamento di trading può includere **più eventi dello stesso tipo**.

Pertanto:

* l'elaborazione avviene sempre tramite cicli
* non si può presumere un solo oggetto per aggiornamento
* il codice è resiliente a un'attività di trading intensa

---

### 4️⃣ Registrare i fatti degli eventi

Per ogni evento rilevato:

* viene registrata l'ora locale
* il contatore degli eventi viene incrementato
* vengono visualizzati il tipo di evento e il suo indice

Esempio di log:

```
[2026-02-05 12:01:22] POSIZIONE_NUOVA | Indice: 123456
```

---

### 5️⃣ Contatore di eventi

```python
event_count += 1
```

Il contatore viene usato per:

* monitorare l'attività dello stream
* le statistiche di debug
* l'output periodico dello stato del logger

```python
if event_count % 10 == 0:
```

Ogni 10 eventi viene visualizzato un riepilogo intermedio.

---

### 6️⃣ Terminazione dello stream

In questo esempio, lo stream è considerato infinito:

* la terminazione avviene manualmente (`Ctrl+C`)
* `KeyboardInterrupt` viene catturato esplicitamente
* la connessione viene chiusa correttamente

---

## Modello finale delle responsabilità

**`on_trade()`**:

* fornisce gli eventi di trading
* combina posizioni, ordini e operazioni
* non interpreta le variazioni
* non prende decisioni di trading

**Codice dell'utente**:

* sceglie quali eventi elaborare
* implementa la logica di reazione o di logging
* gestisce la durata dello stream

---

## Riepilogo

Questo esempio illustra il pattern di streaming unificato degli eventi di trading:

**iscriversi → ricevere gli eventi di trading → classificarli per tipo → elaborare ogni categoria**

Punti chiave:

* `on_trade()` fornisce uno stream unificato di tutta l'attività di trading (posizioni, ordini, operazioni)
* ogni aggiornamento può contenere più tipi di eventi contemporaneamente
* il codice dell'utente è responsabile di:
  * iterare sulle liste di eventi (`new_positions`, `disappeared_positions`, ecc.)
  * classificare i tipi di eventi
  * implementare la logica di business per ogni tipo di evento
  * registrare le variazioni o reagire ad esse

L'API funge da fonte completa di eventi di trading, combinando posizioni, ordini e operazioni in un unico stream, mentre tutta la gestione degli eventi e la logica di business rimangono interamente sul lato dell'utente.
