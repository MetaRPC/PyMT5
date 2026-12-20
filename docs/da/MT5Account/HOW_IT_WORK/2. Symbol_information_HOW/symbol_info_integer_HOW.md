## symbol_info_integer — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan man henter **heltalsegenskaber for et handelssymbol** ved hjælp af den lav-niveau asynkrone metode `symbol_info_integer()`.

Metoden bruges til at læse symbolparametre, der i MetaTrader er repræsenteret som heltal: antal decimaler, spread, handelstilstande og andre numeriske karakteristika.

Hvert metodekald anmoder om **én bestemt heltalsegenskab for ét symbol**.

---

## Metodesignatur

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Nøglepunkter:

* Metoden er asynkron og skal kaldes med `await`
* `symbol` — navnet på handelssymbolet (f.eks. `"EURUSD"`)
* `property` angiver, **hvilken heltalsegenskab af symbolet** der skal hentes
* `deadline` og `cancellation_event` styrer udførelsestiden
* Metoden returnerer et objekt med værdien af heltalsegenskaben

---

## 🧩 Kodeeksempel — hentning af digits og spread

```python
# Hent digits (decimaler)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Hent spread i points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

I dette eksempel bruges `symbol_info_integer()` til at hente parametre, der direkte påvirker prisberegninger og symbolets handelsvilkår.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Anmodning om antal decimaler

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

På dette trin udføres ét asynkront kald.

* Symbolnavnet sendes til metoden
* Det andet argument angiver heltalsegenskabens type (`SYMBOL_DIGITS`)
* Terminalen returnerer et svar-objekt med resultatet

Selve den numeriske værdi findes i feltet `result.value`.

---

### 2️⃣ Brug af den hentede værdi

```python
print(f"Digits: {result.value}")
```

* `result.value` — antal decimaler
* Værditype — `int`
* Værdien kan bruges direkte i prisberegninger

Der sker ingen yderligere API-kald på dette stadie.

---

### 3️⃣ Anmodning om spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Metoden kaldes igen for det samme symbol, men med en anden egenskab.

Vigtigt:

* Hvert kald henter **præcis én egenskab**
* Værdier caches ikke automatisk
* Hver egenskab hentes med et separat kald

---

### 4️⃣ Arbejde med spread-værdien

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread i points
* Værdien er et heltal
* Bruges direkte, uden konverteringer

---

## Opsummering

I dette eksempel bruges `symbol_info_integer()` som en kilde til heltalsparametre for et handelssymbol.

Metoden kaldes separat for hver ønsket egenskab, og al logik til brug af de hentede værdier forbliver på den kaldende kodes side.
