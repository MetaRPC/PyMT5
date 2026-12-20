## symbols_total — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `symbols_total()` för att hämta **antalet trading-symboler** och utifrån det beräkna användningen av Market Watch.

Metoden `symbols_total()` returnerar endast ett numeriskt värde — det totala antalet symboler. All analys och tolkning utförs på användarkodens sida.

---

## Metodsignatur

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och anropas med `await`
* `selected_only=True` — räkna endast symboler från Market Watch
* `selected_only=False` — räkna alla tillgängliga symboler på servern
* Metoden returnerar ett objekt med det numeriska värdet `total`

---

## 🧩 Kodexempel — Beräkna användning av Market Watch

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

    print(f"Market Watch-användning:")
    print(f"  Använder {used} av {total} symboler ({usage_pct:.1f}%)")

    return result
```

I detta exempel anropas metoden två gånger med olika parametrar för att jämföra det totala antalet symboler med antalet symboler som är tillagda i Market Watch.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Hämta det totala antalet symboler

```python
all_data = await account.symbols_total(selected_only=False)
```

I detta steg:

* utförs ett asynkront anrop
* servern returnerar antalet av alla symboler som är tillgängliga på plattformen
* värdet är tillgängligt i fältet `all_data.total`

---

### 2️⃣ Hämta antalet symboler i Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Här används metoden igen, men för ett annat datautsnitt:

* endast symboler som är tillagda i Market Watch räknas
* resultatet returneras även det i fältet `mw_data.total`

---

### 3️⃣ Extrahera de numeriska värdena

```python
total = all_data.total
used = mw_data.total
```

I detta skede:

* används API:et inte längre
* vanligt arbete med tal i Python följer

---

### 4️⃣ Beräkna användningsprocenten

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Användarkoden:

* skyddar mot division med noll
* beräknar procentandelen symboler som är tillagda i Market Watch

---

### 5️⃣ Bygga resultatet

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Metoden `symbols_total()` returnerar endast ett tal, medan resultatstrukturen helt byggs på användarsidan.

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`symbols_total()`**:

* returnerar antalet symboler
* jämför inte värden
* beräknar inte procent
* drar inga slutsatser

**`calculate_mw_usage()`**:

* anropar metoden med olika parametrar
* jämför resultat
* utför beräkningar
* bygger statistik

---

## Sammanfattning

Detta exempel illustrerar ett enkelt men viktigt mönster för att arbeta med lågnivå-API:et:

> **hämta numeriska värden → utför beräkning → tolka resultat**

Metoden `symbols_total()` tillhandahåller grundläggande data, medan all analys och alla slutsatser ligger kvar på användarkodens sida.
