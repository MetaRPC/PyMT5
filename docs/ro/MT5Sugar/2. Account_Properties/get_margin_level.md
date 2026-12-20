# Citirea nivelului marjei (`get_margin_level`)

> **Metodă MT5Sugar:** returnează nivelul marjei raportat de terminal, în procente.

**Informații despre API**

* **Metodă:** `sugar.get_margin_level()`
* **Rezultat:** nivelul marjei, ca `float`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| Niciunul | — | Metoda se apelează fără argumente. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `margin_level` | `float` | Nivelul marjei în procente. |

---

## 🏛️ Comportament

* **Ce reprezintă:** raportul procentual dintre capitalul propriu și marja utilizată.
* **La ce folosește:** compararea nivelului marjei cu pragurile de alertă și cu cele stabilite de broker.
* **Formulă, când marja utilizată este pozitivă:** nivelul marjei = (capital propriu / marjă utilizată) × 100.

---

## ⚡ Implementare

```
MT5Sugar.get_margin_level()
    ↓ apelează
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ apelează
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ trimite cererea gRPC
AccountInformationService.AccountInfoDouble(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar cere proprietatea `ACCOUNT_MARGIN_LEVEL` prin MT5Service.
2. MT5Service transmite cererea către MT5Account.
3. MT5Account citește proprietatea prin gRPC.
4. Apelul returnează nivelul marjei calculat de MT5.

**Fișiere relevante**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Când se folosește

**Monitorizarea riscului** — urmărește indicatorul la nivel de cont.

**Praguri ale brokerului** — compară valoarea cu pragul de lichidare forțată.

**Gestionarea pozițiilor** — folosește valoarea în regulile aplicației.

**Limite interne** — configurează praguri de alertă potrivite contului.

**Automatizare** — înregistrează o alertă când nivelul trece sub pragul ales.

---

## 🔗 Exemple

### 1. Citirea nivelului marjei

```python
margin_level = await sugar.get_margin_level()
print(f"Nivelul marjei: {margin_level:.2f}%")

if await sugar.get_margin() > 0 and margin_level < 200:
    print("ATENȚIE: Nivelul marjei este sub pragul ales")
# Exemplu de rezultat: Nivelul marjei: 450.00%
```

---

### 2. Alerte pe baza unor praguri ilustrative

```python
info = await sugar.get_account_info()
margin_level = info.margin_level

if info.margin <= 0:
    print("Raportul nu se aplică la o marjă utilizată de zero")
elif margin_level < 100:
    print("ATENȚIE: Nivelul marjei este sub 100%")
    # Verifică pragul de lichidare stabilit de broker
    # Aplică regulile de risc configurate în aplicație
elif margin_level < 200:
    print("ATENȚIE: Nivelul marjei este sub 200%")
    # Aceste praguri au rol demonstrativ
elif margin_level > 500:
    print("Nivelul marjei depășește 500%")
```

---

### 3. Tablou de bord pentru marjă

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("SITUAȚIA MARJEI")
print("=" * 40)
print(f"Capital propriu: ${equity:>10,.2f}")
print(f"Marjă utilizată: ${margin:>10,.2f}")
print(f"Marjă liberă: ${free_margin:>10,.2f}")
print(f"Nivelul marjei: {margin_level:>9.2f}%")
print("=" * 40)

if margin <= 0:
    status = "Raportul nu se aplică"
elif margin_level < 100:
    status = "Sub 100%"
elif margin_level < 200:
    status = "Sub 200%"
else:
    status = "Cel puțin 200%"

print(f"Stare: {status}")
```

---

## Metode conexe

**Metode pentru analiza marjei:**

* `get_equity()` — capitalul propriu curent.
* `get_margin()` — marja utilizată.
* `get_free_margin()` — marja liberă.
* `get_balance()` — soldul contului.
* `get_account_info()` — mai multe date ale contului într-un singur obiect.

**Calcul local și citire din MT5**
```python
# Calculează raportul doar dacă marja utilizată este pozitivă
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else None

# Sau citește valoarea raportată direct de MT5
margin_level = await sugar.get_margin_level()

# Citirile efectuate la momente diferite pot produce valori diferite
```

---

## Greșeli frecvente

### 1. Alegerea pragurilor fără a verifica regulile brokerului

```python
# Un prag fix poate să nu corespundă condițiilor contului tău
margin_level = await sugar.get_margin_level()
if 0 < margin_level < 50:
    print("Nivel sub pragul ilustrativ de 50%")

# Verifică pragurile brokerului și ordonează alertele de la cea mai strictă
if 0 < margin_level < 100:
    print("Avertisment: nivel sub 100%")
elif 0 < margin_level < 200:
    print("Avertisment: nivel sub 200%")
```

### 2. Calcularea raportului când marja este zero

```python
# Calcul fără verificarea numitorului
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Ridică ZeroDivisionError dacă marja este zero

# Citește nivelul raportat de MT5 sau verifică numitorul
margin_level = await sugar.get_margin_level()
# Pentru un calcul local, tratează separat marja zero
level = (equity / margin * 100) if margin > 0 else None
```

---

## Recomandări de utilizare

1. **Verifică pragurile brokerului.** Nivelurile de apel în marjă și de lichidare forțată depind de cont.

2. **Alege frecvența monitorizării** în funcție de cât de repede trebuie detectată o schimbare.

3. **Configurează alertele** în funcție de regulile aplicației.

4. **Distinge alertele interne de pragurile brokerului.** Un prag ilustrativ poate avea altă valoare decât pragul de lichidare.

5. **Tratează separat marja utilizată de zero.** În acest caz, raportul calculat local nu este definit.

---

## 📚 Vezi și

- [get_margin](get_margin.md) — citește marja utilizată.
- [get_free_margin](get_free_margin.md) — citește marja liberă.
- [get_equity](get_equity.md) — citește capitalul propriu.
