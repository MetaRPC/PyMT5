## market_book_add / market_book_get / market_book_release — Sådan virker det

---

## 📌 Overblik

Dette eksempel viser **hele livscyklussen for arbejdet med Depth of Market (DOM)**:

1. abonnering på DOM for et symbol
2. periodisk hentning af order book'ens aktuelle tilstand
3. visning af order-niveauer
4. korrekt lukning af abonnementet

Her bruges DOM som **en live markedstilstand**, der opdateres over tid, mens lav-niveau-metoderne fungerer som datakilder og styreoperationer.

---

## Anvendte metoder

Dette eksempel bruger tre lav-niveau-metoder:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Deres roller:

* `market_book_add` — åbner DOM og registrerer abonnementet
* `market_book_get` — returnerer et snapshot af order book'en
* `market_book_release` — lukker DOM og frigiver ressourcer

---

## 🧩 Kodeeksempel — Abonnér på og overvåg DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Abonnér på og overvåg DOM i et angivet tidsrum"""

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
        # 1. Abonnér på DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Kunne ikke abonnere på {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Overvåger {symbol} DOM i {duration} sekunder\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Læs DOM-snapshot periodisk
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # ryd skærmen

            print(f"=== {symbol} Markedsdybde ===")
            print(f"Antal niveauer i alt: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Afmeld abonnement på DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Stoppede overvågningen af {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Abonnering på DOM

```python
result = await account.market_book_add(symbol)
```

I dette trin:

* åbner terminalen order book'en for symbolet
* serveren begynder at vedligeholde DOM-tilstanden
* et flag for operationens succes returneres

Uden dette trin vil `market_book_get` ikke fungere.

---

### 2️⃣ Overvågningsløkke

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Løkken:

* kører i det angivne tidsrum
* anmoder jævnligt om DOM'ens aktuelle tilstand
* gemmer ingen historik — kun det aktuelle snapshot

---

### 3️⃣ Hentning af order book'ens aktuelle tilstand

```python
dom_data = await account.market_book_get(symbol)
```

Metoden returnerer:

* en liste over order-niveauer
* hvert niveau indeholder price, volume og type

Dette er **et snapshot af markedstilstanden på det aktuelle tidspunkt**.

---

### 4️⃣ Visning af niveauer

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Brugerkoden:

* vælger, hvor mange niveauer der skal vises
* fortolker order-typen (BUY / SELL)
* formaterer outputtet

API'et deltager ikke i visualiseringen.

---

### 5️⃣ Lukning af abonnementet

```python
await account.market_book_release(symbol)
```

Vigtigt:

* DOM skal lukkes eksplicit
* dette frigiver ressourcer på serveren og terminalen
* uden dette forbliver abonnementet aktivt

---

## Lav-niveau-metodernes rolle

Klar ansvarsgrænse:

**`market_book_add`**:

* åbner DOM
* registrerer abonnementet

**`market_book_get`**:

* returnerer et snapshot af order book'en
* streamer ikke data

**`market_book_release`**:

* lukker DOM
* frigiver ressourcer

**Brugerkode**:

* bestemmer polling-frekvensen
* formaterer data
* beslutter, hvor længe markedet skal overvåges

---

## Opsummering

Dette eksempel illustrerer standard-DOM-mønsteret:

> **abonnér → hent tilstand jævnligt → behandl → afmeld korrekt**

Lav-niveau-metoderne styrer adgangen til DOM, mens al overvågnings- og dataanvendelseslogik forbliver på brugerens side.
