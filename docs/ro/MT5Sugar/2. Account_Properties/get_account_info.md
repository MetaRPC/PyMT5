# Citirea informațiilor despre cont (`get_account_info`)

> **Metodă MT5Sugar:** reunește datele contului într-un obiect structurat.

**Informații despre API**

* **Metodă:** `sugar.get_account_info()`
* **Rezultat:** un obiect `AccountInfo` cu zece câmpuri.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| Niciunul | — | Metoda se apelează fără argumente. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `AccountInfo` | Clasă de date | Cele zece câmpuri ale rezumatului. |

**Câmpurile `AccountInfo`**

- `login` (`int`) — numărul contului.
- `balance` (`float`) — soldul contului.
- `equity` (`float`) — capitalul propriu curent.
- `profit` (`float`) — profitul sau pierderea nerealizată.
- `margin` (`float`) — marja utilizată.
- `free_margin` (`float`) — marja liberă.
- `margin_level` (`float`) — nivelul marjei în procente.
- `leverage` (`int`) — levierul contului.
- `currency` (`str`) — moneda contului.
- `company` (`str`) — numele brokerului.

---

## 🏛️ Comportament

* **Ce oferă:** un singur obiect cu mai multe valori ale contului.
* **La ce folosește:** reduce numărul apelurilor din aplicație când ai nevoie de mai multe câmpuri.
* **Cum funcționează:** o singură invocare din aplicație declanșează cinci apeluri RPC interne.

---

## ⚡ Implementare

```
MT5Sugar.get_account_info()
    ↓ apelează
MT5Service.get_account_summary()
    ↓ cere rezumatul și proprietățile individuale
MT5Account.account_summary() + account_info_double() × 4
    ↓ trimite cinci cereri gRPC
AccountHelperService + AccountInformationService
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar cere rezumatul și transformă rezultatul într-un obiect `AccountInfo`.
2. MT5Service face cinci apeluri gRPC și returnează un obiect `AccountSummary`.
3. MT5Account efectuează un apel `account_summary()` și patru apeluri `account_info_double()`.
4. Aplicația primește cele zece câmpuri reunite în `AccountInfo`.

**Fișiere relevante**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Când se folosește

**Tablou de bord** — afișează mai mulți indicatori ai contului.

**Verificări de risc** — citește împreună câmpurile necesare.

**Jurnalizare** — înregistrează starea contului.

**Reguli de tranzacționare** — folosește același rezumat pentru mai multe verificări.

**Mai puține apeluri din aplicație** — înlocuiește mai multe citiri individuale atunci când ai nevoie de ansamblu.

---

## 🔗 Exemple

### 1. Citirea datelor contului dintr-un singur obiect

```python
info = await sugar.get_account_info()

print(f"Cont: {info.login}")
print(f"Sold: ${info.balance:.2f}")
print(f"Capital propriu: ${info.equity:.2f}")
print(f"Rezultat nerealizat: ${info.profit:+.2f}")
print(f"Marjă liberă: ${info.free_margin:.2f}")
print(f"Nivelul marjei: {info.margin_level:.2f}%")
print(f"Levier: 1:{info.leverage}")
print(f"Monedă: {info.currency}")
```

---

### 2. Citiri individuale și citire grupată

```python
# Șase apeluri individuale în codul aplicației
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# Un apel din aplicație pentru câmpurile reunite
info = await sugar.get_account_info()
# Accesează info.balance, info.equity, info.margin și celelalte câmpuri
```

---

### 3. Raport cu indicatorii contului

```python
info = await sugar.get_account_info()

print("=" * 50)
print("SITUAȚIA CONTULUI")
print("=" * 50)
print(f"Broker: {info.company}")
print(f"Cont: {info.login}")
print(f"Monedă: {info.currency}")
print(f"Levier: 1:{info.leverage}")
print("-" * 50)
print(f"Sold: ${info.balance:>12,.2f}")
print(f"Capital propriu: ${info.equity:>12,.2f}")
print(f"Profit sau pierdere nerealizată: ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Marjă utilizată: ${info.margin:>12,.2f}")
print(f"Marjă liberă: ${info.free_margin:>12,.2f}")
print(f"Nivelul marjei: {info.margin_level:>11.2f}%")
print("=" * 50)

# Praguri ilustrative pentru afișare
if info.margin > 0 and info.margin_level < 100:
    status = "Nivelul marjei sub 100%"
elif info.margin > 0 and info.margin_level < 200:
    status = "Nivelul marjei sub 200%"
elif info.free_margin < 100:
    status = "Marjă liberă sub pragul ales"
else:
    status = "Niciun prag de alertă atins"

print(f"Stare: {status}")
```

---

## Metode conexe

**Citiri individuale:**

* `get_balance()` — soldul.
* `get_equity()` — capitalul propriu.
* `get_margin()` — marja utilizată.
* `get_free_margin()` — marja liberă.
* `get_margin_level()` — nivelul marjei.
* `get_floating_profit()` — profitul sau pierderea nerealizată.

**Alegerea apelului**

```python
# Pentru un singur indicator, poți folosi metoda dedicată
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Pentru mai multe câmpuri, citește rezumatul o singură dată
info = await sugar.get_account_info()
# Folosește info.balance, info.equity, info.margin și celelalte câmpuri
```

---

## Greșeli frecvente

### 1. Citirea datelor contului prin mai multe apeluri decât este necesar

```python
# Apeluri separate la MT5Sugar
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# Citirile declanșează mai multe cereri RPC interne

# Un singur apel din aplicație pentru câmpurile grupate
info = await sugar.get_account_info()
# MT5Service efectuează în continuare cinci apeluri RPC interne
```

### 2. Copierea inutilă a câmpurilor din obiect

```python
# Copierea câmpurilor în variabile separate
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Poți accesa câmpurile direct din obiect

# Folosește obiectul AccountInfo direct
info = await sugar.get_account_info()
print(f"Sold: ${info.balance:.2f}")
print(f"Capital propriu: ${info.equity:.2f}")
```

---

## Recomandări de utilizare

1. **Folosește rezumatul pentru tablouri de bord** când afișezi mai multe valori ale contului.

2. **Reutilizează același obiect** în cadrul aceleiași verificări.

3. **Folosește câmpurile tipizate** pentru verificare statică și completare automată în editor.

4. **Urmărește marja** prin `margin_level` și `free_margin`.

5. **Ține cont de momentul citirii.** Obiectul reflectă valorile obținute prin apelurile interne, pe care le poți actualiza printr-o nouă citire.

---

## 📚 Vezi și

- [get_balance](get_balance.md) — citește soldul curent.
- [get_equity](get_equity.md) — citește capitalul propriu.
- [get_margin](get_margin.md) — citește marja utilizată.
