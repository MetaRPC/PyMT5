# Hae symbolin marginaalikertoimet

> **Pyyntö:** hae symbolin ja toimeksiantotyypin marginaalikertoimet.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_info_margin_rate(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määritys:** `SymbolInfoMarginRate` (määritelty tiedostossa `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae tietyn symbolin ja toimeksiantotyypin alku- ja ylläpitomarginaalin kertoimet.
* **Miksi tarvitset sitä.** Laske marginaalivaatimukset ennen toimeksiantojen tekemistä ja ymmärrä vipuvaikutuksen ehdot.
* **Milloin käyttää.** Käytä ennen kaupankäyntiä marginaalitarpeen arviointiin, erityisesti eri toimeksiantotyypeille (BUY/SELL).

---

## 🎯 Tarkoitus

Käytä tätä marginaalivaatimusten kyselyyn:

* Laske tarvittava marginaali ennen positioiden avaamista
* Ymmärrä marginaalierot BUY- ja SELL-toimeksiantojen välillä
* Arvioi vipuvaikutuksen vaikutus marginaaliin
* Vahvista käytettävissä oleva marginaali ennen kaupankäyntiä
* Vertaa marginaalivaatimuksia symbolien välillä
* Suunnittele position koko marginaalin saatavuuden perusteella

---

## 📚 Opastus

Yksityiskohtainen rivi riviltä -selitys esimerkkeineen:
**-> [symbol_info_margin_rate - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Metodin allekirjoitus

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Pyyntöviesti:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Vastausviesti:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Syöte

| Parametri    | Tyyppi                   | Kuvaus                                |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (pakollinen)       | Symbolin nimi                         |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Toimeksiantotyyppi (BUY, SELL, jne.)  |
| `deadline`    | `datetime` (valinnainen)   | gRPC-kutsun määräaika (UTC-päivämäärä ja -aika) |
| `cancellation_event` | `asyncio.Event` (valinnainen) | Tapahtuma operaation peruuttamiseksi |

---

## ⬆️ Tuloste

| Kenttä                    | Tyyppi   | Python-tyyppi | Kuvaus                          |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Alkumarginaalin kerroin         |
| `maintenance_margin_rate` | `double` | `float`     | Ylläpitomarginaalin kerroin     |

**Palautusarvo:** Metodi palauttaa `SymbolInfoMarginRateData`-objektin, joka sisältää marginaalikertoimien kentät.

---

## 🧱 Liittyvät enumit (protosta)

> **Huomautus:** Käytä Python-koodissa enumin täyttä polkua `market_info`-moduulista.

### `ENUM_ORDER_TYPE`

Määritelty tiedostossa `mt5-term-api-market-info.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Buy-markkinatoimeksianto |
| `ORDER_TYPE_SELL` | 1 | Sell-markkinatoimeksianto |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Odottava Buy Limit -toimeksianto |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Odottava Sell Limit -toimeksianto |
| `ORDER_TYPE_BUY_STOP` | 4 | Odottava Buy Stop -toimeksianto |
| `ORDER_TYPE_SELL_STOP` | 5 | Odottava Sell Stop -toimeksianto |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Odottava Buy Stop Limit -toimeksianto |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Odottava Sell Stop Limit -toimeksianto |
| `ORDER_TYPE_CLOSE_BY` | 8 | Sulkeminen vastakkaisella toimeksiannolla |

**Käyttö Pythonissa:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae marginaalikertoimet BUY-toimeksiannoille
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Alkumarginaalin kerroin: {rates.initial_margin_rate}")
print(f"Ylläpitomarginaalin kerroin: {rates.maintenance_margin_rate}")
```

---

## 🧩 Huomautuksia ja vinkkejä

* **Automaattinen uudelleenyhteys:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai palvelimen aikakatkaisuun asti).
* **Marginaalikertoimien merkitys:**
  - **Alkumarginaalin kerroin:** Positiota avattaessa käytettävä kerroin (kerrottuna sopimusarvolla)
  - **Ylläpitomarginaalin kerroin:** Avoimen position ylläpitoon käytettävä kerroin
* **Kerroinerot:** BUY- ja SELL-toimeksiannoilla voi olla eri marginaalikertoimet samalle symbolille.
* **Hedge-tilit:** Hedge-tileillä marginaalikertoimet ovat tyypillisesti samat BUY- ja SELL-toimeksiannoille.
* **Netting-tilit:** Netting-tileillä marginaalilaskelmat voivat vaihdella position suunnan mukaan.
* **Laskenta:** Tarvittava marginaali = (Sopimuskoko × Volyymi × Hinta) × Marginaalikerroin
* **UUID-käsittely:** Palvelin generoi terminaali-instanssin UUID:n automaattisesti, jos sitä ei anneta.
  Eksplisiittistä hallintaa varten (esim. streaming-skenaarioissa) välitä `id_=uuid4()` konstruktorille.
  
---

## 🔗 Käyttöesimerkkejä

### 1) Hae marginaalikertoimet BUY-toimeksiannolle

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae marginaalikertoimet BUY-toimeksiannolle
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY-toimeksiannon marginaalikertoimet:")
print(f"  Alku: {rates.initial_margin_rate}")
print(f"  Ylläpito: {rates.maintenance_margin_rate}")
```

### 2) Vertaa BUY- ja SELL-marginaalikertoimia

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae BUY-marginaalikertoimet
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Hae SELL-marginaalikertoimet
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD-marginaalikertoimet:")
print(f"  BUY  - Alku: {buy_rates.initial_margin_rate}, Ylläpito: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Alku: {sell_rates.initial_margin_rate}, Ylläpito: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Samat marginaalikertoimet molemmille suunnille (Hedge-tili)")
else:
    print("  Eri marginaalikertoimet (tarkista tilin tyyppi)")
```

### 3) Laske tarvittava marginaali ennen kaupankäyntiä

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Laske position avaamiseen tarvittava marginaali"""

    # Hae marginaalikertoimet
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Hae sopimuskoko
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Hae nykyinen hinta (ASK BUY:lle, BID SELL:lle)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Laske marginaali
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Käyttö
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Tarvittava marginaali 1.0 lotin EURUSD BUY:lle: ${margin:.2f}")
```

### 4) Tarkista, onko marginaalia riittävästi käytettävissä

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Tarkista, onko tilillä riittävästi marginaalia position avaamiseen"""

    # Laske tarvittava marginaali (edellisestä esimerkistä)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Hae vapaa marginaali
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Tarkista, onko riittävästi
    if free_margin >= required_margin:
        print(f"[OK] Marginaali riittävä:")
        print(f"  Tarvittava: ${required_margin:.2f}")
        print(f"  Käytettävissä: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Marginaali ei riitä:")
        print(f"  Tarvittava: ${required_margin:.2f}")
        print(f"  Käytettävissä: ${free_margin:.2f}")
        print(f"  Vajaus: ${required_margin - free_margin:.2f}")
        return False

# Käyttö
if await can_open_position(account, "EURUSD", 2.0):
    print("Tilillä on riittävästi vapaata marginaalia 2.0 lotin position avaamiseen (tämän arvion mukaan)")
```

### 5) Hae marginaalikertoimet aikakatkaisun kanssa

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Aseta määräaika
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Marginaalikertoimet haettu: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Aikakatkaisu tai virhe: {e}")
```

### 6) Vertaa marginaalivaatimuksia symbolien välillä

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Vertaa useiden symbolien marginaalivaatimuksia"""

    print(f"{'Symboli':<10} {'Alkukerroin':<15} {'Ylläpitokerroin':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Käyttö
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Katso myös

* [symbol_info_double](./symbol_info_double.md) - Hae symbolin double-ominaisuudet (sopimuskoko, hinnat)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Laske marginaali tietyille toimeksiannon parametreille
* [account_info_double](../1. Account_Information/account_info_double.md) - Hae tilin marginaalitiedot
