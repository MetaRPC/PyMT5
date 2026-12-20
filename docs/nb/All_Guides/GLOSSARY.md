# Ordliste

> Prosjektspesifikke ord og begreper. Denne ordlisten dekker PyMT5-arkitektur, komponenter og terminologi for handelsautomatisering som brukes i hele kodebasen.

---

## 🏗️ Arkitekturord

### Tre-lagsarkitektur

Kjernemønsteret i PyMT5, med tre abstraksjonsnivåer:

- **Lag 1 (MT5Account):** Lavnivå gRPC-kommunikasjon med MT5-terminalen
- **Lag 2 (MT5Service):** Wrapper-metoder med dataclasses og Python-typer
- **Lag 3 (MT5Sugar):** Hjelpemetoder på høyt nivå med ferdige mønstre

---

### MT5Account

**🔹 Lag 1 – lavnivå-API**

Grunnlaget som gir direkte tilgang til MT5-terminalen via gRPC-protokollen.

**Viktige kjennetegn:**

- Rå gRPC-kall til MT5-terminalen
- Innebygd tilkoblingsrobusthet med automatisk ny tilkobling
- Arbeider med protobuf Request/Response-objekter
- Full kontroll, høyest kompleksitet
- **43 async-metoder**, som dekker alle MT5-operasjoner
- Returnerer protobuf Data-objekter
- Automatisk ny tilkobling med eksponentiell backoff
- Øktstyring med UUID-sporing

**Når du bør bruke det:** Viderekomne som trenger finmasket kontroll, egne integrasjoner eller å bygge egne wrappere.

**Plassering:** `package/MetaRpcMT5/mt5_account.py` (~1900 linjer) — klassen som eksporteres av `MetaRpcMT5`

**Dokumentasjon:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Lag 2 – wrapper-API**

Mellomlaget som gir forenklede metodesignaturer uten proto-kompleksitet.

**Viktige kjennetegn:**

- Returnerer rene Python-typer (float, int, str, datetime)
- Pakker automatisk ut protobuf `.data`-wrappere
- Konverterer Timestamp til datetime-objekter
- Typekonvertering (proto til Python-primitiver/dataclasses)
- Forenklede metodenavn
- Ingen automatisk normalisering (du styrer presisjonen)
- **37 metoder** for vanlige scenarier
- Hovedformål: Arkitektonisk mellomvarelag for MT5Sugar

**Verdifordeling:**

- ✅ **11 metoder med HØY/SVÆRT HØY verdi** – samler flere RPC-kall, kompleks protobuf-utpakking, datetime-konverteringer

- ⚪ **25 metoder med INGEN/LAV verdi** – direkte gjennomslipp eller enkel uthenting av ett felt

**Når du bør bruke det:** Når du bygger egne strategier som trenger mer kontroll enn Sugar, men mindre kompleksitet enn MT5Account.

**Plassering:** `src/pymt5/mt5_service.py` (1200+ linjer)

**Dokumentasjon:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Lag 3 – hjelpe-API**

API på høyt nivå for vanlige handelsoperasjoner.

**Viktige kjennetegn:**

- Properties for umiddelbar tilgang (`await sugar.balance`)
- Støtte for kontekstbehandler (`async with MT5Sugar(service) as sugar`)
- Enums i stedet for magic-tall (`Period.TODAY`, `OrderType.BUY`)
- Samlede metoder med smarte standardverdier
- Operasjoner på én linje
- Type hints overalt
- Enkleste API, håndterer kanttilfeller
- **Beste startpunkt** for 95 % av brukstilfellene
- **62 metoder + 7 properties = 69 totalt**

**Viktige funksjoner:**

- `buy_market(symbol, volume)` – én linje for å åpne en posisjon
- `calculate_position_size(symbol, risk_percent, sl_pips)` – automatisk volumberegning etter risiko
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` – åpne med SL/TP i pip
- `get_balance()`, `get_equity()` – async-metoder for kontoinformasjon
- `close_all_positions()` – nødutgang

**Når du bør bruke det:** Rask utvikling, prototyping, enkle strategier, raske skript.

**Plassering:** `src/pymt5/mt5_sugar.py` (2100+ linjer)

**Dokumentasjon:** [MT5Sugar-oversikt](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python-spesifikke begreper

### Async/await-mønster
Pythons innebygde modell for asynkron programmering.

**Alle metoder i PyMT5 er async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Opprett og koble til
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Du må bruke 'await' for alle async-operasjoner
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Kjør async-funksjonen
asyncio.run(main())
```

