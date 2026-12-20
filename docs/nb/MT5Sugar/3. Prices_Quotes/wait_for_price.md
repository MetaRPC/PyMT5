# Vent på prisoppdatering (`wait_for_price`)

> **Sugar-metode:** venter på en gyldig prisoppdatering, med tidsavbrudd du kan sette.

**API-informasjon:**

* **Metode:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Returverdi:** `PriceInfo`-dataklasse når prisen er mottatt
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `Optional[str]` | Nei | `None` | Symbolnavn (bruker standard hvis ikke angitt) |
| `timeout` | `float` | Nei | `5.0` | Lengste ventetid i sekunder |

---

## Returverdi

| Felt | Type | Beskrivelse |
|------|------|-------------|
| `symbol` | `str` | Symbolnavn |
| `bid` | `float` | Gjeldende BID-pris (salgspris) |
| `ask` | `float` | Gjeldende ASK-pris (kjøpspris) |
| `spread` | `float` | Gjeldende spread (ask − bid) |
| `time` | `datetime` | Tidsstempel for prisen |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Prøver å hente prisen innen tidsavbruddet
- Bruker asyncio.timeout for en tidsbegrenset operasjon
- Kaster TimeoutError hvis ingen pris kommer i tide
- Returnerer PriceInfo ved suksess

**Viktig oppførsel:**

- Kaster `ValueError` hvis ingen symbol er angitt og ingen standard er satt
- Kaster `TimeoutError` hvis tidsavbruddet går ut før prisen er mottatt
- Standard tidsavbrudd er 5 sekunder
- Kaller `get_price_info()` internt

---

## ⚡ Under panseret

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar pakker get_price_info() inn i en asyncio.timeout-kontekst
2. Hvis prisen kommer innen tidsavbruddet, returneres PriceInfo
3. Hvis tidsavbruddet går ut, kastes TimeoutError med en beskrivende melding
4. Tidsavbruddet hindrer at kallet henger på ubestemt tid

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Internt kall til get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Når du bruker den

**Bruk `wait_for_price()` når:**

- du starter opp og må sikre at tilkoblingen til markedet virker
- du skal sjekke at symbolet har live-kurser
- du trenger en pris med garantert tidsavbrudd
- du bygger robuste oppstartssekvenser

**Ikke bruk den når:**

- du vet at markedet er åpent (bruk `get_price_info()`)
- du trenger strømmende oppdateringer (bruk strømming av posisjonsgevinst)
- tidsavbruddet ikke er viktig (bruk `get_price_info()`)

---

## 🔗 Eksempler

### Eksempel 1: trygg oppstart av tilkoblingen

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Vent opptil 10 sekunder på en gyldig pris
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Tilkoblingen er bekreftet! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Klarte ikke å hente prisen: {e}")
        await sugar.disconnect()
        return

    # Fortsett med handelslogikken
    await sugar.disconnect()
```

### Eksempel 2: validering av flere symboler

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Ingen kurser tilgjengelig")

    await sugar.disconnect()
```

### Eksempel 3: nytt forsøk med eksponentiell backoff

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Lyktes på forsøk {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Forsøk {attempt + 1} feilet, prøver igjen...")
            timeout *= 2  # Eksponentiell backoff

            if attempt == max_attempts - 1:
                print("Alle forsøk feilet")

    await sugar.disconnect()
```

---

## Vanlige feil

**Feil 1: for kort tidsavbrudd**
```python
# FEIL: tidsavbruddet er for kort for trege tilkoblinger
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Feiler selv med gyldig tilkobling
    pass
```

**Løsning:** bruk et rimelig tidsavbrudd (5–10 sekunder)
```python
# Gi nok tid til nettverk og terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**Feil 2: brukes når markedet er stengt**
```python
# Markedet er stengt, så det blir alltid tidsavbrudd
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Forventet i helger og på helligdager
    pass
```

**Løsning:** sjekk åpningstidene først, eller håndter tidsavbrudd kontrollert
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Markedet kan være stengt, eller symbolet er ikke tilgjengelig")
```

**Feil 3: TimeoutError håndteres ikke**
```python
# FEIL: ubehandlet unntak krasjer programmet
price = await sugar.wait_for_price(timeout=3.0)  # Kan kaste!
```

**Løsning:** pakk alltid inn i try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Håndter tidsavbruddet kontrollert
    logger.error(f"Tidsavbrudd på pris: {e}")
```

---

## Tips

**Tips 1: bekreft tilkoblingen etter at du har koblet til**
```python
await sugar.quick_connect("YourBroker-Demo")

# Sørg for at tilkoblingen virker fullt ut
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Tilkoblingen er klar")
except TimeoutError:
    print("Tilkoblingen er oppe, men det kommer ingen markedsdata")
```

**Tips 2: bruk den til å se om markedet er åpent**
```python
# Rask sjekk av om markedet er tilgjengelig
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Markedet er {'åpent' if market_open else 'stengt'}")
```

**Tips 3: kombiner med symbolvalg**
```python
# Sørg for at symbolet er valgt og har kurser
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Vent på pris for å bekrefte at valget virket
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} er valgt og mottar kurser")
except TimeoutError:
    print(f"Valget av {symbol} feilet, eller det finnes ingen kurser")
```

---

## 📚 Se også

- [get_price_info](get_price_info.md) — hent pris uten tidsavbrudd
- [get_bid](get_bid.md) — hent bare BID-pris
- [get_ask](get_ask.md) — hent bare ASK-pris
- [get_spread](get_spread.md) — hent bare spread
