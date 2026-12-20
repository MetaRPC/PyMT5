# Získání vlastního kapitálu účtu (`get_equity`)

> **Sugar metoda:** Vrací aktuální vlastní kapitál (zůstatek + plovoucí P/L) na jednom řádku.

**Informace o API:**

* **Metoda:** `sugar.get_equity()`
* **Vrací:** Aktuální vlastní kapitál jako `float`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_equity(self) -> float
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| *Žádný* | - | Nejsou vyžadovány žádné parametry |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `equity` | `float` | Aktuální vlastní kapitál (zůstatek + plovoucí zisk) |

---

## 🏛️ Základy

* **Co to je:** Aktuální hodnota účtu včetně plovoucího zisku/ztráty otevřených pozic.
* **Proč jej potřebujete:** Hodnota účtu v reálném čase, výpočty úrovně marže, řízení rizika.
* **Vzorec:** Vlastní kapitál = Zůstatek + Plovoucí zisk - Plovoucí ztráta

---

## ⚡ Pod kapotou

```
MT5Sugar.get_equity()
    ↓ volá
MT5Service.get_account_summary()
    ↓ volá
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Co se děje:**

1. **Sugar vrstva:** Jednoduchá asynchronní metoda extrahuje pole equity
2. **Service vrstva:** Vrací dataclass AccountSummary
3. **Account vrstva:** gRPC volání na terminál
4. **Výsledek:** Zůstatek + P/L všech otevřených pozic

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kdy použít

**Řízení rizika** – Výpočet úrovně marže a dostupných prostředků

**Monitorování pozic** – Sledování hodnoty účtu v reálném čase

**Prevence stop out** – Monitorování vlastního kapitálu pro předcházení margin call

**Sledování výkonnosti** – Zobrazení celkové hodnoty účtu včetně otevřených obchodů

**Před obchodováním** – Ověření dostatečného vlastního kapitálu pro nové pozice

---

## 🔗 Příklady použití

### 1) Základní použití

```python
equity = await sugar.get_equity()
print(f"Vlastní kapitál: ${equity:.2f}")
# Výstup: Vlastní kapitál: $10250.50
```

---

### 2) Porovnání zůstatku a vlastního kapitálu

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Zůstatek:      ${balance:.2f}")
print(f"Vlastní kapitál:       ${equity:.2f}")
print(f"Plovoucí P/L: ${floating_pl:+.2f}")

# Výstup:
# Zůstatek:      $10000.00
# Vlastní kapitál:       $10250.50
# Plovoucí P/L: +$250.50
```

---

### 3) Monitorování úrovně marže

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Vlastní kapitál:        ${equity:.2f}")
    print(f"Marže:        ${margin:.2f}")
    print(f"Úroveň marže:  {margin_level:.2f}%")

    if margin_level < 100:
        print("VAROVÁNÍ: Nízká úroveň marže!")
```

---

## Související metody

**Metody hodnoty účtu:**

* `get_balance()` – Zůstatek bez otevřených pozic
* `get_floating_profit()` – Pouze P/L z otevřených pozic
* `get_margin()` – Použitá marže
* `get_margin_level()` – Procentuální úroveň marže
* `get_account_info()` – Všechna data účtu najednou

**Klíčový rozdíl:**
```python
# Zůstatek: S čím jste začali + uzavřené obchody
balance = await sugar.get_balance()

# Vlastní kapitál: Zůstatek + plovoucí P/L (kontrola reality)
equity = await sugar.get_equity()

# Rozdíl je P/L vašich otevřených pozic
floating = equity - balance
```

---

## Časté chyby

### 1) Použití zůstatku místo vlastního kapitálu pro kontroly marže

```python
# ŠPATNĚ – zůstatek neodráží otevřené pozice
balance = await sugar.get_balance()
if balance < 1000:
    print("Nízké prostředky")  # Může být chybné!

# SPRÁVNĚ – vlastní kapitál ukazuje reálnou hodnotu účtu
equity = await sugar.get_equity()
if equity < 1000:
    print("Nízké prostředky")  # Přesná kontrola
```

### 2) Nezohlednění plovoucích ztrát

```python
# ŠPATNĚ – kontrola pouze zůstatku
balance = await sugar.get_balance()
print(f"Mám ${balance:.2f}")  # Zavádějící, pokud jsou pozice ztrátové

# SPRÁVNĚ – zkontrolujte vlastní kapitál pro realitu
equity = await sugar.get_equity()
print(f"Reálná hodnota: ${equity:.2f}")  # Ukazuje skutečnou situaci
```

---

## Tipy od profíků

1. **Vlastní kapitál je realita** – Pro aktuální hodnotu účtu vždy použijte vlastní kapitál

2. **Vzorec úrovně marže** – (Vlastní kapitál / Marže) * 100

3. **Hlídání stop out** – Brokeři uzavírají pozice, když úroveň marže klesne pod práh (obvykle 20–50 %)

4. **Použijte get_account_info()** – Získejte vlastní kapitál, zůstatek a marži najednou

5. **Sledujte změny vlastního kapitálu** – Monitorujte vlastní kapitál v čase pro měření výkonnosti

---

## 📚 Viz také

- [get_balance](get_balance.md) – Získání aktuálního zůstatku účtu
- [get_floating_profit](get_floating_profit.md) – Získání aktuálního plovoucího zisku/ztráty
- [get_margin_level](get_margin_level.md) – Získání procentuální úrovně marže
