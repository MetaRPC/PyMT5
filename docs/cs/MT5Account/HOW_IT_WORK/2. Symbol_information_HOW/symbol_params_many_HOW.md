## symbol_params_many — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `symbol_params_many()` získat **parametry pro všechny symboly** s využitím stránkovaného načítání.

Metoda `symbol_params_many()` je navržena pro dávkové získávání informací o více symbolech najednou. Protože počet symbolů může být velký, API používá **stránkování (pagination)**.

---

## Signatura metody

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a volá se s `await`
* Parametry požadavku se předávají přes objekt `SymbolParamsManyRequest`
* Nastavení stránkování se zadává v požadavku
* Metoda vrací jednu stránku dat na volání

---

## 🧩 Příklad kódu — Iterace přes všechny stránky

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Stránka {page_number}: Získáno {len(data.symbol_infos)} symbolů")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Celkem získáno symbolů: {len(all_symbols)}")
    return all_symbols
```

V tomto příkladu se metoda `symbol_params_many()` používá uvnitř smyčky k postupnému získávání všech stránek.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Inicializace parametrů stránkování

```python
page_number = 0
items_per_page = 100
```

* `page_number` určuje číslo stránky (číslování začíná od `0`)
* `items_per_page` určuje maximální počet symbolů na stránku

Velikost stránky volí uživatel na základě rovnováhy mezi rychlostí a objemem dat.

---

### 2️⃣ Sestavení požadavku

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

V každém kroku smyčky:

* se vytvoří nový objekt požadavku
* nastaví se v něm parametry aktuální stránky

Metoda neukládá stav stránkování — veškerá správa stránek je na straně uživatelského kódu.

---

### 3️⃣ Získání jedné stránky dat

```python
data = await account.symbol_params_many(request)
```

V tomto kroku:

* se provede jedno asynchronní volání
* server vrátí jednu stránku symbolů
* odpověď obsahuje:

  * seznam parametrů symbolů pro aktuální stránku
  * celkový počet symbolů (`symbols_total`)

---

### 4️⃣ Shromažďování výsledků

```python
all_symbols.extend(data.symbol_infos)
```

Získaná data se přidají do celkového seznamu.

API neagreguje stránky automaticky — to se provádí ručně v uživatelském kódu.

---

### 5️⃣ Podmínky ukončení smyčky

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Smyčka se ukončí, když:

* počet sesbíraných symbolů dosáhne celkového počtu

---

```python
if len(data.symbol_infos) == 0:
    break
```

Dodatečná bezpečnostní kontrola:

* pokud server vrátil prázdnou stránku
* další požadavky nemají smysl

---

### 6️⃣ Přechod na další stránku

```python
page_number += 1
```

Po zpracování aktuální stránky se číslo zvýší a smyčka pokračuje.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`symbol_params_many()`**:

* vrací jednu stránku parametrů symbolů
* hlásí celkový počet symbolů
* neřídí stránkování
* neagreguje data

**`get_all_symbols()`**:

* řídí čísla stránek
* shromažďuje výsledky
* určuje podmínky ukončení
* sestavuje konečný seznam

---

## Shrnutí

Tento příklad demonstruje standardní vzor práce se stránkovanými nízkoúrovňovými metodami:

> **vyžádat stránku → zpracovat data → zkontrolovat podmínky → vyžádat další stránku**

Metoda `symbol_params_many()` poskytuje přístup k datům po stránkách, zatímco veškerá logika iterace a agregace je implementována na straně uživatelského kódu.
