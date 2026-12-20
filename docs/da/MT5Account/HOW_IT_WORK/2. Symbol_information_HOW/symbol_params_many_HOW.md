## symbol_params_many — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `symbol_params_many()` til at hente **parametre for alle symboler** ved hjælp af indlæsning med pagination.

Metoden `symbol_params_many()` er designet til batch-hentning af information for flere symboler på én gang. Da antallet af symboler kan være stort, bruger API'et **pagination**.

---

## Metodesignatur

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige punkter:

* Metoden er asynkron og kaldes med `await`
* Anmodningsparametre sendes gennem et `SymbolParamsManyRequest`-objekt
* Pagination-indstillinger angives i anmodningen
* Metoden returnerer én side med data pr. kald

---

## 🧩 Kodeeksempel — Gennemløb af alle sider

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
        print(f"Side {page_number}: Hentede {len(data.symbol_infos)} symboler")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Samlet antal hentede symboler: {len(all_symbols)}")
    return all_symbols
```

I dette eksempel bruges metoden `symbol_params_many()` inde i en løkke til sekventielt at hente alle sider.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Initialisering af pagination-parametre

```python
page_number = 0
items_per_page = 100
```

* `page_number` angiver sidenummeret (nummereringen starter fra `0`)
* `items_per_page` bestemmer det maksimale antal symboler pr. side

Sidestørrelsen vælges af brugeren ud fra balancen mellem hastighed og datamængde.

---

### 2️⃣ Dannelse af anmodningen

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

På hvert trin i løkken:

* oprettes et nyt anmodningsobjekt
* sættes parametrene for den aktuelle side i det

Metoden gemmer ikke pagination-tilstand — al sidestyring ligger på brugerkodens side.

---

### 3️⃣ Hentning af én side med data

```python
data = await account.symbol_params_many(request)
```

På dette trin:

* udføres ét asynkront kald
* returnerer serveren én side med symboler
* indeholder svaret:

  * en liste med symbolparametre for den aktuelle side
  * det samlede antal symboler (`symbols_total`)

---

### 4️⃣ Akkumulering af resultater

```python
all_symbols.extend(data.symbol_infos)
```

De hentede data tilføjes til den samlede liste.

API'et aggregerer ikke sider automatisk — dette gøres manuelt i brugerkoden.

---

### 5️⃣ Betingelser for at forlade løkken

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Løkken afsluttes, når:

* antallet af indsamlede symboler når det samlede antal

---

```python
if len(data.symbol_infos) == 0:
    break
```

Yderligere sikkerhedskontrol:

* hvis serveren returnerede en tom side
* giver yderligere anmodninger ingen mening

---

### 6️⃣ Skift til næste side

```python
page_number += 1
```

Efter behandling af den aktuelle side øges nummeret, og løkken fortsætter.

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`symbol_params_many()`**:

* returnerer én side med symbolparametre
* rapporterer det samlede antal symboler
* styrer ikke pagination
* aggregerer ikke data

**`get_all_symbols()`**:

* styrer sidenumre
* akkumulerer resultater
* bestemmer afslutningsbetingelser
* danner den endelige liste

---

## Opsummering

Dette eksempel demonstrerer standardmønsteret for arbejde med lav-niveau metoder, der bruger pagination:

> **anmod om side → behandl data → kontrollér betingelser → anmod om næste side**

Metoden `symbol_params_many()` giver adgang til data side for side, mens al logik til gennemløb og aggregering implementeres på brugerkodens side.
