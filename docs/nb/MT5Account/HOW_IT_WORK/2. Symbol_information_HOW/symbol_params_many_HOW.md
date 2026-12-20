## symbol_params_many — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `symbol_params_many()` til å hente **parametere for alle symboler** med paginert lasting.

Metoden `symbol_params_many()` er laget for å hente informasjon for flere symboler samtidig. Siden antallet symboler kan være stort, bruker API-et **paginering**.

---

## Metodesignatur

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og kalles med `await`
* Forespørselsparametere sendes gjennom et `SymbolParamsManyRequest`-objekt
* Innstillinger for paginering angis i forespørselen
* Metoden returnerer én side med data per kall

---

## 🧩 Kodeeksempel — Gå gjennom alle sider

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
        print(f"Side {page_number}: Hentet {len(data.symbol_infos)} symboler")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Totalt hentede symboler: {len(all_symbols)}")
    return all_symbols
```

I dette eksempelet brukes metoden `symbol_params_many()` inne i en løkke for å hente alle sidene etter hverandre.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Initialisere pagineringsparametere

```python
page_number = 0
items_per_page = 100
```

* `page_number` angir sidetallet (nummereringen starter fra `0`)
* `items_per_page` bestemmer det maksimale antallet symboler per side

Sidestørrelsen velges av brukeren ut fra balansen mellom hastighet og datamengde.

---

### 2️⃣ Danne forespørselen

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

I hvert steg av løkken:

* opprettes et nytt forespørselsobjekt
* settes gjeldende sideparametere i det

Metoden lagrer ikke pagineringstilstand — all sidestyring ligger i brukerkoden.

---

### 3️⃣ Hente én side med data

```python
data = await account.symbol_params_many(request)
```

I dette steget:

* utføres ett asynkront kall
* returnerer serveren én side med symboler
* inneholder svaret:

  * liste med symbolparametere for gjeldende side
  * totalt antall symboler (`symbols_total`)

---

### 4️⃣ Samle resultater

```python
all_symbols.extend(data.symbol_infos)
```

De hentede dataene legges til i den samlede listen.

API-et samler ikke sidene automatisk — dette gjøres manuelt i brukerkoden.

---

### 5️⃣ Avslutningsvilkår for løkken

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Løkken avsluttes når:

* antallet innsamlede symboler når det totale antallet

---

```python
if len(data.symbol_infos) == 0:
    break
```

Ekstra sikkerhetssjekk:

* hvis serveren returnerte en tom side
* gir videre forespørsler ingen mening

---

### 6️⃣ Gå til neste side

```python
page_number += 1
```

Etter at gjeldende side er behandlet, økes tallet og løkken fortsetter.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`symbol_params_many()`**:

* returnerer én side med symbolparametere
* rapporterer det totale antallet symboler
* styrer ikke paginering
* samler ikke data

**`get_all_symbols()`**:

* styrer sidetall
* samler resultater
* avgjør avslutningsvilkår
* danner den endelige listen

---

## Oppsummering

Dette eksempelet viser standardmønsteret for arbeid med paginerte lavnivåmetoder:

> **be om side → behandle data → sjekk vilkår → be om neste side**

Metoden `symbol_params_many()` gir tilgang til data side for side, mens all logikk for gjennomgang og samling er implementert i brukerkoden.
