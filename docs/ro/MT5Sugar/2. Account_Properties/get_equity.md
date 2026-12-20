# Citirea capitalului propriu (`get_equity`)

> **Metodă MT5Sugar:** returnează capitalul propriu curent al contului.

**Informații despre API**

* **Metodă:** `sugar.get_equity()`
* **Rezultat:** capitalul propriu curent, ca `float`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_equity(self) -> float
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| Niciunul | — | Metoda se apelează fără argumente. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `equity` | `float` | Valoarea curentă a contului, ajustată cu rezultatul nerealizat. |

---

## 🏛️ Comportament

* **Ce reprezintă:** valoarea curentă a contului, care ține cont de profitul sau pierderea pozițiilor deschise.
* **La ce folosește:** evaluarea contului în timp real și calcularea nivelului marjei.
* **Sursa valorii:** metoda returnează capitalul propriu raportat de MT5, care poate include și alte ajustări ale contului.

---

## ⚡ Implementare

```
MT5Sugar.get_equity()
    ↓ apelează
MT5Service.get_account_summary()
    ↓ apelează
MT5Account.account_summary()
    ↓ trimite cererea gRPC
AccountHelperService.AccountSummary()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar cere rezumatul contului de la MT5Service.
2. MT5Service returnează un obiect `AccountSummary`.
3. MT5Account transmite apelurile gRPC către terminal.
4. MT5Sugar returnează câmpul `equity`.

**Fișiere relevante**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Când se folosește

**Gestionarea riscului** — urmărește valoarea folosită la calculul nivelului marjei.

**Monitorizarea pozițiilor** — vezi cum se schimbă valoarea contului.

**Alerte de marjă** — urmărește nivelul marjei raportat de server și pragurile brokerului.

**Raportare** — include valoarea pozițiilor deschise în starea curentă a contului.

**Verificări înainte de tranzacționare** — consultă și marja liberă disponibilă.

---

## 🔗 Exemple

### 1. Citirea capitalului propriu

```python
equity = await sugar.get_equity()
print(f"Capital propriu: ${equity:.2f}")
# Exemplu de rezultat: Capital propriu: $10250.50
```

---

### 2. Compararea soldului cu capitalul propriu

```python
info = await sugar.get_account_info()
balance = info.balance
equity = info.equity
floating_pl = info.profit

print(f"Sold: ${balance:.2f}")
print(f"Capital propriu: ${equity:.2f}")
print(f"Rezultat nerealizat: ${floating_pl:+.2f}")

# Exemplu de rezultat:
# Sold: $10000.00
# Capital propriu: $10250.50
# Rezultat nerealizat: $+250.50
```

---

### 3. Urmărirea nivelului marjei

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Capital propriu: ${equity:.2f}")
    print(f"Marjă utilizată: ${margin:.2f}")
    print(f"Nivelul marjei: {margin_level:.2f}%")

    if margin_level < 100:
        print("ATENȚIE: Nivelul marjei este sub pragul ales")
```

---

## Metode conexe

**Valori ale contului:**

* `get_balance()` — soldul contului.
* `get_floating_profit()` — profitul sau pierderea nerealizată.
* `get_margin()` — marja utilizată.
* `get_margin_level()` — nivelul marjei în procente.
* `get_account_info()` — mai multe date ale contului într-un singur obiect.

**Ce arată fiecare valoare**
```python
# Soldul reflectă operațiunile contabilizate
balance = await sugar.get_balance()

# Capitalul propriu ține cont de pozițiile deschise
equity = await sugar.get_equity()

# Citește direct rezultatul nerealizat raportat de server
floating = await sugar.get_floating_profit()
```

---

## Greșeli frecvente

### 1. Folosirea soldului pentru a evalua valoarea curentă

```python
# Soldul nu reflectă rezultatul pozițiilor deschise
balance = await sugar.get_balance()
if balance < 1000:
    print("Sold sub pragul ales")  # Prag aplicat soldului

# Folosește capitalul propriu pentru a urmări valoarea curentă
equity = await sugar.get_equity()
if equity < 1000:
    print("Capital propriu sub pragul ales")
```

### 2. Omiterea pierderilor nerealizate

```python
# Citirea doar a soldului omite rezultatul pozițiilor deschise
balance = await sugar.get_balance()
print(f"Sold: ${balance:.2f}")  # Valoarea contabilizată

# Citește și capitalul propriu
equity = await sugar.get_equity()
print(f"Capital propriu: ${equity:.2f}")  # Valoare raportată de terminal
```

---

## Recomandări de utilizare

1. **Urmărește capitalul propriu** pentru valoarea curentă a contului.

2. **Calculează nivelul marjei** ca raport între capitalul propriu și marja utilizată, în procente, când marja utilizată este pozitivă.

3. **Verifică pragul de lichidare forțată** stabilit de broker pentru cont.

4. **Citește mai multe câmpuri împreună** prin `get_account_info()`.

5. **Urmărește evoluția capitalului propriu** pentru a observa variațiile valorii contului.

---

## 📚 Vezi și

- [get_balance](get_balance.md) — citește soldul curent.
- [get_floating_profit](get_floating_profit.md) — citește profitul sau pierderea nerealizată.
- [get_margin_level](get_margin_level.md) — citește nivelul marjei.
