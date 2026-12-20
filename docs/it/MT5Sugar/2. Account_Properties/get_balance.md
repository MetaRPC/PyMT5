# Ottenere il saldo del conto (`get_balance`)

> **Metodo Sugar:** restituisce il saldo corrente del conto in una riga.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_balance()`
* **Restituisce:** il saldo corrente come `float`
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_balance(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipo | Descrizione |
|-------|------|-------------|
| *Nessuno* | - | Nessun parametro richiesto |

| Output | Tipo | Descrizione |
|--------|------|-------------|
| `balance` | `float` | Saldo corrente del conto |

---

## 🏛️ Essenziale

* **Che cos'è:** ottiene il saldo del conto, ossia il denaro che hai prima di considerare le posizioni aperte.
* **Perché serve:** controllare i fondi disponibili, calcolare gli importi di rischio, validare prima di operare.
* **Verifica di coerenza:** Balance <= Equity (l'equity include il P/L flottante).

---

## ⚡ Sotto il cofano

Questo metodo mostra in azione l'architettura a tre livelli:

```
MT5Sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Cosa succede:**

1. **Livello Sugar:** metodo async semplice senza parametri
2. **Livello Service:** chiama `account_summary()` ed estrae il campo `balance` dal dataclass AccountSummary
3. **Livello Account:** effettua la chiamata gRPC al terminale MT5, restituisce l'oggetto Data protobuf
4. **Risultato:** un valore float pulito pronto all'uso

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Quando usarlo

**Prima di operare** - Controlla di avere fondi sufficienti

**Calcolo del rischio** - Calcola la dimensione della posizione in base al saldo

**Monitoraggio** - Traccia il valore del conto

**Report** - Genera i report del conto

**Validazione** - Assicura fondi sufficienti per operare

---

## 🔗 Esempi di utilizzo

### 1) Uso di base

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Output: Saldo: $10000.00
```

---

### 2) Controllo prima di operare

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Saldo insufficiente per operare")
    return

print("Saldo sufficiente - si procede con l'operazione")
```

---

### 3) Calcolo dell'importo di rischio

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:       ${balance:.2f}")
print(f"Rischio (2%): ${risk_amount:.2f}")

# Meglio: usa calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Dimensione lotto: {lot_size:.2f}")
```

---

## Metodi correlati

**Altri metodi sul saldo:**

* `get_equity()` - Saldo + P/L flottante
* `get_margin()` - Margine utilizzato
* `get_free_margin()` - Margine disponibile per operare
* `get_floating_profit()` - Profitto/perdita flottante corrente
* `get_account_info()` - Ottiene tutti i dati del conto in una volta

**Pattern consigliato:**

```python
# Invece di chiamare get_balance, get_equity, ecc. separatamente:
account_info = await sugar.get_account_info()
# Ora hai: balance, equity, margin, free_margin, profit, ecc.
```

---

## Insidie comuni

### 1) Confondere Balance ed Equity

```python
# SBAGLIATO - usare Balance quando serve Equity
balance = await sugar.get_balance()  # Non include le posizioni aperte!

# CORRETTO - usa Equity per il valore totale del conto
equity = await sugar.get_equity()  # Include il P/L flottante
```

### 2) Non usare await

```python
# SBAGLIATO - dimenticare await
balance = sugar.get_balance()  # Restituisce una coroutine, non un float!

# CORRETTO - usa sempre await con i metodi async
balance = await sugar.get_balance()
```

---

## Consigli dei professionisti

1. **Usa get_account_info()** - Più efficiente che chiamare più metodi

2. **Balance per il calcolo del rischio** - Usa il saldo (non l'equity) per il dimensionamento della posizione

3. **Controlla prima di operare** - Verifica sempre un saldo sufficiente

4. **Traccia le variazioni** - Monitora il saldo per misurare le performance

5. **L'Equity è la realtà** - Il Balance è storico, l'Equity è attuale

---

## 📚 Vedi anche

- [get_equity](get_equity.md) - Ottiene l'equity (saldo + P/L flottante)
- [get_account_info](get_account_info.md) - Ottiene tutti i dati del conto in una volta
