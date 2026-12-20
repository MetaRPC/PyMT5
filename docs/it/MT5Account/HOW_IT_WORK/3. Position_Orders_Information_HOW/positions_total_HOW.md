## positions_total — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `positions_total()` per ottenere **il numero attuale di posizioni aperte** sull'account e confrontarlo con un valore obiettivo specificato.

Questo scenario è tipico della gestione del rischio e del controllo dello stato di trading:

* limitare il numero massimo di posizioni
* mantenere un numero determinato di operazioni
* controllare il sovraccarico dell'account

Il metodo viene utilizzato esclusivamente come fonte dello stato effettivo.

---

## Firma del metodo

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* il metodo è asincrono e viene chiamato con `await`
* non accetta filtri o parametri
* restituisce **solo il numero di posizioni aperte**
* non esegue controlli o confronti

---

## 🧩 Esempio di codice — Confrontare il numero di posizioni con un valore obiettivo

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Esattamente in linea con l'obiettivo: {current} posizioni")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} al di sopra dell'obiettivo ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} al di sotto dell'obiettivo ({current}/{target_positions})")

    return result
```

Questo esempio mostra un controllo applicato dello stato di trading rispetto a un limite specificato.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Ottenere il numero attuale di posizioni

```python
data = await account.positions_total()
current = data.total_positions
```

In questo passaggio:

* viene eseguita una richiesta asincrona
* il server restituisce il numero di posizioni **aperte**
* non viene trasmessa alcuna informazione aggiuntiva

Il metodo restituisce lo stato attuale, non lo storico.

---

### 2️⃣ Confrontare con il valore obiettivo

```python
difference = current - target_positions
```

Qui inizia la logica dell'applicazione:

* viene calcolato lo scostamento dal valore obiettivo
* un valore positivo significa che il limite è superato
* un valore negativo significa che le posizioni sono insufficienti

---

### 3️⃣ Formare lo stato

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Lo stato è interamente definito dall'applicazione:

* `exact` — il numero attuale corrisponde all'obiettivo
* `above` — più posizioni del necessario
* `below` — meno posizioni del necessario

L'API non interpreta il risultato.

---

### 4️⃣ Reagire al risultato

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

In questo passaggio:

* viene presa una decisione
* viene eseguita la registrazione
* se necessario, qui può trovarsi della logica di trading (chiusura / apertura di posizioni)

---

### 5️⃣ Restituire il risultato aggregato

```python
return result
```

La funzione restituisce una struttura con lo stato già interpretato.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`positions_total()`**:

* restituisce solo il numero di posizioni aperte
* non sa cosa significhi "obiettivo" o "limite"
* non prende decisioni

**Codice dell'applicazione**:

* imposta il valore obiettivo
* confronta lo stato attuale con l'obiettivo
* interpreta il risultato
* intraprende azioni successive

---

## Riepilogo

Questo esempio illustra uno schema di controllo dello stato semplice ma importante:

> **ottenere il valore attuale → confrontarlo con l'obiettivo → prendere una decisione**

Il metodo `positions_total()` fornisce lo stato effettivo dell'account, mentre tutta la logica di controllo e gestione è implementata a carico dell'applicazione.
