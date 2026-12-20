# Průvodce uživatelským sandboxem

## Co to je?

Toto je **váš sandbox** pro psaní vlastního obchodního kódu pro MT5 v Pythonu. Nastavení připojení je již hotové – stačí jen doplnit vlastní obchodní logiku!

## 🏁 Rychlý start

1. **Case je již aktivní v main.py**
   - Otevřete `examples/main.py`
   - Case „17" pro uživatelský sandbox je připraven k použití

2. **Otevřete `examples/5_usercode/17_usercode.py`**
   - Napište svůj kód nebo odkomentujte příklady

3. **Spusťte:**
   ```bash
   cd examples
   python main.py usercode
   ```

To je vše! Váš kód se spustí s plným připojením k MT5.

## Jak používat

### Možnost 1: Odkomentujte příklady

Soubor obsahuje 5 příkladů připravených k použití:

```python
# Příklad 1: Získání zůstatku účtu (Sugar – nejsnadnější)
# balance = await sugar.get_balance()
# print(f"Zůstatek: {balance:.2f}")
```

Stačí odstranit `#` a aktivovat je!

### Možnost 2: Napište vlastní kód

Svoji logiku přidejte mezi značky:

```python
# =================================================================
# SEM NAPIŠTE SVŮJ KÓD
# =================================================================

# Sem přijde vaše obchodní strategie...

# TODO: Sem napište svoji obchodní logiku
```

## Dostupné příkazy

Svůj kód spustíte pomocí:

```bash
# Z adresáře examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Co je již nakonfigurováno

+ **Connection** – terminál MT5 připojený přes gRPC

+ **Configuration** – načtená z `examples/0_common/settings.json`

+ **account** – nízkoúrovňový gRPC klient (MT5Account)

+ **service** – středně úrovňový wrapper (MT5Service)

+ **sugar** – vysokoúrovňové Sugar API (MT5Sugar)

+ **async/await** – všechny metody jsou asynchronní

## 🧩 Mohu kombinovat úrovně API?

**Ano!** Všechny tři úrovně můžete použít ve stejném souboru:

```python
# Nízká úroveň (přímý gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Střední úroveň (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Vysoká úroveň (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Všechny tři proměnné jsou dostupné současně:

- `account` – pro plnou kontrolu (gRPC protobuf)
- `service` – pro pohodlné metody (vrstva Service)
- `sugar` – pro nejjednodušší použití (Sugar API)

## Rychlá reference

### Získání informací o účtu

```python
# Sugar API (nejsnadnější)
balance = await sugar.get_balance()
print(f"Zůstatek: {balance:.2f}")

# Service API (více podrobností)
account_info = await service.get_account_summary()
print(f"Zůstatek: {account_info.balance:.2f} {account_info.currency}")
print(f"Vlastní kapitál:  {account_info.equity:.2f}")

# Account API (plná kontrola)
summary = await account.account_summary()
print(f"Zůstatek: {summary.account_balance:.2f}")
```

### Získání aktuální ceny

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Otevření market pokynu

```python
# Sugar API (nejsnadnější)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Pokyn otevřen: #{ticket}")
except Exception as e:
    print(f"Pokyn se nezdařil: {e}")

# Se SL/TP v pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Výpočet velikosti pozice podle rizika (2 % se SL 50 pips)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Zadání čekajícího pokynu

```python
# Buy Limit s absolutní cenou a SL/TP v pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop s absolutní cenou
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit s absolutní cenou a SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Získání otevřených pozic

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Otevřené pozice: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Zisk: {pos.profit:.2f}")

# Service API s filtry
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Uzavření pozic

```python
# Uzavření konkrétní pozice
await sugar.close_position(ticket)

# Uzavření všech pozic pro daný symbol
await sugar.close_all_positions("EURUSD")

# Uzavření všech pozic (všechny symboly)
await sugar.close_all_positions()
```

### Úprava pozice

```python
# Úprava SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Úprava pouze Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Úprava pouze Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Výpočet velikosti pozice

```python
# Výpočet velikosti pozice podle rizika
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Objem pro riziko 2 % se SL 20 pips: {volume:.2f} lot")

# Poté použijte vypočtený objem
ticket = await sugar.buy_market("EURUSD", volume)
```

## Návratové kódy (RetCodes)

**Po obchodních operacích vždy kontrolujte returned_code!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Sestavení požadavku
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market pokyn (cenu doplní broker)
    # ... další pole
)

result = await service.place_order(request)

# Kontrola RetCode
if result.returned_code == 10009:  # Úspěch pro market pokyny
    print(f"[OK] Pokyn otevřen: #{result.order}")
elif result.returned_code == 10008:  # Úspěch pro čekající pokyny
    print(f"[OK] Čekající pokyn zadán: #{result.order}")
else:
    print(f"[X] Pokyn se nezdařil: {result.comment} (kód {result.returned_code})")
```