**Hvorfor async?**

- Ikke-blokkerende I/O for gRPC-kall
- Bedre ytelse ved flere operasjoner
- Kan håndtere strømmende data effektivt
- Standard Python-mønster for nettverksoperasjoner

**Dokumentasjon:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Pythons strukturerte databeholdere.

**MT5Service bruker dataclasses for rene datastrukturer:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Kontonummer for innlogging
    balance: float                                  # Kontosaldo
    equity: float                                   # Egenkapital (saldo + flytende P&L)
    user_name: str                                  # Kundens navn
    leverage: int                                   # Kontoens leverage (f.eks. 100)
    trade_mode: Any                                 # Handelsmodus (demo/real/contest)
    company_name: str                               # Brokerens firmanavn
    currency: str                                   # Innskuddsvaluta
    server_time: Optional[datetime]                 # Servertid
    utc_timezone_shift_minutes: int                 # Tidssoneforskyvning mot UTC
    credit: float                                   # Kredittfasilitet
    margin: float                                   # Brukt margin
    free_margin: float                              # Fri margin
    margin_level: float                             # Margin-nivå %
    profit: float                                   # Flytende P&L

# Bruk
summary = await service.get_account_summary()
print(f"Saldo: {summary.balance}")  # Ren attributtilgang
print(f"Tid: {summary.server_time}")  # Allerede et datetime-objekt
```

**Fordeler:**

- Type hints for autofullføring i IDE
- Ren attributtilgang (ingen dict-nøkler)
- Automatisk __repr__ og __eq__
- Uforanderlig med frozen=True

---

### Async-generatorer
Pythons måte å strømme data asynkront på.

**Strømmemetoder returnerer async-generatorer:**
```python
# Strømming returnerer en async-generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Tid: {tick.time}")

    # Du kan avbryte når som helst
    if some_condition:
        break

# Automatisk opprydding når løkken avsluttes
```

**Kritiske regler:**

- Bruk `async for` for å konsumere data
- Generatoren stopper automatisk når du avbryter
- Ingen manuell opprydding nødvendig
- Du kan bruke `async with` for avgrenset strømming

**Eksempel med tidsavbrudd:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Tidsavbrudd under behandling")
```

---

### ➕ Properties
Pythons beregnede attributter som ser ut som enkle felt.

**MT5Sugar bruker properties for umiddelbar tilgang:**

```python
# Properties – ingen parenteser nødvendig!
balance = await sugar.balance       # Ikke sugar.get_balance()
equity = await sugar.equity         # Ikke sugar.get_equity()
margin = await sugar.margin         # Ikke sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Alle er async-properties
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Fordeler:**

- Renere syntaks
- Ser ut som attributtilgang
- Fortsatt async under panseret
- Bedre for raske skript

---

### Kontekstbehandlere
Pythons mønster for automatisk opprydding av ressurser.

**MT5Sugar støtter async with:**
```python
# Opprett hele stakken
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Bruk sugar med kontekstbehandler
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Rydd opp når du er ferdig
await account.disconnect()
```

**Hvorfor kontekstbehandlere?**

- Renere kodestruktur
- Standard Python-mønster
- Avgrenset ressursbruk

**Viktig: Manuell opprydding er påkrevd**

Kall `await account.disconnect()` når du er ferdig. Det lukker den vedvarende gRPC-tilkoblingen (`account.channel`) og frigjør ressurser:

- Lukke den vedvarende gRPC-tilkoblingen
- Frigjøre nettverksressurser
- Hindre tilkoblingslekkasjer
- Unngå DEADLINE_EXCEEDED-feil ved avslutning

Uten `disconnect()` forblir tilkoblingen åpen og kan gi ressurslekkasjer eller feil når programmet avsluttes.

**Anbefalt mønster med riktig opprydding:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Arbeid her
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Rydd alltid opp
```

---

## 📦 Tekniske begreper

