## positions_total — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `positions_total()` získat **aktuální počet otevřených pozic** na účtu a porovnat jej se zadanou cílovou hodnotou.

Tento scénář je typický pro řízení rizika a kontrolu obchodního stavu:

* omezení maximálního počtu pozic
* udržování zadaného počtu obchodů
* kontrola přetížení účtu

Metoda se používá výhradně jako zdroj aktuálního stavu.

---

## Signatura metody

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* metoda je asynchronní a volá se pomocí `await`
* nepřijímá žádné filtry ani parametry
* vrací **pouze počet otevřených pozic**
* neprovádí žádné kontroly ani porovnání

---

## 🧩 Příklad kódu — Porovnání počtu pozic s cílovou hodnotou

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Přesně na cíli: {current} pozic")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} nad cílem ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} pod cílem ({current}/{target_positions})")

    return result
```

Tento příklad demonstruje aplikovanou kontrolu obchodního stavu proti zadanému limitu.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Získání aktuálního počtu pozic

```python
data = await account.positions_total()
current = data.total_positions
```

V tomto kroku:

* se provede jeden asynchronní požadavek
* server vrátí počet **otevřených** pozic
* nepřenášejí se žádné další informace

Metoda vrací aktuální stav, nikoli historii.

---

### 2️⃣ Porovnání s cílovou hodnotou

```python
difference = current - target_positions
```

Zde začíná uživatelská logika:

* vypočítá se odchylka od cílové hodnoty
* kladná hodnota znamená překročení limitu
* záporná hodnota znamená nedostatek pozic

---

### 3️⃣ Sestavení stavu

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Stav je zcela definován uživatelem:

* `exact` — aktuální počet odpovídá cíli
* `above` — více pozic, než je potřeba
* `below` — méně pozic, než je požadováno

API výsledek neinterpretuje.

---

### 4️⃣ Reakce na výsledek

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

V tomto kroku:

* se učiní rozhodnutí
* provádí se logování
* v případě potřeby zde může být obchodní logika (uzavírání / otevírání pozic)

---

### 5️⃣ Vrácení agregovaného výsledku

```python
return result
```

Funkce vrací strukturu s již interpretovaným stavem.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`positions_total()`**:

* vrací pouze počet otevřených pozic
* neví, co znamená "cíl" nebo "limit"
* nečiní rozhodnutí

**Uživatelský kód**:

* nastavuje cílovou hodnotu
* porovnává aktuální stav s cílem
* interpretuje výsledek
* provádí další akce

---

## Shrnutí

Tento příklad ilustruje jednoduchý, ale důležitý vzor kontroly stavu:

> **získat aktuální hodnotu → porovnat s cílem → rozhodnout**

Metoda `positions_total()` poskytuje aktuální stav účtu, zatímco veškerá logika kontroly a řízení je implementována na straně uživatele.
