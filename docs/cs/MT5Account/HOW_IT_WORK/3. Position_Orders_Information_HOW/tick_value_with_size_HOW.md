## tick_value_with_size — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `tick_value_with_size()` získat **tick value a tick size nástroje** a použít tato data k **výpočtu přijatelné vzdálenosti Stop Loss** pro danou maximální ztrátu.

Metoda se používá jako zdroj tržních parametrů nástroje, zatímco veškeré výpočty rizika se provádějí na straně uživatelského kódu.

---

## Signatura metody

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* metoda je asynchronní a volá se pomocí `await`
* přijímá seznam symbolů (i když je potřeba jen jeden)
* vrací parametry tick value a tick size
* neprovádí žádné výpočty rizika ani SL

---

## 🧩 Příklad kódu — Výpočet vzdálenosti Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Výpočet maximální vzdálenosti SL pro danou maximální ztrátu"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Výpočet povolených pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nVýpočet Stop Loss pro {symbol}:")
    print(f"  Objem: {lots} lots")
    print(f"  Max. ztráta: ${max_loss:.2f}")
    print(f"  Zisk na pip: ${profit_per_pip:.2f}")
    print(f"  Max. vzdálenost SL: {max_pips:.1f} pips")

    return max_pips
```

Tento příklad demonstruje kompletní výpočet parametru Stop Loss na uživatelské úrovni na základě tržních dat.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Získání tick parametrů nástroje

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

V tomto kroku:

* se provede jeden asynchronní požadavek
* server vrátí parametry nástroje
* data přicházejí jako seznam `symbol_tick_size_infos`

Metoda neví, jak budou tyto hodnoty použity.

---

### 2️⃣ Kontrola dostupnosti dat symbolu

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")
```

Toto je ochrana na uživatelské úrovni:

* kontroluje, zda server vrátil data
* zastaví výpočet, pokud data chybí

---

### 3️⃣ Extrakce dat symbolu

```python
info = data.symbol_tick_size_infos[0]
```

Každý prvek obsahuje:

* `TradeTickValue` — hodnota jednoho ticku
* tick size a parametry kontraktu

Uživatel volí, která pole použít.

---

### 4️⃣ Výpočet hodnoty pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Zde začíná obchodní logika:

* tick value se škáluje
* zohledňuje se objem pozice v lots
* používá se předpoklad o velikosti pip

API tento výpočet neprovádí.

---

### 5️⃣ Výpočet přijatelné vzdálenosti Stop Loss

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

V tomto kroku:

* se maximální přijatelná ztráta převede na pips
* přidá se ochrana proti dělení nulou

Toto je zcela rozhodnutí na uživatelské úrovni.

---

### 6️⃣ Výstup a vrácení výsledku

```python
return max_pips
```

Funkce vrací již interpretovanou hodnotu připravenou k použití v obchodních rozhodnutích.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`tick_value_with_size()`**:

* vrací parametry tick value a size
* nezná objem pozice
* nezná přijatelné riziko
* nepočítá Stop Loss

**Uživatelský kód**:

* nastavuje objem a riziko
* provádí všechny výpočty
* činí obchodní rozhodnutí

---

## Shrnutí

Tento příklad ilustruje základní rizikový vzor:

> **získat tržní parametry → vypočítat riziko → určit obchodní úrovně**

Metoda `tick_value_with_size()` poskytuje zdrojová data, zatímco veškerá logika řízení rizika je implementována na straně uživatele.
