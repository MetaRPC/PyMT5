## symbol_exist — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du sjekker **om et handelssymbol finnes i terminalen** med den asynkrone lavnivåmetoden `symbol_exist()`.

Metoden brukes til grunnleggende validering av inndata: før abonnement, før handel eller før du laster symbolparametere.

Den svarer bare på ett spørsmål:

> *Kjenner terminalen et symbol med dette navnet?*

---

## Metodesignatur

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og må kalles med `await`
* `symbol` — symbolnavn som streng (f.eks. `"EURUSD"`)
* `deadline` og `cancellation_event` styrer kjøretiden
* Metoden returnerer et objekt med informasjon om symbolet finnes

---

## 🧩 Kodeeksempel — Sjekk av flere symboler

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'finnes' if exists else 'ikke funnet'}")

    return results
```

I dette eksempelet brukes `symbol_exist()` til å sjekke en liste med symboler etter hverandre.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Gå gjennom listen med symboler

```python
for symbol in symbols:
```

Funksjonen går gjennom en liste med strenger, der hver streng er navnet på et handelssymbol.

Sjekkene utføres **etter hverandre**, for hvert symbol for seg.

---

### 2️⃣ Sjekke om symbolet finnes

```python
data = await account.symbol_exist(symbol=symbol)
```

I dette steget utføres ett asynkront kall.

* Symbolnavnet sendes til metoden
* Terminalen sjekker om et slikt symbol er kjent
* Resultatet returneres som et svarobjekt

Metoden kaster ikke en feil hvis symbolet ikke finnes — denne informasjonen returneres i svardataene.

---

### 3️⃣ Hente ut sjekkresultatet

```python
results[symbol] = data.exists
```

Svarobjektet inneholder feltet `exists`.

* `True` — symbolet finnes
* `False` — symbolet ble ikke funnet

Bare dette faktumet lagres i ordboken, uten ekstra symbolinformasjon.

---

### 4️⃣ Behandle resultatene

```python
for symbol, exists in results.items():
```

Når alle sjekkene er ferdige, behandles resultatene for seg.

Dette gjør det mulig å:

* Først samle inn data
* Deretter ta beslutninger eller vise informasjon

---

### 5️⃣ Vise informasjon

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'finnes' if exists else 'ikke funnet'}")
```

Her brukes vanlig applikasjonslogikk:

* En lesbar status dannes
* Symbolnavn og sjekkresultat vises

Denne koden påvirker ikke selve sjekken — den er bare for bekvemmelighet.

---

## Oppsummering

I dette eksempelet brukes `symbol_exist()` som en enkel måte å bekrefte at symbolnavnene er riktige.

Metoden kalles for hvert symbol for seg, returnerer informasjon om symbolet finnes, og all logikk for å behandle resultatet blir på siden til den kallende koden.
