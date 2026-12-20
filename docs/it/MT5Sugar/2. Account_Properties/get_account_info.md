# Ottenere le informazioni del conto (`get_account_info`)

> **Metodo Sugar:** restituisce le informazioni complete del conto come dataclass strutturato.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_account_info()`
* **Restituisce:** un dataclass `AccountInfo` con 10 campi
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Input / Output

| Input | Tipo | Descrizione |
|-------|------|-------------|
| *Nessuno* | - | Nessun parametro richiesto |

| Output | Tipo | Descrizione |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Informazioni complete del conto |

**Campi di AccountInfo:**

- `login` (int) - Numero di conto
- `balance` (float) - Saldo del conto
- `equity` (float) - Equity corrente
- `profit` (float) - P/L flottante
- `margin` (float) - Margine utilizzato
- `free_margin` (float) - Margine libero
- `margin_level` (float) - Livello di margine %
- `leverage` (int) - Leva del conto
- `currency` (str) - Valuta del conto
- `company` (str) - Nome del broker

---

## 🏛️ Essenziale

* **Che cos'è:** un unico metodo per ottenere TUTTI i dati del conto in una volta.
* **Perché serve:** più efficiente che chiamare oltre 10 metodi separati.
* **Vantaggio:** una sola chiamata API invece di più richieste.

---

## ⚡ Sotto il cofano

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Cosa succede:**

1. **Livello Sugar:** chiama il service, avvolge il risultato nel dataclass AccountInfo
2. **Livello Service:** effettua 5 chiamate gRPC interne, restituisce AccountSummary
3. **Livello Account:** combina account_summary() + 4 chiamate account_info_double()
4. **Risultato:** istantanea completa del conto in un solo dataclass

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Quando usarlo

**Dashboard del conto** - Mostra tutte le metriche del conto

**Controlli di rischio** - Verifica più parametri in una volta

**Logging** - Registra lo stato completo del conto

**Processo decisionale** - Accedi a tutti i dati per la logica di trading

**Efficienza** - Sostituisce più chiamate individuali

---

## 🔗 Esempi di utilizzo

### 1) Ottenere tutti i dati del conto in una volta

```python
info = await sugar.get_account_info()

print(f"Account:             {info.login}")
print(f"Saldo:               ${info.balance:.2f}")
print(f"Equity:              ${info.equity:.2f}")
print(f"Profitto:            ${info.profit:+.2f}")
print(f"Margine libero:      ${info.free_margin:.2f}")
print(f"Livello di margine:  {info.margin_level:.2f}%")
print(f"Leva:                1:{info.leverage}")
print(f"Valuta:              {info.currency}")
```

---

### 2) Approccio efficiente contro inefficiente

```python
# INEFFICIENTE - 6 chiamate separate
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFFICIENTE - 1 chiamata ottiene tutto
info = await sugar.get_account_info()
# Accesso: info.balance, info.equity, info.margin, ecc.
```

---

### 3) Controllo completo dello stato di salute del conto

```python
info = await sugar.get_account_info()

print("=" * 50)
print("REPORT STATO DEL CONTO")
print("=" * 50)
print(f"Broker:              {info.company}")
print(f"Account:             {info.login}")
print(f"Valuta:              {info.currency}")
print(f"Leva:                1:{info.leverage}")
print("-" * 50)
print(f"Saldo:               ${info.balance:>12,.2f}")
print(f"Equity:              ${info.equity:>12,.2f}")
print(f"Profitto/Perdita:    ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Margine utilizzato:  ${info.margin:>12,.2f}")
print(f"Margine libero:      ${info.free_margin:>12,.2f}")
print(f"Livello di margine:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Valutazione dello stato
if info.margin_level < 100:
    status = "CRITICO"
elif info.margin_level < 200:
    status = "ATTENZIONE"
elif info.free_margin < 100:
    status = "MARGINE BASSO"
else:
    status = "SANO"

print(f"Status: {status}")
```

---

## Metodi correlati

**Getter individuali (meno efficienti):**

* `get_balance()` - Solo il saldo
* `get_equity()` - Solo l'equity
* `get_margin()` - Solo il margine
* `get_free_margin()` - Solo il margine libero
* `get_margin_level()` - Solo il livello di margine
* `get_floating_profit()` - Solo il P/L flottante

**Best practice:**

```python
# Se ti servono 1-2 valori:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Se ti servono 3+ valori:
info = await sugar.get_account_info()
# Usa info.balance, info.equity, info.margin, ecc.
```

---

## Insidie comuni

### 1) Fare più chiamate quando ne basta una

```python
# SBAGLIATO - dispendioso
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 round-trip gRPC separati!

# CORRETTO - efficiente
info = await sugar.get_account_info()
# 1 chiamata, accedi a tutti i campi
```

### 2) Non usare correttamente il dataclass

```python
# SBAGLIATO - ricreare ciò che è già presente
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Usa direttamente info!

# CORRETTO - usa il dataclass così com'è
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Consigli dei professionisti

1. **Usalo per le dashboard** - Perfetto per mostrare lo stato completo del conto

2. **Memorizzalo per efficienza** - Se ti servono più campi, chiamalo una volta e riutilizzalo

3. **Vantaggi del dataclass** - Type hint, completamento automatico nell'IDE

4. **Controlla lo stato del margine** - Usa `margin_level` e `free_margin` per il monitoraggio del rischio

5. **Vantaggio della singola chiamata** - Più efficiente di più chiamate a metodi individuali

---

## 📚 Vedi anche

- [get_balance](get_balance.md) - Ottiene il saldo corrente del conto
- [get_equity](get_equity.md) - Ottiene l'equity (saldo + P/L flottante)
- [get_margin](get_margin.md) - Ottiene il margine utilizzato
