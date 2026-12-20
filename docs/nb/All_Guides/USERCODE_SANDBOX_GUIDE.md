# Guide til UserCode-sandkassen

## Hva er dette?

Dette er **sandkassen din** for å skrive egen MT5-handelskode i Python. Tilkoblingen er allerede satt opp – du trenger bare å legge til handelslogikken!

## 🏁 Hurtigstart

1. **Saken er allerede aktiv i main.py**
   - Åpne `examples/main.py`
   - Sak «17» for UserCode-sandkassen er klar til bruk

2. **Åpne `examples/5_usercode/17_usercode.py`**
   - Skriv koden din eller fjern kommentartegn fra eksemplene

3. **Kjør:**
   ```bash
   cd examples
   python main.py usercode
   ```

Det er alt! Koden din kjører med full MT5-tilkobling.

## Slik bruker du den

### Alternativ 1: Fjern kommentartegn fra eksemplene

Filen inneholder 5 ferdige eksempler:

```python
# Eksempel 1: Hent kontosaldo (Sugar – enklest)
# balance = await sugar.get_balance()
# print(f"Saldo: {balance:.2f}")
```

Bare fjern `#` for å aktivere!

### Alternativ 2: Skriv din egen kode

Legg logikken din mellom markørene:

```python
# =================================================================
# DIN KODE HER
# =================================================================

# Handelsstrategien din her...

# TODO: Skriv handelslogikken din her
```

## Tilgjengelige kommandoer

Kjør koden med:

```bash
# Fra examples-mappen
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Hva som allerede er satt opp

+ **Tilkobling** – MT5-terminalen er koblet til via gRPC

+ **Konfigurasjon** – lastet fra `examples/0_common/settings.json`

+ **account** – gRPC-klient på lavnivå (MT5Account)

+ **service** – wrapper på mellomnivå (MT5Service)

+ **sugar** – Sugar API på høyt nivå (MT5Sugar)

+ **async/await** – alle metoder er asynkrone

## 🧩 Kan jeg blande API-nivåer?

**Ja!** Du kan bruke alle tre nivåene i samme fil:

```python
# Lavnivå (direkte gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mellomnivå (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Høynivå (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Alle tre variablene er tilgjengelige samtidig:

- `account` – for full kontroll (gRPC protobuf)
- `service` – for praktiske metoder (Service-laget)
- `sugar` – for enklest mulig bruk (Sugar API)

## Hurtigreferanse

### Hent kontoinformasjon

```python
# Sugar API (enklest)
balance = await sugar.get_balance()
print(f"Saldo: {balance:.2f}")

# Service API (flere detaljer)
account_info = await service.get_account_summary()
print(f"Saldo: {account_info.balance:.2f} {account_info.currency}")
print(f"Egenkapital:  {account_info.equity:.2f}")

# Account API (full kontroll)
summary = await account.account_summary()
print(f"Saldo: {summary.account_balance:.2f}")
```

### Hent gjeldende pris

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Åpne markedsordre

```python
# Sugar API (enklest)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordre åpnet: #{ticket}")
except Exception as e:
    print(f"Ordre mislyktes: {e}")

# Med SL/TP i pip
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Regn ut posisjonsstørrelse etter risiko (2 % med 50 pip SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Legg inn ventende ordre

```python
# Buy Limit med absolutt pris og SL/TP i pip
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop med absolutt pris
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit med absolutt pris og SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Hent åpne posisjoner

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Åpne posisjoner: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Gevinst: {pos.profit:.2f}")

# Service API med filtre
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Lukk posisjoner

```python
# Lukk en bestemt posisjon
await sugar.close_position(ticket)

# Lukk alle posisjoner for symbolet
await sugar.close_all_positions("EURUSD")

# Lukk alle posisjoner (alle symboler)
await sugar.close_all_positions()
```

### Endre posisjon

```python
# Endre SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Endre bare Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Endre bare Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Regn ut posisjonsstørrelse

```python
# Regn ut posisjonsstørrelse etter risiko
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volum for 2 % risiko med 20 pip SL: {volume:.2f} lot")

# Bruk deretter det beregnede volumet
ticket = await sugar.buy_market("EURUSD", volume)
```

## Returkoder (RetCodes)

**Sjekk alltid returned_code etter handelsoperasjoner!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Bygg forespørselen
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Markedsordre (prisen fylles av broker)
    # ... andre felt
)

result = await service.place_order(request)

# Sjekk RetCode
if result.returned_code == 10009:  # Suksess for markedsordrer
    print(f"[OK] Ordre åpnet: #{result.order}")
elif result.returned_code == 10008:  # Suksess for ventende ordrer
    print(f"[OK] Ventende ordre lagt inn: #{result.order}")
else:
    print(f"[X] Ordre mislyktes: {result.comment} (kode {result.returned_code})")
```

