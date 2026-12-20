## symbols_total — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `symbols_total()` til å hente **antall handelssymboler** og beregne Market Watch-bruk ut fra det.

Metoden `symbols_total()` returnerer bare en tallverdi — det totale antallet symboler. All analyse og tolkning skjer i brukerkoden.

---

## Metodesignatur

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og kalles med `await`
* `selected_only=True` — tell bare symboler fra Market Watch
* `selected_only=False` — tell alle tilgjengelige symboler på serveren
* Metoden returnerer et objekt med tallverdien `total`

---

## 🧩 Kodeeksempel — Beregning av Market Watch-bruk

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

    print(f"Market Watch-bruk:")
    print(f"  Bruker {used} av {total} symboler ({usage_pct:.1f}%)")

    return result
```

I dette eksempelet kalles metoden to ganger med ulike parametere for å sammenligne det totale antallet symboler med antallet symboler som er lagt til i Market Watch.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Hente totalt antall symboler

```python
all_data = await account.symbols_total(selected_only=False)
```

I dette steget:

* utføres ett asynkront kall
* serveren returnerer antallet alle symboler som er tilgjengelige på plattformen
* verdien er tilgjengelig i feltet `all_data.total`

---

### 2️⃣ Hente antall symboler i Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Her brukes metoden igjen, men for et annet datautsnitt:

* bare symboler som er lagt til i Market Watch telles
* resultatet returneres også i feltet `mw_data.total`

---

### 3️⃣ Hente ut tallverdiene

```python
total = all_data.total
used = mw_data.total
```

På dette stadiet:

* brukes ikke API-et lenger
* følger vanlig arbeid med tall i Python

---

### 4️⃣ Beregne bruksprosent

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Brukerkoden:

* beskytter mot divisjon med null
* beregner prosenten av symboler som er lagt til i Market Watch

---

### 5️⃣ Danne resultatet

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Metoden `symbols_total()` returnerer bare et tall, mens resultatstrukturen dannes helt på brukersiden.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`symbols_total()`**:

* returnerer antall symboler
* sammenligner ikke verdier
* beregner ikke prosent
* trekker ikke konklusjoner

**`calculate_mw_usage()`**:

* kaller metoden med ulike parametere
* sammenligner resultater
* utfører beregninger
* danner statistikk

---

## Oppsummering

Dette eksempelet illustrerer et enkelt, men viktig mønster for arbeid med lavnivå-API:

> **hent tallverdier → utfør beregning → tolk resultatet**

Metoden `symbols_total()` gir grunnlagsdata, mens all analyse og alle konklusjoner blir i brukerkoden.
