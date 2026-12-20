## account_summary — Come funziona

---

## 📌 Panoramica

Questo esempio illustra come recuperare un **riepilogo dell'account di trading** utilizzando il metodo asincrono di basso livello `account_summary()`.

A differenza dei metodi `account_info_*` che restituiscono un valore specifico, `account_summary()` viene usato quando servono **più parametri correlati dell'account contemporaneamente**.

Il metodo esegue **una richiesta** e restituisce un oggetto con i dati sullo stato dell'account già raccolti.

---

## Firma del metodo

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* Il metodo è asincrono e deve essere chiamato con `await`
* I parametri `deadline` e `cancellation_event` controllano il tempo di esecuzione
* Il metodo non accetta `property_id` perché restituisce **un insieme di valori**, non un singolo campo

---

## 🧩 Esempio di codice — Valutare il rischio di trading

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Calcolare i fattori di rischio
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Livello di rischio
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Controllare le perdite attuali
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Valutazione del rischio: {risk}")
    print(f"  Leva: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

In questo esempio, `account_summary()` viene usato per recuperare lo stato attuale dell'account e valutare successivamente il livello di rischio di trading.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Recuperare i dati del riepilogo dell'account

```python
summary = await account.account_summary()
```

In questo passaggio viene eseguita una chiamata asincrona.

* Il metodo richiede l'intero stato dell'account
* Il risultato è un oggetto `summary`
* Non sono necessarie ulteriori chiamate all'API per leggere i singoli campi

Dopo questa riga, tutti i dati necessari sono già disponibili localmente.

---

### 2️⃣ Estrarre i valori dal riepilogo

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Qui non avviene alcuna comunicazione con il server.

* `summary` è un normale oggetto Python
* I valori sono accessibili come attributi
* La lettura dei campi è un'operazione locale

Ogni riga si limita a estrarre il parametro necessario dallo snapshot dello stato dell'account già recuperato.

---

### 3️⃣ Valutazione iniziale del rischio in base alla leva

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Inizia la logica applicativa per la valutazione del rischio.

* Viene usato solo il valore della leva
* Vengono definiti dei valori soglia
* Viene selezionato un livello di rischio di base

Queste soglie fanno parte della logica dell'utente e non sono legate al funzionamento dell'API.

---

### 4️⃣ Controllo aggiuntivo delle perdite attuali

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

Un secondo controllo integra la valutazione iniziale.

* L'equity attuale viene confrontata con il balance
* Se le perdite superano la soglia specificata, il rischio viene elevato

Qui viene usato un normale confronto aritmetico senza regole particolari.

---

### 5️⃣ Output e restituzione del risultato

```python
print(f"Valutazione del rischio: {risk}")
...
return risk
```

Al termine della funzione:

* Viene stampata la valutazione finale del rischio
* Viene restituito un valore stringa del livello di rischio

Cosa fare con questo risultato dipende dal codice chiamante.

---

## Riepilogo

In questo esempio, `account_summary()` viene usato come fonte di uno **snapshot dello stato dell'account**.

Una chiamata all'API restituisce un insieme di parametri correlati, dopodiché tutta la logica di analisi e di decisione viene eseguita localmente, senza ulteriori richieste al server.
