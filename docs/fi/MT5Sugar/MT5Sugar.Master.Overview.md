# MT5Sugar - Yleiskatsaus

> Korkean tason mukavuusmetodit MetaTrader 5 -kaupankäynnin automatisointiin Pythonilla

**MT5Sugar** käärii `MT5Service`-instanssin (koostaminen, ei periytyminen) ja lisää mukavia metodeja seuraaviin tarkoituksiin:

- Riskiin perustuva position koon määritys (prosenttiriski, pip-pohjainen SL/TP)
- Automaattinen volyymin ja hinnan normalisointi
- Massaoperaatiot (kaikkien positioiden sulkeminen, useiden kauppojen hallinta)
- Historian analysointi ja tilastot
- Kauppaa edeltävä validointi ja marginaalin tarkistus
- Reaaliaikainen P/L-seuranta ja positioiden seuranta
- Yksinkertaistettu yhteyden hallinta

---

## Navigointi kategorioittain

### 🔌 [01] YHTEYS

**Yhdistä MT5-terminaaliin ja tarkista yhteyden tila**

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `quick_connect()` | Yhdistä klusterin nimellä (SUOSITELTU) | [Ohje](1.%20Connection/quick_connect.md) |
| `is_connected()` | Tarkista, onko yhteys MT5:een | [Ohje](1.%20Connection/is_connected.md) |
| `ping()` | Varmista, että yhteys on elossa | [Ohje](1.%20Connection/ping.md) |

---

### 💰 [02] TILIN OMINAISUUDET

