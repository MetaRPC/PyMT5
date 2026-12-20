# Proprietatea `balance`

> **Proprietate asincronă:** oferă acces la sold prin aceeași operațiune ca `get_balance()`.

**Informații despre API**

* **Proprietate:** `await sugar.balance`
* **Rezultat:** soldul curent, ca `float`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura proprietății

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| Niciunul | — | Proprietatea se citește fără argumente. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `balance` | `float` | Soldul curent al contului. |

---

## 🏛️ Comportament

* `balance` este o proprietate Python pentru citirea soldului.
* Sintaxa fără paranteze este utilă când lucrezi cu mai multe proprietăți ale contului.
* `await sugar.balance` și `await sugar.get_balance()` folosesc aceeași metodă de citire.

---

## ⚡ Implementare

```
await sugar.balance
    ↓ apelează intern
sugar.get_balance()
    ↓ apelează
MT5Service.get_account_summary()
    ↓ apelează
MT5Account.account_summary()
    ↓ trimite cererea gRPC
Terminalul MT5
```

**Ordinea apelurilor:**

1. Proprietatea apelează metoda `get_balance()`.
2. De acolo, cererea urmează același traseu ca la apelul direct al metodei.

**Fișier relevant**
- MT5Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Când se folosește

**Acces prin proprietate** — citești soldul fără paranteze.

**Verificări scurte** — poți aștepta valoarea direct într-o expresie.

**Apel asincron** — ambele forme cer `await`.

---

## 🔗 Exemple

### 1. Citirea soldului prin proprietate sau metodă

```python
# Citește proprietatea asincronă
balance = await sugar.balance
print(f"Sold: ${balance:.2f}")

# Apelează metoda echivalentă
balance = await sugar.get_balance()
print(f"Sold: ${balance:.2f}")

# Ambele forme apelează get_balance()
```

---

### 2. Folosirea într-o expresie

```python
# Folosește proprietatea într-o condiție
if await sugar.balance < 1000:
    print("Sold scăzut")

# Aceeași verificare prin apelul metodei
if await sugar.get_balance() < 1000:
    print("Sold scăzut")
```

---

### 3. Citirea mai multor proprietăți

```python
# Citește soldul, capitalul propriu și profitul nerealizat
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Sold: ${balance:.2f}")
print(f"Capital propriu: ${equity:.2f}")
print(f"Rezultat nerealizat: ${profit:+.2f}")
```

---

## Proprietăți și metode conexe

**Alte proprietăți asincrone:**

* `equity` — capitalul propriu curent.
* `margin` — marja utilizată.
* `free_margin` — marja liberă.
* `margin_level` — nivelul marjei în procente.
* `profit` — profitul sau pierderea nerealizată.

**Metode conexe:**

* `get_balance()` — citește aceeași valoare printr-un apel de metodă.
* `get_account_info()` — reunește mai multe valori într-un singur obiect.

---

## Greșeli frecvente

### 1. Omiterea lui `await`

```python
# Apel incomplet: lipsește await
balance = sugar.balance  # Rezultatul este o corutină

# Așteaptă rezultatul proprietății asincrone
balance = await sugar.balance
```

### 2. Atribuirea unei valori proprietății

```python
# Proprietatea este disponibilă doar pentru citire
sugar.balance = 10000  # Atribuirea ridică AttributeError

# Citește soldul prin proprietate
balance = await sugar.balance  # Formă corectă
```

---

## Recomandări de utilizare

1. **Alege forma potrivită codului tău.** Proprietatea și metoda folosesc aceeași citire.

2. **Folosește `await`.** Citirea proprietății rămâne asincronă.

3. **Folosește proprietatea doar pentru citire.** Soldul este raportat de server.

4. **Profită de completarea automată.** Proprietățile sunt vizibile în editor.

5. **Grupează citirile.** Pentru mai multe câmpuri, folosește `get_account_info()`.

---

## 📚 Vezi și

- [get_balance](get_balance.md) — citește soldul printr-un apel de metodă.
- [get_equity](get_equity.md) — citește capitalul propriu.
