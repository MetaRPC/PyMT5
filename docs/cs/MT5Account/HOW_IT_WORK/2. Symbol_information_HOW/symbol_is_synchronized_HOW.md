## symbol_is_synchronized — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `symbol_is_synchronized()` zjistit, **zda je symbol připraven k použití**, a jak na jejím základě implementovat čekání na synchronizaci symbolu se serverem.

Synchronizace symbolu znamená, že:

* terminál načetl data pro daný instrument
* symbol je dostupný pro získávání kotací, sessions a ticků

Před dokončením synchronizace mohou mnohé tržní metody vracet prázdná nebo nesprávná data.

---

## Signatura metody

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a volá se s `await`
* `symbol` — název obchodního symbolu
* Metoda vrací objekt s příznakem synchronizace
* Metoda neiniciuje synchronizaci, pouze hlásí aktuální stav

---

## 🧩 Příklad kódu — Čekání na synchronizaci symbolu

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} je již synchronizován")
        return True

    print(f"Vybírám {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronizován po {attempt + 1} pokusu/pokusech")
            return True

        print(f"Pokus {attempt + 1}/{max_retries}: stále čekám...")

    print(f"Nepodařilo se synchronizovat {symbol} po {max_retries} pokusech")
    return False
```

Tento příklad demonstruje typický vzor: **zkontrolovat → iniciovat → čekat → znovu zkontrolovat**.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Kontrola aktuálního stavu synchronizace

```python
result = await account.symbol_is_synchronized(symbol)
```

V tomto kroku:

* se provede jedno asynchronní volání
* server hlásí, zda je symbol synchronizován
* výsledek je dostupný v poli `result.synchronized`

Pokud je hodnota `True`, není potřeba žádná další práce.

---

### 2️⃣ Výběr symbolu v terminálu

```python
await account.symbol_select(symbol, True)
```

Pokud symbol ještě není synchronizován:

* je vynuceně vybrán (přidán) do Market Watch
* tím se zahájí proces načítání dat pro symbol

Důležité: synchronizace neproběhne okamžitě.

---

### 3️⃣ Opakované kontroly s čekáním

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Je implementováno čekání s rostoucím zpožděním:

* první pokus — po 0,5 sekundy
* zpoždění se poté postupně prodlužuje

To dává serveru čas na dokončení načítání dat.

---

### 4️⃣ Kontrola výsledku po čekání

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Po každé pauze:

* se provede opětovná kontrola
* pokud je synchronizace dokončena, funkce vrátí `True`

---

### 5️⃣ Zpracování neúspěšné synchronizace

```python
print(f"Nepodařilo se synchronizovat {symbol} po {max_retries} pokusech")
return False
```

Pokud symbol po všech pokusech není synchronizován:

* považuje se za nedostupný
* žádná další práce s ním se neprovádí

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`symbol_is_synchronized()`**:

* hlásí aktuální stav synchronizace symbolu
* neiniciuje načítání dat
* nečeká na dokončení synchronizace

**`ensure_symbol_synchronized()`**:

* rozhoduje, co dělat, když synchronizace chybí
* iniciuje výběr symbolu
* implementuje čekání a opakované pokusy
* činí konečné rozhodnutí

---

## Shrnutí

Tento příklad ilustruje typický vzor práce se stavy v nízkoúrovňovém API:

> **zkontrolovat stav → iniciovat akci → znovu zkontrolovat → rozhodnout**

Metoda `symbol_is_synchronized()` poskytuje pouze informaci o aktuálním stavu, zatímco veškerá logika čekání a řízení procesu synchronizace je implementována na straně uživatelského kódu.