**Vanlige RetCodes:**

- `10009` – Markedsordre utført
- `10008` – Ventende ordre lagt inn
- `10019` – Ikke nok penger (for lite margin)
- `10016` – Ugyldige stops (SL/TP for nær prisen)
- `10018` – Markedet er stengt

Full liste: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Feilhåndtering

PyMT5 bruker Python-unntak for feilhåndtering:

### 1. Tilkoblings-/nettverksfeil

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Tilkoblings- eller nettverksfeil: {e}")
    return
```

### 2. Feil i handelsoperasjoner (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Handelen ble avvist: {result.comment}")
```

**Sjekk alltid BEGGE!**

### Anbefalt mønster:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Suksess: Ordre #{result.order}")
    else:
        print(f"[X] Mislyktes: {result.comment} (kode: {result.returned_code})")

except Exception as e:
    print(f"[X] Feil: {e}")
```

## 📝 Dokumentasjon

- [MT5Account – hovedoversikt](../MT5Account/MT5Account.Master.Overview.md) – Full API-referanse (43 metoder)
- [MT5Service – oversikt](../MT5Service/MT5Service.Overview.md) – Wrapper på mellomnivå (37 metoder)
- [MT5Sugar – hovedoversikt](../MT5Sugar/MT5Sugar.Master.Overview.md) – Sugar API på høyt nivå (62 metoder + 7 properties)
- [Referanse for bruk av enums](ENUMS_USAGE_REFERENCE.md) – Alle ENUM-er på ett sted

## 🔑 Konfigurasjon

Konfigurasjonen leses fra `examples/0_common/settings.json` av `load_settings()` — det er den eneste konfigurasjonen eksemplene bruker (det finnes ikke noe `.env`-lag).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Påkrevd: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` er valgfritt — den faller tilbake til miljøvariabelen `MRPC_API_KEY`, deretter til `"TRIAL"`.

Se [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) for innlasteren.

## Tips

1. **Start enkelt** – fjern kommentartegn fra ett eksempel om gangen

2. **Bruk Sugar API** – metoder som `buy_market_with_pips()` og 
`calculate_position_size()` er enklere enn lavnivå

3. **Sjekk returned_code** – valider alltid handelsoperasjoner (10009 = suksess)

4. **Test på demo** – sørg for at du bruker demokonto først!

5. **Les dokumentasjonen** – [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) forklarer alle feilkoder

6. **Bruk async/await** – alle metoder er asynkrone

7. **Type hints** – bruk autofullføring i IDE for bedre utviklingsflyt

8. **Se på eksemplene** – se mappen `examples/` for 15+ fungerende eksempler

## Vanlige feil

[X] **Glemte å bruke await**
```python
balance = sugar.get_balance()  # IKKE glem await!
```

[+] **Bruk alltid await**
```python
balance = await sugar.get_balance()
```

[X] **Sjekker ikke unntak**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Ingen try/except!
```

[+] **Håndter alltid unntak**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordre åpnet: #{ticket}")
except Exception as e:
    print(f"Feil: {e}")
```

[X] **Sjekker ikke returned_code**
```python
result = await service.place_order(request)
# Antar at det er suksess!
```

[+] **Sjekk returned_code for handelsoperasjoner**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Handelen mislyktes: {result.comment}")
    return
```

## Få hjelp

- **Protobuf-typer**: Se mappen `package/MetaRpcMT5/` for alle protobuf-definisjoner
- **Feilkoder**: Se [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Eksempler**: Se mappen `examples/` for fungerende kode
- **API-dokumentasjon**: Se docs-mappen for full referanse

## Eksempel: Komplett handelsstrategi

Her er et komplett eksempel som viser riktig feilhåndtering:

```python
async def run_user_code():
    """Sandkassefunksjonen din – skriv koden din her!"""

    try:
        # Last konfigurasjonen
        config = load_settings()
    except Exception as e:
        print(f"Konfigurasjonsfeil: {e}")
        return

    try:
        # Koble til MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Tilkoblingsfeil: {e}")
        return

    # Opprett service- og sugar-wrappere
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Hent kontoinformasjon
    try:
        balance = await sugar.get_balance()
        print(f"Saldo: {balance:.2f}")
    except Exception as e:
        print(f"Saldofeil: {e}")
        return

    # Regn ut posisjonsstørrelse etter risiko (1 % med 50 pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Feil ved posisjonsstørrelse: {e}")
        return

    # Åpne posisjon med beregnet volum
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Posisjon åpnet: #{ticket} med {volume:.2f} lot")
    except Exception as e:
        print(f"Ordrefeil: {e}")
        return

    print("Strategien er fullført!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**God handel!**
