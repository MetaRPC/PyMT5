## symbol_exist — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan man kontrollerer, **om et handelssymbol findes i terminalen**, ved hjælp af den lav-niveau asynkrone metode `symbol_exist()`.

Metoden bruges til grundlæggende validering af inputdata: før abonnement, før handel eller før indlæsning af symbolparametre.

Den besvarer kun ét spørgsmål:

> *Er et symbol med dette navn kendt af terminalen?*

---

## Metodesignatur

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Nøglepunkter:

* Metoden er asynkron og skal kaldes med `await`
* `symbol` — symbolnavn som en streng (f.eks. `"EURUSD"`)
* `deadline` og `cancellation_event` styrer udførelsestiden
* Metoden returnerer et objekt med information om, hvorvidt symbolet findes

---

## 🧩 Kodeeksempel — kontrol af flere symboler

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'findes' if exists else 'ikke fundet'}")

    return results
```

I dette eksempel bruges `symbol_exist()` til at kontrollere en liste af symboler sekventielt.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Gennemløb af symbollisten

```python
for symbol in symbols:
```

Funktionen gennemløber en liste af strenge, hvor hver streng er navnet på et handelssymbol.

Kontrollerne udføres **sekventielt**, for hvert symbol separat.

---

### 2️⃣ Kontrol af, om symbolet findes

```python
data = await account.symbol_exist(symbol=symbol)
```

På dette trin udføres ét asynkront kald.

* Symbolnavnet sendes til metoden
* Terminalen kontrollerer, om et sådant symbol er kendt
* Resultatet returneres som et svar-objekt

Metoden kaster ikke en fejl, hvis symbolet ikke findes — denne information returneres i svar-dataene.

---

### 3️⃣ Udtrækning af kontrolresultatet

```python
results[symbol] = data.exists
```

Svar-objektet indeholder feltet `exists`.

* `True` — symbolet findes
* `False` — symbolet blev ikke fundet

Kun denne kendsgerning gemmes i dictionaryen, uden yderligere symbolinformation.

---

### 4️⃣ Behandling af resultaterne

```python
for symbol, exists in results.items():
```

Når alle kontroller er gennemført, behandles resultaterne separat.

Dette gør det muligt at:

* Først indsamle data
* Derefter træffe beslutninger eller vise information

---

### 5️⃣ Visning af information

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'findes' if exists else 'ikke fundet'}")
```

Her bruges almindelig applikationslogik:

* En menneskelæsbar status dannes
* Symbolnavn og kontrolresultat vises

Denne kode påvirker ikke selve kontrollen — den er kun for bekvemmelighedens skyld.

---

## Opsummering

I dette eksempel bruges `symbol_exist()` som en enkel måde at verificere, at symbolnavne er korrekte.

Metoden kaldes for hvert symbol separat, returnerer information om, hvorvidt det findes, og al logik til behandling af resultatet forbliver på den kaldende kodes side.
