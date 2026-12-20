# Citirea marjei utilizate (`get_margin`)

> **Metodă MT5Sugar:** returnează marja utilizată raportată de terminal.

**Informații despre API**

* **Metodă:** `sugar.get_margin()`
* **Rezultat:** marja utilizată, ca `float`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_margin(self) -> float
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| Niciunul | — | Metoda se apelează fără argumente. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `margin` | `float` | Marja utilizată în prezent. |

---

## 🏛️ Comportament

* **Ce reprezintă:** marja pe care terminalul o raportează ca fiind utilizată în cont.
* **La ce folosește:** monitorizarea resurselor alocate și calcularea nivelului marjei.
* **Sursa valorii:** proprietatea `ACCOUNT_MARGIN` a contului.

---

## ⚡ Implementare

```
MT5Sugar.get_margin()
    ↓ apelează
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ apelează
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ trimite cererea gRPC
AccountInformationService.AccountInfoDouble(property_id=ACCOUNT_MARGIN)
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar cere proprietatea `ACCOUNT_MARGIN` prin MT5Service.
2. MT5Service transmite identificatorul proprietății către MT5Account.
3. MT5Account citește proprietatea prin gRPC.
4. Apelul returnează marja utilizată ca `float`.

**Fișiere relevante**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Când se folosește

**Înainte de tranzacționare** — consultă marja liberă pentru volumul disponibil.

**Gestionarea riscului** — urmărește câtă marjă folosește contul.

**Nivelul marjei** — raportează capitalul propriu la marja utilizată, în procente.

**Alegerea volumului** — compară marja estimată cu marja liberă.

**Mai multe poziții** — urmărește marja utilizată la nivel de cont.

---

## 🔗 Exemple

### 1. Citirea marjei utilizate

```python
margin = await sugar.get_margin()
print(f"Marjă utilizată: ${margin:.2f}")
# Exemplu de rezultat: Marjă utilizată: $500.00
```

---

### 2. Verificarea marjei libere

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Capital propriu: ${equity:.2f}")
print(f"Marjă utilizată: ${margin:.2f}")
print(f"Marjă liberă estimată: ${free_margin:.2f}")

if free_margin < 100:
    print("Marja liberă estimată este sub pragul ales")
```

---

### 3. Calcularea nivelului marjei

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Nivelul marjei: {margin_level:.2f}%")

    if margin_level < 100:
        print("ATENȚIE: Nivelul marjei este sub 100%")
    elif margin_level < 200:
        print("ATENȚIE: Nivelul marjei este sub 200%")
else:
    print("Calculul raportului nu se aplică la o marjă utilizată de zero")
```

---

## Metode conexe

**Metode pentru analiza marjei:**

* `get_free_margin()` — marja liberă.
* `get_margin_level()` — nivelul marjei în procente.
* `get_equity()` — capitalul propriu curent.
* `calculate_required_margin()` — marja estimată pentru o tranzacție planificată.
* `get_account_info()` — mai multe date ale contului, inclusiv marja utilizată.

**Calcul local și citire din MT5**

```python
# Estimează indicatorii pe baza capitalului propriu și a marjei utilizate
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Sau citește direct indicatorii raportați de MT5
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Greșeli frecvente

### 1. Confundarea marjei utilizate cu soldul

```python
# Marja utilizată reflectă resursele deja alocate
margin = await sugar.get_margin()
print(f"Marjă deja utilizată: ${margin:.2f}")

# Citește soldul separat
balance = await sugar.get_balance()
print(f"Sold: ${balance:.2f}")
```

### 2. Omiterea verificării marjei înainte de trimitere

```python
# Trimiterea directă poate eșua dacă marja liberă nu este suficientă
ticket = await sugar.buy_market("EURUSD", 1.0)  # Cerere fără verificarea marjei

# Compară marja liberă cu marja necesară estimată
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Marjă liberă insuficientă")
```

---

## Recomandări de utilizare

1. **Citește valoarea raportată de terminal** prin `get_margin()`.

2. **Ține cont de levier.** În condiții identice, un levier mai mic poate necesita o marjă mai mare.

3. **Compară nivelul marjei cu pragurile contului** stabilite de broker.

4. **Citește direct marja liberă** cu `get_free_margin()`.

5. **Estimează necesarul înainte de trimitere** cu `calculate_required_margin()`.

---

## 📚 Vezi și

- [get_free_margin](get_free_margin.md) — citește marja liberă.
- [get_margin_level](get_margin_level.md) — citește nivelul marjei.
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — estimează marja necesară.
