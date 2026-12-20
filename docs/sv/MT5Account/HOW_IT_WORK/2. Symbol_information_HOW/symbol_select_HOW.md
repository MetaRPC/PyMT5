## symbol_select — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `symbol_select()` för att **hantera innehållet i Market Watch** — lägga till och ta bort symboler.

Exemplet implementerar en praktisk uppgift: att rensa Market Watch från alla symboler utom en fördefinierad lista.

---

## Metodsignatur

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och anropas med `await`
* `symbol` — trading-symbolens namn
* `select=True` lägger till symbolen i Market Watch
* `select=False` tar bort symbolen från Market Watch
* Metoden returnerar operationens resultat

---

## 🧩 Kodexempel — Rensa Market Watch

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
                print(f"Borttagen: {symbol}")

    print(f"Tog bort {len(removed)} symboler från Market Watch")
    return removed
```

Detta exempel visar praktisk användning av `symbol_select()` för att hantera listan över visade symboler.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Hämta antal valda symboler

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

I detta steg:

* begärs antalet symboler i Market Watch
* detta värde används som iterationsgräns

---

### 2️⃣ Iterera genom symbolerna efter index

```python
for i in range(total):
```

Koden itererar sekventiellt genom alla symboler som för närvarande är tillagda i Market Watch.

---

### 3️⃣ Hämta symbolnamn

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

I detta steg:

* hämtas symbolnamnet efter index
* namnet används för att besluta om borttagning

---

### 4️⃣ Ta bort symbolen från Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Om symbolen inte finns i listan `keep_symbols`:

* anropas `symbol_select()` med `select=False`
* ett kommando skickas till terminalen om att ta bort symbolen från Market Watch

---

### 5️⃣ Kontrollera operationens resultat

```python
if data.success:
```

Metoden returnerar ett objekt med en `success`-flagga:

* `True` — operationen slutfördes framgångsrikt
* `False` — operationen slutfördes inte

Användarkoden bestämmer hur resultatet ska tolkas.

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`symbol_select()`**:

* lägger till eller tar bort en symbol från Market Watch
* utför en specifik operation
* returnerar operationens resultat

**`cleanup_market_watch()`**:

* bestämmer vilka symboler som ska behållas
* hanterar iterering av listan
* beslutar om borttagning
* aggregerar resultatet

---

## Sammanfattning

Detta exempel illustrerar mönstret för tillståndshantering via lågnivå-API:et:

> **hämta aktuellt tillstånd → fatta beslut → ändra tillstånd → kontrollera resultat**

Metoden `symbol_select()` utför en atomär operation för att lägga till eller ta bort en symbol, medan all logik för att hantera Market Watch implementeras på användarkodens sida.
