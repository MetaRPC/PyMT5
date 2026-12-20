## symbol_info_string — Slik virker det (SYMBOL_PATH)

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `symbol_info_string()` til å hente en streng-egenskap for et symbol og dele den opp på nivået til applikasjonskoden.

Eksempelet bruker egenskapen `SYMBOL_PATH`, som beskriver hvor symbolet ligger i Market Watch-hierarkiet i MetaTrader-terminalen.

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

Viktige punkter:

* Metoden er asynkron og kalles med `await`
* `symbol` — navn på handelssymbolet
* `property` angir hvilken streng-egenskap for symbolet som skal hentes
* Metoden returnerer et objekt som inneholder verdien til streng-egenskapen

---

## 🧩 Kodeeksempel — Hente og dele opp symbolsti

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbolsti: {path}")
print(f"Hierarki: {' > '.join(folders)}")
```

I dette eksempelet brukes metoden `symbol_info_string()` til å hente symbolstien, og deretter deles strengen opp i separate nivåer.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Be om streng-egenskap for symbolet

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

I dette steget:

* utføres ett asynkront kall
* symbolnavnet og typen streng-egenskap sendes til terminalen
* et svarobjekt returneres

Selve metoden tolker ikke verdien — den returnerer bare strengen som er knyttet til symbolet.

---

### 2️⃣ Hente ut verdien

```python
path = result.value
```

Her:

* `result.value` — vanlig Python-streng
* eksempelverdi:

```
Forex\\Majors\\EURUSD
```

Etter denne linjen er API-arbeidet ferdig, og videre brukes bare den lokale verdien.

---

### 3️⃣ Dele strengen opp i nivåer

```python
folders = path.split("\\")
```

Nivåskilletegnet er tegnet `\\`.

Resultatet er en liste med strenger:

```python
["Forex", "Majors", "EURUSD"]
```

Oppdelingen av strengen skjer helt i brukerkoden.

---

### 4️⃣ Lesbar fremstilling

```python
print(f"Hierarki: {' > '.join(folders)}")
```

Dette steget har ikke med API-et å gjøre.

Det trengs bare for:

* visuell visning av hierarkiet
* feilsøking
* utskrift i grensesnittet

---

## Hva SYMBOL_PATH betyr

`SYMBOL_PATH` er en strengbeskrivelse av **hvor symbolet ligger i Market Watch-treet** i MetaTrader-terminalen.

Det siste elementet i stien tilsvarer alltid selve symbolet, mens alle tidligere elementer er gruppene det vises i.

For eksempel betyr:

```
Forex\\Majors\\EURUSD
```

at:

> symbolet `EURUSD` ligger i gruppen `Majors`, som ligger i gruppen `Forex`

---

## Viktig merknad

Strukturen til `SYMBOL_PATH`:

* er ikke standardisert
* kan variere mellom brokere
* kan ha ulik dybde

Derfor bør stien ses som **beskrivende metadata**, ikke som et strengt format.

---

## Oppsummering

I dette eksempelet brukes `symbol_info_string()` til å hente en streng-egenskap for et symbol og dele den opp i applikasjonskoden.

Metoden returnerer strengen uten tolkning, mens all logikk for å analysere og bruke verdien ligger helt på brukersiden.
