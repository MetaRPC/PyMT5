## symbol_exist — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak ověřit, **zda obchodní symbol v terminálu existuje**, pomocí nízkoúrovňové asynchronní metody `symbol_exist()`.

Metoda se používá pro základní validaci vstupních dat: před odběrem, před obchodováním nebo před načtením parametrů symbolu.

Odpovídá pouze na jednu otázku:

> *Je symbol s tímto názvem terminálu znám?*

---

## Signatura metody

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a musí být volána s `await`
* `symbol` — název symbolu jako řetězec (např. `"EURUSD"`)
* `deadline` a `cancellation_event` řídí dobu provádění
* Metoda vrací objekt s informací o existenci symbolu

---

## 🧩 Příklad kódu — Kontrola více symbolů

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'existuje' if exists else 'nenalezeno'}")

    return results
```

V tomto příkladu se `symbol_exist()` používá k postupné kontrole seznamu symbolů.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Procházení seznamu symbolů

```python
for symbol in symbols:
```

Funkce prochází seznam řetězců, kde každý řetězec je názvem obchodního symbolu.

Kontroly se provádějí **postupně**, zvlášť pro každý symbol.

---

### 2️⃣ Kontrola existence symbolu

```python
data = await account.symbol_exist(symbol=symbol)
```

V tomto kroku se provede jedno asynchronní volání.

* Název symbolu je předán metodě
* Terminál ověří, zda je takový symbol znám
* Výsledek je vrácen jako objekt odpovědi

Metoda nevyvolá chybu, pokud symbol není nalezen — tato informace je vrácena v datech odpovědi.

---

### 3️⃣ Získání výsledku kontroly

```python
results[symbol] = data.exists
```

Objekt odpovědi obsahuje pole `exists`.

* `True` — symbol existuje
* `False` — symbol nenalezen

Do slovníku se ukládá pouze tento fakt, bez dalších informací o symbolu.

---

### 4️⃣ Zpracování výsledků

```python
for symbol, exists in results.items():
```

Po dokončení všech kontrol se výsledky zpracují odděleně.

To umožňuje:

* Nejprve shromáždit data
* Poté se rozhodnout nebo zobrazit informace

---

### 5️⃣ Zobrazení informací

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'existuje' if exists else 'nenalezeno'}")
```

Zde se používá běžná aplikační logika:

* Vytvoří se stav čitelný pro člověka
* Zobrazí se název symbolu a výsledek kontroly

Tento kód neovlivňuje samotnou kontrolu — slouží pouze pro pohodlí.

---

## Shrnutí

V tomto příkladu se `symbol_exist()` používá jako jednoduchý způsob ověření správnosti názvů symbolů.

Metoda se volá zvlášť pro každý symbol, vrací informaci o jeho existenci a veškerá logika zpracování výsledků zůstává na straně volajícího kódu.
