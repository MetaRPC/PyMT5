# Ottenere il livello di margine (`get_margin_level`)

> **Metodo Sugar:** restituisce il livello di margine in percentuale (Equity/Margin × 100) in una riga.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_margin_level()`
* **Restituisce:** il livello di margine come `float` (percentuale)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipo | Descrizione |
|-------|------|-------------|
| *Nessuno* | - | Nessun parametro richiesto |

| Output | Tipo | Descrizione |
|--------|------|-------------|
| `margin_level` | `float` | Livello di margine in percentuale |

---

## 🏛️ Essenziale

* **Che cos'è:** il rapporto tra equity e margine utilizzato espresso in percentuale.
* **Perché serve:** monitorare lo stato di salute del conto ed evitare i margin call.
* **Formula:** Margin Level = (Equity / Used Margin) × 100

---

## ⚡ Sotto il cofano

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Cosa succede:**

1. **Livello Sugar:** chiama il service con la costante ACCOUNT_MARGIN_LEVEL
2. **Livello Service:** richiede la proprietà margin level
3. **Livello Account:** chiamata gRPC al terminale
4. **Risultato:** livello di margine pre-calcolato da MT5

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quando usarlo

**Monitoraggio del rischio** - Controlla continuamente la sicurezza del conto

**Prevenzione dello stop-out** - Evita la chiusura forzata delle posizioni

**Gestione delle posizioni** - Decidi quando chiudere o ridurre le posizioni

**Limiti di trading** - Imposta soglie minime per il livello di margine

**Sistemi automatici** - Attiva avvisi o azioni in base al livello

---

## 🔗 Esempi di utilizzo

### 1) Controllo di base del livello di margine

```python
margin_level = await sugar.get_margin_level()
print(f"Livello di margine: {margin_level:.2f}%")

if margin_level < 200:
    print("ATTENZIONE: livello di margine basso")
# Output: Livello di margine: 450.00%
```

---

### 2) Gestione delle posizioni basata sul rischio

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("CRITICO: stop-out imminente!")
    # Chiudi le posizioni in perdita
    await sugar.close_all_positions()
elif margin_level < 200:
    print("ATTENZIONE: riduci l'esposizione")
    # Chiudi il 50% delle posizioni
elif margin_level > 500:
    print("Puoi operare in sicurezza")
```

---

### 3) Dashboard completa del margine

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("DASHBOARD STATO DEL MARGINE")
print("=" * 40)
print(f"Equity:              ${equity:>10,.2f}")
print(f"Margine utilizzato:  ${margin:>10,.2f}")
print(f"Margine libero:      ${free_margin:>10,.2f}")
print(f"Livello di margine:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "PERICOLO"
elif margin_level < 200:
    status = "ATTENZIONE"
else:
    status = "SANO"

print(f"Status: {status}")
```

---

## Metodi correlati

**Metodi di analisi del margine:**

* `get_equity()` - Valore totale del conto
* `get_margin()` - Margine utilizzato
* `get_free_margin()` - Margine disponibile
* `get_balance()` - Saldo del conto
* `get_account_info()` - Tutti i dati del conto in una volta

**Comprendere i livelli di margine:**
```python
# Calcolo manuale
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Oppure ottienilo direttamente da MT5
margin_level = await sugar.get_margin_level()

# Entrambi dovrebbero coincidere
```

---

## Insidie comuni

### 1) Non comprendere le soglie del livello di margine

```python
# SBAGLIATO - non conoscere i limiti del broker
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Bisogna chiudere le posizioni")  # Troppo tardi!

# CORRETTO - agisci in anticipo
if margin_level < 200:
    print("Riduci subito l'esposizione")
elif margin_level < 100:
    print("CRITICO: chiudi immediatamente le posizioni")
```

### 2) Ignorare il caso di margine zero

```python
# SBAGLIATO - divisione per zero quando non ci sono posizioni
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Errore se margin = 0!

# CORRETTO - usa get_margin_level() o controlla prima
margin_level = await sugar.get_margin_level()
# Oppure manualmente con un controllo:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Consigli dei professionisti

1. **Soglie del broker** - Livelli di stop-out tipici: 20-50%, margin call: 80-100%

2. **Monitora continuamente** - Nel trading live, controlla ogni pochi minuti

3. **Imposta avvisi** - Attiva avvertimenti a 200%, 150%, 100%

4. **Agisci in anticipo** - Non aspettare il margin call - riduci le posizioni al 200%

5. **Zero = nessuna posizione** - Il livello di margine è 0 quando non hai posizioni aperte

---

## 📚 Vedi anche

- [get_margin](get_margin.md) - Ottiene il margine utilizzato
- [get_free_margin](get_free_margin.md) - Ottiene il margine disponibile per operare
- [get_equity](get_equity.md) - Ottiene l'equity (saldo + P/L flottante)
