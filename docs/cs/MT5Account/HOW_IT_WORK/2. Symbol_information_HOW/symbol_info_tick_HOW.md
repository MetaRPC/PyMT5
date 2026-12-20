## symbol_info_tick — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `symbol_info_tick()` získat aktuální tick pro symbol a provést **vlastní validaci tržních dat před obchodováním**.

Tick je nejnovější dostupná tržní informace (Bid, Ask, čas atd.). Sám o sobě nezaručuje, že jsou data vhodná k obchodování, a proto příklad ihned ukazuje, jak se tato data validují na straně uživatele.

---

## Signatura metody

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a volá se s `await`
* `symbol` — název obchodního symbolu
* Metoda vrací objekt s posledním známým tickem
* Metoda neprovádí kontroly správnosti dat

---

## 🧩 Příklad kódu — Validace ticku před obchodováním

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Neplatné ceny: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Neplatný spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick je příliš starý: {age} sekund")
                return False

        print("Validace ticku prošla")
        return True

    except Exception as e:
        print(f"Chyba validace: {e}")
        return False
```

Tento příklad demonstruje typickou bezpečnostní kontrolu, která se provádí **před odesláním obchodních operací**.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Získání posledního ticku

```python
tick = await account.symbol_info_tick(symbol)
```

V tomto kroku:

* se provede jedno asynchronní volání
* terminál vrátí poslední známý tick pro symbol
* objekt `tick` obsahuje ceny a čas

Metoda vrací data „tak, jak jsou", bez interpretace.

---

### 2️⃣ Kontrola cen Bid a Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Kontroluje se přítomnost platných cen:

* hodnoty `<= 0` naznačují absenci platných kotací
* taková data nelze použít k obchodování

---

### 3️⃣ Kontrola spreadu

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Zde se kontroluje logická správnost cen:

* Ask musí být větší než Bid
* spread musí být kladný

---

### 4️⃣ Kontrola čerstvosti ticku

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Čas ticku se porovnává s aktuálním časem:

* `tick.time_utc` — Unixový timestamp
* stáří ticku se počítá v sekundách

---

```python
if age > 10:
```

Příklad používá vlastní pravidlo:

* tick starší než 10 sekund se považuje za nevhodný k obchodování

Nejde o pravidlo API, ale o rozhodnutí aplikačního kódu.

---

### 5️⃣ Úspěšná validace

```python
print("Validace ticku prošla")
return True
```

Pokud projdou všechny kontroly, tick se považuje za platný.

---

### 6️⃣ Zpracování chyb

```python
except Exception:
    return False
```

Jakákoli chyba při získávání nebo kontrole ticku vede k zákazu obchodování.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`symbol_info_tick()`**:

* vrací poslední tick
* nekontroluje jeho správnost
* nehodnotí čerstvost dat

**`validate_tick()`**:

* kontroluje ceny
* kontroluje spread
* kontroluje stáří ticku
* rozhoduje, zda je obchodování povoleno

---

## Shrnutí

Tento příklad ilustruje základní vzor práce s nízkoúrovňovým API:

> **nízkoúrovňová data → vlastní validace → obchodní rozhodnutí**

Metoda `symbol_info_tick()` poskytuje surová tržní data, zatímco veškerá logika jejich interpretace a validace zůstává na straně uživatele.
