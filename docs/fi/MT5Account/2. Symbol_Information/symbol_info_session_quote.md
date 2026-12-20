# Hae symbolin noteeraussessioiden ajat

> **Pyyntö:** hae symbolin noteeraussession alku- ja loppuajat.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_info_session_quote(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määritys:** `SymbolInfoSessionQuote` (määritelty tiedostossa `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae symbolin noteeraussession alku- ja loppuajat tietylle viikonpäivälle.
* **Miksi tarvitset sitä.** Tiedä, milloin voit vastaanottaa symbolien hintanoteerauksia, ja ymmärrä markkinoiden aukioloajat.
* **Milloin käyttää.** Käytä symbolin noteerausten saatavuuden tarkistamiseen, automaattisen kaupankäynnin aikataulujen suunnitteluun ja markkinoiden avautumisaikojen vahvistamiseen.

---

## 🎯 Tarkoitus

Käytä tätä noteeraussessioiden aikataulujen kyselyyn:

* Hae symbolin noteeraussession tunnit jokaiselle päivälle
* Tarkista, milloin hintapäivitykset ovat saatavilla
* Vahvista markkinoiden avautumis-/sulkeutumisajat
* Suunnittele noteerausten seuranta-aikataulut
* Ymmärrä sessioiden tauot
* Koordinoi kaupankäyntisessioiden kanssa

---

## 📚 Opastus

Yksityiskohtainen rivi riviltä -selitys esimerkkeineen:
**-> [symbol_info_session_quote - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Metodin allekirjoitus

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**Pyyntöviesti:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Vastausviesti:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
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

**Palautusarvo:** Metodi palauttaa `SymbolInfoSessionQuoteData`-objektin, jossa on `from`- ja `to`-Timestamp-kentät.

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

# Hae maanantain noteeraussessio
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Alkaa: {getattr(session, 'from').seconds}s, Päättyy: {session.to.seconds}s")
```

---

## 🧩 Huomautuksia ja vinkkejä

* **Automaattinen uudelleenyhteys:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai palvelimen aikakatkaisuun asti).
* **Timestamp-muoto:** `from`- ja `to`-kentät ovat `google.protobuf.Timestamp`-objekteja, joilla on `seconds`- ja `nanos`-attribuutit.
* **Ajan tulkinta:** Ajat edustavat sekunteja keskiyöstä (00:00) määritetylle päivälle.
* **Session indeksi:** Useimmilla symboleilla on yksi pääsessio (indeksi 0). Joillakin voi olla useita sessioita (lounastauot jne.).
* **Useita sessioita:** Jos symbolilla on useita noteeraussessioita päivässä, käytä eri `session_index`-arvoja (0, 1, 2...).
* **Aikavyöhyke:** Ajat ovat brokerin palvelimen aikavyöhykkeessä, eivät UTC:ssä.
* **Ei sessiota:** Jos sessiota ei ole, metodi voi palauttaa virheen tai nolla-timestampit.

---

## 🔗 Käyttöesimerkkejä

### 1) Hae maanantain noteeraussessio

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae maanantain noteeraussessio
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Maanantain noteeraussessio:")
print(f"  Alkaa: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Päättyy: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Hae kaikki viikon noteeraussessiot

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

print("EURUSD-noteeraussessiot:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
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

### 3) Muunna timestamp luettavaksi ajaksi

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Muunna protobuf-Timestamp datetime.time-muotoon"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Hae sessio
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Muunna time-objekteiksi
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Noteeraussessio: {from_time} - {to_time}")
# Tuloste: Noteeraussessio: 00:00:00 - 23:59:59
```

### 4) Tarkista, onko symbolilla noteeraussessio tiettynä päivänä

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Tarkista, onko symbolilla noteeraussessio määritettynä päivänä"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Tarkista, onko sessiolla kelvolliset ajat (ei nolla)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Käyttö
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD:lla on noteerauksia lauantaina")
else:
    print("EURUSD:lla EI ole noteerauksia lauantaina")
```

### 5) Hae sessio aikakatkaisun kanssa

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Sessio haettu onnistuneesti")
except Exception as e:
    print(f"Aikakatkaisu tai virhe: {e}")
```

### 6) Tarkista useiden sessioiden olemassaolo (lounastauot)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Hae kaikki symbolin noteeraussessiot tiettynä päivänä"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Enintään 10 sessiota
        try:
            session = await account.symbol_info_session_quote(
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
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Löytyi {len(sessions)} noteeraussessio(ta):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sessio {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Katso myös

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Hae kaupankäyntisessioiden ajat
* [symbol_info_integer](./symbol_info_integer.md) - Hae muut symbolin integer-ominaisuudet
* [symbol_info_double](./symbol_info_double.md) - Hae symbolin double-ominaisuudet
