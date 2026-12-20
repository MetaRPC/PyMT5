## market_book_add / market_book_get / market_book_release — Come funzionano

---

## 📌 Panoramica

Questo esempio mostra **il ciclo di vita completo del lavoro con la profondità di mercato (DOM)**:

1. iscriversi alla DOM di un simbolo
2. ottenere periodicamente lo stato corrente del libro degli ordini
3. visualizzare i livelli degli ordini
4. chiudere correttamente l'iscrizione

Qui la DOM viene usata come **uno stato di mercato in tempo reale** che si aggiorna nel tempo, mentre i metodi di basso livello fungono da fonti di dati e operazioni di controllo.

---

## Metodi utilizzati

Questo esempio utilizza tre metodi di basso livello:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

I loro ruoli:

* `market_book_add` — apre la DOM e registra l'iscrizione
* `market_book_get` — restituisce un'istantanea corrente del libro degli ordini
* `market_book_release` — chiude la DOM e rilascia le risorse

---

## 🧩 Esempio di codice — Iscriversi alla DOM e monitorarla

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Iscriversi alla DOM e monitorarla per la durata indicata"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. Iscriversi alla DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[ERRORE] Impossibile iscriversi alla DOM di {symbol}")
            return

        print(f"[ISCRITTO] Monitoraggio della DOM di {symbol} per {duration} secondi\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Leggere periodicamente un'istantanea della DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # pulire lo schermo

            print(f"=== Profondità di mercato di {symbol} ===")
            print(f"Livelli totali: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tipo':<10} {'Prezzo':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Annullare l'iscrizione alla DOM
        await account.market_book_release(symbol)
        print(f"\n[ANNULLATA L'ISCRIZIONE] Monitoraggio della DOM di {symbol} interrotto")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Iscriversi alla DOM

```python
result = await account.market_book_add(symbol)
```

In questo passaggio:

* il terminal apre il libro degli ordini per il simbolo
* il server inizia a mantenere lo stato della DOM
* viene restituito un flag di esito dell'operazione

Senza questo passaggio, `market_book_get` non funzionerà.

---

### 2️⃣ Ciclo di monitoraggio

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Il ciclo:

* viene eseguito per il tempo specificato
* richiede regolarmente lo stato corrente della DOM
* non memorizza la cronologia — solo l'istantanea corrente

---

### 3️⃣ Ottenere lo stato corrente del libro degli ordini

```python
dom_data = await account.market_book_get(symbol)
```

Il metodo restituisce:

* una lista dei livelli degli ordini
* ogni livello contiene prezzo, volume e tipo

Questa è **un'istantanea dello stato del mercato nel momento corrente**.

---

### 4️⃣ Visualizzare i livelli

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Il codice dell'utente:

* sceglie quanti livelli visualizzare
* interpreta il tipo di ordine (BUY / SELL)
* formatta l'output

L'API non partecipa alla visualizzazione.

---

### 5️⃣ Chiudere l'iscrizione

```python
await account.market_book_release(symbol)
```

Importante:

* la DOM deve essere chiusa esplicitamente
* questo rilascia le risorse sul server e sul terminal
* senza questo, l'iscrizione rimarrà attiva

---

## Il ruolo dei metodi di basso livello

Confine chiaro delle responsabilità:

**`market_book_add`**:

* apre la DOM
* registra l'iscrizione

**`market_book_get`**:

* restituisce un'istantanea corrente del libro degli ordini
* non trasmette i dati come stream

**`market_book_release`**:

* chiude la DOM
* rilascia le risorse

**Codice dell'utente**:

* determina la frequenza di polling
* formatta i dati
* decide per quanto tempo monitorare il mercato

---

## Riepilogo

Questo esempio illustra il pattern standard per la DOM:

> **iscriversi → ottenere regolarmente lo stato → elaborare → annullare correttamente l'iscrizione**

I metodi di basso livello controllano l'accesso alla DOM, mentre tutta la logica di monitoraggio e di utilizzo dei dati rimane sul lato dell'utente.