### Automatisk normalisering
Automatisk justering av handelsparametere etter brokerens krav.

**Hva som normaliseres:**

- **Volumer:** Avrundet til brokerens volumsteg (f.eks. 0.01 lot)
- **Priser:** Avrundet til symbolets tick-størrelse/sifre (f.eks. 5 desimaler for EURUSD)
- **Stop Loss / Take Profit:** Justert til symbolets presisjon

**Hvor:** MT5-terminalen selv håndterer normaliseringen (både MT5Service og MT5Sugar drar nytte av det)

**Eksempel:**
```python
# Du sender: volume=0.0234
# Terminalen normaliserer til: volume=0.02 (hvis brokerens steg er 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Manuell normalisering ved behov:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Hent volumsteg
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Avrund til steget
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Resultat: 0.02

# Hent symbolets sifre for prisnormalisering
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Avrund prisen til antall sifre
price = 1.09876543
normalized_price = round(price, digits)
# Resultat: 1.09877 (for en broker med 5 sifre)
```

---

### Risikobasert volumberegning

Regn ut posisjonsstørrelse ut fra dollar-risiko i stedet for fast lot-størrelse.

**Formel:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parametere:**

- `risk_amount` – Dollarbeløpet du er villig til å risikere (f.eks. $50)
- `stop_loss_pips` – Avstand til SL i pip (f.eks. 20 pip)
- Resultat: Lot-størrelse som risikerer nøyaktig $50 hvis SL treffer

**Metoder (MT5Sugar):**

```python
# Regn ut volum for gitt risiko
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2 % risiko med 50 pip SL

# Kjøp med risikobasert beregning
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Brukstilfelle:** Konsekvent risikostyring på tvers av alle handler.

---

### Points mot pip
**Point:** Minste prisbevegelse for et symbol (1 tick).

**Pip:** Tradisjonell valutaenhet (0.0001 for de fleste par).

**Sammenheng:**

- **Brokere med 5 sifre:** 1 pip = 10 punkter (EURUSD: 1.10000 til 1.10010 = 1 pip)
- **Brokere med 3 sifre:** 1 pip = 1 point (USDJPY: 110.00 til 110.01 = 1 pip)

**I PyMT5:** Alle API-er bruker **punkter** for konsistens.

**Konvertering:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Hent point-størrelse
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 for en broker med 5 sifre

# Konverter pip til punkter
pips = 20
points = pips * 10  # For par med 5 sifre
```

**Hvorfor punkter?** Universelt på tvers av alle instrumenter (valuta, metaller, indekser, krypto).

---

### Pip-baserte metoder
Hjelpemetoder som arbeider med pip i stedet for punkter, for valutahandlere.

**Metoder (MT5Sugar):**

```python
# Markedsordrer med SL/TP i pip
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Eller bruk aliaset:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Eller bruk aliaset:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Ventende ordrer med SL/TP i pip (krever absolutt pris)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Fordeler:**

- SL/TP angitt i pip (kjent for valutahandlere)
- Automatisk konvertering til priser
- Færre feil enn manuelle beregninger

---

### Trailing Stop

Dynamisk Stop Loss som følger prisen i gevinstretningen.

**Slik virker det:**

1. Posisjonen åpnes med en innledende SL
2. Når gevinsten når terskelen (f.eks. +40 pip)
3. SL flyttes til breakeven eller bedre
4. SL fortsetter å følge prisen med fast avstand
5. Låser inn gevinst når prisen går i din favør

**Implementeringseksempel:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Hent posisjonen for å sjekke gevinst
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollar
    trailing_distance_pips = 20  # 20 pip

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # For 5 sifre

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Flytt SL bare oppover (for BUY-posisjon)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Brukstilfelle:** Låse inn gevinst i trendende markeder.

---

### Hedging
Åpne en motsatt posisjon for å låse inn nåværende gevinst-/tapsnivå.

**Slik virker det:**

1. Hovedposisjon åpen (f.eks. BUY EURUSD 0.1 lot)
2. Prisen går mot deg (−50 pip)
3. Hedge utløses: SELL EURUSD 0.1 lot
4. Nettoposisjon = 0 (tapet er låst på −50 pip)

**Formål:**

- Låse tap i stedet for å lukke ved stop-loss
- Beskytte posisjonen under volatilitet/nyheter
- Vente på en bedre mulighet til å gå ut

**Implementering:**
```python
# Hovedposisjon
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... prisen går mot deg ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Nettoposisjon = 0, tapet er låst
```

**ADVARSEL:** Ikke alle brokere/regelverk tillater hedging. Amerikanske brokere støtter vanligvis ikke hedging.

---

### Ventende ordre
Ordre som utføres automatisk når prisen når et angitt nivå.

**Typer:**

- **BUY LIMIT:** Kjøp til en pris UNDER gjeldende (forvent tilbaketrekk, deretter opp)
- **SELL LIMIT:** Selg til en pris OVER gjeldende (forvent rally, deretter ned)
- **BUY STOP:** Kjøp til en pris OVER gjeldende (utbrudd opp)
- **SELL STOP:** Selg til en pris UNDER gjeldende (utbrudd ned)

**Metoder (MT5Sugar):**

```python
# Buy limit uten SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit med SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop uten SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop med SL/TP (ingen egen metode, bruk sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC- og protokollord

