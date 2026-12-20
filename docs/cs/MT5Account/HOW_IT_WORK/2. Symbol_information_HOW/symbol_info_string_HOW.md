## symbol_info_string — Jak to funguje (SYMBOL_PATH)

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `symbol_info_string()` získat řetězcovou vlastnost symbolu a zpracovat ji na úrovni aplikačního kódu.

Příklad používá vlastnost `SYMBOL_PATH`, která popisuje umístění symbolu v hierarchii Market Watch terminálu MetaTrader.

---

## Signatura metody

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a volá se s `await`
* `symbol` — název obchodního symbolu
* `property` určuje, kterou řetězcovou vlastnost symbolu získat
* Metoda vrací objekt obsahující hodnotu řetězcové vlastnosti

---

## 🧩 Příklad kódu — Získání a zpracování cesty symbolu

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Cesta symbolu: {path}")
print(f"Hierarchie: {' > '.join(folders)}")
```

V tomto příkladu se metoda `symbol_info_string()` používá k získání cesty symbolu, po němž se řetězec rozdělí na jednotlivé úrovně.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Požadavek na řetězcovou vlastnost symbolu

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

V tomto kroku:

* se provede jedno asynchronní volání
* název symbolu a typ řetězcové vlastnosti jsou předány terminálu
* je vrácen objekt odpovědi

Samotná metoda hodnotu neinterpretuje — pouze vrací řetězec přidružený k symbolu.

---

### 2️⃣ Získání hodnoty

```python
path = result.value
```

Zde:

* `result.value` — běžný řetězec v Pythonu
* příklad hodnoty:

```
Forex\\Majors\\EURUSD
```

Po tomto řádku je práce s API hotová, dále se používá pouze lokální hodnota.

---

### 3️⃣ Rozdělení řetězce na úrovně

```python
folders = path.split("\\")
```

Oddělovačem úrovní je znak `\\`.

Výsledkem je seznam řetězců:

```python
["Forex", "Majors", "EURUSD"]
```

Zpracování řetězce se provádí zcela na straně uživatelského kódu.

---

### 4️⃣ Reprezentace čitelná pro člověka

```python
print(f"Hierarchie: {' > '.join(folders)}")
```

Tento krok nesouvisí s API.

Je potřeba pouze pro:

* vizuální zobrazení hierarchie
* ladění
* výstup do rozhraní

---

## Co znamená SYMBOL_PATH

`SYMBOL_PATH` je řetězcový popis **umístění symbolu ve stromu Market Watch** terminálu MetaTrader.

Poslední prvek cesty vždy odpovídá samotnému symbolu, zatímco všechny předchozí prvky jsou skupiny, v nichž je zobrazen.

Například:

```
Forex\\Majors\\EURUSD
```

znamená:

> symbol `EURUSD` se nachází ve skupině `Majors`, která je ve skupině `Forex`

---

## Důležitá poznámka

Struktura `SYMBOL_PATH`:

* není standardizovaná
* se může lišit mezi brokery
* může mít různou hloubku

Proto by cesta měla být považována za **popisná metadata**, nikoli za striktní formát.

---

## Shrnutí

V tomto příkladu se `symbol_info_string()` používá k získání řetězcové vlastnosti symbolu a jejímu zpracování v aplikačním kódu.

Metoda vrací řetězec bez interpretace, zatímco veškerá logika analýzy a použití hodnoty je zcela na straně uživatele.
