# Ottenere l'equity del conto (`get_equity`)

> **Metodo Sugar:** restituisce l'equity corrente (saldo + P/L flottante) in una riga.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_equity()`
* **Restituisce:** l'equity corrente come `float`
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_equity(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipo | Descrizione |
|-------|------|-------------|
| *Nessuno* | - | Nessun parametro richiesto |

| Output | Tipo | Descrizione |
|--------|------|-------------|
| `equity` | `float` | Equity corrente (saldo + profitto flottante) |

---

## 🏛️ Essenziale

* **Che cos'è:** il valore corrente del conto, incluso il profitto/perdita flottante delle posizioni aperte.
* **Perché serve:** valore reale del conto in tempo reale, calcolo del livello di margine, gestione del rischio.
* **Formula:** Equity = Balance + Floating Profit - Floating Loss

---

## ⚡ Sotto il cofano

```
MT5Sugar.get_equity()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Cosa succede:**

1. **Livello Sugar:** metodo async semplice che estrae il campo equity
2. **Livello Service:** restituisce il dataclass AccountSummary
3. **Livello Account:** chiamata gRPC al terminale
4. **Risultato:** Balance + P/L di tutte le posizioni aperte

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Quando usarlo

**Gestione del rischio** - Calcola il livello di margine e i fondi disponibili

**Monitoraggio delle posizioni** - Traccia il valore del conto in tempo reale

**Prevenzione dello stop-out** - Monitora l'equity per evitare i margin call

**Monitoraggio delle performance** - Vedi il valore totale del conto comprese le operazioni aperte

**Prima di operare** - Verifica un'equity sufficiente per nuove posizioni

---

## 🔗 Esempi di utilizzo

### 1) Uso di base

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Output: Equity: $10250.50
```

---

### 2) Confrontare balance ed equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:          ${balance:.2f}")
print(f"Equity:         ${equity:.2f}")
print(f"P/L flottante:  ${floating_pl:+.2f}")

# Output:
# Saldo:          $10000.00
# Equity:         $10250.50
# P/L flottante:  +$250.50
```

---

### 3) Monitorare il livello di margine

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:              ${equity:.2f}")
    print(f"Margine:             ${margin:.2f}")
    print(f"Livello di margine:  {margin_level:.2f}%")

    if margin_level < 100:
        print("ATTENZIONE: livello di margine basso!")
```

---

## Metodi correlati

**Metodi sul valore del conto:**

* `get_balance()` - Saldo senza le posizioni aperte
* `get_floating_profit()` - Solo il P/L dalle posizioni aperte
* `get_margin()` - Margine utilizzato
* `get_margin_level()` - Livello di margine in percentuale
* `get_account_info()` - Tutti i dati del conto in una volta

**Differenza chiave:**
```python
# Balance: ciò con cui hai iniziato + operazioni chiuse
balance = await sugar.get_balance()

# Equity: Balance + P/L flottante (verifica della realtà)
equity = await sugar.get_equity()

# La differenza è il P/L delle tue posizioni aperte
floating = equity - balance
```

---

## Insidie comuni

### 1) Usare balance invece di equity per i controlli sul margine

```python
# SBAGLIATO - il balance non riflette le posizioni aperte
balance = await sugar.get_balance()
if balance < 1000:
    print("Fondi bassi")  # Potrebbe essere errato!

# CORRETTO - l'equity mostra il valore reale del conto
equity = await sugar.get_equity()
if equity < 1000:
    print("Fondi bassi")  # Controllo accurato
```

### 2) Non considerare le perdite flottanti

```python
# SBAGLIATO - controllare solo il balance
balance = await sugar.get_balance()
print(f"Ho ${balance:.2f}")  # Fuorviante se le posizioni sono in perdita

# CORRETTO - controlla l'equity per la realtà
equity = await sugar.get_equity()
print(f"Valore reale: ${equity:.2f}")  # Mostra la situazione reale
```

---

## Consigli dei professionisti

1. **L'equity è la realtà** - Usa sempre l'equity per il valore corrente del conto

2. **Formula del livello di margine** - (Equity / Margin) * 100

3. **Attenzione allo stop-out** - I broker chiudono le posizioni quando il livello di margine scende sotto una soglia (tipicamente 20-50%)

4. **Usa get_account_info()** - Ottieni equity, balance e margin in una volta

5. **Traccia le variazioni di equity** - Monitora l'equity nel tempo per misurare le performance

---

## 📚 Vedi anche

- [get_balance](get_balance.md) - Ottiene il saldo corrente del conto
- [get_floating_profit](get_floating_profit.md) - Ottiene il profitto/perdita flottante corrente
- [get_margin_level](get_margin_level.md) - Ottiene il livello di margine in percentuale
