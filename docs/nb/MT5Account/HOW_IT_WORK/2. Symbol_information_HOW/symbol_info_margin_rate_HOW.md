## symbol_info_margin_rate — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du henter **margin-krav for et handelssymbol** avhengig av handelsretning med den asynkrone lavnivåmetoden `symbol_info_margin_rate()`.

I motsetning til symbolparametere som ikke avhenger av retning (digits, spread, swap osv.), kan margin-kravene **være ulike for BUY og SELL**.

Metoden brukes når du trenger å forstå:

* Hvor mye margin som kreves for å åpne en posisjon
* Om vilkårene er like for kjøp og salg
* Hvordan kontotype eller instrument påvirker marginberegningen

---

## Metodesignatur

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og må kalles med `await`
* `symbol` — navn på handelssymbolet (f.eks. `"XAUUSD"`)
* `order_type` angir handelsretning (`BUY`, `SELL` osv.)
* `deadline` og `cancellation_event` styrer kjøretiden
* Metoden returnerer et objekt med margin-koeffisienter

---

## 🧩 Kodeeksempel — Sammenligne margin for BUY og SELL

```python
# Hent BUY-marginrater
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Hent SELL-marginrater
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD-marginrater:")
print(f"  BUY  - Innledende: {buy_rates.initial_margin_rate}, Vedlikehold: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Innledende: {sell_rates.initial_margin_rate}, Vedlikehold: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Samme marginrater for begge retninger (hedge-konto)")
else:
    print("  Ulike marginrater (sjekk kontotype)")
```

I dette eksempelet kalles metoden to ganger for samme symbol, men med ulike handelsretninger.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Be om marginparametere for BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

I dette steget:

* utføres ett asynkront kall
* symbolnavnet og ordretypen BUY sendes til terminalen
* returneres et objekt med marginparametere for kjøp

Det returnerte objektet inneholder koeffisientene som terminalen bruker når den beregner margin for en BUY-posisjon.

---

### 2️⃣ Be om marginparametere for SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Metoden kalles på nytt:

* Samme symbol
* Samme metode
* Annen handelsretning

Resultatet er et andre objekt med marginparametere — nå for en SELL-posisjon.

Hvert kall:

* er uavhengig
* utføres med en egen forespørsel
* returnerer data bare for den angitte retningen

---

### 3️⃣ Arbeide med de hentede dataene

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Begge objektene (`buy_rates` og `sell_rates`) inneholder de samme feltene:

* `initial_margin_rate` — koeffisient for innledende margin
* `maintenance_margin_rate` — koeffisient for vedlikeholdsmargin

Dette er tallverdier som kan:

* sammenlignes
* logges
* brukes i egne beregninger

---

### 4️⃣ Sammenligne margin-krav

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Applikasjonslogikken starter.

I eksempelet sammenlignes **innledende margin** for BUY og SELL:

* Hvis verdiene er like — er marginvilkårene symmetriske
* Hvis de er ulike — avhenger kravene av handelsretning

Denne sammenligningen er ikke en del av API-et — det er en beslutning i brukerkoden.

---

### 5️⃣ Tolke resultatene

```python
print("  Samme marginrater for begge retninger (hedge-konto)")
```

Når verdiene stemmer, kan du vanligvis konkludere med at:

* Kontoen kjører i hedge-modus
* Margin-kravene er like for BUY og SELL

---

```python
print("  Ulike marginrater (sjekk kontotype)")
```

Hvis verdiene er ulike:

* avhenger margin av posisjonens retning
* kan dette henge sammen med kontotype eller instrument

Koden gjør ingen antakelser, den registrerer bare at det er en forskjell.

---

## Oppsummering

I dette eksempelet brukes `symbol_info_margin_rate()` til å hente og sammenligne margin-krav for ett symbol på tvers av ulike handelsretninger.

Metoden returnerer margin-koeffisienter for det angitte symbolet og ordretypen, og all analyse- og tolkningslogikk blir på siden til den kallende koden.
