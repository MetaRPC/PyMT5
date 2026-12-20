# Hae symbolin kaupankäyntisessioiden ajat

> **Pyyntö:** hae symbolin kaupankäyntisession alku- ja loppuajat.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_info_session_trade(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määritys:** `SymbolInfoSessionTrade` (määritelty tiedostossa `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae symbolin kaupankäyntisession alku- ja loppuajat tietylle viikonpäivälle.
* **Miksi tarvitset sitä.** Tiedä, milloin voit tehdä kauppoja symboleilla, ja ymmärrä kaupankäyntiaikojen ja noteerausaikojen erot.
* **Milloin käyttää.** Käytä tarkistaaksesi, milloin kaupankäynti on sallittua, vahvistaaksesi toimeksiantojen tekoajat ja suunnitellaksesi automaattisen kaupankäynnin aikatauluja.

---

## 🎯 Tarkoitus

Käytä tätä kaupankäyntisessioiden aikataulujen kyselyyn:

* Hae symbolin kaupankäyntisession tunnit jokaiselle päivälle
* Tarkista, milloin toimeksiantojen teko on sallittua
* Vahvista kaupankäyntiajat vs. noteerausajat
* Suunnittele automaattisen kaupankäynnin aikataulut
* Ymmärrä sessioiden tauot
* Koordinoi markkinoiden aukioloaikojen kanssa

---

## 📚 Opastus

Yksityiskohtainen rivi riviltä -selitys esimerkkeineen:
**-> [symbol_info_session_trade - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Metodin allekirjoitus

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**Pyyntöviesti:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Vastausviesti:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 Syöte

| Parametri       | Tyyppi                    | Kuvaus                       |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (pakollinen)        | Symbolin nimi                |
| `day_of_week`   | `DayOfWeek` (enum)        | Viikonpäivä (SUNDAY, MONDAY, jne.) |
| `session_index` | `int` (pakollinen)        | Session indeksi (yleensä 0 pääsessiolle) |
| `deadline`    | `datetime` (valinnainen)     | gRPC-kutsun määräaika (UTC-päivämäärä ja -aika) |
| `cancellation_event` | `asyncio.Event` (valinnainen) | Tapahtuma operaation peruuttamiseksi |

---

## ⬆️ Tuloste

| Kenttä  | Tyyppi      | Python-tyyppi | Kuvaus                |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Session alkuaika (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Session loppuaika (google.protobuf.Timestamp)   |

**Palautusarvo:** Metodi palauttaa `SymbolInfoSessionTradeData`-objektin, jossa on `from`- ja `to`-Timestamp-kentät.

---

## 🧱 Liittyvät enumit (protosta)

> **Huomautus:** Käytä Python-koodissa vakioita suoraan `market_info`-moduulista.

### `DayOfWeek`

Määritelty tiedostossa `mt5-term-api-market-info.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SUNDAY` | 0 | Sunnuntai |
| `MONDAY` | 1 | Maanantai |
| `TUESDAY` | 2 | Tiistai |
| `WEDNESDAY` | 3 | Keskiviikko |
| `THURSDAY` | 4 | Torstai |
| `FRIDAY` | 5 | Perjantai |
| `SATURDAY` | 6 | Lauantai |

**Käyttö Pythonissa:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae maanantain kaupankäyntisessio
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Kaupankäyntiajat: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Huomautuksia ja vinkkejä

* **Automaattinen uudelleenyhteys:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai palvelimen aikakatkaisuun asti).
* **Timestamp-muoto:** `from`- ja `to`-kentät ovat `google.protobuf.Timestamp`-objekteja, joilla on `seconds`- ja `nanos`-attribuutit.
* **Ajan tulkinta:** Ajat edustavat sekunteja keskiyöstä (00:00) määritetylle päivälle.
* **Session indeksi:** Useimmilla symboleilla on yksi pääsessio (indeksi 0). Joillakin voi olla useita sessioita (lounastauot jne.).
* **Useita sessioita:** Jos symbolilla on useita kaupankäyntisessioita päivässä, käytä eri `session_index`-arvoja (0, 1, 2...).
* **Aikavyöhyke:** Ajat ovat brokerin palvelimen aikavyöhykkeessä, eivät UTC:ssä.
* **Ei sessiota:** Jos sessiota ei ole, metodi voi palauttaa virheen tai nolla-timestampit.
* **Kaupankäynti- vs. noteeraussessiot:** Kaupankäyntisessiot (jolloin toimeksiantoja voi tehdä) voivat erota noteeraussessioista (jolloin hinnat päivittyvät). Käytä molempia metodeja ymmärtääksesi markkinoiden koko aikataulun.

---

## 🔗 Käyttöesimerkkejä

### 1) Hae maanantain kaupankäyntisessio

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae maanantain kaupankäyntisessio
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Maanantain kaupankäyntisessio:")
print(f"  Alkaa: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Päättyy: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Hae kaikki viikon kaupankäyntisessiot

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Sunnuntai",
    market_info_pb2.MONDAY: "Maanantai",
    market_info_pb2.TUESDAY: "Tiistai",
    market_info_pb2.WEDNESDAY: "Keskiviikko",
    market_info_pb2.THURSDAY: "Torstai",
    market_info_pb2.FRIDAY: "Perjantai",
    market_info_pb2.SATURDAY: "Lauantai"
}

print("EURUSD-kaupankäyntisessiot:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} Ei sessiota")
```

### 3) Vertaa kaupankäynti- ja noteeraussessioita

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae kaupankäyntisessio
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Hae noteeraussessio
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD maanantain sessiot:")
print(f"  Kaupankäynti: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Noteeraus: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Kaupankäynti- ja noteeraussessiot eroavat toisistaan!")
```

### 4) Tarkista, onko kaupankäynti sallittua nyt

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Tarkista, onko kaupankäynti sallittua nykyhetkellä"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Monday=1 datetimessa, Monday=1 enumissa
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Nykyinen aika sekunteina keskiyöstä
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Tarkista, ollaanko kaupankäyntisession sisällä
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Käyttö
if await is_trading_allowed(account, "EURUSD"):
    print("Kaupankäynti on SALLITTU")
else:
    print("Kaupankäynti on SULJETTU")
```

### 5) Hae kaikki päivän sessiot (useita sessioita)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Hae kaikki symbolin kaupankäyntisessiot tiettynä päivänä"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Enintään 10 sessiota
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Tarkista, onko sessio kelvollinen
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# Käyttö
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Löytyi {len(sessions)} kaupankäyntisessio(ta):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sessio {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Hae sessio aikakatkaisun kanssa

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Sessio haettu onnistuneesti")
except Exception as e:
    print(f"Aikakatkaisu tai virhe: {e}")
```

---

## 📚 Katso myös

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Hae noteeraussessioiden ajat
* [symbol_info_integer](./symbol_info_integer.md) - Hae muut symbolin integer-ominaisuudet
* [symbol_info_double](./symbol_info_double.md) - Hae symbolin double-ominaisuudet
