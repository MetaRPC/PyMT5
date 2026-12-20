# Citirea marjei libere (`get_free_margin`)

> **Metodă MT5Sugar:** returnează marja liberă raportată de terminal.

**Informații despre API**

* **Metodă:** `sugar.get_free_margin()`
* **Rezultat:** marja liberă, ca `float`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| Niciunul | — | Metoda se apelează fără argumente. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `free_margin` | `float` | Marja liberă disponibilă pentru tranzacționare. |

---

## 🏛️ Comportament

* **Ce reprezintă:** partea din capitalul propriu disponibilă după scăderea marjei utilizate.
* **La ce folosește:** compararea resurselor disponibile cu marja estimată pentru o cerere nouă.
* **Relația de calcul:** marjă liberă = capital propriu − marjă utilizată.

---

## ⚡ Implementare

```
MT5Sugar.get_free_margin()
    ↓ apelează
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ apelează
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ trimite cererea gRPC
AccountInformationService.AccountInfoDouble(property_id=ACCOUNT_MARGIN_FREE)
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar cere proprietatea `ACCOUNT_MARGIN_FREE` prin MT5Service.
2. MT5Service transmite cererea către MT5Account.
3. MT5Account citește proprietatea prin gRPC.
4. Apelul returnează marja liberă raportată de MT5.

**Fișiere relevante**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Când se folosește

**Înainte de tranzacționare** — verifică ce marjă rămâne disponibilă.

**Alegerea volumului** — compară necesarul estimat pentru mai multe volume.

**Gestionarea riscului** — urmărește rezerva de marjă.

**Mai multe ordine** — reevaluează marja liberă când se schimbă pozițiile.

**Tratarea erorilor** — folosește valoarea pentru a investiga respingerile din lipsă de fonduri.

---

## 🔗 Exemple

### 1. Verificarea marjei înainte de deschiderea unei poziții

```python
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 0.1)
if free_margin < required_margin:
    print("Marjă liberă insuficientă pentru volumul ales")
    return

# Trimite ordinul dacă marja liberă acoperă estimarea
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2. Estimarea volumului pe baza unei marje ipotetice per lot

```python
free_margin = await sugar.get_free_margin()
# Acest calcul orientativ presupune o marjă de 1.000 per lot
max_lots = free_margin / 1000

print(f"Marjă liberă: ${free_margin:.2f}")
print(f"Volum estimat pe baza marjei: {max_lots:.2f} loturi")

# Separat, estimează volumul pentru un risc țintă și o distanță până la SL
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3. Monitorizarea marjei

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Capital propriu: ${equity:.2f}")
print(f"Marjă utilizată: ${margin:.2f}")
print(f"Marjă liberă: ${free_margin:.2f}")
print(f"Nivelul marjei: {margin_level:.0f}%")

if free_margin < 500:
    print("ATENȚIE: Marja liberă este sub pragul ales")
```

---

## Metode conexe

**Metode pentru analiza marjei:**

* `get_margin()` — marja utilizată în prezent.
* `get_equity()` — capitalul propriu curent.
* `get_margin_level()` — nivelul marjei în procente.
* `calculate_required_margin()` — marja estimată pentru o tranzacție planificată.
* `can_open_position()` — verificarea unei cereri înainte de trimitere.

**Verificarea marjei**
```python
# Compară direct marja liberă și necesarul estimat
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Marja liberă acoperă necesarul estimat
    pass

# Sau verifică cererea și citește motivul returnat în caz de respingere
can_trade, reason = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Greșeli frecvente

### 1. Omiterea verificării marjei

```python
# Trimiterea directă poate eșua dacă marja liberă nu este suficientă
ticket = await sugar.buy_market("EURUSD", 1.0)  # Cerere fără verificarea marjei

# Compară marja liberă cu necesarul estimat pentru ordin
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)
if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2. Refolosirea unei valori vechi

```python
# Prima citire descrie doar starea contului la acel moment
free_margin = await sugar.get_free_margin()
# ... între timp se schimbă cotațiile sau pozițiile ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Marja liberă poate fi deja alta

# Recitește marja liberă înainte de a trimite ordinul
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 0.1)
if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Recomandări de utilizare

1. **Verifică marja liberă** înainte de trimiterea ordinului.

2. **Estimează necesarul pentru cererea concretă** cu `calculate_required_margin()`.

3. **Ține cont de rezerva de marjă** stabilită în strategia ta.

4. **Recitește valoarea când este necesar.** Marja liberă se poate schimba odată cu prețurile sau pozițiile.

5. **Verifică cererea cu `can_open_position()`.** Rezultatul include verdictul verificării și motivul raportat.

---

## 📚 Vezi și

- [get_margin](get_margin.md) — citește marja utilizată.
- [get_margin_level](get_margin_level.md) — citește nivelul marjei.
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — estimează marja necesară.