### gRPC

Høyytelses RPC-rammeverk (Remote Procedure Call) som bruker HTTP/2.

**I PyMT5:**

- MT5Account-laget sender gRPC-forespørsler til MT5-terminalen
- Terminalen kjører en gRPC-server (konfigurert via gateway)
- Request/Response-mønster for alle operasjoner
- Async/await for ikke-blokkerende kall

**Oppsett av tilkobling:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Dokumentasjon:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers – Googles språknøytrale format for dataserialisering.

**I PyMT5:**

- Alle MT5Account-metoder bruker protobuf Request/Response
- Generert fra .proto-filer
- Effektiv binær serialisering
- Typesikre meldingsstrukturer

**Eksempel:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account-nivå – pakker allerede ut protobuf-svaret internt
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returnerer: float (f.eks. 10000.0)
# MERK: Metoden henter internt ut res.data.requested_value før den returnerer

# MT5Service-nivå – samme resultat, bare et annet metodenavn
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returnerer: float (f.eks. 10000.0)
```

**Både MT5Account og MT5Service returnerer rene Python-typer (float, int, str), ikke protobuf-objekter.**

---

### ℹ️ Returkoder

Protobuf-returkoder som angir om operasjonen lyktes eller feilet.

**Vanlige koder:**

- **10009** = Suksess (TRADE_RETCODE_DONE)
- **10008** = Ventende ordre lagt inn (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Forespørsel avvist
- **10013** = Ugyldig forespørsel
- **10014** = Ugyldig volum
- **10015** = Ugyldig pris
- **10016** = Ugyldige stops
- **10018** = Markedet er stengt
- **10019** = Ikke nok penger
- **10031** = Ingen tilkobling til handelsserveren

**Sjekk alltid returned_code i handelsoperasjoner.**

**Eksempel:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Handelen lyktes! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Ikke nok penger")
else:
    print(f"Handelen mislyktes: kode {result.returned_code}")
```

**Dokumentasjon:** [Referanse for returkoder](RETURN_CODES_REFERENCE.md)

---

### 📡 Strømmemønster
Sanntidsdatastrømmer med async-generatorer.

