# Hae symbolien tickin arvo ja sopimuskoko

> **Pyyntö:** tickin arvon ja sopimuskoon tiedot useille symboleille.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.tick_value_with_size(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.AccountHelper`
* **Proto-määritys:** `TickValueWithSize` (määritelty tiedostossa `mt5-term-api-account-helper.proto`)
* **Tämän metodin enumit:** 0 enumia (yksinkertainen tietorakenne)

### RPC

* **Palvelu:** `mt5_term_api.AccountHelper`
* **Metodi:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Matalan tason asiakas (generoitu):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae tickin arvot ja sopimuskoot useille symboleille yhdellä kutsulla.
* **Miksi tarvitset sitä.** Laske position arvo, marginaalivaatimukset ja voitot/tappiot tilin valuutassa.
* **Milloin käyttää.** Käytä ennen kaupankäyntiä ymmärtääksesi tickin arvon ja sopimuskoon riskinlaskentaa varten.

---

## 🎯 Tarkoitus

Käytä tätä keskeisten kaupankäyntiparametrien hakemiseen:

* Hae tickin arvo (yhden tick-liikkeen arvo)
* Hae tickin koko (pienin hinnanmuutos)
* Hae sopimuskoko (lotin koko)
* Laske voitto/tappio tickiä kohti
* Ymmärrä marginaalivaatimukset
* Kysele useita symboleja tehokkaasti erissä

---

## 📚 Opastus

Yksityiskohtainen rivi riviltä -selitys esimerkkeineen:
**-> [tick_value_with_size - Kuinka se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Metodin allekirjoitus

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Pyyntöviesti:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Vastausviesti:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Syöte

| Parametri     | Tyyppi                  | Kuvaus                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (pakollinen)  | Lista kyseltävien symbolien nimistä                     |
| `deadline`    | `datetime` (valinnainen)   | gRPC-kutsun määräaika (UTC-päivämäärä ja -aika)        |
| `cancellation_event` | `asyncio.Event` (valinnainen) | Tapahtuma operaation peruuttamiseksi             |

**Käyttö:**

```python
from datetime import datetime, timedelta, timezone

# Kysele useita symboleja
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Tuloste - `TickValueWithSizeData`

| Kenttä                   | Tyyppi                    | Python-tyyppi          | Kuvaus                                   |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Lista tickin arvon/koon tiedoista symbolia kohti |

**Jokainen TickSizeSymbol sisältää:**

| Kenttä                 | Tyyppi   | Python-tyyppi | Kuvaus                                               |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Indeksi tulosjoukossa                                |
| `Name`                 | `string` | `str`       | Symbolin nimi                                        |
| `TradeTickValue`       | `double` | `float`     | Tickin arvo (sekä voitolle että tappiolle)                |
| `TradeTickValueProfit` | `double` | `float`     | Tickin arvo voiton laskentaan                    |
| `TradeTickValueLoss`   | `double` | `float`     | Tickin arvo tappion laskentaan                      |
| `TradeTickSize`        | `double` | `float`     | Pienin hinnanmuutos (tickin koko)                     |
| `TradeContractSize`    | `double` | `float`     | Sopimuskoko (lotin koko, esim. 100000 EURUSD:lle)    |

---

## 🧩 Huomautuksia ja vinkkejä

* **Eräkysely:** Kysele useita symboleja yhdellä kutsulla tehokkuuden vuoksi.
* **Tickin arvo:** Yhden tick-liikkeen arvo tilin valuutassa.
* **Sopimuskoko:** Yhden standardilotin koko (esim. 100000 yksikköä EURUSD:lle).
* **Voitto-/tappiolaskenta:** Käytä tickin arvoa ja tickin kokoa laskeaksesi P/L pipiä/tickiä kohti.
* **Automaattinen uudelleenyhteys:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan.
* **Yhteys vaaditaan:** Kutsu ensin `connect_by_host_port()` tai `connect_by_server_name()`.
* **Säieturvallisuus:** Voidaan kutsua turvallisesti rinnakkain useista asyncio-tehtävistä.

---

## 🔗 Käyttöesimerkkejä

### 1) Hae tickin arvot useille symboleille

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Tickin arvo: ${info.TradeTickValue:.2f}")
            print(f"  Tickin koko: {info.TradeTickSize}")
            print(f"  Sopimuskoko: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Laske voitto pipiä kohti

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Laske voitto pipiä kohti annetulle symbolille ja volyymille"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolia {symbol} ei löytynyt")

    info = data.symbol_tick_size_infos[0]

    # Laske voitto pipiä kohti (olettaen 10 tickiä per pip useimmille pareille)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volyymi: {lots} lottia")
    print(f"  Voitto per pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Käyttö:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Laske marginaalivaatimus

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Laske position marginaalivaatimus"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolia {symbol} ei löytynyt")

    info = data.symbol_tick_size_infos[0]

    # Marginaali = (Sopimuskoko * Lotit * Hinta) / Vipuvaikutus
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Marginaalin laskenta symbolille {symbol}:")
    print(f"  Volyymi: {lots} lottia")
    print(f"  Hinta: {price}")
    print(f"  Vipuvaikutus: 1:{leverage}")
    print(f"  Sopimuskoko: {info.TradeContractSize:.0f}")
    print(f"  Tarvittava marginaali: ${margin:.2f}")

    return margin

# Käyttö:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Hae tick-tiedot kaikille päävaluuttapareille

```python
async def get_major_pairs_info(account: MT5Account):
    """Hae tickin arvon tiedot päävaluuttapareille"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nPäävaluuttaparien tick-tiedot:")
    print(f"{'Symboli':<10} {'Tickin arvo':<12} {'Tickin koko':<12} {'Sopimuskoko':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Käyttö:
await get_major_pairs_info(account)
```

### 5) Laske position arvo

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Laske position kokonaisarvo"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolia {symbol} ei löytynyt")

    info = data.symbol_tick_size_infos[0]

    # Position arvo = Sopimuskoko * Lotit * Hinta
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nPosition arvon laskenta:")
    print(f"  Symboli: {symbol}")
    print(f"  Volyymi: {lots} lottia")
    print(f"  Hinta: {price}")
    print(f"  Sopimuskoko: {info.TradeContractSize:.0f}")
    print(f"  Position arvo: ${position_value:,.2f}")

    return result