**Nopea pääsy tilin saldoon ja marginaalimittareihin**

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `get_balance()` | Tilin saldo (vain realisoitunut voitto) | [Ohje](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Nykyinen equity (saldo + kelluva P/L) | [Ohje](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Tällä hetkellä käytetty marginaali | [Ohje](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Käytettävissä oleva marginaali uusille positioille | [Ohje](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Marginaalitaso prosentteina (Equity / Margin x 100) | [Ohje](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Kaikkien avoimien positioiden kelluva voitto/tappio yhteensä | [Ohje](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Täydellinen tilin tilannekuva yhdellä kutsulla | [Ohje](2.%20Account_Properties/get_account_info.md) |

**Property-syntaksi:**

- `balance` -- asynkroninen ominaisuus, vastaa `get_balance()`-metodia | [Ohje](2.%20Account_Properties/balance_property.md)

**Tietorakenteet:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] HINNAT JA NOTEERAUKSET

**Nykyisten markkinahintojen käsittely**

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `get_bid()` | Symbolin nykyinen BID-hinta | [Ohje](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Symbolin nykyinen ASK-hinta | [Ohje](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Nykyinen spread (ASK - BID) hintayksiköissä | [Ohje](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Täydellinen hinnan tilannekuva (bid, ask, spread, time) | [Ohje](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Odota kelvollista hintaa aikakatkaisun kanssa | [Ohje](3.%20Prices_Quotes/wait_for_price.md) |

**Tietorakenteet:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] YKSINKERTAINEN KAUPANKÄYNTI

**Aseta markkina- ja ehdolliset toimeksiannot ilman SL/TP:tä**

#### Markkinatoimeksiannot

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `buy_market()` | BUY nykyiseen ASK-hintaan | [Ohje](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL nykyiseen BID-hintaan | [Ohje](4.%20Simple_Trading/sell_market.md) |

#### Ehdolliset toimeksiannot

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- osta nykyisen hinnan alapuolelta | [Ohje](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- myy nykyisen hinnan yläpuolelle | [Ohje](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- osta nykyisen hinnan yläpuolelta (breakout) | [Ohje](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- myy nykyisen hinnan alapuolelle (breakdown) | [Ohje](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] KAUPANKÄYNTI SL/TP:LLÄ

**Aseta toimeksiannot Stop Lossilla ja Take Profitilla yhdellä kutsulla**

Tukee sekä absoluuttisia hinta-arvoja että pip-pohjaista merkintätapaa `sl_pips` / `tp_pips` -parametrien kautta.

#### Markkinatoimeksiannot SL/TP:llä

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY SL/TP:llä (hinnat tai pips) | [Ohje](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL SL/TP:llä (hinnat tai pips) | [Ohje](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Ehdolliset toimeksiannot SL/TP:llä

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit SL/TP:llä | [Ohje](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit SL/TP:llä | [Ohje](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Esimerkki:**
```python
# BUY EURUSD: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POSITIOIDEN HALLINTA

**Muokkaa ja sulje olemassa olevia positioita**

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `close_position()` | Sulje koko positio ticketin perusteella | [Ohje](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Osittainen sulkeminen määritellyllä volyymillä | [Ohje](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Sulje kaikki avoimet positiot (valinnaisesti symbolin mukaan) | [Ohje](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Muokkaa SL:ää ja/tai TP:tä (anna None säilyttääksesi) | [Ohje](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Muokkaa vain Stop Lossia | [Ohje](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Muokkaa vain Take Profitia | [Ohje](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POSITIOIDEN TIEDOT

**Kysele ja analysoi avoimia positioita**

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `get_open_positions()` | Hae kaikki avoimet positiot | [Ohje](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Hae tietty positio ticketin perusteella (None, jos ei löydy) | [Ohje](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Hae kaikki tietyn symbolin positiot | [Ohje](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Tarkista, onko positioita olemassa (valinnaisesti symbolin mukaan) | [Ohje](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Avoimien positioiden kokonaismäärä | [Ohje](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Kaikkien positioiden kelluva P/L yhteensä | [Ohje](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Tietyn symbolin kelluva P/L | [Ohje](7.%20Position_Information/get_profit_by_symbol.md) |

**Tietorakenteet:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORIA JA TILASTOT

**Hae kaupankäyntihistoria ja suorituskykyanalytiikka**

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `get_deals()` | Suljetut positiot määritellyltä ajanjaksolta | [Ohje](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Realisoitunut P/L yhteensä määritellyltä ajanjaksolta | [Ohje](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Kattavat päivittäiset tilastot | [Ohje](8.%20History_Statistics/get_daily_stats.md) |

**Mukavuus-wrapperit metodille `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (maanantaista nykyhetkeen)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Mukavuus-wrapperit metodille `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Tietorakenteet:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SYMBOLIN TIEDOT

**Symbolin ominaisuudet ja kaupankäyntiehdot**

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `get_symbol_info()` | Täydelliset symbolin parametrit yhdellä kutsulla | [Ohje](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Luettelo kaikista brokerin käytettävissä olevista symboleista | [Ohje](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Tarkista, onko symboli olemassa ja käytettävissä | [Ohje](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Pienin SL/TP-etäisyys (points) | [Ohje](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Symbolin hinnan desimaalitarkkuus | [Ohje](9.%20Symbol_Information/get_symbol_digits.md) |

**Tietorakenteet:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RISKIENHALLINTA

**Position koon määritys, marginaalilaskelmat ja kauppaa edeltävä validointi**

| Metodi | Kuvaus | Dokumentaatio |
|--------|-------------|---------------|
| `calculate_position_size()` | Laske lot-koko automaattisesti riskiprosentin mukaan | [Ohje](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Tietyn position tarvitsema marginaali | [Ohje](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Täysi kauppaa edeltävä validointi MT5:n order_check-toiminnolla | [Ohje](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Symbolin suurin kaupankäyntivolyymi | [Ohje](10.%20Risk_Management/get_max_lot_size.md) |

**Esimerkki:**
```python
# Laske lot-koko automaattisesti 2 %:n riskillä ja 50 pip SL:llä
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Yleiset käyttötapaukset

### 1. Yksinkertainen markkinatoimeksianto
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Positio avattu: #{ticket}")
```

### 2. Markkinatoimeksianto SL/TP:llä pipeissä
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} avattu (1:2 R:R)")
```

### 3. Riskiin perustuva position koon määritys
```python
symbol = "EURUSD"
risk_percent = 2.0      # Riski 2 % saldosta
sl_pips = 50            # 50 pip stop loss

# Laske lot-koko automaattisesti
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Validoi ennen kaupankäyntiä
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Ei voi käydä kauppaa: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Positio #{ticket} avattu (riskinä {risk_percent}%)")
```

### 4. Täydellinen kaupankäyntityönkulku
```python
# Vaihe 1: Yhdistä
await sugar.quick_connect("FxPro-MT5 Demo")

# Vaihe 2: Tarkista symboli
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symboli ei ole käytettävissä")

# Vaihe 3: Laske position koko (riski 2 %)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Vaihe 4: Validoi
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Ei voi käydä kauppaa: {reason}")

# Vaihe 5: Käy kauppaa
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Positio #{ticket} avattu")
```

### 5. Seuraa positioita ja sulje drawdownin perusteella
```python
total_profit = await sugar.get_total_profit()
print(f"Kelluva P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown 500 $ -- suljetaan kaikki positiot")
    closed_count = await sugar.close_all_positions()
    print(f"Suljettu {closed_count} positiota")
```

### 6. Päivittäinen suoritusraportti
```python
info = await sugar.get_account_info()
print(f"Tili: #{info.login}, Saldo: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Tänään -- Kaupat: {stats.deals_count}, Voitto: ${stats.profit:.2f}")
```

### 7. Symbolikohtainen analyysi
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} avoin positio: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} kelluva P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Suljettu {closed} positiota symbolille {symbol}")
```

### 8. Ehdollinen toimeksianto validoinnilla
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Hae nykyinen hinta
price_info = await sugar.get_price_info(symbol)
print(f"Nykyinen bid: {price_info.bid}, ask: {price_info.ask}")

# Validoi marginaali
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Riittämätön marginaali")

# Aseta Buy Limit nykyisen hinnan alapuolelle
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit asetettu: #{ticket}")
```

### 9. Viikoittainen suorituskyvyn seuranta
```python
deals = await sugar.get_deals_this_week()
print(f"Kaupat tällä viikolla: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Voittoprosentti: {win_rate:.1f}%")
    print(f"Voitto yhteensä: ${total_profit:.2f}")
```

### 10. Usean symbolin portfolio
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("PORTFOLION TILA")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} positiota, P/L: ${profit:.2f}")

print(f"\nKelluva P/L yhteensä: ${total_floating:.2f}")
```

---

## Liittyvä dokumentaatio

- **MT5Account** -- matalan tason gRPC/Proto-metodit | [MT5Account-yleiskatsaus](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- keskitason palvelukerros | [MT5Service-yleiskatsaus](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (tämä dokumentti) -- korkean tason mukavuusmetodit

---

## Arkkitehtuuri

```
MT5Sugar (korkea taso)  <-- Olet tässä
    |  Yksinkertaistettu kaupankäynti, riskienhallinta, analytiikka
    v
MT5Service (keskitaso)
    |  Tyyppimuunnos, aikakatkaisujen hallinta
    v
MT5Account (matala taso)
    |  Suorat gRPC/Protobuf-kutsut
    v
MetaTrader 5 -terminaali
```

**Kerrosvertailu:**

| Ominaisuus | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Monimutkaisuus | Matalan tason Proto | Keskitason tyypitetty | Korkean tason mukavuus |
| Oppimiskäyrä | Jyrkkä | Kohtalainen | Loiva |
| Monisanaisuus | Korkea | Keskitaso | Matala |
| Riskienhallinta | Manuaalinen | Manuaalinen | Sisäänrakennettu |
| Position koon määritys | Manuaalinen | Manuaalinen | Automaattinen |
| SL/TP | Vain hinnat | Vain hinnat | Pips tai hinnat |
| Käyttötapaus | Mukautetut wrapperit | Vakiosovellukset | Kaupankäyntibotit |

---

## Käytännöt

- Kaikki metodit ovat asynkronisia -- käytä aina `await`
- Hinnat ovat aina absoluuttisia (esim. 1.08500), ei suhteellisia
- Volyymit ilmaistaan aina lots-yksiköissä (esim. 0.1), ei valuuttayksiköissä
- **Points** -- pienin hinnan muutos (5-numeroiselle: 0.00001)
- **Pips** -- tavallinen treidausyksikkö (5-numeroiselle: 1 pip = 10 points = 0.0001)
- `sl_pips` / `tp_pips` -parametrit hyväksyvät pips-arvoja
- `get_min_stop_level()` palauttaa points-arvoja (ei pips)
- Aikakatkaisut ovat sisäänrakennettuja (tyypillisesti 5 sekuntia) -- ei tarvitse määrittää
- Kaikki ajat ovat MT5-palvelimen aikaa (ei paikallista aikaa)
- Symbolien nimet ovat kirjainkoon suhteen herkkiä -- käytä isoja kirjaimia (esim. "EURUSD")
- `get_profit()` palauttaa bruttovoiton -- ei vähennä komissiota/swapia. Käytä `get_daily_stats()` nettoa varten
- `get_deals()` palauttaa enintään 10 000 positiota pyyntöä kohti -- jaa suuret päivämäärävälit

---

## Parhaat käytännöt

### Riskienhallinta

```python
# KÄYTÄ AINA calculate_position_size riskiperusteisessa kaupankäynnissä
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Hyvä

# Älä käytä kiinteitä lot-kokoja -- ei skaalaudu tilin koon mukaan
# volume = 0.1  # Huono
```

### Kauppaa edeltävä validointi

```python
# VALIDOI AINA ennen kaupankäyntiä
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Ei voi käydä kauppaa: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Virheiden käsittely

```python
# TARKISTA AINA virheet
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Onnistui: #{ticket}")
except RuntimeError as e:
    print(f"Kauppa epäonnistui: {e}")
```

### Käytä pip-pohjaisia metodeja

```python
# Suosi pip-pohjaista merkintätapaa (intuitiivisempi)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Hyvä

# Hintojen manuaalisen laskemisen sijaan (virhealtis)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Huono -- manuaalinen laskenta
```

### Yhteyden hallinta

```python
# Tarkista yhteys ennen kaupankäyntiä
if not sugar.is_connected():  # is_connected() on synkroninen (ei await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Varmista pingillä
if not await sugar.ping():
    raise RuntimeError("Yhteys katkesi")
```

---

## Pika-aloitus

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Luo instanssit
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Yhdistä
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Laske position koko (riski 2 %)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Validoi
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Ei voi käydä kauppaa: {reason}")

    # 5. Käy kauppaa pipeillä
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Positio #{ticket} avattu")
    print(f"Riski: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Aloita metodeista `buy_market_with_sltp()`, `calculate_position_size()` ja `can_open_position()` -- nämä kolme metodia kattavat 80 % kaupankäyntitarpeista.
