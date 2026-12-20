# Ottenere il margine libero (`get_free_margin`)

> **Metodo Sugar:** restituisce il margine disponibile per nuove posizioni in una riga.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_free_margin()`
* **Restituisce:** il margine libero come `float`
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipo | Descrizione |
|-------|------|-------------|
| *Nessuno* | - | Nessun parametro richiesto |

| Output | Tipo | Descrizione |
|--------|------|-------------|
| `free_margin` | `float` | Margine disponibile per operare |

---

## 🏛️ Essenziale

* **Che cos'è:** l'equity meno il margine utilizzato, ossia i fondi disponibili per aprire nuove posizioni.
* **Perché serve:** verificare di avere margine sufficiente prima di aprire operazioni.
* **Formula:** Free Margin = Equity - Used Margin

---

## ⚡ Sotto il cofano

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Cosa succede:**

1. **Livello Sugar:** chiama il service con la costante ACCOUNT_MARGIN_FREE
2. **Livello Service:** richiede la proprietà specifica dall'account
3. **Livello Account:** chiamata gRPC con l'enum della proprietà
4. **Risultato:** margine disponibile calcolato da MT5

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quando usarlo

**Prima di operare** - Controlla sempre prima di aprire nuove posizioni

**Dimensionamento della posizione** - Calcola il volume massimo sicuro

**Gestione del rischio** - Assicura un margine di sicurezza sufficiente

**Ordini multipli** - Verifica il margine per le operazioni pianificate

**Prevenire gli errori** - Evita gli errori "not enough money"

---

## 🔗 Esempi di utilizzo

### 1) Controllo prima di aprire una posizione

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Margine insufficiente per operare")
    return

# Puoi procedere in sicurezza
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Calcolo della dimensione massima della posizione

```python
free_margin = await sugar.get_free_margin()
# Supponi che 1 lot richieda ~1000 di margine
max_lots = free_margin / 1000

print(f"Margine libero:  ${free_margin:.2f}")
print(f"Lotti max:       {max_lots:.2f}")

# Meglio: usa calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Monitorare lo stato del margine

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:              ${equity:.2f}")
print(f"Margine utilizzato:  ${margin:.2f}")
print(f"Margine libero:      ${free_margin:.2f}")
print(f"Livello di margine:  {margin_level:.0f}%")

if free_margin < 500:
    print("ATTENZIONE: margine libero basso!")
```

---

## Metodi correlati

**Metodi relativi al margine:**

* `get_margin()` - Margine attualmente utilizzato
* `get_equity()` - Valore totale del conto
* `get_margin_level()` - Livello di margine in percentuale
* `calculate_required_margin()` - Calcola il margine per un'operazione pianificata
* `can_open_position()` - Valida se l'operazione è possibile

**Pattern di controllo del margine:**
```python
# Controllo manuale
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Puoi operare in sicurezza
    pass

# Oppure usa l'helper
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Insidie comuni

### 1) Non controllare il margine prima di operare

```python
# SBAGLIATO - operare senza controllo del margine
ticket = await sugar.buy_market("EURUSD", 1.0)  # Potrebbe fallire!

# CORRETTO - verifica prima il margine libero
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Stima approssimativa
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Usare un valore di margine non aggiornato

```python
# SBAGLIATO - controllare una volta e riutilizzare
free_margin = await sugar.get_free_margin()
# ... più tardi ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Il margine potrebbe essere cambiato!

# CORRETTO - controlla prima di ogni operazione
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Consigli dei professionisti

1. **Controlla sempre** - Non operare mai senza verificare il margine libero

2. **Usa calculate_required_margin()** - Più accurato delle stime approssimative

3. **Mantieni un cuscinetto** - Non usare il 100% del margine libero (tieni un 20-30% di sicurezza)

4. **Il margine cambia** - Il margine libero si aggiorna a ogni tick di prezzo

5. **Usa can_open_position()** - Combina il controllo del margine con altre validazioni

---

## 📚 Vedi anche

- [get_margin](get_margin.md) - Ottiene il margine utilizzato
- [get_margin_level](get_margin_level.md) - Ottiene il livello di margine in percentuale
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Calcola il margine richiesto per un'operazione