**Strømmemetoder:**
```python
# Strøm tick-data
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Automatisk opprydding

# Strøm handelshendelser
async for trade_data in account.on_trade():
    print(f"Type: {trade_data.type}")
    if trade_data.event_data:
        print(f"Nye ordrer: {len(trade_data.event_data.new_orders)}")

# Strøm posisjonsgevinst (poll hvert 500. ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Kritiske regler:**

- Bruk `async for` for å konsumere strømmen
- Avbryt for å stoppe strømmen (automatisk opprydding)
- Ingen manuell opprydding nødvendig
- Du kan bruke asyncio.timeout for tidsgrenser (Python 3.11+)

**Med tidsavbrudd:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # maks 60 sekunder
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 og tidligere – bruk asyncio.wait_for i stedet
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentasjon:** [gRPC-strømstyring](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Handelsord

### Grunnleggende handelsord

Kjernebegreper i handel som hver trader må forstå før arbeid med MT5.

| Ord | Beskrivelse | Eksempel / detaljer |
|------|-------------|-------------------|
| **Bid** | Prisen brokeren **kjøper** til fra deg (du **selger** til Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Prisen brokeren **selger** til deg (du **kjøper** til Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Differansen mellom Ask og Bid (brokerens provisjon) | Ask 1.10002 − Bid 1.10000 = 2 pip spread |
| **Long / Kjøp** | Åpne en BUY-posisjon (gevinst når prisen stiger) | Kjøp EURUSD til 1.10000, lukk til 1.10050 = +50 pip gevinst |
| **Short / Salg** | Åpne en SELL-posisjon (gevinst når prisen faller) | Selg EURUSD til 1.10000, lukk til 1.09950 = +50 pip gevinst |
| **Posisjon** | Åpen handel (BUY eller SELL) som kan gi gevinst eller tap | BUY 0.1 lot EURUSD til 1.10000 (nå i gevinst +$50) |
| **Ordre** | Kommando for å åpne en posisjon | Markedsordre (umiddelbart), ventende ordre (til en bestemt pris) |
| **Markedsordre** | Ordre som utføres umiddelbart til gjeldende pris | BUY EURUSD til gjeldende Ask-pris |
| **Ventende ordre** | Ordre som utløses automatisk når prisen når et nivå | BUY LIMIT til 1.09950 (når prisen faller til det nivået) |
| **Lot / Volum** | Posisjonsstørrelse (1 lot = 100 000 enheter av basisvalutaen) | 0.01 lot = 1 000 enheter (mikro-lot) |
| **Stop Loss (SL)** | Prisnivå for automatisk utgang som begrenser tap | SL på 1.09950 begrenser tapet til 50 pip |
| **Take Profit (TP)** | Prisnivå for automatisk utgang som tar gevinst | TP på 1.10050 låser inn 50 pip gevinst |
| **Pip** | Standard enhet for prisbevegelse (0.0001 for de fleste valutaer) | EURUSD: 1.10000 til 1.10001 = 1 pip |
| **Point** | Minste prisbevegelse (1 tick) | For broker med 5 sifre: 1 pip = 10 punkter |
| **Leverage** | Lånt kapital fra broker (f.eks. 1:100) | Med 1:100 styrer du $100 000 med $1 000 margin |
| **Margin** | Midler som er låst som sikkerhet for åpne posisjoner | Åpne 1 lot EURUSD med 1:100 leverage = $1 000 margin |
| **Fri margin** | Tilgjengelige midler for å åpne nye posisjoner | Saldo $10 000 − Margin $1 000 = Fri margin $9 000 |
| **Saldo** | Kontomidler uten hensyn til åpne posisjoner | Innledende innskudd + gevinst/tap på lukkede handler |
| **Egenkapital** | Nåværende kontoverdi (Saldo +/− flytende gevinst/tap) | Saldo $10 000 + Flytende gevinst $500 = Egenkapital $10 500 |
| **Flytende P/L** | Urealisert gevinst/tap på åpne posisjoner | Posisjonen er nå i +$50 gevinst (ennå ikke lukket) |
| **Margin-nivå** | Forholdet mellom egenkapital og margin (%) | Egenkapital $10 500 / Margin $1 000 = 1050 % |
| **Margin Call** | Advarsel når margin-nivået faller under terskelen | Brokeren advarer ved 100 % margin-nivå |
| **Stop Out** | Tvungen lukking av posisjoner når margin-nivået er kritisk lavt | Brokeren lukker posisjoner ved 50 % margin-nivå |
| **Drawdown** | Fall fra topp i saldo/egenkapital | Topp $11 000 til nåværende $10 000 = $1 000 drawdown (9,09 %) |
| **Slippage** | Differansen mellom forventet og utført pris | Forespurt 1.10000, utført til 1.10003 = 3 pip slippage |

**Kritisk for API-bruk:**

```python
# Hent priser
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Hent kontotilstand
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Åpne posisjoner
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Lukk posisjoner
await sugar.close_position(buy_ticket)

# Endre SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risikobeløp
Dollarbeløpet du er villig til å risikere hvis Stop Loss treffer.

**Eksempel:** $50 risiko per handel betyr at hvis SL treffer, taper du nøyaktig $50.

