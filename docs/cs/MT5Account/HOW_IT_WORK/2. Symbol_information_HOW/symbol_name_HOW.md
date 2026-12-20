## symbol_name — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak získat **názvy obchodních symbolů podle indexu** pomocí nízkoúrovňové asynchronní metody `symbol_name()` a jak na jejím základě bezpečně sestavit seznam symbolů s ošetřením chyb.

Samotná metoda `symbol_name()` je velmi jednoduchá — vrací název symbolu podle zadaného indexu. V praxi se však téměř vždy používá **ve dvojici s `symbols_total()`** a uvnitř smyčky.

---

## Signatura metody

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a volá se s `await`
* `index` — index symbolu (číslování začíná od `0`)
* `selected` určuje, odkud se bere seznam symbolů:

  * `True` — pouze symboly z Market Watch
  * `False` — všechny dostupné symboly
* Metoda vrací objekt s názvem symbolu

---

## 🧩 Příklad kódu — Bezpečné získání seznamu symbolů

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Chyba při získávání symbolu na indexu {i}: {e}")
                continue

        print(f"Úspěšně získáno {len(symbols)} z {total} symbolů")

    except Exception as e:
        print(f"Chyba při získávání počtu symbolů: {e}")

    return symbols
```

Tento příklad demonstruje způsob iterace seznamem symbolů odolný vůči chybám.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Získání počtu symbolů

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

V tomto kroku:

* se provede samostatné nízkoúrovňové volání
* server vrátí celkový počet symbolů
* tato hodnota se použije jako hranice smyčky

Bez tohoto kroku není možné správně použít `symbol_name()`.

---

### 2️⃣ Iterace přes indexy

```python
for i in range(total):
```

Kód iteruje přes všechny možné indexy:

* každý index odpovídá jednomu symbolu
* pořadí určuje server

Indexy nejsou stabilní identifikátory symbolů.

---

### 3️⃣ Získání názvu symbolu podle indexu

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

V tomto kroku:

* se provede jedno asynchronní volání
* server vrátí název symbolu pro daný index
* název je dostupný v poli `symbol_data.name`

Metoda nevrací žádné další informace o symbolu.

---

### 4️⃣ Lokální zpracování chyb

```python
except Exception as e:
    print(f"Chyba při získávání symbolu na indexu {i}: {e}")
    continue
```

Zde je implementována důležitá ochranná logika:

* chyba při získávání jednoho symbolu nepřeruší celý proces
* problematický index se jednoduše přeskočí
* smyčka pokračuje

To je obzvlášť důležité při práci s velkými seznamy symbolů.

---

### 5️⃣ Zpracování chyby počtu symbolů

```python
except Exception as e:
    print(f"Chyba při získávání počtu symbolů: {e}")
```

Pokud se nepodařilo získat celkový počet symbolů:

* další iterace není možná
* funkce vrátí prázdný seznam

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`symbol_name()`**:

* vrací název symbolu podle indexu
* nezná celkový počet symbolů
* neřídí iteraci seznamu
* nezpracovává chyby iterace

**`get_symbols_safe()`**:

* získává počet symbolů
* řídí smyčku
* zpracovává chyby
* sestavuje konečný seznam

---

## Shrnutí

Tento příklad ilustruje standardní vzor práce s nízkoúrovňovými metodami založenými na indexu:

> **získat velikost → iterovat → zpracovat chyby → sesbírat výsledek**

Metoda `symbol_name()` poskytuje minimální přístup k datům, zatímco veškerá logika iterace a odolnosti je implementována na straně uživatelského kódu.
