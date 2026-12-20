## symbol_info_string — Sådan fungerer det (SYMBOL_PATH)

---

## 📌 Overblik

Dette eksempel viser, hvordan man bruger den lav-niveau asynkrone metode `symbol_info_string()` til at hente en streng-egenskab for et symbol og parse den på applikationskodens niveau.

Eksemplet bruger egenskaben `SYMBOL_PATH`, der beskriver symbolets placering i MetaTrader-terminalens Market Watch-hierarki.

---

## Metodesignatur

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Nøglepunkter:

* Metoden er asynkron og kaldes med `await`
* `symbol` — navnet på handelssymbolet
* `property` angiver, hvilken streng-egenskab af symbolet der skal hentes
* Metoden returnerer et objekt, der indeholder streng-egenskabens værdi

---

## 🧩 Kodeeksempel — hentning og parsing af symbolsti

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbol Path: {path}")
print(f"Hierarki: {' > '.join(folders)}")
```

I dette eksempel bruges metoden `symbol_info_string()` til at hente symbolstien, hvorefter strengen parses i separate niveauer.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Anmodning om symbolets streng-egenskab

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

På dette trin:

* udføres ét asynkront kald
* symbolnavnet og typen af streng-egenskaben sendes til terminalen
* et svar-objekt returneres

Metoden fortolker ikke selv værdien — den returnerer kun den streng, der er knyttet til symbolet.

---

### 2️⃣ Udtrækning af værdien

```python
path = result.value
```

Her:

* `result.value` — en almindelig Python-streng
* eksempelværdi:

```
Forex\\Majors\\EURUSD
```

Efter denne linje er arbejdet med API'et afsluttet, og kun den lokale værdi bruges videre.

---

### 3️⃣ Parsing af strengen i niveauer

```python
folders = path.split("\\")
```

Niveauadskilleren er tegnet `\\`.

Resultatet er en liste af strenge:

```python
["Forex", "Majors", "EURUSD"]
```

Parsingen af strengen udføres helt på brugerens side af koden.

---

### 4️⃣ Menneskelæsbar repræsentation

```python
print(f"Hierarki: {' > '.join(folders)}")
```

Dette trin er ikke relateret til API'et.

Det er kun nødvendigt til:

* visuel visning af hierarkiet
* debugging
* output i brugergrænsefladen

---

## Hvad SYMBOL_PATH betyder

`SYMBOL_PATH` er en streng-beskrivelse af, **hvor symbolet er placeret i Market Watch-træet** i MetaTrader-terminalen.

Det sidste element i stien svarer altid til selve symbolet, mens alle de foregående elementer er de grupper, det vises i.

For eksempel:

```
Forex\\Majors\\EURUSD
```

betyder:

> symbolet `EURUSD` er placeret i gruppen `Majors`, som er i gruppen `Forex`

---

## Vigtig bemærkning

Strukturen af `SYMBOL_PATH`:

* er ikke standardiseret
* kan variere mellem brokere
* kan have forskellig dybde

Derfor bør stien betragtes som **beskrivende metadata**, ikke som et strengt format.

---

## Opsummering

I dette eksempel bruges `symbol_info_string()` til at hente en streng-egenskab for et symbol og parse den i applikationskoden.

Metoden returnerer strengen uden fortolkning, mens al logik til at analysere og bruge værdien udelukkende ligger på brugerens side.
