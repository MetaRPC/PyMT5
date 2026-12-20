## order_send — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo di basso livello `order_send()` per **inviare realmente un ordine di trading** al server, gestendo il risultato e la logica di ripetizione.

Il metodo `order_send()` è il punto chiave di tutta la catena di trading:

* prima di esso vengono eseguiti calcoli e verifiche
* dopo di esso lo stato del conto può cambiare

È qui che la decisione di trading si trasforma in azione.

---

## Firma del metodo

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Punti chiave:

* il metodo è asincrono
* esegue un'operazione di trading reale
* invia l'ordine al server
* restituisce il risultato dell'esecuzione

---

## 🧩 Esempio di codice — Ordine con logica dei tentativi

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Ordine con tentativi",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[TENTATIVO {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESSO] Ordine eseguito al tentativo {attempt}")
        print(f"Deal: #{result.deal}, Prezzo: {result.price}")
        break
    else:
        print(f"[ERRORE] Codice: {result.returned_code}")
        print(f"Motivo: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Creare la richiesta di trading

```python
request = OrderSendRequest(...)
```

In questa fase:

* viene creato un ordine di trading completo
* vengono specificati tutti i parametri necessari
* la richiesta descrive completamente l'operazione futura

Questo è lo stesso oggetto usato nel trading reale.

---

### 2️⃣ Inviare l'ordine al server

```python
result = await account.order_send(request)
```

A ogni chiamata:

* la richiesta viene inviata al server di trading
* il server tenta di eseguire l'ordine
* viene restituito il risultato dell'esecuzione

Importante: l'assenza di un'eccezione **non significa che l'operazione sia riuscita**.

---

### 3️⃣ Verificare il risultato dell'esecuzione

```python
result.returned_code
```

Il codice di ritorno determina l'esito dell'operazione:

* `10009` — ordine eseguito con successo
* qualsiasi altro valore — rifiuto

Inoltre, il server restituisce:

* il numero dell'operazione (`deal`)
* il prezzo di esecuzione (`price`)
* la descrizione testuale del motivo del rifiuto

---

### 4️⃣ Logica dei tentativi

```python
for attempt in range(...)
```

La logica di ripetizione è implementata **interamente nel codice dell'utente**:

* l'API non ripete automaticamente
* l'utente decide quante volte riprovare
* viene mantenuta una pausa tra i tentativi

Questo permette di adattarsi alle condizioni di mercato mutevoli.

---

### 5️⃣ Fine del ciclo

Il ciclo termina:

* quando l'ordine viene eseguito con successo
* oppure dopo aver esaurito tutti i tentativi

In entrambi i casi, il codice dell'utente conosce esattamente l'esito dell'operazione.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`order_send()`**:

* invia l'ordine di trading
* tenta di eseguirlo sul server
* restituisce il risultato tecnico
* non garantisce il successo
* non ripete i tentativi

**Codice dell'utente**:

* forma la decisione di trading
* definisce la strategia di ripetizione
* analizza il risultato
* gestisce il rischio degli invii ripetuti

---

## Riepilogo

Il metodo `order_send()` è il passaggio finale della catena di trading:

> **calcolo → validazione → invio → risultato**

L'utilizzo corretto implica sempre:

* la verifica di `returned_code`
* la gestione dei rifiuti
* la gestione consapevole dei tentativi di ripetizione

Questo approccio rende i sistemi di trading robusti e prevedibili nelle condizioni reali di mercato.
