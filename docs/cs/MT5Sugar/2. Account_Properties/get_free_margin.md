# Získání volné marže (`get_free_margin`)

> **Sugar metoda:** Vrací dostupnou marži pro nové pozice na jednom řádku.

**Informace o API:**

* **Metoda:** `sugar.get_free_margin()`
* **Vrací:** Volnou marži jako `float`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| *Žádný* | - | Nejsou vyžadovány žádné parametry |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `free_margin` | `float` | Dostupná marže pro obchodování |

---

## 🏛️ Základy

* **Co to je:** Vlastní kapitál minus použitá marže – prostředky dostupné pro otevírání nových pozic.
* **Proč ji potřebujete:** Ověření, že máte dostatek marže před otevřením obchodů.
* **Vzorec:** Volná marže = Vlastní kapitál - Použitá marže

---

## ⚡ Pod kapotou

```
MT5Sugar.get_free_margin()
    ↓ volá
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ volá
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Co se děje:**

1. **Sugar vrstva:** Volá service s konstantou ACCOUNT_MARGIN_FREE
2. **Service vrstva:** Vyžádá konkrétní vlastnost z účtu
3. **Account vrstva:** gRPC volání s enumem vlastnosti
4. **Výsledek:** Dostupná marže vypočítaná MT5

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kdy použít

**Před obchodováním** – Vždy zkontrolujte před otevřením nových pozic

**Dimenzování pozice** – Výpočet maximálního bezpečného objemu

**Řízení rizika** – Zajištění dostatečné rezervy marže

**Více pokynů** – Ověření marže pro plánované obchody

**Prevence selhání** – Vyhněte se chybám „nedostatek peněz"

---

## 🔗 Příklady použití

### 1) Kontrola před otevřením pozice

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Nedostatečná marže pro obchodování")
    return

# Bezpečné pokračovat
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Výpočet maximální velikosti pozice

```python
free_margin = await sugar.get_free_margin()
# Předpokládejme, že 1 lot vyžaduje ~1000 marže
max_lots = free_margin / 1000

print(f"Volná marže:  ${free_margin:.2f}")
print(f"Max. loty:     {max_lots:.2f}")

# Lepší: použijte calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Monitorování zdraví marže

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Vlastní kapitál:       ${equity:.2f}")
print(f"Použitá marže:  ${margin:.2f}")
print(f"Volná marže:  ${free_margin:.2f}")
print(f"Úroveň marže: {margin_level:.0f}%")

if free_margin < 500:
    print("VAROVÁNÍ: Nízká volná marže!")
```

---

## Související metody

**Metody související s marží:**

* `get_margin()` – Aktuálně použitá marže
* `get_equity()` – Celková hodnota účtu
* `get_margin_level()` – Procentuální úroveň marže
* `calculate_required_margin()` – Výpočet marže pro plánovaný obchod
* `can_open_position()` – Ověření, zda je obchod možný

**Vzor kontroly marže:**
```python
# Ruční kontrola
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Bezpečné obchodovat
    pass

# Nebo použijte pomocnou metodu
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Časté chyby

### 1) Nekontrolování marže před obchodováním

```python
# ŠPATNĚ – obchodování bez kontroly marže
ticket = await sugar.buy_market("EURUSD", 1.0)  # Může selhat!

# SPRÁVNĚ – nejprve ověřte volnou marži
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Hrubý odhad
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Použití zastaralé hodnoty marže

```python
# ŠPATNĚ – jedna kontrola a opakované použití
free_margin = await sugar.get_free_margin()
# ... později ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Marže se mohla změnit!

# SPRÁVNĚ – zkontrolujte před každým obchodem
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Tipy od profíků

1. **Vždy kontrolujte** – Nikdy neobchodujte bez ověření volné marže

2. **Použijte calculate_required_margin()** – Přesnější než hrubé odhady

3. **Ponechte rezervu** – Nepoužívejte 100 % volné marže (ponechte 20–30 % bezpečnostní rezervu)

4. **Marže se mění** – Volná marže se aktualizuje s každým cenovým tickem

5. **Použijte can_open_position()** – Kombinuje kontrolu marže s dalšími validacemi

---

## 📚 Viz také

- [get_margin](get_margin.md) – Získání použité marže
- [get_margin_level](get_margin_level.md) – Získání procentuální úrovně marže
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) – Výpočet požadované marže pro obchod
