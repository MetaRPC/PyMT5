## order_check — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo di basso livello `order_check()` per **verificare l'eseguibilità di una richiesta di trading** prima di inviarla realmente al server.

Il metodo viene usato nella fase di *validazione pre-trade* e risponde a una domanda chiave:

> "Il server accetterà un'operazione del genere ora, nelle condizioni attuali?"

Importante: `order_check()` **non apre un'operazione** e **non modifica lo stato del conto**. Viene usato esclusivamente per la verifica.

---

## Firma del metodo

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Punti chiave:

* il metodo è asincrono
* accetta una richiesta di trading quasi completa
* esegue la validazione sul lato server
* non crea un ordine e non riserva fondi

---

## 🧩 Esempio di codice — Controllare più volumi

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Controllo dei volumi per EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margine: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Libero: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[NON APPROVATA] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Iterare sui volumi potenziali

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Qui il codice dell'utente:

* definisce le dimensioni di posizione possibili
* non sa in anticipo quali siano accettabili
* usa `order_check()` come strumento di verifica

---

### 2️⃣ Creare la richiesta di trading

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Importante:

* la struttura della richiesta corrisponde a un ordine reale
* vengono impostati tutti i parametri di importanza critica
* questa è un'operazione *pianificata*, non reale

---

### 3️⃣ Validazione dell'ordine sul lato server

```python
result = await account.order_check(request)
```

In questa fase il server verifica:

* la correttezza dei parametri
* la sufficienza dei fondi
* le restrizioni di trading del broker
* le condizioni di mercato attuali
* la possibilità di esecuzione (filling, deviation)

Non si verifica alcuna modifica dello stato del conto.

---

### 4️⃣ Analizzare il risultato della validazione

```python
result.mql_trade_check_result.returned_code
```

Interpretazione:

* `0` — l'ordine può essere eseguito
* valore diverso da zero — l'ordine sarà rifiutato

Vengono inoltre restituiti:

* il margine calcolato
* il margine libero dopo l'operazione
* un commento testuale che spiega il motivo del rifiuto

---

### 5️⃣ Individuare l'intervallo di volumi accettabili

Iterando sui volumi, il codice dell'utente:

* trova il volume massimo accettabile
* vede dove iniziano i rifiuti
* ottiene il motivo esatto della limitazione

Questa è la fase finale prima del trading reale.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`order_check()`**:

* valida la richiesta di trading sul server
* restituisce il risultato tecnico della validazione
* non prende decisioni di trading

**Codice dell'utente**:

* crea i parametri dell'operazione
* itera sui volumi
* interpreta il risultato
* decide se inviare l'ordine

---

## Riepilogo

Questo esempio illustra l'ultimo passaggio sicuro prima del trading:

> **verificare l'eseguibilità → analizzare il risultato → decidere**

Il metodo `order_check()` è pensato per una rigorosa validazione pre-trade e dovrebbe essere usato **prima di `order_send()`**, soprattutto quando si seleziona il volume in modo dinamico e nel trading automatizzato.
