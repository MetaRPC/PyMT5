## account_info_integer — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come recuperare **le proprietà intere dell'account** utilizzando il metodo asincrono di basso livello `account_info_integer()`.

Il metodo viene usato per richiedere valori che in MetaTrader sono rappresentati come interi: se il trading è consentito, l'entità della leva, il login dell'account, la modalità di trading e altri flag o parametri.

A differenza di `account_info_double()`, questo metodo restituisce sempre un **intero (`int`)**.

---

## Firma del metodo

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Punti chiave:**

* Il metodo è asincrono e viene chiamato con `await`.
* `property_id` specifica **quale proprietà intera** dell'account richiedere.
* `deadline` e `cancellation_event` controllano il tempo di esecuzione della chiamata.
* Il risultato viene restituito come un normale `int` di Python.

---

## 🧩 Esempio di codice — Pre-validazione dell'account prima di operare

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Controllo: il trading è consentito sull'account
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Il trading è disabilitato su questo conto")
        return False

    # Controllo: la leva è configurata correttamente
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Impostazione della leva non valida")
        return False

    print(f"[OK] Conto pronto per operare (Leva: 1:{leverage})")
    return True
```

In questo esempio, `account_info_integer()` viene usato come fonte di **flag e parametri** necessari per una validazione di base della predisposizione dell'account al trading.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Controllare il permesso di trading

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Qui viene effettuata una richiesta per una singola proprietà intera dell'account — un flag che indica se il trading è consentito.

* il metodo esegue una chiamata asincrona
* il valore restituito è un intero (`int`)

In pratica, questo valore viene usato come flag booleano:

* `0` — il trading è disabilitato
* valore diverso da zero — il trading è consentito

Il metodo stesso **non interpreta** questo valore — restituisce solo un numero.

---

### 2️⃣ Usare il valore nella logica applicativa

```python
if not trade_allowed:
    print("[ERROR] Il trading è disabilitato su questo conto")
    return False
```

In questa fase inizia la normale logica dell'utente:

* il valore ricevuto da `account_info_integer()` viene usato in una condizione
* quando il trading è disabilitato, l'esecuzione della funzione termina

Questa decisione è completamente **al di fuori della responsabilità dell'API di basso livello**.

---

### 3️⃣ Controllare la leva

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Qui viene eseguita una seconda chiamata allo stesso metodo, ma con un `property_id` diverso.

Importante:

* ogni chiamata richiede **esattamente una proprietà**
* il metodo non memorizza i valori nella cache
* ogni valore viene recuperato in modo indipendente

---

### 4️⃣ Applicare il controllo

```python
if leverage < 1:
    print("[ERROR] Impostazione della leva non valida")
    return False
```

Il valore ricevuto viene usato direttamente:

* confrontato con la soglia prevista
* quando il valore è errato, l'esecuzione viene interrotta

Come nel caso precedente:

* il metodo non sa quale leva sia considerata accettabile
* l'interpretazione del valore è responsabilità del codice chiamante

---

## Riepilogo

In questo esempio, `account_info_integer()` viene usato come semplice fonte di parametri interi dell'account.

Il metodo viene chiamato più volte con `property_id` differenti, e tutta la logica decisionale è costruita sopra i valori restituiti.

Questo approccio consente di:

* separare il recupero dei dati dall'interpretazione
* riutilizzare l'API di basso livello in strategie diverse
* controllare esplicitamente il comportamento della logica di trading
