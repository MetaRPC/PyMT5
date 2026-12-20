# Ottenere il profitto flottante (`get_floating_profit`)

> **Metodo Sugar:** restituisce il P/L non realizzato totale di tutte le posizioni aperte.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_floating_profit()`
* **Restituisce:** il profitto/perdita flottante come `float`
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipo | Descrizione |
|-------|------|-------------|
| *Nessuno* | - | Nessun parametro richiesto |

| Output | Tipo | Descrizione |
|--------|------|-------------|
| `profit` | `float` | Profitto flottante totale (positivo) o perdita (negativo) |

---

## 🏛️ Essenziale

* **Che cos'è:** la somma del profitto/perdita non realizzato di tutte le posizioni aperte.
* **Perché serve:** tracciare le performance in tempo reale senza chiudere le posizioni.
* **Formula:** Floating P/L = Equity - Balance

---

## ⚡ Sotto il cofano

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Cosa succede:**

1. **Livello Sugar:** chiama il service con la costante ACCOUNT_PROFIT
2. **Livello Service:** richiede la proprietà profit dall'account
3. **Livello Account:** chiamata gRPC al terminale
4. **Risultato:** somma del P/L di tutte le posizioni aperte, si aggiorna a ogni tick

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quando usarlo

**Monitoraggio delle performance** - Monitora i profitti senza chiudere

**Gestione del rischio** - Controlla se le perdite superano i limiti

**Decisioni di take profit** - Decidi quando chiudere le posizioni in profitto

**Monitoraggio dello stop loss** - Traccia se le perdite sono accettabili

**Visualizzazione su dashboard** - Mostra il P/L del conto in tempo reale

---

## 🔗 Esempi di utilizzo

### 1) Controllo di base del P/L flottante

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Profitto: +${profit:.2f}")
else:
    print(f"Perdita: ${profit:.2f}")

# Output: Profitto: +$125.50
```

---

### 2) Tracciare le performance rispetto al balance

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Verifica: equity dovrebbe essere uguale a balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Saldo iniziale:  ${balance:.2f}")
print(f"P/L flottante:   ${floating_pl:+.2f}")
print(f"Equity attuale:  ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Rendimento:      {profit_percent:+.2f}%")
```

---

### 3) Gestione del rischio - chiudi se si supera il limite di perdita

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:         ${balance:.2f}")
print(f"P/L flottante: ${floating_pl:+.2f}")
print(f"Perdita max:   -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Limite di perdita superato - chiusura di tutte le posizioni")
    await sugar.close_all_positions()
```

---

## Metodi correlati

**Metodi per il tracciamento del P/L:**

* `get_balance()` - Capitale iniziale + operazioni chiuse
* `get_equity()` - Balance + P/L flottante
* `get_total_profit()` - Alias di get_floating_profit()
* `get_profit_by_symbol()` - P/L per un simbolo specifico
* `get_profit()` - Profitto storico per un periodo

**Relazioni del P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Questi sono equivalenti:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Insidie comuni

### 1) Confondere il profitto flottante con quello realizzato

```python
# SBAGLIATO - il profitto flottante NON è realizzato
floating_pl = await sugar.get_floating_profit()
print(f"Ho guadagnato ${floating_pl:.2f}")  # Non ancora!

# CORRETTO - solo quando le posizioni sono chiuse
balance_before = await sugar.get_balance()
# ... chiudi le posizioni ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Profitto realizzato: ${realized_profit:.2f}")
```

### 2) Non gestire i valori negativi

```python
# SBAGLIATO - supporre che il profitto sia sempre positivo
profit = await sugar.get_floating_profit()
print(f"Profitto: ${profit:.2f}")  # Confuso se negativo!

# CORRETTO - mostra il segno esplicitamente
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Profitto: +${profit:.2f}")
else:
    print(f"Perdita: ${profit:.2f}")
```

---

## Consigli dei professionisti

1. **Si aggiorna in tempo reale** - Il P/L flottante cambia a ogni tick di prezzo

2. **Non realizzato fino alla chiusura** - Il profitto flottante può svanire prima della chiusura

3. **Usalo per il monitoraggio** - Traccialo ma non basarci le decisioni

4. **Formula dell'equity** - Equity = Balance + Floating P/L (sempre)

5. **Tracciamento per simbolo** - Usa `get_profit_by_symbol()` per i singoli simboli

---

## 📚 Vedi anche

- [get_equity](get_equity.md) - Ottiene l'equity (saldo + P/L flottante)
- [get_balance](get_balance.md) - Ottiene il saldo corrente del conto
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Ottiene il profitto per un simbolo specifico
