# Hae tällä hetkellä avatut toimeksiannot ja positiot

> **Pyyntö:** täydellinen tilannekuva kaikista tällä hetkellä avatuista toimeksiannoista ja positioista täysine tietoineen.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.opened_orders(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.AccountHelper`
* **Proto-määritelmä:** `OpenedOrders` (määritelty tiedostossa `mt5-term-api-account-helper.proto`)

### RPC

* **Palvelu:** `mt5_term_api.AccountHelper`
* **Metodi:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Matalan tason asiakas (generoitu):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae kattavat tiedot kaikista odottavista toimeksiannoista ja avoimista positioista.
* **Miksi tarvitset sitä.** Täydellinen yleiskatsaus nykyiseen kaupankäyntitilaan täysine toimeksianto-/positiotietoineen.
* **Milloin käyttää.** Käytä tätä täysiin tietoihin. Käytä `positions_total()`-metodia pelkkiin lukumääriin ja `opened_orders_tickets()`-metodia pelkkiin ticket-tunnuksiin.

---

## 🎯 Tarkoitus

Käytä sitä yksityiskohtaisten tietojen hakemiseen nykyisistä toimeksiannoista ja positioista:

* Hae kaikki odottavat toimeksiannot (Buy Limit, Sell Stop jne.)
* Hae kaikki avoimet positiot (Buy/Sell ja P/L)
* Seuraa nykyistä kaupankäyntitilaa
* Toteuta positioiden hallintalogiikka
* Näytä nykyiset toimeksiannot/positiot käyttöliittymässä
* Laske kokonaisvastuu

---

## 📚 Opetusohjelma

Yksityiskohtaisen rivi riviltä -selityksen ja esimerkkien osalta katso:
**-> [opened_orders - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Metodin signatuuri

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Pyyntöviesti:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Vastausviesti:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Syöte

| Parametri     | Tyyppi                            | Kuvaus                                                  |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Toimeksiantojen lajittelutila (ajan tai ticket-tunnuksen mukaan) |
| `deadline`    | `datetime` (valinnainen)             | Määräaika gRPC-kutsulle (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valinnainen) | Tapahtuma operaation peruuttamiseksi             |

**Määräaikavaihtoehdot:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Lajittelutilan ja määräajan kanssa
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Oletuslajittelu (avausajan mukaan nousevasti)
data = await account.opened_orders()
```

---

## ⬆️ Tuloste - `OpenedOrdersData`

| Kenttä            | Tyyppi                      | Python-tyyppi             | Kuvaus                                   |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Lista odottavista toimeksiannoista       |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Lista avoimista positioista              |

**Paluuarvo:** Metodi palauttaa `OpenedOrdersData`-olion, jossa molemmat listat ovat käytettävissä attribuutteina.

### `OpenedOrderInfo` (`opened_orders`-listan alkio) — odottava toimeksianto

| Kenttä                 | Tyyppi                        | Kuvaus                                                 |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Nollaperustainen indeksi tuloslistassa                 |
| `ticket`               | `uint64`                      | Toimeksiannon ticket (yksilöivä tunnus)                |
| `price_current`        | `double`                      | Nykyinen markkinahinta                                 |
| `price_open`           | `double`                      | Toimeksiannon pyydetty/avaushinta                      |
| `stop_limit`           | `double`                      | Stop-limit-laukaisuhinta                               |
| `stop_loss`            | `double`                      | Stop Loss -hinta                                       |
| `take_profit`          | `double`                      | Take Profit -hinta                                     |
| `volume_current`       | `double`                      | Jäljellä oleva (toteuttamaton) volyymi loteissa        |
| `volume_initial`       | `double`                      | Alkuperäinen volyymi loteissa                          |
| `magic_number`         | `int64`                       | Expert Advisorin magic number                          |
| `reason`               | `int32`                       | Toimeksiannon luontisyyn koodi                         |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Toimeksiannon tyyppi (buy/sell/limit/stop/…)           |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Toimeksiannon tila (placed/filled/…)                   |
| `time_expiration`      | `Timestamp`                   | Vanhenemisaika (palvelimen aika)                       |
| `time_setup`           | `Timestamp`                   | Asettamisaika (palvelimen aika)                        |
| `time_done`            | `Timestamp`                   | Toteutus-/peruutusaika (palvelimen aika)               |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Täyttökäytäntö                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Vanhenemiskäytäntö                                     |
| `position_id`          | `int64`                       | Position tunnus, johon tämä toimeksianto kuuluu        |
| `position_by_id`       | `int64`                       | Vastakkaisen position tunnus (close-by:tä varten)      |
| `symbol`               | `string`                      | Kaupankäyntisymboli                                    |
| `external_id`          | `string`                      | Brokerin puolen ulkoinen tunnus                        |
| `comment`              | `string`                      | Toimeksiannon kommentti                                |
| `account_login`        | `int64`                       | Tilin login (omistaja)                                 |
| `time_expiration_utc`  | `Timestamp`                   | Vanhenemisaika (UTC)                                   |
| `time_setup_utc`       | `Timestamp`                   | Asettamisaika (UTC)                                    |
| `time_done_utc`        | `Timestamp`                   | Toteutus-/peruutusaika (UTC)                           |

### `PositionInfo` (`position_infos`-listan alkio) — avoin positio

| Kenttä                  | Tyyppi                      | Kuvaus                                      |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Nollaperustainen indeksi tuloslistassa      |
| `ticket`                | `uint64`                    | Position ticket (yksilöivä tunnus)          |
| `open_time`             | `Timestamp`                 | Position avausaika (palvelimen aika)        |
| `volume`                | `double`                    | Position volyymi loteissa                   |
| `price_open`            | `double`                    | Avaushinta                                  |
| `stop_loss`             | `double`                    | Stop Loss -hinta                            |
| `take_profit`           | `double`                    | Take Profit -hinta                          |
| `price_current`         | `double`                    | Nykyinen markkinahinta                      |
| `swap`                  | `double`                    | Kertynyt swap                               |
| `profit`                | `double`                    | Nykyinen kelluva voitto/tappio              |
| `last_update_time`      | `Timestamp`                 | Viimeisin päivitysaika (palvelimen aika)    |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Position tyyppi (buy/sell)                  |
| `magic_number`          | `int64`                     | Expert Advisorin magic number               |
| `identifier`            | `int64`                     | Position tunniste                           |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Syy, miksi positio avattiin                 |
| `symbol`                | `string`                    | Kaupankäyntisymboli                         |
| `comment`               | `string`                    | Position kommentti                          |
| `external_id`           | `string`                    | Brokerin puolen ulkoinen tunnus             |
| `position_commission`   | `double`                    | Position komissio                           |
| `account_login`         | `int64`                     | Tilin login (omistaja)                      |
| `open_time_utc`         | `Timestamp`                 | Position avausaika (UTC)                    |
| `last_update_time_utc`  | `Timestamp`                 | Viimeisin päivitysaika (UTC)                |

---

## 🧱 Liittyvät enumit (protosta)

> **Huomautus:** Python-koodissa voit käyttää enumia account_helper_pb2-moduulista. Tämä metodi käyttää **7 enumia** ja yhteensä **40 vakiota**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Lajittele avausajan mukaan (vanhimmat ensin) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Lajittele avausajan mukaan (uusimmat ensin) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Lajittele ticket-tunnuksen mukaan (nouseva) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Lajittele ticket-tunnuksen mukaan (laskeva) |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (kentälle `OpenedOrderInfo.type`)

Määritelty tiedostossa `mt5-term-api-account-helper.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | BUY-markkinatoimeksianto (pitkä positio) |
| `BMT5_ORDER_TYPE_SELL` | 1 | SELL-markkinatoimeksianto (lyhyt positio) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit -odottava toimeksianto |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit -odottava toimeksianto |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop -odottava toimeksianto |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop -odottava toimeksianto |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit -toimeksianto |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit -toimeksianto |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Toimeksianto vastakkaisen position avulla sulkemiseen |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista toimeksiannon tyyppi
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit -toimeksianto: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (kentälle `OpenedOrderInfo.state`)

Määritelty tiedostossa `mt5-term-api-account-helper.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Toimeksianto tarkistettu, mutta brokerin vielä hyväksymättä |
| `BMT5_ORDER_STATE_PLACED` | 1 | Toimeksianto hyväksytty |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Asiakas peruutti toimeksiannon |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Toimeksianto osittain toteutettu |
| `BMT5_ORDER_STATE_FILLED` | 4 | Toimeksianto täysin toteutettu |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Toimeksianto hylätty |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Toimeksianto vanhentunut |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Toimeksiantoa rekisteröidään (lisätään kaupankäyntijärjestelmään) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Toimeksiantoa muokataan (parametreja muutetaan) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Toimeksiantoa poistetaan (poistetaan kaupankäyntijärjestelmästä) |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista toimeksiannon tila
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Toimeksianto {order.ticket} on aktiivinen")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (kentälle `OpenedOrderInfo.type_filling`)

Määritelty tiedostossa `mt5-term-api-account-helper.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - toteuta kokonaan tai peruuta |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - toteuta saatavilla oleva volyymi |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return-toteutustila |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - sijoita toimeksianto kirjaan |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista täyttötyyppi
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Toimeksianto {order.ticket} käyttää Fill-or-Kill-tapaa")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (kentälle `OpenedOrderInfo.type_time`)

Määritelty tiedostossa `mt5-term-api-account-helper.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (päivän loppuun asti) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (määritetyn päivän loppuun asti) |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista aikatyyppi
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Toimeksianto {order.ticket} on GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (kentälle `PositionInfo.type`)

Määritelty tiedostossa `mt5-term-api-account-helper.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | BUY-positio (pitkä) |
| `BMT5_POSITION_TYPE_SELL` | 1 | SELL-positio (lyhyt) |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista position tyyppi
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Pitkä positio: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (kentälle `PositionInfo.reason`)

Määritelty tiedostossa `mt5-term-api-account-helper.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Asiakas avasi position manuaalisesti |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Positio avattu mobiilisovelluksella |
| `BMT5_POSITION_REASON_WEB` | 2 | Positio avattu web-alustalla |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Expert Advisor avasi position |
| `ORDER_REASON_SL` | 4 | Positio suljettu Stop Lossilla |
| `ORDER_REASON_TP` | 5 | Positio suljettu Take Profitilla |
| `ORDER_REASON_SO` | 6 | Positio suljettu Stop Outilla |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista position syy
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Positio {pos.ticket} avattu EA:lla")
```

---

## 🧩 Huomioita ja vinkkejä

* **Automaattinen uudelleenyhdistäminen:** Kaikilla `MT5Account`-metodeilla on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_with_reconnect`-funktion kautta.
* **Oletus-timeout:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai palvelimen timeoutiin asti).
* **Kaksi erillistä listaa:** Toimeksiannot ja positiot palautetaan erillisissä listoissa - tarkista molemmat.
* **Yhteys vaaditaan:** Sinun on kutsuttava `connect_by_host_port()` tai `connect_by_server_name()` ennen tämän metodin käyttöä.
* **Täydet tiedot:** Tämä metodi palauttaa täydelliset toimeksianto-/positiotiedot - käytä `opened_orders_tickets()`-metodia kevyempään vastaukseen.
* **Säieturvallisuus:** Kaikkia async-metodeja voi kutsua turvallisesti samanaikaisesti useista asyncio-tehtävistä.
* **UUID:n käsittely:** Palvelin generoi terminaali-instanssin UUID:n automaattisesti, jos sitä ei anneta. Eksplisiittistä hallintaa varten (esim. streaming-skenaarioissa) välitä `id_=uuid4()` konstruktorille.

