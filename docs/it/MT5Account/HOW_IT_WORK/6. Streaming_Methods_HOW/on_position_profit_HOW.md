## on_position_profit — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo di streaming di basso livello `on_position_profit()` per **reagire in tempo reale alle variazioni del profitto delle posizioni aperte** ed eseguire azioni di trading automatiche quando una condizione specificata viene soddisfatta.

In questo caso viene implementato un take-profit logico:

> se il profitto di una posizione raggiunge un valore specificato, la posizione viene chiusa automaticamente.

Importante: questo **non è un TP lato server**, ma logica dell'utente costruita sopra lo stream di aggiornamenti.

---

## Firma del metodo

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Punti chiave:

* il metodo è asincrono e in streaming (`async for`)
* opera nel tempo, non come una chiamata singola
* restituisce **aggiornamenti**, non un'istantanea completa dello stato
* non prende decisioni di trading

---

## 🧩 Esempio di codice — Take-profit automatico al raggiungimento dell'obiettivo di profitto

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESSO] Posizione #{pos.ticket} chiusa")
            else:
                print(f"[ERRORE] Codice: {result.returned_code}")
                print(f"Descrizione: {result.returned_code_description}")
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Iscriversi allo stream di aggiornamenti del profitto

```python
async for update in account.on_position_profit(...):
```

In questa fase:

* viene creata un'iscrizione agli aggiornamenti del profitto
* il server invia periodicamente i dati
* il ciclo viene eseguito finché non viene fermato esplicitamente

Questo è uno **stream**, non una richiesta normale.

---

### 2️⃣ Intervallo di aggiornamento

```python
interval_ms=500
```

Il parametro imposta:

* la frequenza di polling del server
* l'equilibrio tra freschezza dei dati e carico

Il metodo non opera "all'evento di mercato", ma a un intervallo specificato.

---

### 3️⃣ Filtrare gli aggiornamenti vuoti

```python
ignore_empty=True
```

Quando è abilitato:

* i frame senza modifiche vengono saltati
* il codice dell'utente riceve solo eventi significativi

Questo semplifica l'elaborazione e riduce il rumore.

---

### 4️⃣ Lavorare solo con le posizioni modificate

```python
for pos in update.updated_positions:
```

Importante:

* non tutte le posizioni arrivano in ogni aggiornamento
* solo quelle il cui profitto è cambiato
* questo è un tipico pattern event-driven

---

### 5️⃣ Verificare la condizione dell'utente

```python
if pos.profit >= target_profit:
```

Qui viene eseguita **la logica di business dell'utente**:

* l'API non sa cosa sia il target profit
* l'API non confronta i valori
* l'API riporta solo i fatti

---

### 6️⃣ Avviare un'azione di trading

```python
result = await account.order_close(close_req)
```

Quando la condizione è soddisfatta:

* viene inviato un comando di chiusura della posizione
* lo stato del conto può cambiare
* viene eseguita un'operazione di trading reale

---

### 7️⃣ Verificare il risultato della chiusura

```python
if result.returned_code == 10009:
```

Anche una chiusura automatica:

* non è considerata riuscita per impostazione predefinita
* richiede la verifica del risultato (codice 10009 = esecuzione riuscita)
* può essere rifiutata dal server

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`on_position_profit()`**:

* fornisce lo stream di aggiornamenti del profitto
* non prende decisioni
* non chiude posizioni

**`order_close()`**:

* esegue l'azione di trading
* tenta di chiudere la posizione
* restituisce il risultato

**Codice dell'utente**:

* imposta il target profit
* prende la decisione di chiusura
* collega l'evento e l'azione

---

## Pattern architetturale

Questo esempio illustra un pattern fondamentale:

> **stream → condizione → azione**

Oppure, in termini di strategia di trading:

> **osservazione → trigger → esecuzione**

---

## Riepilogo

Il metodo `on_position_profit()` è pensato per il **controllo reattivo dello stato delle posizioni**.

Permette di costruire strategie di gestione personalizzate:

* take-profit
* logica di trailing
* uscite basate sul rischio

pur rimanendo rigorosamente una fonte di dati di basso livello, non un meccanismo decisionale.
