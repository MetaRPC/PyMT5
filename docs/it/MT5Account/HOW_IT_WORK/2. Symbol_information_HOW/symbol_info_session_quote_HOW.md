## symbol_info_session_quote — Come funziona

---

## 📌 Panoramica

Questo esempio illustra come recuperare le **sessioni di quotazione** di un simbolo di trading utilizzando il metodo asincrono di basso livello `symbol_info_session_quote()`.

Il metodo viene usato per determinare **in quali orari il terminale pubblica le quotazioni** di un simbolo specifico in un determinato giorno della settimana.

Importante:

* Riguarda le *quotazioni*, non la disponibilità al trading
* Le sessioni possono differire a seconda del giorno della settimana
* Un singolo giorno può avere più sessioni

---

## Firma del metodo

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e deve essere chiamato con `await`
* `symbol` — nome del simbolo di trading (ad esempio `"EURUSD"`)
* `day_of_week` — giorno specifico della settimana
* `session_index` — indice della sessione all'interno del giorno (la numerazione parte da `0`)
* Il metodo restituisce un oggetto con l'orario di inizio e fine della sessione

---

## 🧩 Esempio di codice — Ottenere tutte le sessioni di quotazione settimanali

```python
days = {
    market_info_pb2.SUNDAY: "domenica",
    market_info_pb2.MONDAY: "lunedì",
    market_info_pb2.TUESDAY: "martedì",
    market_info_pb2.WEDNESDAY: "mercoledì",
    market_info_pb2.THURSDAY: "giovedì",
    market_info_pb2.FRIDAY: "venerdì",
    market_info_pb2.SATURDAY: "sabato"
}

print("Sessioni di quotazione di EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Nessuna sessione")
```

In questo esempio, per ogni giorno della settimana viene richiesta la **prima sessione di quotazione (`session_index = 0`)**.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Iterare i giorni della settimana

```python
for day_enum, day_name in days.items():
```

Il codice itera in sequenza su tutti i giorni della settimana.

* `day_enum` viene usato nella chiamata all'API
* `day_name` viene usato solo per l'output formattato

Ogni giorno viene elaborato in modo indipendente.

---

### 2️⃣ Richiedere la sessione di quotazione

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

In questo passaggio viene eseguita una chiamata asincrona.

Il metodo risponde alla domanda:

> *Esiste una sessione di quotazione con indice 0 per questo simbolo in questo giorno?*

Se la sessione esiste:

* Viene restituito un oggetto con l'orario di inizio e fine

Se non c'è alcuna sessione:

* Il server restituisce un errore
* Il controllo passa a `except`

---

### 3️⃣ Formato dell'orario della sessione

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

L'orario di inizio e fine della sessione viene restituito come **numero di secondi dall'inizio del giorno**.

La conversione nel formato `HH:MM` viene eseguita interamente dal lato del codice utente.

L'API restituisce solo i valori grezzi dell'orario.

---

### 4️⃣ Mostrare le informazioni sulla sessione

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Se la sessione esiste:

* Viene mostrato il giorno della settimana
* Viene mostrato l'intervallo di quotazione

Si tratta di una pura rappresentazione visiva dei dati.

---

### 5️⃣ Gestire la sessione assente

```python
except Exception:
    print(f"  {day_name:10s} Nessuna sessione")
```

Se non c'è alcuna sessione di quotazione con indice `0` per il giorno indicato:

* L'eccezione viene catturata
* Viene mostrato il messaggio `Nessuna sessione`

L'assenza di una sessione viene trattata come una situazione normale.

---

## Riepilogo

In questo esempio, `symbol_info_session_quote()` viene usato per recuperare le informazioni sulle sessioni di quotazione di un simbolo di trading.

Il metodo restituisce l'orario di inizio e fine di una sessione per il giorno della settimana e l'indice specificati, e tutta la logica per iterare i giorni, formattare l'orario e gestire le sessioni assenti rimane dal lato del codice utente.
