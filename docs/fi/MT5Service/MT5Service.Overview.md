# MT5Service - keskitason API:n yleiskatsaus

---

## ⚠️ Keskeinen ymmärrys

**MT5Service on arkkitehtoninen välikerros** - se sijaitsee MT5Accountin (gRPC protobuf) ja MT5Sugarin (liiketoimintalogiikka) välissä.

### Kolmikerroksinen arkkitehtuuri:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  KORKEA                                      │
│ Liiketoimintalogiikka, valmiit mallit, 1-rivin operaatiot│
└────────────────────┬─────────────────────────────────────┘
                     │  käyttää Servicen metodeja
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  KESKI     ← olet tässä                    │
│ Purkaa protobufin dataluokiksi                           │
│ (osa metodeista tuo arvoa, osa on läpivientiä)           │
└────────────────────┬─────────────────────────────────────┘
                     │  kutsuu Accountin metodeja
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  MATALA                                    │
│ Suorat gRPC-kutsut, palauttaa protobuf Data -objekteja   │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Arvon todellisuustarkistus

**Kaikki MT5Service-metodit eivät tuo samaa arvoa:**

- ✅ **KORKEA/ERITTÄIN KORKEA arvo** - Monimutkainen protobufin purku + muunnos dataluokiksi

- ⚪ **KESKITASON/MATALA arvo** - Yksinkertainen protobuf-kentän poiminta

- ⚪ **EI ARVOA** - Suora läpivienti (`return await account.method()` tai `yield data`)

**Keskeinen oivallus:** MT5Service on olemassa ensisijaisesti **MT5Sugarin arkkitehtonisia tarpeita** varten. Suoraan käyttöön arvioi kunkin metodin todellinen käsittelyarvo.

---

## Pikanavigointi - osioiden yleiskatsaukset

### [1. Tilitiedot](./1.%20Account_Information.md)

**4 metodia** - Tilin saldo/equity/marginaali/vipuvaikutus

- ✅ 1 KORKEA arvo: `get_account_summary()` - yhdistää 5 RPC-kutsua + datetime-muunnos

- ⚪ 3 EI ARVOA: yksinkertaiset läpivientiwrapperit arkkitehtonista johdonmukaisuutta varten

### [2. Symbolitiedot](./2.%20Symbol_Information.md)

**13 metodia** - Symbolin ominaisuudet, noteeraukset, kaupankäyntiehdot

- ✅ 9 metodia tuo arvoa - MT5Account palauttaa protobuf Data -arvoja, jotka on purettava (ERITTÄIN KORKEASTA MATALAAN)
- ⚪ 4 metodia EI ARVOA - suora läpivienti arkkitehtonista johdonmukaisuutta varten

### [3. Positiot ja toimeksiannot](./3.%20Positions_Orders.md)

**5 metodia** - Avoimet positiot, odottavat toimeksiannot, historia

- ✅ 1 KESKITASON arvo: `get_opened_tickets()` - muuntaa protobuf repeated → Python-listoiksi

- ⚪ 1 MATALA arvo: yksinkertainen purku

- ⚪ 3 EI ARVOA: suora läpivienti

### [4. Markkinasyvyys](./4.%20Market_Depth.md)

**3 metodia** - Level II -noteeraukset, tilauskirja (DOM)

- ✅ 1 KORKEA arvo: `get_market_depth()` - muuntaa protobuf repeated → List[BookInfo]

- ⚪ 2 KESKITASON arvo: yksinkertainen bool-purku

### [5. Kaupankäyntioperaatiot](./5.%20Trading_Operations.md)

**6 metodia** - Toimeksiantojen suoritus, marginaalilaskelmat

- ✅ 1 ERITTÄIN KORKEA arvo: `check_order()` - poimii syvälle sisäkkäisen protobuf-rakenteen

- ✅ 2 KORKEA arvo: `place_order()`, `modify_order()` - litistävät 10 kenttää → dataluokaksi

- ⚪ 3 MATALA arvo: yksinkertainen yksittäiskentän poiminta

### [6. Striimausmetodit](./6.%20Streaming_Methods.md)

**5 asynkronista generaattoria** - Reaaliaikaiset tickit, kaupat, voitot

- ✅ 1 KORKEA arvo: `stream_ticks()` - datetime-muunnos + dataluokan luonti

- ⚪ 4 EI ARVOA: suora läpivienti (`yield data`)

---

## Kaikki 36 metodia - ryhmiteltynä arvon mukaan

### ✅ Metodit, joita kannattaa käyttää suoraan

**ERITTÄIN KORKEA arvo** (1 metodi):

- `check_order()` - Poimii syvälle sisäkkäisen `mql_trade_check_result` → OrderCheckResult

**KORKEA arvo** (7 metodia):

