## order_close — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo di basso livello `order_close()` per **chiudere realmente una posizione di trading già aperta**.

A differenza dei metodi di calcolo e validazione, `order_close()` avvia un'**operazione di trading reale** che:

* modifica lo stato del conto
* chiude la posizione
* fissa il risultato finanziario

Il metodo viene usato quando una posizione esiste già e il suo `ticket` è noto.

---

## Firma del metodo

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Punti chiave:

* il metodo è asincrono
* esegue un'operazione di trading
* opera su un ticket specifico
* restituisce il risultato dell'esecuzione

---

## 🧩 Esempio di codice — Chiudere l'intera posizione

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = chiudi la posizione per intero
    slippage=20      # deviazione massima accettabile
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESSO] Posizione chiusa")
else:
    print(f"[ERRORE] Codice: {result.returned_code}")
    print(f"Descrizione: {result.returned_code_description}")
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Specificare il ticket della posizione

```python
ticket=123456
```

Il ticket identifica la posizione in modo univoco:

* il metodo non cerca la posizione automaticamente
* non ne verifica preventivamente l'esistenza
* la responsabilità della correttezza del ticket è dell'utente

Se il ticket è errato, il server restituirà un errore.

---

### 2️⃣ Chiusura completa della posizione tramite `volume = 0`

```python
volume=0
```

Caratteristica del parametro:

* `0` significa **chiudere completamente la posizione**
* il server determina da solo il volume corrente della posizione
* non è necessario conoscerne la dimensione effettiva

Se si specifica `volume > 0`, verrà eseguita una **chiusura parziale**.

---

### 3️⃣ Controllo dello slippage

```python
slippage=20
```

Questo parametro imposta:

* la deviazione di prezzo massima accettabile
* una protezione contro un'esecuzione sfavorevole
* un vincolo di trading, non logica dell'API

Se il prezzo si è mosso oltre l'intervallo accettabile, la chiusura può essere rifiutata.

---

### 4️⃣ Eseguire l'operazione di trading

```python
result = await account.order_close(request)
```

In questa fase:

* viene inviato un comando di trading al server
* avviene un tentativo di chiudere la posizione a mercato
* lo stato del conto può cambiare

Questa è un'**operazione non sicura** nel senso che influisce sul risultato di trading.

---

### 5️⃣ Verificare il risultato dell'esecuzione

```python
result.returned_code
```

Il codice di ritorno determina l'esito dell'operazione:

* `10009` — esecuzione riuscita
* qualsiasi altro valore — rifiuto

Inoltre viene restituita una descrizione testuale del motivo del rifiuto.

Verificare il risultato è una parte obbligatoria del corretto utilizzo del metodo.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`order_close()`**:

* invia il comando di chiusura della posizione
* tenta di eseguirlo sul server
* restituisce il risultato tecnico

**Codice dell'utente**:

* seleziona la posizione da chiudere
* determina il volume di chiusura
* imposta lo slippage accettabile
* analizza il risultato
* prende le decisioni successive

---

## Riepilogo

Il metodo `order_close()` viene usato per **chiudere le posizioni in modo esplicito e controllato**.

Pattern di utilizzo corretto:

> **creare la richiesta → inviare → verificare il risultato → agire di conseguenza**

Questo è un elemento costitutivo di base per i sistemi di trading automatizzato, la gestione del rischio e le strategie di uscita dal mercato.
