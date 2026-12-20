## account_info_double — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come recuperare **una proprietà numerica specifica dell'account** utilizzando il metodo asincrono di basso livello `account_info_double()`.

Il metodo è progettato per richiedere **esattamente un valore dell'account** memorizzato come numero a virgola mobile (ad esempio balance, equity, margin level).

Esegue **una richiesta** e restituisce **un valore di tipo `float`**.

Il metodo non esegue alcuna aggregazione, validazione o logica di trading.

In parole semplici:

> Il metodo si limita a richiedere *«dammi questa proprietà numerica dell'account»*
> e restituisce il risultato come un normale `float` di Python.

---

## Firma del metodo

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Punti chiave:**

* Il metodo è **asincrono** e deve essere chiamato con `await`.
* `property_id` specifica **quale proprietà dell'account** richiedere.
* `deadline` e `cancellation_event` controllano **il tempo di esecuzione della chiamata**.
* Il valore restituito è un **normale `float` di Python**.

---

## 🧩 Esempio di codice — Controllare il margin level prima di operare

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True
```

In questo esempio, `account_info_double()` viene usato come **blocco costitutivo** di un semplice controllo di sicurezza prima di aprire operazioni.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Chiamata al metodo

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Questa riga esegue **una richiesta** per una singola proprietà numerica dell'account.

* `ACCOUNT_MARGIN_LEVEL` specifica **quale valore recuperare**
* il metodo attende in modo asincrono la risposta del terminale
* in caso di esecuzione riuscita, viene restituito un `float`

In questa fase:

* non viene eseguita alcuna validazione
* non avviene alcuna interpretazione del valore
* il numero viene restituito esattamente come fornito dal terminale

---

### 2️⃣ Lavorare con il valore restituito

```python
print(f"Margin Level: {margin_level:.2f}%")
```

Il valore restituito è un **normale numero di Python**.

* nessun oggetto protobuf
* nessuna struttura annidata
* nessuna elaborazione aggiuntiva dei dati richiesta

Il valore può essere utilizzato immediatamente in calcoli, log o condizioni.

---

### 3️⃣ Applicare la logica di business

```python
if margin_level < min_level:
    raise ValueError(...)
```

Dopo aver ricevuto il valore numerico, inizia la **normale logica applicativa dell'utente**.

In questo esempio:

* `margin_level` è il valore restituito da `account_info_double()`
* `min_level` è una soglia definita dalla logica di strategia o dalla gestione del rischio

Il codice si limita a confrontare due numeri e a prendere una decisione:

* se il margin level è inferiore al valore accettabile — l'esecuzione viene interrotta
* se la condizione è soddisfatta — la funzione termina con successo

È importante comprendere il confine delle responsabilità:

* `account_info_double()` **restituisce solo un numero**
* il confronto, l'interpretazione e la reazione al valore **non fanno parte dell'API**

È esattamente così che i metodi di basso livello sono pensati per essere usati — come fonte di dati sulla quale costruire la propria logica di strategia.

---

## Cosa fa questo metodo

* Richiede **una proprietà numerica dell'account**
* Esegue **una chiamata asincrona**
* Restituisce **un valore di tipo `float`**

Casi d'uso tipici:

* controllo del balance
* monitoraggio dell'equity
* controllo del margin e del free margin
* condizioni di gestione del rischio


---

## Riepilogo

* `account_info_double()` è un **getter di basso livello** per le proprietà numeriche dell'account.
* Recupera **esattamente una proprietà** per chiamata.
* Il metodo restituisce un **`float` di Python pulito**, pronto all'uso.
* Tutta la logica decisionale rimane dal lato del codice chiamante.
