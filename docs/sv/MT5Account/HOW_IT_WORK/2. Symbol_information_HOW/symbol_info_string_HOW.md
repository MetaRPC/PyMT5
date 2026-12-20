## symbol_info_string — Så fungerar det (SYMBOL_PATH)

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `symbol_info_string()` för att hämta en strängegenskap för en symbol och tolka den på applikationskodens nivå.

Exemplet använder egenskapen `SYMBOL_PATH`, som beskriver symbolens placering i Market Watch-hierarkin i MetaTrader-terminalen.

---

## Metodsignatur

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och anropas med `await`
* `symbol` — trading-symbolens namn
* `property` anger vilken strängegenskap för symbolen som ska hämtas
* Metoden returnerar ett objekt som innehåller strängegenskapens värde

---

## 🧩 Kodexempel — Hämta och tolka symbolens sökväg

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbol-sökväg: {path}")
print(f"Hierarki: {' > '.join(folders)}")
```

I detta exempel används metoden `symbol_info_string()` för att hämta symbolens sökväg, varefter strängen tolkas i separata nivåer.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Begära en strängegenskap för symbolen

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

I detta steg:

* utförs ett asynkront anrop
* symbolnamnet och strängegenskapens typ skickas till terminalen
* ett svarsobjekt returneras

Metoden själv tolkar inte värdet — den returnerar endast strängen som är kopplad till symbolen.

---

### 2️⃣ Extrahera värdet

```python
path = result.value
```

Här:

* `result.value` — vanlig Python-sträng
* exempelvärde:

```
Forex\\Majors\\EURUSD
```

Efter denna rad är arbetet med API:et klart, och endast det lokala värdet används vidare.

---

### 3️⃣ Tolka strängen i nivåer

```python
folders = path.split("\\")
```

Avgränsaren mellan nivåer är tecknet `\\`.

Resultatet är en lista med strängar:

```python
["Forex", "Majors", "EURUSD"]
```

Tolkningen av strängen utförs helt på användarkodens sida.

---

### 4️⃣ Läsbar representation

```python
print(f"Hierarki: {' > '.join(folders)}")
```

Detta steg är inte relaterat till API:et.

Det behövs endast för:

* visuell visning av hierarkin
* felsökning
* utskrift i gränssnittet

---

## Vad SYMBOL_PATH betyder

`SYMBOL_PATH` är en strängbeskrivning av **var symbolen är placerad i Market Watch-trädet** i MetaTrader-terminalen.

Det sista elementet i sökvägen motsvarar alltid själva symbolen, medan alla föregående element är de grupper där den visas.

Till exempel:

```
Forex\\Majors\\EURUSD
```

betyder:

> symbolen `EURUSD` är placerad i gruppen `Majors`, som i sin tur ligger i gruppen `Forex`

---

## Viktig anmärkning

Strukturen för `SYMBOL_PATH`:

* är inte standardiserad
* kan skilja sig åt mellan broker
* kan ha olika djup

Därför bör sökvägen betraktas som **beskrivande metadata**, inte som ett strikt format.

---

## Sammanfattning

I detta exempel används `symbol_info_string()` för att hämta en strängegenskap för en symbol och tolka den i applikationskoden.

Metoden returnerar strängen utan tolkning, medan all logik för att analysera och använda värdet helt ligger på användarsidan.
