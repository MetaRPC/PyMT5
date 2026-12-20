# Získání plovoucího zisku (`get_floating_profit`)

> **Sugar metoda:** Vrací celkový nerealizovaný P/L ze všech otevřených pozic.

**Informace o API:**

* **Metoda:** `sugar.get_floating_profit()`
* **Vrací:** Plovoucí zisk/ztrátu jako `float`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| *Žádný* | - | Nejsou vyžadovány žádné parametry |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `profit` | `float` | Celkový plovoucí zisk (kladný) nebo ztráta (záporný) |

---

## 🏛️ Základy

* **Co to je:** Součet nerealizovaného zisku/ztráty ze všech otevřených pozic.
* **Proč jej potřebujete:** Sledování výkonnosti v reálném čase bez uzavírání pozic.
* **Vzorec:** Plovoucí P/L = Vlastní kapitál - Zůstatek

---

## ⚡ Pod kapotou

```
MT5Sugar.get_floating_profit()
    ↓ volá
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ volá
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Co se děje:**

1. **Sugar vrstva:** Volá service s konstantou ACCOUNT_PROFIT
2. **Service vrstva:** Vyžádá vlastnost zisku z účtu
3. **Account vrstva:** gRPC volání na terminál
4. **Výsledek:** Součet P/L všech otevřených pozic, aktualizuje se s každým tickem

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kdy použít

**Sledování výkonnosti** – Monitorování zisků bez uzavírání

**Řízení rizika** – Kontrola, zda ztráty nepřekračují limity

**Rozhodování o take profit** – Rozhodnutí, kdy uzavřít ziskové pozice

**Monitorování stop loss** – Sledování, zda jsou ztráty přijatelné

**Zobrazení na přehledu** – Zobrazení P/L účtu v reálném čase

---

## 🔗 Příklady použití

### 1) Základní kontrola plovoucího P/L

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Zisk: +${profit:.2f}")
else:
    print(f"Ztráta: ${profit:.2f}")

# Výstup: Zisk: +$125.50
```

---

### 2) Sledování výkonnosti vs zůstatek

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Ověření: vlastní kapitál by se měl rovnat zůstatek + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Počáteční zůstatek: ${balance:.2f}")
print(f"Plovoucí P/L:     ${floating_pl:+.2f}")
print(f"Aktuální vlastní kapitál:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Výnos:           {profit_percent:+.2f}%")
```

---

### 3) Řízení rizika – uzavřít při překročení limitu ztráty

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Zůstatek:      ${balance:.2f}")
print(f"Plovoucí P/L: ${floating_pl:+.2f}")
print(f"Max. ztráta:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Limit ztráty překročen – uzavírám všechny pozice")
    await sugar.close_all_positions()
```

---

## Související metody

**Metody sledování P/L:**

* `get_balance()` – Počáteční kapitál + uzavřené obchody
* `get_equity()` – Zůstatek + plovoucí P/L
* `get_total_profit()` – Alias pro get_floating_profit()
* `get_profit_by_symbol()` – P/L pro konkrétní symbol
* `get_profit()` – Historický zisk za období

**Vztahy P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Tyto jsou ekvivalentní:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Časté chyby

### 1) Záměna plovoucího a realizovaného zisku

```python
# ŠPATNĚ – plovoucí zisk NENÍ realizovaný
floating_pl = await sugar.get_floating_profit()
print(f"Vydělal jsem ${floating_pl:.2f}")  # Ještě ne!

# SPRÁVNĚ – až po uzavření pozic
balance_before = await sugar.get_balance()
# ... uzavřít pozice ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Realizovaný zisk: ${realized_profit:.2f}")
```

### 2) Neošetření záporných hodnot

```python
# ŠPATNĚ – předpoklad, že zisk je vždy kladný
profit = await sugar.get_floating_profit()
print(f"Zisk: ${profit:.2f}")  # Matoucí, pokud je záporný!

# SPRÁVNĚ – zobrazte znaménko explicitně
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Zisk: +${profit:.2f}")
else:
    print(f"Ztráta: ${profit:.2f}")
```

---

## Tipy od profíků

1. **Aktualizuje se v reálném čase** – Plovoucí P/L se mění s každým cenovým tickem

2. **Nerealizovaný, dokud není uzavřen** – Plovoucí zisk může před uzavřením zmizet

3. **Použijte k monitorování** – Sledujte, ale nespoléhejte na něj při rozhodování

4. **Vzorec vlastního kapitálu** – Vlastní kapitál = Zůstatek + Plovoucí P/L (vždy)

5. **Sledování podle symbolu** – Pro jednotlivé symboly použijte `get_profit_by_symbol()`

---

## 📚 Viz také

- [get_equity](get_equity.md) – Získání vlastního kapitálu (zůstatek + plovoucí P/L)
- [get_balance](get_balance.md) – Získání aktuálního zůstatku účtu
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) – Získání zisku pro konkrétní symbol
