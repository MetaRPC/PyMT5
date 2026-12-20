## symbol_info_tick — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `symbol_info_tick()` per recuperare il tick corrente di un simbolo ed eseguire una **validazione personalizzata dei dati di mercato prima di operare**.

Un tick è l'ultima informazione di mercato disponibile (Bid, Ask, orario, ecc.). Di per sé, non garantisce che i dati siano adatti al trading, quindi l'esempio mostra subito come questi dati vengono validati dal lato dell'utente.

---

## Firma del metodo

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e viene chiamato con `await`
* `symbol` — nome del simbolo di trading
* Il metodo restituisce un oggetto con l'ultimo tick noto
* Il metodo non esegue controlli sulla correttezza dei dati

---

## 🧩 Esempio di codice — Validazione del tick prima di operare

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Prezzi non validi: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread non valido: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick troppo vecchio: {age} secondi")
                return False

        print("Validazione del tick superata")
        return True

    except Exception as e:
        print(f"Errore di validazione: {e}")
        return False
```

Questo esempio mostra un tipico controllo di sicurezza eseguito **prima di inviare operazioni di trading**.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Recuperare l'ultimo tick

```python
tick = await account.symbol_info_tick(symbol)
```

In questo passaggio:

* viene eseguita una chiamata asincrona
* il terminale restituisce l'ultimo tick noto per il simbolo
* l'oggetto `tick` contiene prezzi e orario

Il metodo restituisce i dati "così come sono", senza interpretarli.

---

### 2️⃣ Controllare i prezzi Bid e Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Viene verificata la presenza di prezzi validi:

* valori `<= 0` indicano l'assenza di quotazioni valide
* tali dati non possono essere usati per operare

---

### 3️⃣ Controllare lo spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Qui viene verificata la correttezza logica dei prezzi:

* l'Ask deve essere maggiore del Bid
* lo spread deve essere positivo

---

### 4️⃣ Controllare la freschezza del tick

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

L'orario del tick viene confrontato con l'orario attuale:

* `tick.time_utc` — Unix timestamp
* l'età del tick viene calcolata in secondi

---

```python
if age > 10:
```

L'esempio usa una regola personalizzata:

* un tick più vecchio di 10 secondi è considerato inadatto al trading

Questa non è una regola dell'API, ma una decisione del codice applicativo.

---

### 5️⃣ Validazione riuscita

```python
print("Validazione del tick superata")
return True
```

Se tutti i controlli vengono superati, il tick è considerato valido.

---

### 6️⃣ Gestione degli errori

```python
except Exception:
    return False
```

Qualsiasi errore nel recupero o nel controllo del tick comporta il divieto di operare.

---

## Il ruolo del metodo di basso livello

Confine netto delle responsabilità:

**`symbol_info_tick()`**:

* restituisce l'ultimo tick
* non ne verifica la correttezza
* non valuta la freschezza dei dati

**`validate_tick()`**:

* controlla i prezzi
* controlla lo spread
* controlla l'età del tick
* decide se il trading è consentito

---

## Riepilogo

Questo esempio illustra lo schema di base del lavoro con un'API di basso livello:

> **dati di basso livello → validazione personalizzata → decisione di trading**

Il metodo `symbol_info_tick()` fornisce dati di mercato grezzi, mentre tutta la logica per la loro interpretazione e validazione rimane dal lato dell'utente.
