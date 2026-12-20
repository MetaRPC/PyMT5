## symbol_select — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `symbol_select()` til å **styre innholdet i Market Watch** — legge til og fjerne symboler.

Eksempelet løser en praktisk oppgave: rydde Market Watch for alle symboler unntatt en forhåndsdefinert liste.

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

Viktige punkter:

* Metoden er asynkron og kalles med `await`
* `symbol` — navn på handelssymbolet
* `select=True` legger symbolet til i Market Watch
* `select=False` fjerner symbolet fra Market Watch
* Metoden returnerer resultatet av operasjonen

---

## 🧩 Kodeeksempel — Opprydding i Market Watch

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

    print(f"Fjernet {len(removed)} symboler fra Market Watch")
    return removed
```

Dette eksempelet viser praktisk bruk av `symbol_select()` for å styre listen over viste symboler.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Hente antall valgte symboler

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

I dette steget:

* forespørres antallet symboler i Market Watch
* denne verdien brukes som grense for gjennomgangen

---

### 2️⃣ Gå gjennom symboler etter indeks

```python
for i in range(total):
```

Koden går etter hverandre gjennom alle symboler som for øyeblikket er lagt til i Market Watch.

---

### 3️⃣ Hente symbolnavnet

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

I dette steget:

* hentes symbolnavnet etter indeks
* navnet brukes til å avgjøre om symbolet skal fjernes

---

### 4️⃣ Fjerne symbolet fra Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Hvis symbolet ikke står i listen `keep_symbols`:

* kalles `symbol_select()` med `select=False`
* sendes en kommando til terminalen om å fjerne symbolet fra Market Watch

---

### 5️⃣ Sjekke resultatet av operasjonen

```python
if data.success:
```

Metoden returnerer et objekt med flagget `success`:

* `True` — operasjonen ble fullført
* `False` — operasjonen ble ikke fullført

Brukerkoden avgjør hvordan resultatet skal tolkes.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`symbol_select()`**:

* legger til eller fjerner et symbol fra Market Watch
* utfører én bestemt operasjon
* returnerer resultatet av operasjonen

**`cleanup_market_watch()`**:

* avgjør hvilke symboler som skal beholdes
* styrer gjennomgangen av listen
* tar beslutning om fjerning
* samler resultatet

---

## Oppsummering

Dette eksempelet illustrerer mønsteret for tilstandsstyring gjennom lavnivå-API:

> **hent gjeldende tilstand → ta beslutning → endre tilstand → sjekk resultatet**

Metoden `symbol_select()` utfører en atomisk operasjon med å legge til eller fjerne et symbol, mens all logikk for å styre Market Watch er implementert i brukerkoden.
