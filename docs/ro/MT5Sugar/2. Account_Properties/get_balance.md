# Citirea soldului contului (`get_balance`)

> **Metodă MT5Sugar:** returnează soldul curent al contului.

**Informații despre API**

* **Metodă:** `sugar.get_balance()`
* **Rezultat:** soldul curent, ca `float`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_balance(self) -> float
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| Niciunul | — | Metoda se apelează fără argumente. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `balance` | `float` | Soldul curent al contului. |

---

## 🏛️ Comportament

* **Ce reprezintă:** soldul înregistrat în cont după operațiunile contabilizate.
* **La ce folosește:** urmărirea soldului și calcularea unui buget de risc pe baza acestuia.
* **Relația cu capitalul propriu:** rezultatul pozițiilor deschise poate face capitalul propriu mai mare sau mai mic decât soldul.

---

## ⚡ Implementare

Apelul trece prin cele trei niveluri ale SDK-ului.

```
MT5Sugar.get_balance()
    ↓ apelează
MT5Service.get_account_summary()
    ↓ apelează
MT5Account.account_summary()
    ↓ trimite cererea gRPC
AccountHelperService.AccountSummary()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar apelează metoda asincronă fără argumente.
2. MT5Service citește rezumatul contului și returnează un obiect `AccountSummary`.
3. MT5Account trimite cererile gRPC către terminal.
4. MT5Sugar extrage `balance` ca valoare `float`.

**Fișiere relevante**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Când se folosește

**Verificarea soldului** — compară soldul cu un prag ales de aplicație.

**Calculul riscului** — exprimă suma alocată riscului ca procent din sold.

**Monitorizare** — urmărește modificările soldului.

**Raportare** — include soldul în rapoartele contului.

**Verificări înainte de tranzacționare** — consultă și marja liberă când evaluezi o cerere.

---

## 🔗 Exemple

### 1. Citirea soldului

```python
balance = await sugar.get_balance()
print(f"Sold: ${balance:.2f}")
# Exemplu de rezultat: Sold: $10000.00
```

---

### 2. Compararea soldului cu un prag

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Soldul este sub pragul configurat")
    return

print("Soldul atinge pragul configurat")
```

---

### 3. Calcularea sumei alocate riscului

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Sold: ${balance:.2f}")
print(f"Risc țintă (2%): ${risk_amount:.2f}")

# Pentru estimarea volumului, folosește calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Volum estimat: {lot_size:.2f} loturi")
```

---

## Metode conexe

**Alte metode pentru datele contului:**

* `get_equity()` — capitalul propriu curent.
* `get_margin()` — marja utilizată.
* `get_free_margin()` — marja liberă.
* `get_floating_profit()` — profitul sau pierderea nerealizată.
* `get_account_info()` — mai multe date ale contului într-un singur obiect.

**Citirea mai multor câmpuri**

```python
# Citește într-un singur apel soldul, capitalul propriu și celelalte câmpuri
account_info = await sugar.get_account_info()
# Poți accesa balance, equity, margin, free_margin și profit
```

---

## Greșeli frecvente

### 1. Confundarea soldului cu capitalul propriu

```python
# Soldul reflectă operațiunile deja contabilizate
balance = await sugar.get_balance()  # Soldul contului

# Capitalul propriu ține cont și de pozițiile deschise
equity = await sugar.get_equity()  # Capitalul propriu curent
```

### 2. Omiterea lui `await`

```python
# Apel incomplet: lipsește await
balance = sugar.get_balance()  # Rezultatul este o corutină

# Așteaptă valoarea returnată de metoda asincronă
balance = await sugar.get_balance()
```

---

## Recomandări de utilizare

1. **Grupează citirile.** Folosește `get_account_info()` dacă ai nevoie de mai multe câmpuri.

2. **Calculează bugetul de risc.** Dacă strategia folosește un procent din sold, citește soldul înainte de calcul.

3. **Verifică marja liberă.** Soldul singur nu stabilește dacă o poziție poate fi deschisă.

4. **Urmărește soldul în timp.** Schimbările includ și depuneri sau retrageri.

5. **Citește capitalul propriu pentru valoarea curentă a contului.** Acesta ține cont de pozițiile deschise.

---

## 📚 Vezi și

- [get_equity](get_equity.md) — citește capitalul propriu.
- [get_account_info](get_account_info.md) — citește mai multe date ale contului.
