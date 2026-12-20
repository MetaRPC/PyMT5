# Hae historialliset toimeksiannot

> **Pyyntö:** historialliset toimeksiantotiedot määritellyllä aikavälillä sivutustuella.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.order_history(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.AccountHelper`
* **Proto-määritelmä:** `OrderHistory` (määritelty tiedostossa `mt5-term-api-account-helper.proto`)
* **Tämän metodin enumit:** 8 enumia ja yhteensä 66 vakiota (1 syöte, 7 tulostetta)

### RPC

* **Palvelu:** `mt5_term_api.AccountHelper`
* **Metodi:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Matalan tason asiakas (generoitu):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae historialliset toimeksiannot ja kaupat aikavälillä lajittelulla ja sivutuksella.
* **Miksi tarvitset sitä.** Analysoi kaupankäyntihistoriaa, laske tilastoja, auditoi toimeksiantoja.
* **Milloin käyttää.** Käytä tätä toimeksiantohistoriaan. Käytä `positions_history()`-metodia suljettuihin positioihin.

---

## 🎯 Tarkoitus

Käytä sitä historiallisten kaupankäyntitietojen hakemiseen:

* Hae menneet toimeksiannot ja kaupat päivämääräväliltä
* Analysoi kaupankäynnin suorituskykyä
* Laske voitto/tappio-tilastoja
* Auditoi kaupankäyntiaktiivisuutta
* Vie kaupankäyntihistoria
* Sivutustuki suurille tietojoukoille

---

## 📚 Opetusohjelma

Yksityiskohtaisen rivi riviltä -selityksen ja esimerkkien osalta katso:
**-> [order_history - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Metodin signatuuri

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Pyyntöviesti:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Vastausviesti:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Syöte

| Parametri       | Tyyppi                               | Kuvaus                                               |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (pakollinen)                | Historiakyselyn aloitusaika (palvelimen aika)           |
| `to_dt`         | `datetime` (pakollinen)                | Historiakyselyn lopetusaika (palvelimen aika)             |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Lajittelutila (ajan tai ticket-tunnuksen mukaan)   |
| `page_number`   | `int` (valinnainen)                     | Sivunumero sivutukselle (oletus 0)               |
| `items_per_page`| `int` (valinnainen)                     | Kohteita per sivu (oletus 0 = kaikki)                     |
| `deadline`      | `datetime` (valinnainen)                | Määräaika gRPC-kutsulle (UTC datetime)            |
| `cancellation_event` | `asyncio.Event` (valinnainen)      | Tapahtuma operaation peruuttamiseksi                        |

**Käyttö:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hae viimeisten 7 päivän historia
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Tuloste - `OrdersHistoryData`

| Kenttä          | Tyyppi                  | Python-tyyppi         | Kuvaus                                   |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Tietueiden kokonaismäärä (kaikki sivut)  |
| `pageNumber`    | `int32`                 | `int`                 | Nykyinen sivunumero                      |
| `itemsPerPage`  | `int32`                 | `int`                 | Kohteita per sivu                        |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Lista historiallisista toimeksianto-/kauppatietueista |
| `next_page_token` | `string`              | `str`                 | Kursori seuraavalle sivulle (tyhjä, jos viimeinen) |

**Jokainen HistoryData sisältää:**

| Kenttä          | Tyyppi             | Kuvaus                                               |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Indeksi tulosjoukossa                                |
| `history_order` | `OrderHistoryData` | Toimeksiannon tiedot (jos sovellettavissa)           |
| `history_deal`  | `DealHistoryData`  | Kaupan tiedot (jos sovellettavissa)                  |

**OrderHistoryData-kentät:**

- `ticket` (uint64) - Toimeksiannon ticket-numero
- `setup_time` (Timestamp) - Toimeksiannon asettamisaika
- `done_time` (Timestamp) - Toimeksiannon toteutusaika
- `state` (BMT5_ENUM_ORDER_STATE) - Toimeksiannon tila
- `price_current` (double) - Nykyinen hinta
- `price_open` (double) - Toimeksiannon avaushinta
- `stop_limit` (double) - Stop-limit-hinta
- `stop_loss` (double) - Stop loss -taso
- `take_profit` (double) - Take profit -taso
- `volume_current` (double) - Nykyinen volyymi
- `volume_initial` (double) - Alkuperäinen volyymi
- `magic_number` (int64) - Expert Advisor -tunnus
- `type` (BMT5_ENUM_ORDER_TYPE) - Toimeksiannon tyyppi
- `time_expiration` (Timestamp) - Toimeksiannon vanhenemisaika
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Täyttötyyppi
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Toimeksiannon voimassaoloaika
- `position_id` (uint64) - Position ticket
- `symbol` (string) - Symbolin nimi
- `external_id` (string) - Ulkoinen tunnus
- `comment` (string) - Toimeksiannon kommentti
- `account_login` (int64) - Tilin login
- `setup_time_utc` (Timestamp) - Toimeksiannon asettamisaika (UTC)
- `done_time_utc` (Timestamp) - Toimeksiannon toteutusaika (UTC)
- `time_expiration_utc` (Timestamp) - Toimeksiannon vanhenemisaika (UTC)

**DealHistoryData-kentät:**

- `ticket` (uint64) - Kaupan ticket-numero
- `profit` (double) - Kaupan voitto
- `commission` (double) - Komissio
- `fee` (double) - Lisämaksu
- `price` (double) - Kaupan hinta
- `stop_loss` (double) - Stop loss -taso kaupan hetkellä
- `take_profit` (double) - Take profit -taso kaupan hetkellä
- `swap` (double) - Swap
- `volume` (double) - Kaupan volyymi
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Sisääntulotyyppi
- `time` (Timestamp) - Kaupan aika
- `type` (BMT5_ENUM_DEAL_TYPE) - Kaupan tyyppi
- `reason` (BMT5_ENUM_DEAL_REASON) - Kaupan syy
- `position_id` (uint64) - Position tunnus
- `comment` (string) - Kaupan kommentti
- `symbol` (string) - Symbolin nimi
- `external_id` (string) - Ulkoinen tunnus
- `account_login` (int64) - Tilin login
- `time_utc` (Timestamp) - Kaupan aika (UTC)
- `order` (uint64) - Kaupan luonut toimeksianto-ticket
- `magic` (int64) - Expert Advisorin magic number

---

## 🧱 Liittyvät enumit (protosta)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Lajittele avausajan mukaan nousevasti |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Lajittele avausajan mukaan laskevasti |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Lajittele sulkemisajan mukaan nousevasti |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Lajittele sulkemisajan mukaan laskevasti |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Lajittele ticket-tunnuksen mukaan nousevasti |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Lajittele ticket-tunnuksen mukaan laskevasti |

**Käyttö:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`. Käytetään `OrderHistoryData`-rakenteessa toimeksiannon tilan ilmaisemiseen.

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Toimeksiantoa muokataan (sen parametreja muutetaan) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Toimeksiantoa poistetaan (poistetaan kaupankäyntijärjestelmästä) |

**Käyttö:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista toimeksiannon tila historiassa
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Toimeksianto {item.history_order.ticket} toteutettiin")
```

### `BMT5_ENUM_ORDER_TYPE`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`. Käytetään `OrderHistoryData`-rakenteessa toimeksiannon tyypin ilmaisemiseen.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | BUY-markkinatoimeksianto |
| `BMT5_ORDER_TYPE_SELL` | 1 | SELL-markkinatoimeksianto |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit -odottava toimeksianto |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit -odottava toimeksianto |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop -odottava toimeksianto |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop -odottava toimeksianto |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit -odottava toimeksianto |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit -odottava toimeksianto |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Sulkeminen vastakkaisella positiolla |

**Käyttö:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Suodata osto-toimeksiannot
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"BUY-toimeksianto: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`. Käytetään `OrderHistoryData`-rakenteessa toimeksiannon täyttötyypin ilmaisemiseen.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Käyttö:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista täyttötyyppi
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK-toimeksianto: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`. Käytetään `OrderHistoryData`-rakenteessa toimeksiannon voimassaoloajan ilmaisemiseen.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Käyttö:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista aikatyyppi
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC-toimeksianto: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`. Käytetään `DealHistoryData`-rakenteessa kaupan sisääntulotyypin ilmaisemiseen.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Sisääntulo |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Ulostulo |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Käännös |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Sulkeminen vastakkaisella positiolla |

**Käyttö:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista kaupan sisääntulotyyppi
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Sisääntulokauppa: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`. Käytetään `DealHistoryData`-rakenteessa kaupan tyypin ilmaisemiseen.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | BUY |
| `BMT5_DEAL_TYPE_SELL` | 1 | SELL |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Saldo |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Luotto |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Lisäveloitus |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Korjaus |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Lisäkomissio |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Päivittäinen komissio |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Kuukausittainen komissio |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Päivittäinen agenttikomissio |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Kuukausittainen agenttikomissio |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Korko |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Peruutettu osto-kauppa |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Peruutettu myynti-kauppa |
| `BMT5_DEAL_DIVIDEND` | 15 | Osinko |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Verohyvitetty osinko |
| `BMT5_DEAL_TAX` | 17 | Vero |

**Käyttö:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Suodata osto-/myyntikaupat
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"BUY-kauppa: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Saldo-operaatio: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`. Käytetään `DealHistoryData`-rakenteessa kaupan syyn ilmaisemiseen.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Kauppa tehty manuaalisesti |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Kauppa tehty mobiililaitteelta |
| `BMT5_DEAL_REASON_WEB` | 2 | Kauppa tehty webistä |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Expertin tekemä kauppa |
| `BMT5_DEAL_REASON_SL` | 4 | Kauppa tehty Stop Lossin vuoksi |
| `BMT5_DEAL_REASON_TP` | 5 | Kauppa tehty Take Profitin vuoksi |
| `BMT5_DEAL_REASON_SO` | 6 | Kauppa tehty Stop Outin vuoksi |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Kauppa rolloverin vuoksi |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Kauppa vaihtelumarginaalin vuoksi |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Kauppa splitin vuoksi |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Kauppa yritystapahtuman vuoksi |

**Käyttö:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tarkista kaupan syy
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss -kauppa: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA-kauppa: {item.history_deal.ticket}")
```

---

## 🧩 Huomioita ja vinkkejä

* **Palvelimen aika:** Parametrit `from_dt` ja `to_dt` käyttävät palvelimen aikaa, eivät UTC:tä.
* **Sivutus:** Käytä `page_number`- ja `items_per_page`-parametreja suurille tietojoukoille. Aseta `items_per_page=0` saadaksesi kaikki tulokset.
* **Kokonaismäärä:** `arrayTotal`-kenttä näyttää tietueiden kokonaismäärän kaikilla sivuilla.
* **Automaattinen uudelleenyhdistäminen:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan.
* **Yhteys vaaditaan:** Kutsu ensin `connect_by_host_port()` tai `connect_by_server_name()`.
* **Säieturvallisuus:** Turvallista kutsua samanaikaisesti useista asyncio-tehtävistä.
* **UUID:n käsittely:** Palvelin generoi terminaali-instanssin UUID:n automaattisesti, jos sitä ei anneta. 
  Eksplisiittistä hallintaa varten (esim. streaming-skenaarioissa) välitä `id_=uuid4()` konstruktorille.
  
---

## 🔗 Käyttöesimerkit

### 1) Hae viimeisten 7 päivän historia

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
        # Viimeiset 7 päivää
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Tietueita yhteensä: {data.arrayTotal}")
        print(f"Palautettu: {len(data.history_data)} tietuetta")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Kauppa #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hae historia sivutuksella

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Hae kaikki historiatietueet sivutuksella"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Sivu {page + 1}: {len(data.history_data)} tietuetta")

        all_records.extend(data.history_data)

        # Tarkista, saatiinko kaikki tietueet
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Haettuja tietueita yhteensä: {len(all_records)}")
    return all_records

# Käyttö:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Laske jakson kokonaisvoitto

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Laske aikajakson kokonaisvoitto"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Hae kaikki
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Voitto yhteensä ({from_dt.date()} - {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Käyttö:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Hae tämän päivän kaupankäyntihistoria

```python
async def get_today_history(account: MT5Account):
    """Hae kaikki tämän päivän kaupat"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nTämän päivän kaupankäyntiaktiivisuus:")
    print(f"Tietueita yhteensä: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Käyttö:
await get_today_history(account)
```

### 5) Vie historia CSV:ään

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Vie toimeksiantohistoria CSV-tiedostoon"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Vietiin {data.arrayTotal} tietuetta tiedostoon {filename}")

# Käyttö:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Hae voitolliset ja tappiolliset kaupat

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analysoi voitolliset ja tappiolliset kaupat"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nKaupankäyntitilastot:")
    print(f"  Kauppoja yhteensä: {total_trades}")
    print(f"  Voitot: {wins} ({win_rate:.1f}%)")
    print(f"  Tappiot: {losses}")
    print(f"  Voittojen tuotto: ${total_win_profit:.2f}")
    print(f"  Tappioiden tulos: ${total_loss_profit:.2f}")
    print(f"  Nettovoitto: ${result['net_profit']:+.2f}")

    return result

# Käyttö:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Yleiset mallit

### Hae tietyn symbolin historia

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Suodata historia symbolin mukaan"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Laske päivittäinen voitto

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Laske voitto päivää kohden"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Katso myös

* [positions_history](./positions_history.md) - Hae historialliset suljetut positiot
* [opened_orders](./opened_orders.md) - Hae tällä hetkellä avoimet toimeksiannot
* [positions_total](./positions_total.md) - Hae avoimien positioiden lukumäärä
