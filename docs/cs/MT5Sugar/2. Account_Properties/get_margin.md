# Získání použité marže (`get_margin`)

> **Sugar metoda:** Vrací aktuálně použitou marži (zablokované prostředky) na jednom řádku.

**Informace o API:**

* **Metoda:** `sugar.get_margin()`
* **Vrací:** Použitou marži jako `float`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_margin(self) -> float
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| *Žádný* | - | Nejsou vyžadovány žádné parametry |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `margin` | `float` | Aktuálně použitá marže |

---

## 🏛️ Základy

* **Co to je:** Součet marže zablokované všemi vašimi otevřenými pozicemi.
* **Proč ji potřebujete:** Kontrola dostupné marže před otevřením nových obchodů, výpočet úrovně marže.
* **Vzorec:** Celková marže potřebná k udržení aktuálně otevřených pozic.

---

## ⚡ Pod kapotou

```
MT5Sugar.get_margin()
    ↓ volá
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ volá
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Co se děje:**

1. **Sugar vrstva:** Volá service s konstantou ACCOUNT_MARGIN
2. **Service vrstva:** Volá účet s property_id pro marži
3. **Account vrstva:** gRPC volání s konkrétním enumem vlastnosti
4. **Výsledek:** Použitá marže jako float

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kdy použít

**Před obchodováním** – Zkontrolujte, zda máte volnou marži pro nové pozice

**Řízení rizika** – Monitorování využití marže vůči velikosti účtu

**Výpočet úrovně marže** – Výpočet (Vlastní kapitál / Marže) * 100

**Dimenzování pozice** – Zajištění, že nepřekročíte limity marže

**Více pozic** – Sledování celkového závazku marže

---

## 🔗 Příklady použití

### 1) Základní použití

```python
margin = await sugar.get_margin()
print(f"Použitá marže: ${margin:.2f}")
# Výstup: Použitá marže: $500.00
```

---

### 2) Kontrola dostupné marže před obchodováním

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Vlastní kapitál:        ${equity:.2f}")
print(f"Použitá marže:   ${margin:.2f}")
print(f"Volná marže:   ${free_margin:.2f}")

if free_margin < 100:
    print("Nedostatek volné marže pro obchodování")
```

---

### 3) Výpočet úrovně marže

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Úroveň marže: {margin_level:.2f}%")

    if margin_level < 200:
        print("VAROVÁNÍ: Nízká úroveň marže")
    elif margin_level < 100:
        print("NEBEZPEČÍ: Riziko stop out!")
else:
    print("Žádné otevřené pozice")
```

---

## Související metody

**Metody související s marží:**

* `get_free_margin()` – Dostupná marže pro obchodování
* `get_margin_level()` – Procentuální úroveň marže
* `get_equity()` – Aktuální hodnota účtu
* `calculate_required_margin()` – Výpočet marže pro plánovaný obchod
* `get_account_info()` – Všechna data účtu včetně marže

**Výpočet marže:**

```python
# Ruční výpočet
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Nebo použijte vyhrazené metody
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Časté chyby

### 1) Záměna marže za zůstatek

```python
# ŠPATNĚ – marže není zůstatek
margin = await sugar.get_margin()
print(f"Mám ${margin:.2f}")  # Toto je zablokováno, ne dostupné!

# SPRÁVNĚ – použijte zůstatek nebo vlastní kapitál
balance = await sugar.get_balance()
print(f"Zůstatek: ${balance:.2f}")
```

### 2) Nekontrolování marže před obchodováním

```python
# ŠPATNĚ – otevření obchodu bez kontroly marže
ticket = await sugar.buy_market("EURUSD", 1.0)  # Může selhat!

# SPRÁVNĚ – nejprve ověřte volnou marži
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Nedostatečná marže")
```

---

## Tipy od profíků

1. **Nulová marže = Žádné pozice** – Marže je 0, když nemáte žádné otevřené pozice

2. **Marže roste s pákou** – Nižší páka = vyšší požadovaná marže

3. **Hlídejte úroveň marže** – Udržujte úroveň marže nad 200 % kvůli bezpečnosti

4. **Použijte get_free_margin()** – Jednodušší než výpočet vlastní kapitál - marže

5. **Počítejte před obchodováním** – Pro plánování obchodů použijte `calculate_required_margin()`

---

## 📚 Viz také

- [get_free_margin](get_free_margin.md) – Získání dostupné marže pro obchodování
- [get_margin_level](get_margin_level.md) – Získání procentuální úrovně marže
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) – Výpočet požadované marže pro obchod
