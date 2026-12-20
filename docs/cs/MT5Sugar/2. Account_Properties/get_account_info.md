# Získání informací o účtu (`get_account_info`)

> **Sugar metoda:** Vrací kompletní informace o účtu jako strukturovaný dataclass.

**Informace o API:**

* **Metoda:** `sugar.get_account_info()`
* **Vrací:** `AccountInfo` dataclass s 10 poli
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| *Žádný* | - | Nejsou vyžadovány žádné parametry |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Kompletní informace o účtu |

**Pole AccountInfo:**

- `login` (int) – Číslo účtu
- `balance` (float) – Zůstatek účtu
- `equity` (float) – Aktuální vlastní kapitál
- `profit` (float) – Plovoucí P/L
- `margin` (float) – Použitá marže
- `free_margin` (float) – Volná marže
- `margin_level` (float) – Úroveň marže %
- `leverage` (int) – Páka účtu
- `currency` (str) – Měna účtu
- `company` (str) – Název brokera

---

## 🏛️ Základy

* **Co to je:** Jediná metoda pro získání VŠECH dat účtu najednou.
* **Proč ji potřebujete:** Efektivnější než volat 10+ samostatných metod.
* **Výhoda:** Jedno volání API místo více požadavků.

---

## ⚡ Pod kapotou

```
MT5Sugar.get_account_info()
    ↓ volá
MT5Service.get_account_summary()
    ↓ volá vícekrát
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 volání interně)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Co se děje:**

1. **Sugar vrstva:** Volá service, zabalí výsledek do dataclassu AccountInfo
2. **Service vrstva:** Provede 5 interních gRPC volání, vrátí AccountSummary
3. **Account vrstva:** Zkombinuje account_summary() + 4 volání account_info_double()
4. **Výsledek:** Kompletní snímek účtu v jednom dataclassu

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kdy použít

**Přehled účtu** – Zobrazení všech metrik účtu

**Kontroly rizika** – Ověření více parametrů najednou

**Logování** – Záznam kompletního stavu účtu

**Rozhodování** – Přístup ke všem datům pro obchodní logiku

**Efektivita** – Nahrazení více jednotlivých volání

---

## 🔗 Příklady použití

### 1) Získání všech dat účtu najednou

```python
info = await sugar.get_account_info()

print(f"Účet:      {info.login}")
print(f"Zůstatek:      ${info.balance:.2f}")
print(f"Vlastní kapitál:       ${info.equity:.2f}")
print(f"Zisk:       ${info.profit:+.2f}")
print(f"Volná marže:  ${info.free_margin:.2f}")
print(f"Úroveň marže: {info.margin_level:.2f}%")
print(f"Páka:     1:{info.leverage}")
print(f"Měna:     {info.currency}")
```

---

### 2) Efektivní vs neefektivní přístup

```python
# NEEFEKTIVNÍ – 6 samostatných volání
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFEKTIVNÍ – 1 volání získá vše
info = await sugar.get_account_info()
# Přístup: info.balance, info.equity, info.margin, atd.
```

---

### 3) Kompletní kontrola zdraví účtu

```python
info = await sugar.get_account_info()

print("=" * 50)
print("ZPRÁVA O ZDRAVÍ ÚČTU")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Účet:       {info.login}")
print(f"Měna:      {info.currency}")
print(f"Páka:      1:{info.leverage}")
print("-" * 50)
print(f"Zůstatek:       ${info.balance:>12,.2f}")
print(f"Vlastní kapitál:        ${info.equity:>12,.2f}")
print(f"Zisk/Ztráta:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Použitá marže:   ${info.margin:>12,.2f}")
print(f"Volná marže:   ${info.free_margin:>12,.2f}")
print(f"Úroveň marže:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Posouzení zdraví
if info.margin_level < 100:
    status = "KRITICKÝ"
elif info.margin_level < 200:
    status = "VAROVÁNÍ"
elif info.free_margin < 100:
    status = "NÍZKÁ MARŽE"
else:
    status = "ZDRAVÝ"

print(f"Stav: {status}")
```

---

## Související metody

**Jednotlivé gettery (méně efektivní):**

* `get_balance()` – Jen zůstatek
* `get_equity()` – Jen vlastní kapitál
* `get_margin()` – Jen marže
* `get_free_margin()` – Jen volná marže
* `get_margin_level()` – Jen úroveň marže
* `get_floating_profit()` – Jen plovoucí P/L

**Osvědčený postup:**

```python
# Pokud potřebujete 1–2 hodnoty:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Pokud potřebujete 3+ hodnot:
info = await sugar.get_account_info()
# Použijte info.balance, info.equity, info.margin, atd.
```

---

## Časté chyby

### 1) Provádění více volání, když stačí jedno

```python
# ŠPATNĚ – plýtvání
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 samostatné gRPC obrátky!

# SPRÁVNĚ – efektivně
info = await sugar.get_account_info()
# 1 volání, přístup ke všem polím
```

### 2) Nesprávné využití dataclassu

```python
# ŠPATNĚ – znovu vytváříte to, co už existuje
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Jednoduše použijte info přímo!

# SPRÁVNĚ – použijte dataclass tak, jak je
info = await sugar.get_account_info()
print(f"Zůstatek: ${info.balance:.2f}")
print(f"Vlastní kapitál: ${info.equity:.2f}")
```

---

## Tipy od profíků

1. **Použijte pro přehledy** – Ideální pro zobrazení kompletního stavu účtu

2. **Ukládejte do mezipaměti kvůli efektivitě** – Pokud potřebujete více polí, zavolejte jednou a znovu použijte

3. **Výhody dataclassu** – Typové nápovědy, automatické dokončování v IDE

4. **Kontrolujte zdraví marže** – Použijte `margin_level` a `free_margin` pro sledování rizika

5. **Výhoda jediného volání** – Efektivnější než více jednotlivých volání metod

---

## 📚 Viz také

- [get_balance](get_balance.md) – Získání aktuálního zůstatku účtu
- [get_equity](get_equity.md) – Získání vlastního kapitálu (zůstatek + plovoucí P/L)
- [get_margin](get_margin.md) – Získání použité marže
