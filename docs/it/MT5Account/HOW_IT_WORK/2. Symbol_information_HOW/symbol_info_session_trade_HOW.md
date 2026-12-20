## symbol_info_session_trade — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come determinare **se il trading è consentito per un simbolo in questo momento** utilizzando il metodo asincrono di basso livello `symbol_info_session_trade()`.

A differenza delle sessioni di quotazione, le sessioni di trading rispondono a una domanda diversa:

> *Puoi **aprire e chiudere operazioni** per questo simbolo in questo momento?*

È un tipico controllo di sicurezza usato prima di inviare ordini.

---

## Firma del metodo

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e viene chiamato con `await`
* `symbol` — nome del simbolo di trading
* `day_of_week` — giorno della settimana per cui controllare la sessione di trading
* `session_index` — indice della sessione di trading all'interno del giorno (numerato da `0`)
* Il metodo restituisce un oggetto con gli orari di inizio e fine della sessione di trading

---

## 🧩 Esempio di codice — Verificare se il trading è consentito ora

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # domenica
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

In questo esempio, il metodo viene usato per controllare **una singola sessione di trading** nel momento attuale.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Determinare il giorno della settimana attuale

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Qui vengono preparati i dati per la chiamata all'API.

* `datetime.weekday()` restituisce un numero da `0` (lunedì) a `6` (domenica)
* L'enum `DayOfWeek` in MT5 usa:

  * `0` — domenica
  * `1` — lunedì
  * …

Il codice converte il valore nel formato previsto dal metodo `symbol_info_session_trade()`.

---

### 2️⃣ Richiedere la sessione di trading

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

In questo passaggio viene eseguita una chiamata asincrona.

Il metodo risponde alla domanda:

> *Esiste una sessione di trading con indice 0 per questo simbolo in questo giorno?*

Se la sessione esiste:

* viene restituito un oggetto con gli orari di inizio e fine del trading

Se la sessione non esiste:

* il server restituisce un errore
* il controllo passa al blocco `except`

---

### 3️⃣ Convertire l'orario attuale nel formato dell'API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

L'orario della sessione di trading viene restituito come **numero di secondi dall'inizio del giorno**.

Per confrontare correttamente l'orario attuale con i limiti della sessione, viene convertito nello stesso formato.

---

### 4️⃣ Verificare la corrispondenza dell'intervallo temporale

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Questo è il controllo chiave dell'esempio.

* se l'orario attuale rientra nella sessione di trading
* il trading è considerato consentito

Se l'orario attuale cade al di fuori dell'intervallo — il trading è chiuso.

---

### 5️⃣ Gestire l'assenza di una sessione di trading

```python
except Exception:
    return False
```

Se:

* la sessione di trading non esiste
* il giorno è di non trading
* l'indice della sessione è assente

La funzione restituisce `False`.

L'assenza di una sessione di trading viene trattata come una situazione normale.

---

## Riepilogo

In questo esempio, `symbol_info_session_trade()` viene usato per controllare se il trading è consentito per il simbolo nel momento attuale.

Il metodo restituisce i limiti temporali di una singola sessione di trading, mentre tutta la logica per determinare l'orario attuale, il confronto e l'interpretazione del risultato viene eseguita dal lato del codice utente.
