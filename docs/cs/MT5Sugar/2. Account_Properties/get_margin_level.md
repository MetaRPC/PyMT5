# Získání úrovně marže (`get_margin_level`)

> **Sugar metoda:** Vrací procentuální úroveň marže (Vlastní kapitál/Marže × 100) na jednom řádku.

**Informace o API:**

* **Metoda:** `sugar.get_margin_level()`
* **Vrací:** Úroveň marže jako `float` (procenta)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| *Žádný* | - | Nejsou vyžadovány žádné parametry |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `margin_level` | `float` | Procentuální úroveň marže |

---

## 🏛️ Základy

* **Co to je:** Poměr vlastního kapitálu k použité marži vyjádřený v procentech.
* **Proč ji potřebujete:** Monitorování zdraví účtu a předcházení margin call.
* **Vzorec:** Úroveň marže = (Vlastní kapitál / Použitá marže) × 100

---

## ⚡ Pod kapotou

```
MT5Sugar.get_margin_level()
    ↓ volá
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ volá
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Co se děje:**

1. **Sugar vrstva:** Volá service s konstantou ACCOUNT_MARGIN_LEVEL
2. **Service vrstva:** Vyžádá vlastnost úrovně marže
3. **Account vrstva:** gRPC volání na terminál
4. **Výsledek:** Předpočítaná úroveň marže z MT5

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kdy použít

**Monitorování rizika** – Nepřetržitá kontrola bezpečnosti účtu

**Prevence stop out** – Vyhnutí se vynucenému uzavření pozic

**Správa pozic** – Rozhodnutí, kdy uzavřít nebo zredukovat pozice

**Obchodní limity** – Nastavení minimálních prahů úrovně marže

**Automatizované systémy** – Spouštění upozornění nebo akcí na základě úrovně

---

## 🔗 Příklady použití

### 1) Základní kontrola úrovně marže

```python
margin_level = await sugar.get_margin_level()
print(f"Úroveň marže: {margin_level:.2f}%")

if margin_level < 200:
    print("VAROVÁNÍ: Nízká úroveň marže")
# Výstup: Úroveň marže: 450.00%
```

---

### 2) Správa pozic na základě rizika

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("KRITICKÉ: Stop out hrozí!")
    # Uzavřít ztrátové pozice
    await sugar.close_all_positions()
elif margin_level < 200:
    print("VAROVÁNÍ: Snižte expozici")
    # Uzavřít 50 % pozic
elif margin_level > 500:
    print("Bezpečné obchodovat")
```

---

### 3) Kompletní přehled marže

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("PŘEHLED ZDRAVÍ MARŽE")
print("=" * 40)
print(f"Vlastní kapitál:        ${equity:>10,.2f}")
print(f"Použitá marže:   ${margin:>10,.2f}")
print(f"Volná marže:   ${free_margin:>10,.2f}")
print(f"Úroveň marže:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "NEBEZPEČÍ"
elif margin_level < 200:
    status = "VAROVÁNÍ"
else:
    status = "ZDRAVÝ"

print(f"Stav: {status}")
```

---

## Související metody

**Metody analýzy marže:**

* `get_equity()` – Celková hodnota účtu
* `get_margin()` – Použitá marže
* `get_free_margin()` – Dostupná marže
* `get_balance()` – Zůstatek účtu
* `get_account_info()` – Všechna data účtu najednou

**Porozumění úrovním marže:**
```python
# Ruční výpočet
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Nebo získejte přímo z MT5
margin_level = await sugar.get_margin_level()

# Obě by se měly shodovat
```

---

## Časté chyby

### 1) Neporozumění prahům úrovně marže

```python
# ŠPATNĚ – neznalost limitů brokera
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Je třeba uzavřít pozice")  # Příliš pozdě!

# SPRÁVNĚ – jednejte včas
if margin_level < 200:
    print("Snižte expozici ihned")
elif margin_level < 100:
    print("KRITICKÉ: Uzavřete pozice okamžitě")
```

### 2) Ignorování případu nulové marže

```python
# ŠPATNĚ – dělení nulou, když nejsou žádné pozice
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Chyba, pokud margin = 0!

# SPRÁVNĚ – použijte get_margin_level() nebo nejprve zkontrolujte
margin_level = await sugar.get_margin_level()
# Nebo ručně s kontrolou:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Tipy od profíků

1. **Prahy brokera** – Typické úrovně stop out: 20–50 %, margin call: 80–100 %

2. **Monitorujte nepřetržitě** – Při živém obchodování kontrolujte každých pár minut

3. **Nastavte upozornění** – Spouštějte varování na 200 %, 150 %, 100 %

4. **Jednejte včas** – Nečekejte na margin call – redukujte pozice při 200 %

5. **Nula = Žádné pozice** – Úroveň marže je 0, když nemáte žádné otevřené pozice

---

## 📚 Viz také

- [get_margin](get_margin.md) – Získání použité marže
- [get_free_margin](get_free_margin.md) – Získání dostupné marže pro obchodování
- [get_equity](get_equity.md) – Získání vlastního kapitálu (zůstatek + plovoucí P/L)
