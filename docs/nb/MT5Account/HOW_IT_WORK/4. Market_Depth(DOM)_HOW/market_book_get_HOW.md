## market_book_get — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `market_book_get()` til å hente **gjeldende øyeblikksbilde av Depth of Market (DOM)** og utføre **egne likviditetsberegninger** for BUY- og SELL-sidene.

I dette scenarioet brukes DOM som kilde til øyeblikkelig markedstilstand, mens all analyse og tolkning skjer på klientsiden.

---

## Metodesignatur

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* metoden er asynkron og kalles med `await`
* returnerer **gjeldende DOM-øyeblikksbilde**, ikke en strøm av oppdateringer
* aggregerer eller analyserer ikke data
* forutsetter at DOM-abonnementet allerede er åpent

---

## 🧩 Kodeeksempel — Beregne total likviditet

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

        # 1. Åpne DOM
        await account.market_book_add(symbol)

        # 2. Hent gjeldende DOM-øyeblikksbilde
        dom_data = await account.market_book_get(symbol)

        # 3. Beregn totalt volum per side
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Totalt antall DOM-nivåer: {len(dom_data.mql_book_infos)}")
        print(f"  Volum på BUY-siden: {buy_volume:.2f} lot")
        print(f"  Volum på SELL-siden: {sell_volume:.2f} lot")
        print(f"  Totalt volum: {total_volume:.2f} lot")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Sterk likviditet på BUY-siden")
            elif sell_percent > 60:
                print("  [SIGNAL] Sterk likviditet på SELL-siden")
            else:
                print("  [SIGNAL] Balansert likviditet")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Dette eksempelet viser en komplett likviditetsberegning på brukernivå basert på DOM-data.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Åpne DOM

```python
await account.market_book_add(symbol)
```

I dette steget:

* terminalen begynner å vedlikeholde ordreboken for symbolet
* uten dette kallet kan `market_book_get` returnere tomme data

---

### 2️⃣ Hente DOM-øyeblikksbilde

```python
dom_data = await account.market_book_get(symbol)
```

Metoden returnerer:

* en liste med ordrenivåer `mql_book_infos`
* hvert element representerer ett nivå i ordreboken

Dette er **et øyeblikksbilde**, ikke en strøm.

---

### 3️⃣ Dele ordre etter sider

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Ordretypen bestemmer markedssiden:

* SELL — likviditetstilbud
* BUY — likviditetsetterspørsel

Tolkning av typen utføres av brukeren.

---

### 4️⃣ Aggregere volum

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

I dette steget:

* volum summeres per side
* API-et utfører ikke aggregering

---

### 5️⃣ Analyse på brukernivå

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Terskelverdier:

* velges av brukeren
* har ikke faste verdier i API-et

---

## Rollen til lavnivåmetoden

Tydelig ansvarsgrense:

**`market_book_get()`**:

* returnerer gjeldende tilstand for ordreboken
* lagrer ikke historikk
* beregner ikke likviditet
* genererer ikke signaler

**Brukerkode**:

* aggregerer volum
* beregner prosenter
* tolker balansen mellom tilbud og etterspørsel

---

## Oppsummering

Dette eksempelet viser mønsteret for DOM-analyse:

> **hent øyeblikksbilde av ordreboken → aggreger nivåer → vurder likviditet → trekk konklusjoner**

Metoden `market_book_get()` gir rå DOM-data, mens all analyse og alle signaler dannes fullt ut på brukersiden.