---

## 🔗 Käyttöesimerkit

### 1) Hae kaikki avatut toimeksiannot ja positiot

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Odottavia toimeksiantoja: {len(data.opened_orders)}")
        print(f"Avoimia positioita: {len(data.position_infos)}")

        # Näytä positiot
        for pos in data.position_infos:
            print(f"Positio #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Näytä toimeksiannot
        for order in data.opened_orders:
            print(f"Toimeksianto #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Laske toimeksiannot ja positiot erikseen

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Hae yhteenveto avatuista toimeksiannoista ja positioista"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Odottavia toimeksiantoja: {summary['orders_count']}")
    print(f"[OK] Avoimia positioita: {summary['positions_count']}")
    print(f"[OK] Yhteensä: {summary['total_count']}")

    return summary

# Käyttö:
summary = await get_opened_summary(account)
```

### 3) Laske kelluva P/L yhteensä

```python
async def get_total_profit(account: MT5Account) -> float:
    """Laske kaikkien positioiden kelluva voitto/tappio yhteensä"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Kelluva P/L yhteensä: ${total_profit:+.2f}")
    return total_profit

# Käyttö:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Tili tappiolla: ${profit:.2f}")
```

### 4) Etsi positioita symbolin mukaan

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Hae kaikki avoimet positiot tietylle symbolille"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Löytyi {len(positions)} positio(ta) symbolille {symbol}")
    return positions

# Käyttö:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Näytä positiot tietoineen

```python
async def display_positions(account: MT5Account):
    """Näytä kaikki positiot muotoiltuna"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Ei avoimia positioita")
        return

    print(f"\n{'='*80}")
    print(f"AVOIMET POSITIOT ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symboli':<10} {'Volyymi':<8} {'Hinta':<10} {'Nykyinen':<10} {'Voitto':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Käyttö:
await display_positions(account)
```

### 6) Seuraa uusia toimeksiantoja/positioita

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Seuraa toimeksiantojen/positioiden muutoksia"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Kerää kaikki nykyiset ticketit
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Tunnista uudet kohteet
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Uusi {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Suljettu {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Käyttö:
# await monitor_opened(account, interval=5.0)
```

### 7) Hae positiot voiton mukaan järjestettynä

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Hae huonoiten menestyneet positiot"""
    data = await account.opened_orders()

    # Järjestä voiton mukaan (huonoimmat ensin)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\n{limit} huonointa positiota:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Käyttö:
worst = await get_worst_positions(account, limit=5)
```

### 8) Tarkista, onko symbolilla avoin positio

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Tarkista, onko symbolilla avoin positio"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Positio löytyi symbolille {symbol}")
    else:
        print(f"[INFO] Ei positiota symbolille {symbol}")

    return has_pos

# Käyttö:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Voidaan avata uusi EURUSD-positio")
```

---

## Yleiset mallit

### Nopea position haku

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Etsi tietty positio ticketin mukaan"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Laske vastuu symbolin mukaan

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Laske kokonaisvolyymi symbolia kohden"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Katso myös

* [positions_total](./positions_total.md) - Hae vain lukumäärä (nopeampi)
* [opened_orders_tickets](./opened_orders_tickets.md) - Hae vain ticket-tunnukset
* [positions_history](./positions_history.md) - Hae historialliset suljetut positiot
* [order_history](./order_history.md) - Hae historialliset toimeksiannot