**Běžné RetCodes:**

- `10009` – Market pokyn úspěšně proveden
- `10008` – Čekající pokyn úspěšně zadán
- `10019` – Nedostatek peněz (nedostatečná marže)
- `10016` – Neplatné stopy (SL/TP příliš blízko ceně)
- `10018` – Trh uzavřen

Úplný seznam: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Zpracování chyb

PyMT5 používá ke zpracování chyb výjimky Pythonu:

### 1. Chyby připojení / sítě

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Chyba připojení nebo sítě: {e}")
    return
```

### 2. Chyby obchodních operací (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Obchod zamítnut: {result.comment}")
```

**Vždy kontrolujte OBOJE!**

### Doporučený vzor:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Úspěch: Pokyn #{result.order}")
    else:
        print(f"[X] Neúspěch: {result.comment} (kód: {result.returned_code})")

except Exception as e:
    print(f"[X] Chyba: {e}")
```

## 📝 Dokumentace

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) – kompletní reference API (43 metod)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) – středně úrovňový wrapper (37 metod)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) – vysokoúrovňové Sugar API (62 metod + 7 vlastností)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) – všechny ENUMy na jednom místě

## 🔑 Konfigurace

Konfigurace se čte ze souboru `examples/0_common/settings.json` pomocí `load_settings()` — to je jediná konfigurace, kterou příklady používají (neexistuje žádná vrstva `.env`).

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

Povinné: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` je volitelný — zálohuje se na proměnnou prostředí `MRPC_API_KEY` a poté na `"TRIAL"`.

Loader najdete v [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py).

## Tipy

1. **Začněte jednoduše** – odkomentujte jeden příklad po druhém

2. **Používejte Sugar API** – metody jako `buy_market_with_pips()` a
`calculate_position_size()` jsou snadnější než nízká úroveň

3. **Kontrolujte returned_code** – obchodní operace vždy ověřujte (10009 = úspěch)

4. **Testujte na demu** – nejprve se ujistěte, že používáte demo účet!

5. **Čtěte dokumentaci** – [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) vysvětluje všechny chybové kódy

6. **Používejte async/await** – všechny metody jsou asynchronní

7. **Type hints** – používejte automatické doplňování v IDE pro lepší vývojářský zážitek

8. **Prohlédněte si příklady** – ve složce `examples/` najdete 15+ funkčních příkladů

## Běžné chyby

[X] **Zapomenuté await**
```python
balance = sugar.get_balance()  # NEZAPOMEŇTE na await!
```

[+] **Vždy používejte await**
```python
balance = await sugar.get_balance()
```

[X] **Nekontrolování výjimek**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Žádný try/except!
```

[+] **Vždy zpracovávejte výjimky**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Pokyn otevřen: #{ticket}")
except Exception as e:
    print(f"Chyba: {e}")
```

[X] **Nekontrolování returned_code**
```python
result = await service.place_order(request)
# Předpokládá se, že je to úspěch!
```

[+] **U obchodních operací kontrolujte returned_code**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Obchod se nezdařil: {result.comment}")
    return
```

## Kde získat pomoc

- **Typy protobuf**: všechny definice protobuf najdete ve složce `package/MetaRpcMT5/`
- **Chybové kódy**: viz [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Příklady**: funkční kód najdete ve složce `examples/`
- **Dokumentace API**: kompletní referenci najdete ve složce docs

## Příklad: Kompletní obchodní strategie

Zde je kompletní příklad demonstrující správné zpracování chyb:

```python
async def run_user_code():
    """Vaše funkce sandboxu – sem napište svůj kód!"""

    try:
        # Načtení konfigurace
        config = load_settings()
    except Exception as e:
        print(f"Chyba konfigurace: {e}")
        return

    try:
        # Připojení k MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Chyba připojení: {e}")
        return

    # Vytvoření wrapperů service a sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Získání informací o účtu
    try:
        balance = await sugar.get_balance()
        print(f"Zůstatek: {balance:.2f}")
    except Exception as e:
        print(f"Chyba zůstatku: {e}")
        return

    # Výpočet velikosti pozice podle rizika (1 % se SL 50 pips)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Chyba velikosti pozice: {e}")
        return

    # Otevření pozice s vypočteným objemem
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Pozice otevřena: #{ticket} s {volume:.2f} lot")
    except Exception as e:
        print(f"Chyba pokynu: {e}")
        return

    print("Spuštění strategie dokončeno!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Šťastné obchodování!**
