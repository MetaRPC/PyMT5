## symbol_params_many — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `symbol_params_many()` för att hämta **parametrar för alla symboler** med sidbaserad (pagination) inläsning.

Metoden `symbol_params_many()` är utformad för batch-hämtning av information för flera symboler samtidigt. Eftersom antalet symboler kan vara stort använder API:et **pagination**.

---

## Metodsignatur

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och anropas med `await`
* Begärans parametrar skickas via ett `SymbolParamsManyRequest`-objekt
* Pagination-inställningar anges i begäran
* Metoden returnerar en sida med data per anrop

---

## 🧩 Kodexempel — Iterera genom alla sidor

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
        print(f"Sida {page_number}: Hämtade {len(data.symbol_infos)} symboler")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Totalt antal hämtade symboler: {len(all_symbols)}")
    return all_symbols
```

I detta exempel används metoden `symbol_params_many()` inuti en loop för att sekventiellt hämta alla sidor.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Initiera pagination-parametrar

```python
page_number = 0
items_per_page = 100
```

* `page_number` anger sidnumret (numreringen börjar på `0`)
* `items_per_page` bestämmer det maximala antalet symboler per sida

Sidstorleken väljs av användaren utifrån balansen mellan hastighet och datavolym.

---

### 2️⃣ Bygga begäran

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Vid varje steg i loopen:

* skapas ett nytt begäranobjekt
* den aktuella sidans parametrar sätts i det

Metoden lagrar inte pagination-tillstånd — all sidhantering ligger på användarkodens sida.

---

### 3️⃣ Hämta en sida med data

```python
data = await account.symbol_params_many(request)
```

I detta steg:

* utförs ett asynkront anrop
* servern returnerar en sida med symboler
* svaret innehåller:

  * lista med symbolparametrar för den aktuella sidan
  * totalt antal symboler (`symbols_total`)

---

### 4️⃣ Ackumulera resultat

```python
all_symbols.extend(data.symbol_infos)
```

Den hämtade datan läggs till i den samlade listan.

API:et aggregerar inte sidor automatiskt — detta görs manuellt i användarkoden.

---

### 5️⃣ Villkor för att avsluta loopen

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Loopen avslutas när:

* antalet insamlade symboler når det totala antalet

---

```python
if len(data.symbol_infos) == 0:
    break
```

Ytterligare säkerhetskontroll:

* om servern returnerade en tom sida
* är fortsatta begäranden meningslösa

---

### 6️⃣ Gå vidare till nästa sida

```python
page_number += 1
```

Efter att den aktuella sidan behandlats ökas numret och loopen fortsätter.

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`symbol_params_many()`**:

* returnerar en sida med symbolparametrar
* rapporterar det totala antalet symboler
* hanterar inte pagination
* aggregerar inte data

**`get_all_symbols()`**:

* hanterar sidnummer
* ackumulerar resultat
* bestämmer avslutsvillkoren
* bygger den slutliga listan

---

## Sammanfattning

Detta exempel visar standardmönstret för att arbeta med sidbaserade (paginated) lågnivåmetoder:

> **begär sida → behandla data → kontrollera villkor → begär nästa sida**

Metoden `symbol_params_many()` tillhandahåller åtkomst till data sida för sida, medan all logik för iteration och aggregering implementeras på användarkodens sida.
