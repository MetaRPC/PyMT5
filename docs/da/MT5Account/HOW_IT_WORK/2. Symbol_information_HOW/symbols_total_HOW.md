## symbols_total — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `symbols_total()` til at hente **antallet af handelssymboler** og ud fra det beregne forbruget af Market Watch.

Metoden `symbols_total()` returnerer kun en numerisk værdi — det samlede antal symboler. Al analyse og fortolkning udføres på brugerkodens side.

---

## Metodesignatur

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige punkter:

* Metoden er asynkron og kaldes med `await`
* `selected_only=True` — tæl kun symboler fra Market Watch
* `selected_only=False` — tæl alle tilgængelige symboler på serveren
* Metoden returnerer et objekt med den numeriske værdi `total`

---

## 🧩 Kodeeksempel — Beregning af Market Watch-forbrug

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch-forbrug:")
    print(f"  Bruger {used} af {total} symboler ({usage_pct:.1f}%)")

    return result
```

I dette eksempel kaldes metoden to gange med forskellige parametre for at sammenligne det samlede antal symboler med antallet af symboler, der er tilføjet til Market Watch.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Hentning af samlet symbolantal

```python
all_data = await account.symbols_total(selected_only=False)
```

På dette trin:

* udføres ét asynkront kald
* returnerer serveren antallet af alle symboler, der er tilgængelige på platformen
* er værdien tilgængelig i feltet `all_data.total`

---

### 2️⃣ Hentning af antal symboler i Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Her bruges metoden igen, men for et andet dataudsnit:

* kun symboler, der er tilføjet til Market Watch, tælles
* resultatet returneres ligeledes i feltet `mw_data.total`

---

### 3️⃣ Udtrækning af numeriske værdier

```python
total = all_data.total
used = mw_data.total
```

På dette trin:

* bruges API'et ikke længere
* følger almindeligt arbejde med tal i Python

---

### 4️⃣ Beregning af forbrugsprocent

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Brugerkoden:

* beskytter mod division med nul
* beregner procentdelen af symboler, der er tilføjet til Market Watch

---

### 5️⃣ Dannelse af resultatet

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Metoden `symbols_total()` returnerer kun et tal, mens resultatstrukturen dannes fuldstændigt på brugersiden.

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`symbols_total()`**:

* returnerer symbolantallet
* sammenligner ikke værdier
* beregner ikke procenter
* drager ikke konklusioner

**`calculate_mw_usage()`**:

* kalder metoden med forskellige parametre
* sammenligner resultater
* udfører beregninger
* danner statistik

---

## Opsummering

Dette eksempel illustrerer et enkelt, men vigtigt mønster for arbejde med lav-niveau API:

> **hent numeriske værdier → udfør beregning → fortolk resultat**

Metoden `symbols_total()` leverer basisdata, mens al analyse og alle konklusioner forbliver på brugerkodens side.