**Brukes i:**

```python
# Regn ut volum for 2 % risiko med 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Åpne med risikobasert beregning
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Risikér nøyaktig 2 % av saldoen
```

---

### Breakeven
Flytte Stop Loss til inngangsprisen for å fjerne risikoen.

**Eksempel:**

- Inngang: BUY til 1.10000
- Prisen stiger til 1.10050 (+50 pip gevinst)
- Flytt SL fra 1.09950 til 1.10000 (breakeven)
- Nå uten risiko: verste utfall = breakeven

**Implementering:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pip

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid-handel
Strategi som legger flere ventende ordrer med like mellomrom over og under gjeldende pris.

**Slik virker det:**

1. Legg Buy Limit-ordrer under gjeldende pris (f.eks. hver 20. pip)
2. Legg Sell Limit-ordrer over gjeldende pris (f.eks. hver 20. pip)
3. Når prisen svinger, utløses ordrene og lukkes ved TP
4. Fungerer best i sidelengs markeder

**Eksempel:**
```
Pris: 1.10000
Buy Limits:  1.09980 (−20 pip), 1.09960 (−40 pip), 1.09940 (−60 pip)
Sell Limits: 1.10020 (+20 pip), 1.10040 (+40 pip), 1.10060 (+60 pip)
```

**Implementering:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Konverter pip til punkter

    # Buy Limit under Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit over Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**ADVARSEL:** Høy volatilitet kan utløse mange ordrer og øke eksponeringen.

---

### Scalping
Rask handelsstrategi med små gevinster (5–25 pip) og trange stops (10–20 pip).

**Kjennetegn:**

- Svært korte holdetider (sekunder–minutter)
- Høy treffprosent, liten gevinst per handel
- Risiko:gevinst vanligvis 1:1 til 1:2
- Krever lave spreads

**Implementering:**
```python
# Scalp med 10 pip SL, 15 pip TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### Nyhetshandel
Legge ordrer på begge sider av prisen før store nyhetshendelser.

**Slik virker det:**

1. Før nyheten: Legg Buy Stop over + Sell Stop under
2. Nyheten slippes: Prisen bryter i én retning
3. Én ordre utløses, kanseller den andre
4. Fang volatilitetsspiken

**Eksempel:**
```
Gjeldende pris: 1.10000
Buy Stop:  1.10030 (+30 pip)
Sell Stop: 1.09970 (−30 pip)
Nyhet -> Prisen hopper til 1.10050 -> Buy Stop utløses -> Kanseller Sell Stop
```

**Implementering:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pip

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... vent på nyheten ...

# MERK: MT5Sugar har ikke metoden delete_order
# For å kansellere ventende ordrer, bruk metoder på MT5Service- eller MT5Account-nivå
```

**ADVARSEL:** Slippage under nyheter kan utløse begge ordrene.

---

### Volumgrenser
Brokerens begrensninger på posisjonsstørrelse.

**Hent via:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Brukes til:** Volumvalidering.

**Validering:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Avrund til steget
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Konfigurasjonsord

### settings.json

Eksemplene leser konfigurasjonen fra **`examples/0_common/settings.json`** — vanlig JSON som lastes av `load_settings()` i `examples/0_common/demo_helpers.py`. Det finnes ikke noe `.env`- eller miljøvariabellag i dette prosjektet.

