## symbol_select — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `symbol_select()` til at **styre indholdet i Market Watch** — tilføje og fjerne symboler.

Eksemplet implementerer en praktisk opgave: at rydde Market Watch for alle symboler undtagen en foruddefineret liste.

---

## Metodesignatur

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige punkter:

* Metoden er asynkron og kaldes med `await`
* `symbol` — navnet på handelssymbolet
* `select=True` tilføjer symbolet til Market Watch
* `select=False` fjerner symbolet fra Market Watch
* Metoden returnerer operationens resultat

---

## 🧩 Kodeeksempel — Oprydning i Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Fjernet: {symbol}")

    print(f"Fjernede {len(removed)} symboler fra Market Watch")
    return removed
```

Dette eksempel demonstrerer praktisk brug af `symbol_select()` til at styre listen over viste symboler.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Hentning af antal valgte symboler

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

På dette trin:

* anmodes der om antallet af symboler i Market Watch
* denne værdi bruges som grænse for gennemløbet

---

### 2️⃣ Gennemløb af symboler efter indeks

```python
for i in range(total):
```

Koden gennemløber sekventielt alle symboler, der aktuelt er tilføjet til Market Watch.

---

### 3️⃣ Hentning af symbolnavn

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

På dette trin:

* hentes symbolnavnet efter indeks
* bruges navnet til at beslutte om fjernelse

---

### 4️⃣ Fjernelse af symbol fra Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Hvis symbolet ikke er på listen `keep_symbols`:

* kaldes `symbol_select()` med `select=False`
* sendes en kommando til terminalen om at fjerne symbolet fra Market Watch

---

### 5️⃣ Kontrol af operationens resultat

```python
if data.success:
```

Metoden returnerer et objekt med et `success`-flag:

* `True` — operationen blev gennemført korrekt
* `False` — operationen blev ikke gennemført

Brugerkoden beslutter, hvordan resultatet skal fortolkes.

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`symbol_select()`**:

* tilføjer eller fjerner et symbol fra Market Watch
* udfører én specifik operation
* returnerer operationens resultat

**`cleanup_market_watch()`**:

* bestemmer, hvilke symboler der skal beholdes
* styrer gennemløb af listen
* beslutter om fjernelse
* aggregerer resultatet

---

## Opsummering

Dette eksempel illustrerer mønsteret for tilstandsstyring gennem lav-niveau API:

> **hent aktuel tilstand → træf beslutning → ændr tilstand → kontrollér resultat**

Metoden `symbol_select()` udfører en atomisk operation med at tilføje eller fjerne et symbol, mens al logik til styring af Market Watch implementeres på brugerkodens side.
