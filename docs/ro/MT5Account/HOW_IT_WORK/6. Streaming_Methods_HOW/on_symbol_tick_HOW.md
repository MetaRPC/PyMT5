## on_symbol_tick — Cum funcționează

---

## 📌 Prezentare generală

`on_symbol_tick()` este o metodă de streaming de nivel jos care furnizează **tickuri în timp real** pentru unul sau mai multe simboluri.

Fluxul furnizează cotațiile Bid și Ask. Aplicația păstrează datele necesare și calculează indicatorii pe baza lor.

În acest exemplu, fluxul este folosit pentru a **calcula statistici despre spreadul Bid–Ask** pe o perioadă fixă.

---

## Semnătura metodei

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Caracteristici:

* fluxul este asincron și se parcurge cu `async for`
* transmite actualizări ale cotațiilor la nivel de tick
* rulează fără o durată prestabilită
* aplicația stabilește când oprește abonamentul

---

## 🧩 Exemplu de cod — Statistici privind spreadul Bid–Ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Statistici privind spreadul ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Tickuri primite: {len(values)}")
            print(f"  Spread mediu: {avg_spread * 10000:.1f} pips")
            print(f"  Spread minim: {min(values) * 10000:.1f} pips")
            print(f"  Spread maxim: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Pregătirea structurii de date

```python
spreads = defaultdict(list)
```

Dicționarul grupează valorile după simbol:

* cheia este numele simbolului
* valoarea este lista spreadurilor înregistrate

Aplicația stochează și agregă datele primite de la `on_symbol_tick()`.

---

### 2️⃣ Gestionarea duratei fluxului

```python
cancel_event = asyncio.Event()
```

Exemplul creează un eveniment pentru a semnala oprirea fluxului.

Aplicația transmite acest eveniment metodei prin parametrul `cancellation_event`.

---

### 3️⃣ Oprirea printr-un temporizator asincron

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Corutina auxiliară:

* rulează în paralel cu prelucrarea tickurilor
* așteaptă intervalul specificat
* setează evenimentul care semnalează oprirea fluxului

---

### 4️⃣ Abonarea la fluxul de tickuri

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

La abonare:

* se deschide fluxul pentru simbolurile specificate
* serverul începe să trimită actualizări de cotație
* fiecare iterație prelucrează un tick

Metoda furnizează o succesiune de actualizări ale cotației.

---

### 5️⃣ Prelucrarea tickurilor în aplicație

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

La fiecare actualizare, codul clientului:

* calculează diferența dintre Ask și Bid
* adaugă valoarea în lista simbolului
* păstrează astfel datele pentru statistici

Datele de intrare sunt cotațiile primite din flux.

---

### 6️⃣ Încheierea fluxului

După setarea evenimentului `cancel_event`:

* se încheie preluarea actualizărilor
* aplicația trece la analiza datelor colectate
* calculează statisticile pentru fiecare simbol

---

### 7️⃣ Calcularea și afișarea statisticilor

```python
print("\n=== Statistici privind spreadul ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Tickuri primite: {len(values)}")
    print(f"  Spread mediu: {avg_spread * 10000:.1f} pips")
    print(f"  Spread minim: {min(values) * 10000:.1f} pips")
    print(f"  Spread maxim: {max(values) * 10000:.1f} pips")
```

După încheierea fluxului, codul lucrează **doar cu datele acumulate**.

Aplicația:

* parcurge simbolurile pentru care a primit tickuri
* analizează valorile spreadului pentru fiecare simbol
* calculează indicatorii agregați

---

#### Numărul de tickuri primite

```python
len(values)
```

Numărul arată:

* câte actualizări a primit aplicația
* cât de frecvente au fost actualizările pe durata măsurării
* activitatea de cotație observată pentru simbol în acel interval

---

#### Spreadul mediu

```python
avg_spread = sum(values) / len(values)
```

Media se calculează **după încheierea fluxului**:

* se adună valorile spreadului înregistrate pentru simbol
* suma se împarte la numărul de tickuri primite
* rezultatul este media valorilor observate

Conversia în pips:

```python
avg_spread * 10000
```

Înmulțirea cu 10.000 se aplică simbolurilor din exemplu, pentru care un pip reprezintă 0,0001.

---

#### Spreadul minim și maxim

```python
min(values)
max(values)
```

Aceste valori permit:

* evaluarea intervalului de variație a spreadului
* identificarea valorilor extreme
* compararea simbolurilor

---

## Rolul metodei și al aplicației

**`on_symbol_tick()`**:

* furnizează actualizări brute ale cotațiilor
* transmite valorile Bid și Ask
* folosește semnalul de anulare transmis de aplicație
* lasă stocarea istoricului în sarcina aplicației

**Codul clientului**:

* gestionează abonamentul
* stabilește durata colectării
* calculează indicatorii
* folosește rezultatele în analize sau strategii

---

## Rezumat

Exemplul parcurge pașii de la abonare la calculul statisticilor:

**abonează-te → primește tickurile → colectează datele → calculează statisticile**

În acest flux:

* `on_symbol_tick()` furnizează cotațiile Bid și Ask
* fiecare mesaj conține o actualizare la nivel de tick
* codul clientului se ocupă de:
  * păstrarea datelor colectate
  * calcularea spreadului, a mediei și a valorilor extreme
  * stabilirea duratei fluxului
  * prelucrarea datelor acumulate

Statisticile se calculează în aplicație pe baza actualizărilor primite.
