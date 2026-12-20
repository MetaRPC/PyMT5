## symbol_exist — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du kontrollerar **om en trading-symbol finns i terminalen** med den asynkrona lågnivåmetoden `symbol_exist()`.

Metoden används för grundläggande validering av indata: före prenumeration, före handel eller innan symbolparametrar läses in.

Den besvarar bara en fråga:

> *Är en symbol med detta namn känd för terminalen?*

---

## Metodsignatur

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och måste anropas med `await`
* `symbol` — symbolnamn som en sträng (t.ex. `"EURUSD"`)
* `deadline` och `cancellation_event` styr exekveringstiden
* Metoden returnerar ett objekt med information om symbolens existens

---

## 🧩 Kodexempel — Kontrollera flera symboler

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'finns' if exists else 'hittades inte'}")

    return results
```

I detta exempel används `symbol_exist()` för att sekventiellt kontrollera en lista med symboler.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Iterera genom symbollistan

```python
for symbol in symbols:
```

Funktionen itererar genom en lista med strängar, där varje sträng är namnet på en trading-symbol.

Kontrollerna utförs **sekventiellt**, för varje symbol separat.

---

### 2️⃣ Kontrollera symbolens existens

```python
data = await account.symbol_exist(symbol=symbol)
```

I detta steg utförs ett asynkront anrop.

* Symbolnamnet skickas till metoden
* Terminalen kontrollerar om en sådan symbol är känd
* Resultatet returneras som ett svarsobjekt

Metoden kastar inte ett error om symbolen inte hittas — den informationen returneras i svarsdatan.

---

### 3️⃣ Extrahera kontrollresultatet

```python
results[symbol] = data.exists
```

Svarsobjektet innehåller fältet `exists`.

* `True` — symbolen finns
* `False` — symbolen hittades inte

Endast detta faktum sparas i dictionaryt, utan ytterligare symbolinformation.

---

### 4️⃣ Behandla resultaten

```python
for symbol, exists in results.items():
```

När alla kontroller har slutförts behandlas resultaten separat.

Detta gör det möjligt att:

* Först samla in data
* Sedan fatta beslut eller visa information

---

### 5️⃣ Visa information

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'finns' if exists else 'hittades inte'}")
```

Här används vanlig applikationslogik:

* En läsbar status skapas
* Symbolnamn och kontrollresultat visas

Denna kod påverkar inte själva kontrollen — den är bara för bekvämlighet.

---

## Sammanfattning

I detta exempel används `symbol_exist()` som ett enkelt sätt att verifiera att symbolnamnen är korrekta.

Metoden anropas för varje symbol separat, returnerar information om dess existens, och all logik för att behandla resultatet ligger kvar på den anropande kodens sida.
