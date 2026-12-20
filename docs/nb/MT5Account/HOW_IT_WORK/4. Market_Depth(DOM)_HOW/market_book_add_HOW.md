## market_book_add / market_book_get / market_book_release — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser **hele livssyklusen for arbeid med Depth of Market (DOM)**:

1. abonnere på DOM for et symbol
2. hente gjeldende tilstand for ordreboken periodisk
3. vise ordrenivåer
4. lukke abonnementet på riktig måte

Her brukes DOM som **en levende markedstilstand** som oppdateres over tid, mens lavnivåmetodene fungerer som datakilder og styringsoperasjoner.

---

## Metoder som brukes

Dette eksempelet bruker tre lavnivåmetoder:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Rollene deres:

* `market_book_add` — åpner DOM og registrerer abonnementet
* `market_book_get` — returnerer gjeldende øyeblikksbilde av ordreboken
* `market_book_release` — lukker DOM og frigjør ressurser

---

## 🧩 Kodeeksempel — Abonnere på og overvåke DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Abonner på og overvåk DOM i angitt varighet"""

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
        # 1. Abonner på DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Kunne ikke abonnere på {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Overvåker {symbol} DOM i {duration} sekunder\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Les DOM-øyeblikksbilde periodisk
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # tøm skjermen

            print(f"=== {symbol} Markedsdybde ===")
            print(f"Totalt antall nivåer: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Pris':<15} {'Volum':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Avslutt abonnement på DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Stoppet overvåking av {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Abonnere på DOM

```python
result = await account.market_book_add(symbol)
```

I dette steget:

* terminalen åpner ordreboken for symbolet
* serveren begynner å vedlikeholde DOM-tilstanden
* et flagg for om operasjonen lyktes returneres

Uten dette steget vil `market_book_get` ikke virke.

---

### 2️⃣ Overvåkingssløyfe

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Sløyfen:

* kjører i den angitte tiden
* ber jevnlig om gjeldende DOM-tilstand
* lagrer ikke historikk — bare det gjeldende øyeblikksbildet

---

### 3️⃣ Hente gjeldende tilstand for ordreboken

```python
dom_data = await account.market_book_get(symbol)
```

Metoden returnerer:

* en liste med ordrenivåer
* hvert nivå inneholder pris, volum og type

Dette er **et øyeblikksbilde av markedstilstanden i det aktuelle øyeblikket**.

---

### 4️⃣ Vise nivåer

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Brukerkode:

* velger hvor mange nivåer som skal vises
* tolker ordretypen (BUY / SELL)
* formaterer utskriften

API-et deltar ikke i visualiseringen.

---

### 5️⃣ Lukke abonnementet

```python
await account.market_book_release(symbol)
```

Viktig:

* DOM må lukkes eksplisitt
* dette frigjør ressurser på serveren og i terminalen
* uten dette forblir abonnementet aktivt

---

## Rollen til lavnivåmetodene

Tydelig ansvarsgrense:

**`market_book_add`**:

* åpner DOM
* registrerer abonnementet

**`market_book_get`**:

* returnerer gjeldende øyeblikksbilde av ordreboken
* strømmer ikke data

**`market_book_release`**:

* lukker DOM
* frigjør ressurser

**Brukerkode**:

* bestemmer hvor ofte det skal spørres
* formaterer data
* bestemmer hvor lenge markedet skal overvåkes

---

## Oppsummering

Dette eksempelet viser standardmønsteret for DOM:

> **abonner → hent tilstand jevnlig → behandle → avslutt abonnementet på riktig måte**

Lavnivåmetodene styrer tilgangen til DOM, mens all overvåkings- og databrukslogikk blir på brukersiden.
