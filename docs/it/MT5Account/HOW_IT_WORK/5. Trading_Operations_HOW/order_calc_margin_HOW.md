## order_calc_margin — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo di basso livello `order_calc_margin()` per **stimare una dimensione di posizione accettabile in base al rischio indicato**.

Importante: in questo esempio **non viene eseguita alcuna operazione di trading**. Il metodo viene usato esclusivamente per il calcolo — come una calcolatrice, non come un'azione.

L'obiettivo principale dell'esempio:

> capire quale volume di posizione è possibile aprire senza superare il rischio indicato per il conto.

---

## Firma del metodo

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Punti chiave:

* il metodo è asincrono
* non apre operazioni
* non riserva fondi
* non modifica lo stato del conto
* restituisce solo il valore del margine calcolato

---

## 🧩 Esempio di codice — Dimensionamento della posizione in base al rischio

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Calcolare la dimensione della posizione in base alla percentuale di rischio"""

    # Ottenere il riepilogo del conto
    summary = await account.account_summary()

    # Rischio monetario massimo accettabile
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Dimensionamento della posizione in base al rischio per {symbol}:")
    print(f"  Balance del conto: ${summary.account_balance:,.2f}")
    print(f"  Rischio: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Verificare diversi volumi possibili
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margine':<15} {'% del Balance':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # prezzo di calcolo
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[SUPERATO]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Ottenere il saldo del conto

```python
summary = await account.account_summary()
```

In questo passaggio:

* viene ottenuto il saldo corrente del conto
* viene usato come base per il calcolo del rischio

Questi sono dati di origine, non legati al trading.

---

### 2️⃣ Convertire il rischio da percentuale a denaro

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Esempio:

* saldo = $10.000
* rischio = 2%
* rischio accettabile = $200

Questa è **pura logica di business dell'utente**, non fa parte dell'API.

---

### 3️⃣ Creare un'operazione ipotetica

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Importante da capire:

* l'operazione **non viene aperta**
* i parametri sono usati solo per il calcolo
* `open_price` può essere un valore convenzionale

La richiesta descrive un'operazione *pianificata*, non reale.

---

### 4️⃣ Calcolare il margine necessario

```python
result = await account.order_calc_margin(request)
```

In questo passaggio:

* il server calcola il margine
* vengono presi in considerazione le impostazioni del conto, il simbolo e il tipo di ordine
* viene restituito un singolo numero — `result.margin`

Durante il processo non viene modificato alcuno stato del conto.

---

### 5️⃣ Confrontare con il rischio accettabile

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Qui il codice dell'utente:

* confronta il margine calcolato con il rischio accettabile
* decide se questo volume è accettabile

L'API non partecipa a questo passaggio.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`order_calc_margin()`**:

* esegue il calcolo del margine sul lato server
* non apre nulla
* non influisce sul conto

**Codice dell'utente**:

* definisce il rischio
* seleziona i volumi
* interpreta il risultato
* prende le decisioni di trading

---

## Riepilogo

Questo esempio illustra un pattern sicuro e corretto:

> **pianificare l'operazione → calcolare il margine → valutare il rischio → decidere**

Il metodo `order_calc_margin()` è pensato proprio per la fase di pianificazione e dovrebbe essere usato **prima di aprire un'operazione**, non dopo.

Permette di prendere decisioni informate senza mettere a rischio lo stato del conto.
