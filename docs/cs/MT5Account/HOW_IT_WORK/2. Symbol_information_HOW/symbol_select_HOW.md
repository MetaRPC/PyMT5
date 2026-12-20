## symbol_select — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `symbol_select()` **spravovat obsah Market Watch** — přidávat a odebírat symboly.

Příklad realizuje praktickou úlohu: vyčištění Market Watch od všech symbolů kromě předem definovaného seznamu.

---

## Signatura metody

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a volá se s `await`
* `symbol` — název obchodního symbolu
* `select=True` přidá symbol do Market Watch
* `select=False` odebere symbol z Market Watch
* Metoda vrací výsledek operace

---

## 🧩 Příklad kódu — Vyčištění Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Odebráno: {symbol}")

    print(f"Odebráno {len(removed)} symbolů z Market Watch")
    return removed
```

Tento příklad demonstruje praktické použití `symbol_select()` pro správu seznamu zobrazených symbolů.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Získání počtu vybraných symbolů

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

V tomto kroku:

* se vyžádá počet symbolů v Market Watch
* tato hodnota se použije jako hranice iterace

---

### 2️⃣ Iterace přes symboly podle indexu

```python
for i in range(total):
```

Kód postupně iteruje přes všechny symboly aktuálně přidané do Market Watch.

---

### 3️⃣ Získání názvu symbolu

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

V tomto kroku:

* se získá název symbolu podle indexu
* název se použije k rozhodnutí o odebrání

---

### 4️⃣ Odebrání symbolu z Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Pokud symbol není v seznamu `keep_symbols`:

* `symbol_select()` se zavolá s `select=False`
* do terminálu se odešle příkaz k odebrání symbolu z Market Watch

---

### 5️⃣ Kontrola výsledku operace

```python
if data.success:
```

Metoda vrací objekt s příznakem `success`:

* `True` — operace byla úspěšně dokončena
* `False` — operace nebyla dokončena

Uživatelský kód rozhoduje, jak výsledek interpretovat.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`symbol_select()`**:

* přidává nebo odebírá symbol z Market Watch
* provádí jednu konkrétní operaci
* vrací výsledek operace

**`cleanup_market_watch()`**:

* určuje, které symboly zachovat
* řídí iteraci seznamu
* rozhoduje o odebrání
* agreguje výsledek

---

## Shrnutí

Tento příklad ilustruje vzor správy stavu prostřednictvím nízkoúrovňového API:

> **získat aktuální stav → rozhodnout → změnit stav → zkontrolovat výsledek**

Metoda `symbol_select()` provádí atomickou operaci přidání nebo odebrání symbolu, zatímco veškerá logika správy Market Watch je implementována na straně uživatelského kódu.
