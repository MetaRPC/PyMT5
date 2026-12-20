## market_book_release — Come funziona

---

## 📌 Panoramica

Il metodo `market_book_release()` è pensato per **terminare esplicitamente il lavoro con la profondità di mercato (DOM)** di un simbolo.

Non esiste per ottenere dati o analizzare il mercato, ma per **gestire correttamente il ciclo di vita della DOM come risorsa**.

Questo metodo deve essere chiamato **sempre** quando il lavoro con il libro degli ordini è completato.

---

## Perché esiste market_book_release

La DOM **non è una richiesta puntuale**, ma una risorsa attiva:

* viene aperta chiamando `market_book_add()`
* è mantenuta dal server e dal terminal
* consuma risorse
* esiste nel tempo

`market_book_release()` serve per **comunicare esplicitamente al sistema** che:

> "Questo libro degli ordini non serve più, le risorse possono essere liberate"

Senza questa chiamata, la DOM è considerata attiva.

---

## Firma del metodo

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* il metodo è asincrono
* opera all'interno di una connessione già stabilita
* non restituisce dati di mercato
* non chiude la connessione al server

---

## 🧩 Esempio di codice — Annullamento garantito dell'iscrizione tramite context manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Impossibile iscriversi alla DOM di {symbol}")

        print(f"[ISCRITTO] DOM di {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RILASCIATA] DOM di {symbol}")
```

Questo esempio illustra il pattern di utilizzo corretto di `market_book_release()`.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Aprire la DOM

```python
await account.market_book_add(symbol)
```

La DOM passa allo stato attivo:

* il terminal inizia a mantenere il libro degli ordini
* i dati diventano disponibili tramite `market_book_get()`

---

### 2️⃣ Lavorare con il libro degli ordini all'interno del contesto

```python
yield
```

In questo blocco:

* la DOM è garantita aperta
* è possibile richiederne lo stato in sicurezza
* il codice dell'utente può terminare in qualsiasi modo

---

### 3️⃣ Annullamento automatico dell'iscrizione

```python
await account.market_book_release(symbol)
```

Questo codice viene eseguito **sempre**:

* all'uscita normale
* su `return`
* in caso di eccezione

Questa è una garanzia fondamentale del corretto rilascio delle risorse.

---

## Cosa fa e cosa NON fa market_book_release

**Fa:**

* chiude la DOM per il simbolo
* rilascia le risorse del terminal e del server
* termina l'iscrizione al libro degli ordini

**NON fa:**

* non chiude la connessione
* non termina la sessione di trading
* non influisce su altri simboli
* non restituisce dati

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`market_book_release()`**:

* gestisce il ciclo di vita della DOM
* termina il lavoro con la risorsa

**Codice dell'utente**:

* decide quando la DOM non serve più
* garantisce la chiamata di rilascio
* definisce l'architettura (try/finally, context manager, ecc.)

---

## Riepilogo

Il metodo `market_book_release()` è stato creato per uno scopo specifico:

> **terminare in modo esplicito e sicuro il lavoro con il libro degli ordini**

Non è opzionale e deve essere considerato un **passaggio obbligatorio** in qualsiasi lavoro con la DOM.

Pattern di utilizzo corretto:

> **aprire la DOM → lavorare → rilasciare sempre la risorsa**
