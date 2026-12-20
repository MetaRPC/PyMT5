## symbols_total — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `symbols_total()` získat **počet obchodních symbolů** a na jeho základě vypočítat využití Market Watch.

Metoda `symbols_total()` vrací pouze číselnou hodnotu — celkový počet symbolů. Veškerá analytika a interpretace se provádí na straně uživatelského kódu.

---

## Signatura metody

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a volá se s `await`
* `selected_only=True` — počítat pouze symboly z Market Watch
* `selected_only=False` — počítat všechny dostupné symboly na serveru
* Metoda vrací objekt s číselnou hodnotou `total`

---

## 🧩 Příklad kódu — Výpočet využití Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Využití Market Watch:")
    print(f"  Používá se {used} z {total} symbolů ({usage_pct:.1f}%)")

    return result
```

V tomto příkladu se metoda volá dvakrát s různými parametry, aby se porovnal celkový počet symbolů a počet symbolů přidaných do Market Watch.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Získání celkového počtu symbolů

```python
all_data = await account.symbols_total(selected_only=False)
```

V tomto kroku:

* se provede jedno asynchronní volání
* server vrátí počet všech symbolů dostupných na platformě
* hodnota je dostupná v poli `all_data.total`

---

### 2️⃣ Získání počtu symbolů v Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Zde se metoda použije znovu, ale pro jiný řez dat:

* počítají se pouze symboly přidané do Market Watch
* výsledek se rovněž vrací v poli `mw_data.total`

---

### 3️⃣ Extrakce číselných hodnot

```python
total = all_data.total
used = mw_data.total
```

V této fázi:

* se API již nepoužívá
* následuje běžná práce s čísly v Pythonu

---

### 4️⃣ Výpočet procenta využití

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Uživatelský kód:

* se chrání před dělením nulou
* vypočítá procento symbolů přidaných do Market Watch

---

### 5️⃣ Sestavení výsledku

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Metoda `symbols_total()` vrací pouze číslo, zatímco struktura výsledku se zcela sestavuje na straně uživatele.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`symbols_total()`**:

* vrací počet symbolů
* neporovnává hodnoty
* nepočítá procenta
* nevyvozuje závěry

**`calculate_mw_usage()`**:

* volá metodu s různými parametry
* porovnává výsledky
* provádí výpočty
* sestavuje statistiky

---

## Shrnutí

Tento příklad ilustruje jednoduchý, ale důležitý vzor práce s nízkoúrovňovým API:

> **získat číselné hodnoty → provést výpočet → interpretovat výsledek**

Metoda `symbols_total()` poskytuje základní data, zatímco veškerá analytika a závěry zůstávají na straně uživatelského kódu.
