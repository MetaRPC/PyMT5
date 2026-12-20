## market_book_get — Sådan virker det

---

## 📌 Overblik

Dette eksempel viser, hvordan man bruger den lav-niveau asynkrone metode `market_book_get()` til at hente **det aktuelle Depth of Market (DOM)-snapshot** og udføre **tilpassede likviditetsberegninger** opdelt på BUY- og SELL-siden.

I dette scenarie bruges DOM som en kilde til markedets øjeblikkelige tilstand, mens al analyse og fortolkning udføres på klientsiden.

---

## Metodesignatur

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige punkter:

* metoden er asynkron og kaldes med `await`
* returnerer **det aktuelle DOM-snapshot**, ikke en stream af opdateringer
* aggregerer eller analyserer ikke data
* forudsætter, at DOM-abonnementet allerede er åbent

---

## 🧩 Kodeeksempel — Beregning af samlet likviditet

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. Åbn DOM
        await account.market_book_add(symbol)

        # 2. Hent aktuelt DOM-snapshot
        dom_data = await account.market_book_get(symbol)

        # 3. Beregn samlet volume pr. side
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM-niveauer i alt: {len(dom_data.mql_book_infos)}")
        print(f"  BUY-side volume: {buy_volume:.2f} lots")
        print(f"  SELL-side volume: {sell_volume:.2f} lots")
        print(f"  Samlet volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Stærk likviditet på BUY-siden")
            elif sell_percent > 60:
                print("  [SIGNAL] Stærk likviditet på SELL-siden")
            else:
                print("  [SIGNAL] Balanceret likviditet")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Dette eksempel demonstrerer en komplet likviditetsberegning på brugerniveau baseret på DOM-data.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Åbning af DOM

```python
await account.market_book_add(symbol)
```

I dette trin:

* begynder terminalen at vedligeholde order book'en for symbolet
* uden dette kald kan `market_book_get` returnere tomme data

---

### 2️⃣ Hentning af DOM-snapshot

```python
dom_data = await account.market_book_get(symbol)
```

Metoden returnerer:

* en liste over order-niveauer `mql_book_infos`
* hvert element repræsenterer ét niveau i order book'en

Dette er **et øjeblikkeligt snapshot**, ikke en stream.

---

### 3️⃣ Opdeling af orders på sider

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Order-typen bestemmer markedssiden:

* SELL — likviditetstilbud
* BUY — likviditetsefterspørgsel

Fortolkningen af typen udføres af brugeren.

---

### 4️⃣ Aggregering af volume

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

I dette trin:

* summeres volumener pr. side
* API'et udfører ingen aggregering

---

### 5️⃣ Analyse på brugerniveau

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Tærskelværdier:

* vælges af brugeren
* har ingen faste værdier i API'et

---

## Lav-niveau-metodens rolle

Klar ansvarsgrænse:

**`market_book_get()`**:

* returnerer order book'ens aktuelle tilstand
* gemmer ingen historik
* beregner ikke likviditet
* genererer ingen signaler

**Brugerkode**:

* aggregerer volumener
* beregner procentdele
* fortolker balancen mellem udbud og efterspørgsel

---

## Opsummering

Dette eksempel illustrerer mønsteret for DOM-analyse:

> **hent order book-snapshot → aggregér niveauer → vurdér likviditet → drag konklusioner**

Metoden `market_book_get()` leverer rå DOM-data, mens al analyse og alle signaler fuldt ud formes på brugersiden.