- `get_account_summary()` - Yhdistää 5 RPC-kutsua + datetime-muunnos
- `get_symbol_params_many()` - Yhdistää 17 kenttää + purkaa protobuf-listan
- `get_symbol_tick()` - Unix-aikaleima → datetime + purkaa 8 kenttää
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Litistää 10 protobuf-kenttää → OrderResult-dataluokaksi
- `modify_order()` - Litistää 10 protobuf-kenttää → OrderResult-dataluokaksi
- `get_market_depth()` - Muuntaa protobuf repeated → List[BookInfo]-dataluokaksi
- `stream_ticks()` - Muuntaa protobuf Timestamp → datetime + SymbolTick-dataluokaksi

**KESKITASON arvo** (3 metodia):

- `get_symbol_margin_rate()` - Purkaa protobufin + luo dataluokan
- `get_opened_tickets()` - Muuntaa protobuf repeated → Python-listoiksi
- `subscribe_market_depth()` - Purkaa `data.opened_successfully` protobufista
- `unsubscribe_market_depth()` - Purkaa `data.closed_successfully` protobufista

### ⚪ Metodit, joiden arvo on vähäinen tai olematon

**MATALA arvo** (8 metodia) - yksinkertainen yksittäiskentän poiminta:

- `get_symbols_total()` - Purkaa `data.total`
- `get_symbol_double()` - Purkaa `data.value`
- `get_symbol_integer()` - Purkaa `data.value`
- `get_symbol_string()` - Purkaa `data.value`
- `get_positions_total()` - Purkaa `data.total_positions`
- `close_order()` - Purkaa `data.returned_code`
- `calculate_margin()` - Purkaa `data.margin`
- `calculate_profit()` - Purkaa `data.profit`

**EI ARVOA** (18 metodia) - suora läpivienti:

- `get_account_double()` - Kutsuu vain `account.account_info_double()`
- `get_account_integer()` - Kutsuu vain `account.account_info_integer()`
- `get_account_string()` - Kutsuu vain `account.account_info_string()`
- `symbol_exist()` - Kutsuu vain `account.symbol_exist()`
- `get_symbol_name()` - Kutsuu vain `account.symbol_name()`
- `symbol_select()` - Kutsuu vain `account.symbol_select()`
- `is_symbol_synchronized()` - Kutsuu vain `account.symbol_is_synchronized()`
- `get_opened_orders()` - Kutsuu vain `account.opened_orders()`
- `get_order_history()` - Kutsuu vain `account.order_history()`
- `get_positions_history()` - Kutsuu vain `account.positions_history()`
- `stream_trade_updates()` - Vain `yield data`
- `stream_position_profits()` - Vain `yield data`
- `stream_opened_tickets()` - Vain `yield data`
- `stream_transactions()` - Vain `yield data`

---

## Milloin käyttää MT5Serviceä vs. MT5Accountia

### Käytä MT5Serviceä kun:

- ✅ Metodi tuo merkittävää arvoa (KORKEA/ERITTÄIN KORKEA yllä olevasta listasta)
- ✅ Tarvitset siistimmän API:n kuin protobuf (datetime-muunnos, dataluokat)
- ✅ Työskentelet MT5Sugarin kanssa (arkkitehtoninen vaatimus)

### Käytä MT5Accountia suoraan kun:

- Metodilla on EI ARVOA/MATALA arvo (suora läpivienti tai yksinkertainen purku)
- Tarvitset täyden hallinnan protobuf-rakenteisiin
- Suorituskyky on kriittinen (vältä ylimääräinen kerros)
- Metodi ei ole saatavilla MT5Servicessä

**MT5Accountin käyttö MT5Servicestä:**

```python
account = service.get_account()
# Kutsu nyt matalan tason metodeja suoraan
```

---

