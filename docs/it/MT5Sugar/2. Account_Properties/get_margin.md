# Ottenere il margine utilizzato (`get_margin`)

> **Metodo Sugar:** restituisce il margine attualmente utilizzato (fondi bloccati) in una riga.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_margin()`
* **Restituisce:** il margine utilizzato come `float`
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_margin(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipo | Descrizione |
|-------|------|-------------|
| *Nessuno* | - | Nessun parametro richiesto |

| Output | Tipo | Descrizione |
|--------|------|-------------|
| `margin` | `float` | Margine attualmente utilizzato |

---

## 🏛️ Essenziale

* **Che cos'è:** la somma del margine bloccato da tutte le tue posizioni aperte.
* **Perché serve:** controllare il margine disponibile prima di aprire nuove operazioni, calcolare il livello di margine.
* **Formula:** margine totale necessario per mantenere le posizioni aperte correnti.

---

## ⚡ Sotto il cofano

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Cosa succede:**

1. **Livello Sugar:** chiama il service con la costante ACCOUNT_MARGIN
2. **Livello Service:** chiama l'account con il property_id del margine
3. **Livello Account:** chiamata gRPC con l'enum della proprietà specifica
4. **Risultato:** margine utilizzato come float

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quando usarlo

**Prima di operare** - Controlla di avere margine libero per nuove posizioni

**Gestione del rischio** - Monitora l'uso del margine rispetto alla dimensione del conto

**Calcolo del livello di margine** - Calcola (Equity / Margin) * 100

**Dimensionamento della posizione** - Assicurati di non superare i limiti di margine

**Posizioni multiple** - Traccia l'impegno totale di margine

---

## 🔗 Esempi di utilizzo

### 1) Uso di base

```python
margin = await sugar.get_margin()
print(f"Margine utilizzato: ${margin:.2f}")
# Output: Margine utilizzato: $500.00
```

---

### 2) Controllare il margine disponibile prima di operare

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:              ${equity:.2f}")
print(f"Margine utilizzato:  ${margin:.2f}")
print(f"Margine libero:      ${free_margin:.2f}")

if free_margin < 100:
    print("Margine libero insufficiente per operare")
```

---

### 3) Calcolare il livello di margine

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Livello di margine: {margin_level:.2f}%")

    if margin_level < 200:
        print("ATTENZIONE: livello di margine basso")
    elif margin_level < 100:
        print("PERICOLO: rischio di stop-out!")
else:
    print("Nessuna posizione aperta")
```

---

## Metodi correlati

**Metodi relativi al margine:**

* `get_free_margin()` - Margine disponibile per operare
* `get_margin_level()` - Livello di margine in percentuale
* `get_equity()` - Valore corrente del conto
* `calculate_required_margin()` - Calcola il margine per un'operazione pianificata
* `get_account_info()` - Tutti i dati del conto incluso il margine

**Calcolo del margine:**

```python
# Calcolo manuale
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Oppure usa i metodi dedicati
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Insidie comuni

### 1) Confondere il margine con il balance

```python
# SBAGLIATO - il margine non è il balance
margin = await sugar.get_margin()
print(f"Ho ${margin:.2f}")  # Questo è bloccato, non disponibile!

# CORRETTO - usa balance o equity
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```

### 2) Non controllare il margine prima di operare

```python
# SBAGLIATO - aprire un'operazione senza controllo del margine
ticket = await sugar.buy_market("EURUSD", 1.0)  # Potrebbe fallire!

# CORRETTO - verifica prima il margine libero
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Margine insufficiente")
```

---

## Consigli dei professionisti

1. **Margine zero = nessuna posizione** - Il margine è 0 quando non hai posizioni aperte

2. **Il margine aumenta con la leva** - Leva più bassa = margine richiesto maggiore

3. **Tieni d'occhio il livello di margine** - Mantieni il livello di margine sopra il 200% per sicurezza

4. **Usa get_free_margin()** - Più semplice del calcolo equity - margin

5. **Calcola prima di operare** - Usa `calculate_required_margin()` per pianificare le operazioni

---

## 📚 Vedi anche

- [get_free_margin](get_free_margin.md) - Ottiene il margine disponibile per operare
- [get_margin_level](get_margin_level.md) - Ottiene il livello di margine in percentuale
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Calcola il margine richiesto per un'operazione
