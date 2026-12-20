## symbols_total — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `symbols_total()` gebruikt om **het aantal trading-symbolen** op te halen en daarop gebaseerd het Market Watch-gebruik te berekenen.

De methode `symbols_total()` geeft alleen een numerieke waarde terug — het totale aantal symbolen. Alle analyse en interpretatie worden aan de kant van de gebruikerscode uitgevoerd.

---

## Methodesignatuur

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en wordt met `await` aangeroepen
* `selected_only=True` — tel alleen symbolen uit Market Watch
* `selected_only=False` — tel alle beschikbare symbolen op de server
* De methode geeft een object terug met de numerieke waarde `total`

---

## 🧩 Codevoorbeeld — Berekening van het Market Watch-gebruik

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

    print(f"Market Watch-gebruik:")
    print(f"  {used} van {total} symbolen in gebruik ({usage_pct:.1f}%)")

    return result
```

In dit voorbeeld wordt de methode twee keer aangeroepen met verschillende parameters om het totale aantal symbolen te vergelijken met het aantal symbolen dat aan Market Watch is toegevoegd.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Het totale aantal symbolen ophalen

```python
all_data = await account.symbols_total(selected_only=False)
```

Bij deze stap:

* wordt één asynchrone aanroep uitgevoerd
* geeft de server het aantal van alle op het platform beschikbare symbolen terug
* is de waarde beschikbaar in het veld `all_data.total`

---

### 2️⃣ Het aantal Market Watch-symbolen ophalen

```python
mw_data = await account.symbols_total(selected_only=True)
```

Hier wordt de methode opnieuw gebruikt, maar voor een andere dataslice:

* alleen symbolen die aan Market Watch zijn toegevoegd worden geteld
* het resultaat wordt ook teruggegeven in het veld `mw_data.total`

---

### 3️⃣ De numerieke waarden uitlezen

```python
total = all_data.total
used = mw_data.total
```

In dit stadium:

* wordt de API niet meer gebruikt
* volgt het gewone werken met getallen in Python

---

### 4️⃣ Het gebruikspercentage berekenen

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

De gebruikerscode:

* beschermt tegen deling door nul
* berekent het percentage symbolen dat aan Market Watch is toegevoegd

---

### 5️⃣ Het resultaat vormen

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

De methode `symbols_total()` geeft alleen een getal terug, terwijl de structuur van het resultaat volledig aan de gebruikerskant wordt gevormd.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`symbols_total()`**:

* geeft het aantal symbolen terug
* vergelijkt geen waarden
* berekent geen percentages
* trekt geen conclusies

**`calculate_mw_usage()`**:

* roept de methode aan met verschillende parameters
* vergelijkt de resultaten
* voert de berekeningen uit
* stelt de statistieken samen

---

## Samenvatting

Dit voorbeeld illustreert een eenvoudig maar belangrijk patroon van het werken met de low-level API:

> **numerieke waarden ophalen → berekening uitvoeren → resultaat interpreteren**

De methode `symbols_total()` levert basisgegevens, terwijl alle analyse en conclusies aan de kant van de gebruikerscode blijven.
