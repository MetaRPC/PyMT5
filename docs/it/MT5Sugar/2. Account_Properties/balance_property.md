# Proprietà balance (`balance`)

> **Proprietà async:** sintassi alternativa per `get_balance()`.

**Informazioni sull'API:**

* **Proprietà:** `await sugar.balance`
* **Restituisce:** il saldo corrente come `float`
* **Livello:** HIGH (MT5Sugar)

---

## Firma della proprietà

```python
@property
async def balance(self) -> float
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

* **Che cos'è:** sintassi delle proprietà di Python per ottenere il saldo.
* **Perché usarla:** sintassi più pulita e più pythonica rispetto a `get_balance()`.
* **Differenza:** `await sugar.balance` e `await sugar.get_balance()` sono identiche.

---

## ⚡ Sotto il cofano

```
await sugar.balance
    ↓ internally calls
sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**Cosa succede:**

1. **Proprietà:** inoltra al metodo `get_balance()`
2. **Stessa catena:** identica alla chiamata diretta di `get_balance()`

**File correlati:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Quando usarla

**Sintassi più pulita** - Quando preferisci lo stile a proprietà

**Accesso rapido** - Codice più breve per i controlli sul saldo

**Codice pythonico** - Sintassi Python più naturale

---

## 🔗 Esempi di utilizzo

### 1) Sintassi a proprietà o a metodo

```python
# Con la proprietà (più pulita)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Con il metodo (tradizionale)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# Entrambe sono IDENTICHE
```

---

### 2) Usarla nelle espressioni

```python
# La sintassi a proprietà è più pulita
if await sugar.balance < 1000:
    print("Saldo basso")

# rispetto alla sintassi a metodo
if await sugar.get_balance() < 1000:
    print("Saldo basso")
```

---

### 3) Più proprietà insieme

```python
# Molto pulita con le proprietà
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo:    ${balance:.2f}")
print(f"Equity:   ${equity:.2f}")
print(f"Profitto: ${profit:+.2f}")
```

---

## Proprietà correlate

**Altre proprietà async:**

* `equity` - Equity corrente
* `margin` - Margine utilizzato
* `free_margin` - Margine libero
* `margin_level` - Livello di margine %
* `profit` - Profitto/perdita flottante

**Metodi equivalenti:**

* `get_balance()` - Stesso risultato, sintassi diversa
* `get_account_info()` - Ottiene tutti i dati del conto in una volta

---

## Insidie comuni

### 1) Dimenticare await

```python
# SBAGLIATO - await mancante
balance = sugar.balance  # Restituisce una coroutine!

# CORRETTO - usa sempre await con le proprietà
balance = await sugar.balance
```

### 2) Tentare di impostare la proprietà

```python
# SBAGLIATO - le proprietà sono di sola lettura
sugar.balance = 10000  # Non consentito!

# Le proprietà servono solo per la LETTURA
balance = await sugar.balance  # Corretto
```

---

## Consigli dei professionisti

1. **Scegli il tuo stile** - Proprietà o metodi - entrambi funzionano in modo identico

2. **Sempre async** - Devi usare await con le proprietà come con i metodi

3. **Sola lettura** - Non puoi impostare valori tramite le proprietà

4. **Supporto IDE** - Le proprietà appaiono nel completamento automatico

5. **Usa get_account_info()** - Più efficiente per più valori

---

## 📚 Vedi anche

- [get_balance](get_balance.md) - Accesso al saldo in stile metodo
- [get_equity](get_equity.md) - Ottiene l'equity (saldo + P/L flottante)