## Käyttömalli

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Matalan tason gRPC-asiakas
from pymt5.mt5_service import MT5Service  # Keskitason wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Luo MT5Account (matalan tason gRPC-asiakas)
    account = MT5Account(
        user=12345678,  # MT5-kirjautumisnumero
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # oletus "mt5.mrpc.pro:443"
        id_=uuid4()  # valinnainen UUID terminaali-instanssille
    )

    # 2. Yhdistä MT5-palvelimeen
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5-brokerin palvelimen/klusterin nimi
        base_chart_symbol="EURUSD",  # symboli kaavion alustukseen
        timeout_seconds=120
    )

    # 3. Kääri MT5Serviceen (keskitaso)
    service = MT5Service(account)

    # 4. Käytä KORKEAN arvon metodeja
    summary = await service.get_account_summary()
    print(f"Saldo: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. EI ARVOA -metodien osalta harkitse Accountin kutsumista suoraan
    # Sen sijaan että: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Suora kutsu: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Sulje yhteys, kun valmis
    await account.disconnect()

asyncio.run(main())
```

---

## Täydellinen metodihakemisto

### 1. Tilitiedot (4 metodia)

**Yleiskatsaus:** [Account_Information.md](./1.%20Account_Information.md)

| Method | Value | What It Does |
|--------|-------|--------------|
| `get_account_summary()` | ✅ KORKEA | Yhdistää 5 RPC-kutsua + datetime-muunnos |
| `get_account_double()` | ⚪ EI ARVOA | Läpivienti: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ EI ARVOA | Läpivienti: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ EI ARVOA | Läpivienti: `return await account.account_info_string()` |

---

### 2. Symbolitiedot (13 metodia)

**Yleiskatsaus:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Method | Value | What It Does |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ ERITTÄIN KORKEA | Yhdistää 17 kenttää + purkaa protobuf-listan |
| `get_symbol_tick()` | ✅ KORKEA | Unix-aikaleima → datetime + purkaa 8 kenttää |
| `get_symbol_session_quote()` | ✅ KORKEA | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ KORKEA | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ KESKITASO | Purkaa protobufin + luo dataluokan |
| `get_symbols_total()` | ⚪ MATALA | Purkaa `data.total` protobufista |
| `get_symbol_double()` | ⚪ MATALA | Purkaa `data.value` protobufista |
| `get_symbol_integer()` | ⚪ MATALA | Purkaa `data.value` protobufista |
| `get_symbol_string()` | ⚪ MATALA | Purkaa `data.value` protobufista |
| `symbol_exist()` | ⚪ EI ARVOA | Läpivienti: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ EI ARVOA | Läpivienti: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ EI ARVOA | Läpivienti: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ EI ARVOA | Läpivienti: `return await account.symbol_is_synchronized()` |

---

### 3. Positiot ja toimeksiannot (5 metodia)

**Yleiskatsaus:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Method | Value | What It Does |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ KESKITASO | Muuntaa protobuf repeated → Python-listoiksi |
| `get_positions_total()` | ⚪ MATALA | Purkaa `data.total_positions` protobufista |
| `get_opened_orders()` | ⚪ EI ARVOA | Läpivienti: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ EI ARVOA | Läpivienti: `return await account.order_history()` |
| `get_positions_history()` | ⚪ EI ARVOA | Läpivienti: `return await account.positions_history()` |

---

### 4. Markkinasyvyys (3 metodia)

**Yleiskatsaus:** [Market_Depth.md](./4.%20Market_Depth.md)

| Method | Value | What It Does |
|--------|-------|--------------|
| `get_market_depth()` | ✅ KORKEA | Muuntaa protobuf repeated → List[BookInfo]-dataluokaksi |
| `subscribe_market_depth()` | ⚪ KESKITASO | Purkaa `data.opened_successfully` protobufista |
| `unsubscribe_market_depth()` | ⚪ KESKITASO | Purkaa `data.closed_successfully` protobufista |

---

### 5. Kaupankäyntioperaatiot (6 metodia)

**Yleiskatsaus:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Method | Value | What It Does |
|--------|-------|--------------|
| `check_order()` | ✅ ERITTÄIN KORKEA | Poimii syvälle sisäkkäisen `mql_trade_check_result` → OrderCheckResult (8 kenttää) |
| `place_order()` | ✅ KORKEA | Litistää 10 protobuf-kenttää → OrderResult-dataluokaksi |
| `modify_order()` | ✅ KORKEA | Litistää 10 protobuf-kenttää → OrderResult-dataluokaksi |
| `close_order()` | ⚪ MATALA | Purkaa `data.returned_code` protobufista → int |
| `calculate_margin()` | ⚪ MATALA | Purkaa `data.margin` protobufista → float |
| `calculate_profit()` | ⚪ MATALA | Purkaa `data.profit` protobufista → float |

---

### 6. Striimausmetodit (5 asynkronista generaattoria)

**Yleiskatsaus:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Method | Value | What It Does |
|--------|-------|--------------|
| `stream_ticks()` | ✅ KORKEA | Muuntaa protobuf Timestamp → datetime + luo SymbolTick-dataluokan (8 kenttää) |
| `stream_trade_updates()` | ⚪ EI ARVOA | Läpivienti: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ EI ARVOA | Läpivienti: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ EI ARVOA | Läpivienti: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ EI ARVOA | Läpivienti: `async for data in account.on_trade_transaction(): yield data` |

---

## Parhaat käytännöt

### 1. Käytä KORKEAN arvon metodeja

```python
# HYVÄ - käytä metodeja, jotka tuovat todellista arvoa
summary = await service.get_account_summary()  # Yhdistää 5 RPC-kutsua
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Yhdistää 17 kenttää
result = await service.check_order(request)  # Poimii syvälle sisäkkäisen protobufin

# HARKITSE - EI ARVOA -metodeille kutsu Accountia suoraan
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Sen sijaan että: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Validoi kaupankäyntioperaatiot

```python
# KÄYTÄ AINA check_order() ennen place_order() - sillä on ERITTÄIN KORKEA arvo!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Onnistui! Toimeksianto: {result.order}")
```

### 3. Käsittele virheet

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Virhe: {e}")
```

### 4. Käytä peruutustapahtumia streameille

```python
import asyncio

cancel_event = asyncio.Event()

# Käytä KORKEAN arvon stream_ticks()
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time on jo datetime!
    if should_stop:
        cancel_event.set()
```

---


**Valitse viisaasti todellisen käsittelyarvon, ei pelkän API-tason perusteella!**