# Käyttö:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Vertaa tickin arvoja symbolien välillä

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Vertaa useiden symbolien tickin arvoja"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Järjestä tickin arvon mukaan
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymbolit järjestettynä tickin arvon mukaan:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# Käyttö:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Laske stop loss -etäisyys

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Laske enimmäis-SL-etäisyys annetulle enimmäistappiolle"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolia {symbol} ei löytynyt")

    info = data.symbol_tick_size_infos[0]

    # Laske sallitut pipit
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss -laskenta symbolille {symbol}:")
    print(f"  Volyymi: {lots} lottia")
    print(f"  Enimmäistappio: ${max_loss:.2f}")
    print(f"  Voitto per pip: ${profit_per_pip:.2f}")
    print(f"  Enimmäis-SL-etäisyys: {max_pips:.1f} pips")

    return max_pips

# Käyttö:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Vahvista symbolien olemassaolo

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Tarkista, mitkä symbolit ovat kelvollisia ja saatavilla"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nSymbolien vahvistus:")
    print(f"  Kelvolliset symbolit: {valid}")
    if invalid:
        print(f"  Virheelliset symbolit: {invalid}")

    return result

# Käyttö:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Yleiset mallit

### Hae tickin arvo yhdelle symbolille

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Hae tickin arvo yhdelle symbolille"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Laske riski positiota kohti

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Laske position riskimäärä SL:n kanssa"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Katso myös

* [opened_orders](./opened_orders.md) - Hae tällä hetkellä avoimet positiot
* [positions_total](./positions_total.md) - Hae avoimien positioiden lukumäärä
