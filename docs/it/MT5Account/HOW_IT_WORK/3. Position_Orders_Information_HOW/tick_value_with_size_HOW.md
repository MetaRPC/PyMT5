## tick_value_with_size — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `tick_value_with_size()` per ottenere **il valore e la dimensione del tick di uno strumento** e usare questi dati per **calcolare la distanza accettabile dello Stop Loss** per una data perdita massima.

Il metodo viene usato come fonte dei parametri di mercato dello strumento, mentre tutti i calcoli di rischio vengono eseguiti nel codice dell'utente.

---

## Firma del metodo

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* il metodo è asincrono e viene chiamato con `await`
* accetta una lista di simboli (anche se ne serve uno solo)
* restituisce i parametri di valore e dimensione del tick
* non esegue alcun calcolo di rischio o di SL

---

## 🧩 Esempio di codice — Calcolare la distanza dello Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calcolare la distanza massima dell'SL per una data perdita massima"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calcolare i pips consentiti
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nCalcolo dello Stop Loss per {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Perdita massima: ${max_loss:.2f}")
    print(f"  Profitto per pip: ${profit_per_pip:.2f}")
    print(f"  Distanza massima dell'SL: {max_pips:.1f} pips")

    return max_pips
```

Questo esempio illustra un calcolo completo del parametro Stop Loss a livello dell'utente, basato sui dati di mercato.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Ottenere i parametri del tick dello strumento

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

In questo passaggio:

* viene eseguita una richiesta asincrona
* il server restituisce i parametri dello strumento
* i dati arrivano come lista `symbol_tick_size_infos`

Il metodo non sa come verranno utilizzati questi valori.

---

### 2️⃣ Verificare la disponibilità dei dati del simbolo

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")
```

Questa è una protezione a livello dell'utente:

* verifica se il server ha restituito dati
* interrompe il calcolo se i dati mancano

---

### 3️⃣ Estrarre i dati del simbolo

```python
info = data.symbol_tick_size_infos[0]
```

Ogni elemento contiene:

* `TradeTickValue` — valore di un tick
* la dimensione del tick e i parametri del contratto

L'utente sceglie quali campi utilizzare.

---

### 4️⃣ Calcolare il valore del pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Qui inizia la logica di business:

* il valore del tick viene scalato
* si tiene conto del volume della posizione in lots
* si applica un'ipotesi sulla dimensione del pip

L'API non esegue questo calcolo.

---

### 5️⃣ Calcolare la distanza accettabile dello Stop Loss

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

In questo passaggio:

* la perdita massima accettabile viene convertita in pips
* viene aggiunta una protezione contro la divisione per zero

Questa è interamente una decisione a livello dell'utente.

---

### 6️⃣ Output e restituzione del risultato

```python
return max_pips
```

La funzione restituisce un valore già interpretato, pronto per essere usato nelle decisioni di trading.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`tick_value_with_size()`**:

* restituisce i parametri di valore e dimensione del tick
* non conosce il volume della posizione
* non conosce il rischio accettabile
* non calcola lo Stop Loss

**Codice dell'utente**:

* imposta il volume e il rischio
* esegue tutti i calcoli
* prende le decisioni di trading

---

## Riepilogo

Questo esempio illustra un pattern di rischio di base:

> **ottenere i parametri di mercato → calcolare il rischio → determinare i livelli di trading**

Il metodo `tick_value_with_size()` fornisce i dati di origine, mentre tutta la logica di gestione del rischio è implementata sul lato dell'utente.