**Felt:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Påkrevd** (valideres av `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Valgfritt:** `api_key` — faller tilbake til miljøvariabelen `MRPC_API_KEY`, deretter til `"TRIAL"`.
- `host`, `port` og `test_volume` beholdes som referanse, men leses **ikke** av `load_settings()` / `create_and_connect_mt5()`.

`grpc_server` er MetaRPC-gatewayens adresse; `mt_cluster` er MT5-servernavnet som sendes til `connect_by_server_name()`.

**Bruk:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # leser settings.json
account = await create_and_connect_mt5(config)  # bygger MT5Account, deretter connect_by_server_name(server_name=config["mt_cluster"])
```

**ADVARSEL:** `settings.json` inneholder ekte påloggingsdata — hold den utenfor git (legg den i `.gitignore`).

---

## Ord på tvers av komponenter

### Batch-operasjoner
Utføre en handling på flere posisjoner/ordrer samtidig.

**Metoder (MT5Sugar):**
```python
# Lukk alle posisjoner
count = await sugar.close_all_positions()          # Alle posisjoner
count = await sugar.close_all_positions("EURUSD")  # Bare etter symbol
```

**Merk:** For å slette ventende ordrer, bruk metoder på MT5Service- eller MT5Account-nivå.

**Brukstilfelle:** Nødutganger, opprydding ved øktens slutt, tilbakestilling av strategi.

---

### 📝 Historikkspørringer
Hente tidligere ordrer og posisjoner for analyse.

**Metoder (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent ordrehistorikk
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Hent posisjonshistorikk
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Brukstilfelle:** Ytelsesanalyse, handelslogger, strategivalidering.

---

### Pedagogisk prosjekt

PyMT5-eksempler og hjelpere er pedagogisk materiale og API-demonstrasjoner, IKKE produksjonssystemer for handel.

**Konsekvenser:**

- Studer kode og mønstre (JA)
- Tilpass til dine behov (JA)
- Test på demokontoer (JA)
- Bruk som maler for å bygge dine strategier (JA)
- Ikke bruk som de er med ekte penger (NEI)
- Ikke forvent risikostyring på produksjonsnivå (NEI)
- Ikke forvent skikkelig feilhåndtering for alle kanttilfeller (NEI)

**Husk:** Dette er pedagogiske eksempler, ikke kamptestede produksjonssystemer.

---

## Python-spesifikke mønstre

### Unntakshåndtering
Pythons mekanisme for feilhåndtering ved API-feil.

**Egne unntak:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Tilkoblingen mislyktes: {e}")
except ApiExceptionMT5 as e:
    print(f"API-feil: {e}")
```

**Feil ved handelsoperasjoner:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Posisjon åpnet: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar kaster RuntimeError hvis returned_code != 10009
    print(f"Handelen mislyktes: {e}")
except Exception as e:
    print(f"Uventet feil: {e}")
```

---

### Type hints
Pythons valgfrie statiske typing for bedre IDE-støtte.

**All PyMT5-kode bruker type hints:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Hent kontosaldo."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Åpne BUY-posisjon til markedspris.

    Returnerer:
        int: Ticket-nummer
    """
    pass
```

**Fordeler:**

- Autofullføring i IDE
- Statisk typesjekk (mypy)
- Bedre dokumentasjon
- Fang feil før kjøretid

---

### 🧱 Enums
Pythons oppregningstyper for navngitte konstanter.

**PyMT5 bruker enums i stedet for magic-tall:**
```python
# MT5Sugar-enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf-enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# I stedet for magic-tall
order_type = OrderType.BUY  # Ikke 0
period = Period.TODAY       # Ikke 0

# Symbolegenskaper
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Ikke 1
)

# Kontoegenskaper
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Ikke 0
)
```

**Dokumentasjon:** [Referanse for bruk av enums](ENUMS_USAGE_REFERENCE.md)

---

## Se også

- **[MT5Account – hovedoversikt](../MT5Account/MT5Account.Master.Overview.md)** – Full referanse for lavnivå-API-et
- **[MT5Service – API-oversikt](../MT5Service/MT5Service.Overview.md)** – Wrapper-API på mellomnivå
- **[MT5Sugar – API-referanse](../MT5Sugar/MT5Sugar.Master.Overview.md)** – Sugar-API på høyt nivå
- **[gRPC-strømstyring](GRPC_STREAM_MANAGEMENT.md)** – Guide til strømabonnement
- **[Referanse for returkoder](RETURN_CODES_REFERENCE.md)** – Full referanse for returkoder
- **[Guide til UserCode-sandkassen](USERCODE_SANDBOX_GUIDE.md)** – Hvordan du skriver egen kode
- **[Ditt første prosjekt](Your_First_Project.md)** – Oppsett og hurtigstart
- **[Referanse for bruk av enums](ENUMS_USAGE_REFERENCE.md)** – Alle tilgjengelige enums
- **[Guide til Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)** – Utforsk protobuf-typer

---

"Handle trygt, skriv ren kode, og må async-funksjonene dine alltid await-e med stil."
