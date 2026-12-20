# Hae historialliset suljetut positiot

> **Pyyntö:** historialliset suljetut positiot aikavälillä lajittelu- ja sivutustuella.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.positions_history(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.AccountHelper`
* **Proto-määritelmä:** `PositionsHistory` (määritelty tiedostossa `mt5-term-api-account-helper.proto`)
* **Tämän metodin enumit:** 2 enumia ja yhteensä 13 vakiota (1 syöte, 1 tuloste)

### RPC

* **Palvelu:** `mt5_term_api.AccountHelper`
* **Metodi:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Matalan tason asiakas (generoitu):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae historialliset suljetut positiot avausaikavälin mukaan suodatettuna.
* **Miksi tarvitset sitä.** Analysoi kaupankäynnin suorituskykyä, laske tilastoja suljetuista positioista.
* **Milloin käyttää.** Käytä tätä suljettuihin positioihin. Käytä `order_history()`-metodia toimeksianto-/kauppahistoriaan.

---

## 🎯 Tarkoitus

Käytä sitä historiallisten suljettujen positioiden hakemiseen:

* Hae suljetut positiot päivämääräväliltä
* Analysoi positioiden suorituskykyä
* Laske voitto/tappio positiota kohden
* Tarkastele suljettuja kauppoja
* Suodata avausajan mukaan
* Sivutustuki suurille tietojoukoille

---

## 📚 Opetusohjelma

Yksityiskohtaisen rivi riviltä -selityksen ja esimerkkien osalta katso:
**-> [positions_history - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Metodin signatuuri

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**Pyyntöviesti:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Vastausviesti:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 Syöte

| Parametri       | Tyyppi                                      | Kuvaus                                               |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, pakollinen) | Positioiden lajittelutila               |
| `open_from`     | `datetime` (valinnainen)                       | Avausaikasuodattimen alku (UTC)                      |
| `open_to`       | `datetime` (valinnainen)                       | Avausaikasuodattimen loppu (UTC)                        |
| `page`          | `int` (valinnainen)                            | Sivunumero sivutukselle (oletus 0)               |
| `size`          | `int` (valinnainen)                            | Kohteita per sivu (oletus 0 = kaikki)                     |
| `deadline`      | `datetime` (valinnainen)                       | Määräaika gRPC-kutsulle (UTC datetime)            |
| `cancellation_event` | `asyncio.Event` (valinnainen)             | Tapahtuma operaation peruuttamiseksi                        |

**Käyttö:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hae viimeisten 7 päivän aikana avatut positiot
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ Tuloste - `PositionsHistoryData`

| Kenttä              | Tyyppi                         | Python-tyyppi                | Kuvaus                                   |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Lista historiallisista positiotietueista |
| `total_count`       | `int32`                        | `int`                        | Täsmäävien positioiden kokonaismäärä kaikilla sivuilla |
| `next_page_token`   | `string`                       | `str`                        | Kursori seuraavalle sivulle (tyhjä, jos viimeinen) |

**Jokainen PositionHistoryInfo sisältää:**

| Kenttä             | Tyyppi             | Kuvaus                                               |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Indeksi tulosjoukossa                                |
| `position_ticket`  | `uint64`           | Position ticket-tunnus                               |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Toimeksiannon tyyppi (BUY, SELL jne.) |
| `open_time`        | `Timestamp`        | Position avausaika (palvelimen aika)                 |
| `open_time_utc`    | `Timestamp`        | Position avausaika (UTC)                             |
| `close_time`       | `Timestamp`        | Position sulkemisaika (palvelimen aika)              |
| `close_time_utc`   | `Timestamp`        | Position sulkemisaika (UTC)                          |
| `volume`           | `double`           | Position volyymi loteissa                            |
| `open_price`       | `double`           | Avaushinta                                          |
| `close_price`      | `double`           | Sulkemishinta                                        |
| `stop_loss`        | `double`           | Stop loss -taso                                      |
| `take_profit`      | `double`           | Take profit -taso                                    |
| `market_value`     | `double`           | Markkina-arvo                                        |
| `commission`       | `double`           | Veloitettu komissio                                  |
| `fee`              | `double`           | Lisämaksut                                           |
| `profit`           | `double`           | Position voitto/tappio                               |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Kommentti                                            |
| `symbol`           | `string`           | Symbolin nimi                                        |
| `magic`            | `int64`            | Magic number (EA-tunniste)                           |

---

## 🧱 Liittyvät enumit (protosta)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Lajittele avausajan mukaan nousevasti |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Lajittele avausajan mukaan laskevasti |
| `AH_POSITION_TICKET_ASC` | 2 | Lajittele ticket-tunnuksen mukaan nousevasti |
| `AH_POSITION_TICKET_DESC` | 3 | Lajittele ticket-tunnuksen mukaan laskevasti |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Määritelty tiedostossa `mt5-term-api-account-helper.proto`. Käytetään `PositionHistoryInfo`-rakenteessa toimeksiannon tyypin ilmaisemiseen.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | BUY-markkinatoimeksianto |
| `AH_ORDER_TYPE_SELL` | 1 | SELL-markkinatoimeksianto |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit -odottava toimeksianto |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit -odottava toimeksianto |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop -odottava toimeksianto |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop -odottava toimeksianto |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit -odottava toimeksianto |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit -odottava toimeksianto |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Sulkeminen vastakkaisella positiolla |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Suodata osto-positiot
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"BUY-positio: {pos.position_ticket}")
```

---

## 🧩 Huomioita ja vinkkejä

* **Suodata avausajan mukaan:** `open_from` ja `open_to` suodattavat positiot sen mukaan, milloin ne avattiin, ei milloin suljettiin.
* **Sivutus:** Käytä `page`- ja `size`-parametreja suurille tietojoukoille. Aseta `size=0` saadaksesi kaikki tulokset.
* **Automaattinen uudelleenyhdistäminen:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan.
* **Yhteys vaaditaan:** Kutsu ensin `connect_by_host_port()` tai `connect_by_server_name()`.
* **Säieturvallisuus:** Turvallista kutsua samanaikaisesti useista asyncio-tehtävistä.
* **UUID:n käsittely:** Palvelin generoi terminaali-instanssin UUID:n automaattisesti, jos sitä ei anneta. Eksplisiittistä hallintaa varten (esim. streaming-skenaarioissa) välitä `id_=uuid4()` konstruktorille.

---

## 🔗 Käyttöesimerkit

### 1) Hae viimeisten 30 päivän suljetut positiot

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
        # Viimeiset 30 päivää
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Suljettuja positioita: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Laske suljettujen positioiden kokonaisvoitto

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Laske suljettujen positioiden kokonaisvoitto"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Hae kaikki
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Suljettujen positioiden tilastot:")
    print(f"  Positioita yhteensä: {len(data.history_positions)}")
    print(f"  Bruttovoitto: ${total_profit:+.2f}")
    print(f"  Komissio: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Nettovoitto: ${net_profit:+.2f}")

    return net_profit

# Käyttö:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analysoi voittoprosentti

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analysoi suljettujen positioiden suorituskyky"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nPositioanalyysi:")
    print(f"  Yhteensä: {total}")
    print(f"  Voitot: {wins} ({win_rate:.1f}%)")
    print(f"  Tappiot: {losses}")
    print(f"  Keskim. voitto: ${avg_win:.2f}")
    print(f"  Keskim. tappio: ${avg_loss:.2f}")
    print(f"  Voittokerroin: {result['profit_factor']:.2f}")

    return result

# Käyttö:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Hae parhaat ja huonoimmat positiot

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Hae parhaiten ja huonoiten menestyneet positiot"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Järjestä voiton mukaan
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\n{limit} parasta positiota:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\n{limit} huonointa positiota:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Käyttö:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Hae positiot symbolin mukaan

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Hae suljetut positiot tietylle symbolille"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\n{symbol} suljetut positiot: {len(symbol_positions)}")
    print(f"Voitto yhteensä: ${total_profit:+.2f}")

    return symbol_positions

# Käyttö:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Vie CSV:ään

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Vie suljetut positiot CSV:ään"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Vietiin {len(data.history_positions)} positiota tiedostoon {filename}")

# Käyttö:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Yleiset mallit

### Laske päivittäinen voitto

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Laske voitto päivää kohden suljetuista positioista"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### Hae positiot sivutuksella

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Hae kaikki positiot sivutuksella"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 Katso myös

* [order_history](./order_history.md) - Hae historialliset toimeksiannot ja kaupat
* [opened_orders](./opened_orders.md) - Hae tällä hetkellä avoimet positiot
* [positions_total](./positions_total.md) - Hae avoimien positioiden lukumäärä
