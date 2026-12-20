# Získání zůstatku účtu (`get_balance`)

> **Sugar metoda:** Vrací aktuální zůstatek účtu na jednom řádku.

**Informace o API:**

* **Metoda:** `sugar.get_balance()`
* **Vrací:** Aktuální zůstatek jako `float`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_balance(self) -> float
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| *Žádný* | - | Nejsou vyžadovány žádné parametry |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `balance` | `float` | Aktuální zůstatek účtu |

---

## 🏛️ Základy

* **Co to je:** Získá zůstatek vašeho účtu – peníze, které máte před zohledněním otevřených pozic.
* **Proč ji potřebujete:** Kontrola dostupných prostředků, výpočet výše rizika, ověření před obchodováním.
* **Kontrola správnosti:** Zůstatek <= Vlastní kapitál (vlastní kapitál zahrnuje plovoucí P/L).

---

## ⚡ Pod kapotou

Tato metoda ukazuje třívrstvou architekturu v akci:

```
MT5Sugar.get_balance()
    ↓ volá
MT5Service.get_account_summary()
    ↓ volá
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Co se děje:**

1. **Sugar vrstva:** Jednoduchá asynchronní metoda bez parametrů
2. **Service vrstva:** Volá `account_summary()` a extrahuje pole `balance` z dataclassu AccountSummary
3. **Account vrstva:** Provede gRPC volání na MT5 terminál, vrátí protobuf Data objekt
4. **Výsledek:** Čistá hodnota float připravená k použití

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kdy použít

**Před obchodováním** – Zkontrolujte, zda máte dostatek prostředků

**Výpočet rizika** – Vypočítejte velikost pozice na základě zůstatku

**Monitorování** – Sledujte hodnotu účtu

**Reportování** – Generujte zprávy o účtu

**Validace** – Zajistěte dostatek prostředků pro obchodování

---

## 🔗 Příklady použití

### 1) Základní použití

```python
balance = await sugar.get_balance()
print(f"Zůstatek: ${balance:.2f}")
# Výstup: Zůstatek: $10000.00
```

---

### 2) Kontrola před obchodováním

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Nedostatečný zůstatek pro obchodování")
    return

print("Zůstatek dostatečný – pokračujeme s obchodem")
```

---

### 3) Výpočet výše rizika

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Zůstatek:     ${balance:.2f}")
print(f"Riziko (2%):   ${risk_amount:.2f}")

# Lepší: použijte calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Velikost lotu:    {lot_size:.2f}")
```

---

## Související metody

**Další metody zůstatku:**

* `get_equity()` – Zůstatek + plovoucí P/L
* `get_margin()` – Použitá marže
* `get_free_margin()` – Dostupná marže pro obchodování
* `get_floating_profit()` – Aktuální plovoucí zisk/ztráta
* `get_account_info()` – Získá všechna data účtu najednou

**Doporučený vzor:**

```python
# Místo volání get_balance, get_equity atd. samostatně:
account_info = await sugar.get_account_info()
# Nyní máte: balance, equity, margin, free_margin, profit, atd.
```

---

## Časté chyby

### 1) Záměna zůstatku za vlastní kapitál

```python
# ŠPATNĚ – použití zůstatku, když potřebujete vlastní kapitál
balance = await sugar.get_balance()  # Nezahrnuje otevřené pozice!

# SPRÁVNĚ – použijte vlastní kapitál pro celkovou hodnotu účtu
equity = await sugar.get_equity()  # Zahrnuje plovoucí P/L
```

### 2) Nepoužití await

```python
# ŠPATNĚ – zapomenutý await
balance = sugar.get_balance()  # Vrací coroutine, ne float!

# SPRÁVNĚ – asynchronní metody vždy awaitujte
balance = await sugar.get_balance()
```

---

## Tipy od profíků

1. **Použijte get_account_info()** – Efektivnější než volání více metod

2. **Zůstatek pro výpočet rizika** – Pro dimenzování pozice použijte zůstatek (ne vlastní kapitál)

3. **Zkontrolujte před obchodováním** – Vždy ověřte dostatečný zůstatek

4. **Sledujte změny** – Monitorujte zůstatek pro měření výkonnosti

5. **Vlastní kapitál je realita** – Zůstatek je historický, vlastní kapitál je aktuální

---

## 📚 Viz také

- [get_equity](get_equity.md) – Získání vlastního kapitálu (zůstatek + plovoucí P/L)
- [get_account_info](get_account_info.md) – Získání všech dat účtu najednou
