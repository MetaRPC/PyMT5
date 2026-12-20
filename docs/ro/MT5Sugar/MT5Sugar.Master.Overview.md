# MT5Sugar — Prezentare generală

> Metode Python de nivel înalt pentru automatizarea tranzacționării în MetaTrader 5

**MT5Sugar** folosește o instanță `MT5Service` prin compoziție și oferă metode pentru:

- calcularea volumului pe baza riscului procentual și a distanței până la Stop Loss
- normalizarea automată a volumului și a prețurilor
- operațiuni în grup, precum închiderea mai multor poziții
- analiza istoricului și calcularea statisticilor
- verificarea cererilor și a marjei înainte de tranzacționare
- urmărirea pozițiilor și a profitului sau pierderii în timp real
- gestionarea conexiunii

---

## Categorii de metode

### 🔌 [01] CONECTARE

**Conectarea la terminalul MT5 și verificarea stării conexiunii**

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `quick_connect()` | Se conectează prin numele clusterului | [Documentație](1.%20Connection/quick_connect.md) |
| `is_connected()` | Verifică dacă există o conexiune la MT5 | [Documentație](1.%20Connection/is_connected.md) |
| `ping()` | Verifică dacă serverul răspunde | [Documentație](1.%20Connection/ping.md) |

---

### 💰 [02] PROPRIETĂȚILE CONTULUI

**Acces rapid la sold, capital propriu și marjă**

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `get_balance()` | Citește soldul contului | [Documentație](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Citește capitalul propriu curent, ajustat cu rezultatul pozițiilor deschise | [Documentație](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Citește marja utilizată | [Documentație](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Citește marja liberă disponibilă | [Documentație](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Citește nivelul marjei în procente (capital propriu / marjă × 100) | [Documentație](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Citește profitul sau pierderea nerealizată pentru pozițiile deschise | [Documentație](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Citește informațiile contului într-un singur apel | [Documentație](2.%20Account_Properties/get_account_info.md) |

**Acces prin proprietăți**

- `balance` — proprietate asincronă, echivalentă cu `get_balance()` | [Documentație](2.%20Account_Properties/balance_property.md)

**Structuri de date**

- `AccountInfo` — `login`, `balance`, `equity`, `profit`, `margin`, `free_margin`, `margin_level`, `leverage`, `currency` și `company`.

---

### 💹 [03] PREȚURI ȘI COTAȚII

**Citirea cotațiilor curente**

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `get_bid()` | Citește prețul Bid curent al simbolului | [Documentație](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Citește prețul Ask curent al simbolului | [Documentație](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Calculează spreadul curent (Ask minus Bid) în unități de preț | [Documentație](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Citește cotația curentă, cu Bid, Ask, spread și oră | [Documentație](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Așteaptă o cotație validă până la expirarea termenului-limită | [Documentație](3.%20Prices_Quotes/wait_for_price.md) |

**Structuri de date**

- `PriceInfo` — `symbol`, `bid`, `ask`, `spread` și `time`.

---

### 📦 [04] OPERAȚIUNI DE BAZĂ

**Plasarea ordinelor la piață și a ordinelor în așteptare**

#### Ordine la piață

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `buy_market()` | Trimite un ordin de cumpărare la piață | [Documentație](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | Trimite un ordin de vânzare la piață | [Documentație](4.%20Simple_Trading/sell_market.md) |

#### Ordine în așteptare

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `buy_limit()` | Plasează un Buy Limit sub prețul curent | [Documentație](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Plasează un Sell Limit peste prețul curent | [Documentație](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Plasează un Buy Stop peste prețul curent | [Documentație](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Plasează un Sell Stop sub prețul curent | [Documentație](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRANZACȚIONARE CU SL ȘI TP

**Plasarea ordinelor cu Stop Loss și Take Profit într-un singur apel**

Nivelurile se pot specifica fie ca prețuri absolute, fie ca distanțe în pips prin `sl_pips` și `tp_pips`.

#### Ordine la piață cu SL și TP

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | Trimite un ordin de cumpărare cu SL și TP în prețuri sau pips | [Documentație](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | Trimite un ordin de vânzare cu SL și TP în prețuri sau pips | [Documentație](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Ordine în așteptare cu SL și TP

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Plasează un Buy Limit cu SL și TP | [Documentație](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Plasează un Sell Limit cu SL și TP | [Documentație](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Exemplu**
```python
# Cumpărare EURUSD, cu SL la 50 pips și TP la 100 pips (raport risc/câștig 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] GESTIONAREA POZIȚIILOR

**Modificarea și închiderea pozițiilor existente**

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `close_position()` | Închide integral poziția indicată prin identificator | [Documentație](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Închide parțial poziția, cu volumul specificat | [Documentație](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Închide pozițiile deschise, cu filtrare opțională după simbol | [Documentație](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Modifică SL, TP sau ambele niveluri (`None` păstrează valoarea existentă) | [Documentație](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Modifică doar nivelul Stop Loss | [Documentație](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Modifică doar nivelul Take Profit | [Documentație](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] INFORMAȚII DESPRE POZIȚII

**Citirea și analizarea pozițiilor deschise**

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `get_open_positions()` | Citește toate pozițiile deschise | [Documentație](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Caută o poziție după identificator (`None` dacă lipsește) | [Documentație](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Citește toate pozițiile pentru un simbol | [Documentație](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Verifică dacă există poziții deschise, opțional pentru un singur simbol | [Documentație](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Numără pozițiile deschise | [Documentație](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Calculează rezultatul nerealizat pentru toate pozițiile | [Documentație](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Calculează rezultatul nerealizat pentru un simbol | [Documentație](7.%20Position_Information/get_profit_by_symbol.md) |

**Structuri de date**

- `PositionInfo` — include `ticket`, `symbol`, `volume`, `type`, `profit`, `stop_loss`, `take_profit`, `price_open` și `time`.

---

### 📊 [08] ISTORIC ȘI STATISTICI

**Acces la istoricul tranzacțiilor și la indicatorii de performanță**

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `get_deals()` | Citește pozițiile închise pentru intervalul ales | [Documentație](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Calculează rezultatul brut realizat pentru intervalul ales | [Documentație](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Calculează statisticile zilnice | [Documentație](8.%20History_Statistics/get_daily_stats.md) |

**Metode pentru apelarea `get_deals()` pe perioade uzuale**

- `get_deals_today()` — `Period.TODAY`, ziua curentă
- `get_deals_yesterday()` — `Period.YESTERDAY`, ziua anterioară
- `get_deals_this_week()` — `Period.THIS_WEEK`, de luni până în prezent
- `get_deals_this_month()` — `Period.THIS_MONTH`, luna curentă
- `get_deals_date_range(from_date, to_date)` — `Period.CUSTOM`, interval ales

**Metode pentru apelarea `get_profit()` pe perioade uzuale**

- `get_profit_today()` — `Period.TODAY`, ziua curentă
- `get_profit_this_week()` — `Period.THIS_WEEK`, săptămâna curentă
- `get_profit_this_month()` — `Period.THIS_MONTH`, luna curentă

**Structuri de date**

- `DailyStats` — `date`, `deals_count`, `profit`, `commission`, `swap` și `volume`.

---

### 🏷️ [09] INFORMAȚII DESPRE SIMBOLURI

**Proprietăți ale simbolurilor și condiții de tranzacționare**

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `get_symbol_info()` | Citește proprietățile simbolului într-un singur apel | [Documentație](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Listează simbolurile disponibile la broker | [Documentație](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Verifică dacă simbolul există și este disponibil | [Documentație](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Citește distanța minimă până la SL sau TP, în puncte | [Documentație](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Citește numărul de zecimale ale prețului | [Documentație](9.%20Symbol_Information/get_symbol_digits.md) |

**Structuri de date**

- `SymbolInfo` — `name`, `bid`, `ask`, `spread`, `digits`, `point`, `volume_min`, `volume_max`, `volume_step` și `contract_size`.

---

### 🛡️ [10] GESTIONAREA RISCULUI

**Calcularea volumului și a marjei, cu verificări înainte de tranzacționare**

| Metodă | Descriere | Documentație |
|--------|-------------|---------------|
| `calculate_position_size()` | Estimează volumul în funcție de riscul procentual | [Documentație](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Calculează marja necesară pentru o poziție | [Documentație](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Verifică o cerere de tranzacționare prin `order_check` | [Documentație](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Estimează volumul maxim tranzacționabil pentru simbol | [Documentație](10.%20Risk_Management/get_max_lot_size.md) |

**Exemplu**
```python
# Estimează volumul pentru un risc țintă de 2% și un Stop Loss la 50 pips
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Scenarii uzuale

### 1. Ordin simplu la piață
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Identificatorul ordinului: {ticket}")
```

### 2. Ordin la piață cu SL și TP în pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"Ordin de cumpărare nr. {ticket}, raport risc/câștig 1:2")
```

### 3. Calcularea volumului în funcție de risc
```python
symbol = "EURUSD"
risk_percent = 2.0      # Risc țintă de 2% din sold
sl_pips = 50            # Distanța până la Stop Loss, în pips

# Calculează volumul în loturi
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Verifică cererea înainte de trimitere
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Cererea nu a trecut verificarea: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Identificatorul ordinului: {ticket} (risc țintă: {risk_percent}%)")
```

### 4. Flux complet de tranzacționare
```python
# Pasul 1. Conectează-te
await sugar.quick_connect("FxPro-MT5 Demo")

# Pasul 2. Verifică simbolul
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Simbolul este indisponibil")

# Pasul 3. Calculează volumul pentru un risc țintă de 2%
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Pasul 4. Verifică cererea
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Cererea nu a trecut verificarea: {reason}")

# Pasul 5. Trimite ordinul
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Identificatorul ordinului: {ticket}")
```

### 5. Monitorizarea pozițiilor și închiderea la atingerea pragului de pierdere
```python
total_profit = await sugar.get_total_profit()
print(f"Profit sau pierdere nerealizată: ${total_profit:.2f}")

if total_profit < -500:
    print("Pierdere nerealizată de peste 500 USD. Se solicită închiderea tuturor pozițiilor.")
    closed_count = await sugar.close_all_positions()
    print(f"Poziții închise: {closed_count}")
```

### 6. Raport zilnic de tranzacționare
```python
info = await sugar.get_account_info()
print(f"Cont nr. {info.login}, sold: ${info.balance:.2f}, capital propriu: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Astăzi: {stats.deals_count} poziții închise, rezultat brut: ${stats.profit:.2f}")
```

### 7. Analiza pozițiilor pentru un simbol
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol}: {'există poziții deschise' if has_pos else 'nu există poziții deschise'}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol}: profit sau pierdere nerealizată de ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Poziții închise pentru {symbol}: {closed}")
```

### 8. Verificarea unui ordin în așteptare
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Citește cotația curentă
price_info = await sugar.get_price_info(symbol)
print(f"Bid curent: {price_info.bid}, Ask curent: {price_info.ask}")

# Compară marja estimată cu marja liberă
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Marjă insuficientă")

# Plasează un Buy Limit sub prețul Ask curent
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Ordin Buy Limit plasat, nr. {ticket}")
```

### 9. Urmărirea performanței săptămânale
```python
deals = await sugar.get_deals_this_week()
print(f"Poziții închise săptămâna aceasta: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Ponderea pozițiilor cu profit: {win_rate:.1f}%")
    print(f"Rezultat brut total: ${total_profit:.2f}")
```

### 10. Portofoliu cu mai multe simboluri
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("SITUAȚIA PORTOFOLIULUI")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} poziții, rezultat nerealizat: ${profit:.2f}")

print(f"\nRezultat nerealizat total: ${total_floating:.2f}")
```

---

## Documentație conexă

- **MT5Account** — metode gRPC și Protobuf de nivel jos | [Prezentare MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** — API de nivel intermediar | [Prezentare MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** — metode de nivel înalt, descrise în această pagină.

---

## Arhitectura

```
MT5Sugar (nivel înalt)
    |  Tranzacționare, gestionarea riscului și analiză
    v
MT5Service (nivel intermediar)
    |  Conversia tipurilor și gestionarea termenelor-limită
    v
MT5Account (nivel jos)
    |  Apeluri directe gRPC și Protobuf
    v
Terminalul MetaTrader 5
```

**Compararea nivelurilor**

| Caracteristică | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Interfață | Protobuf de nivel jos | Tipuri Python la nivel intermediar | Operațiuni de nivel înalt |
| Efort de învățare | Ridicat | Mediu | Redus |
| Volum de cod | Mare | Mediu | Mic |
| Gestionarea riscului | Manuală | Manuală | Metode dedicate |
| Calculul volumului | Manual | Manual | Automat |
| SL și TP | Prețuri | Prețuri | Prețuri sau pips |
| Utilizare | Integrări personalizate | Aplicații standard | Automatizarea tranzacționării |

---

## Convenții

- Apelează metodele asincrone cu `await`. `is_connected()` se apelează sincron.
- Parametrii de preț folosesc valori absolute, de exemplu `1.08500`.
- Volumul se exprimă în loturi, de exemplu `0.1`.
- **Punct** — unitatea de preț la precizia de afișare (0,00001 pentru o cotație cu cinci zecimale).
- **Pip** — unitate uzuală în tranzacționarea valutară (la EURUSD cu cinci zecimale, un pip înseamnă zece puncte, adică 0,0001).
- Parametrii `sl_pips` și `tp_pips` primesc distanțe în pips.
- `get_min_stop_level()` returnează distanța în puncte.
- Termenele-limită implicite depind de metodă.
- Pentru calcule bazate pe oră, verifică ce marcaj temporal returnează metoda folosită.
- Folosește numele exact din terminal, de exemplu `"EURUSD"`.
- `get_profit()` însumează profitul brut. `get_daily_stats()` raportează separat profitul, comisionul și swapul.
- `get_deals()` cere până la 10.000 de poziții per apel. Împarte intervalele mari dacă rezultatele depășesc limita.

---

## Recomandări de utilizare

### Gestionarea riscului

```python
# Estimează volumul în funcție de riscul țintă și distanța până la Stop Loss
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Volum estimat în loturi

# Verifică volumul rezultat după rotunjire și aplicarea limitelor simbolului.
# Un volum fix nu se adaptează la soldul contului.
```

### Verificarea înaintea tranzacției

```python
# Verifică cererea înainte să trimiți ordinul
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Cererea nu a trecut verificarea: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Tratarea erorilor

```python
# Tratează erorile raportate la trimiterea ordinului
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Identificatorul ordinului: {ticket}")
except RuntimeError as e:
    print(f"Ordinul nu a putut fi trimis: {e}")
```

### Calcularea nivelurilor în pips

```python
# Transmite direct distanțele în pips
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # SL la 50 pips și TP la 100 pips

# Dacă lucrezi cu prețuri absolute, calculează nivelul după cotație.
# ask = await sugar.get_ask("EURUSD")  # Cotația Ask curentă
# sl = ask - 0.00050  # Exemplu pentru o distanță de 5 pips la EURUSD
```

### Gestionarea conexiunii

```python
# Verifică starea conexiunii înainte de tranzacționare
if not sugar.is_connected():  # Metoda este sincronă
    await sugar.quick_connect("FxPro-MT5 Demo")

# Verifică dacă serverul răspunde
if not await sugar.ping():
    raise RuntimeError("Conexiunea cu serverul s-a pierdut")
```

---

## Pornire rapidă

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Creează instanțele
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Conectează-te
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Estimează volumul pentru un risc țintă de 2%
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Verifică cererea
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Cererea nu a trecut verificarea: {reason}")

    # 5. Trimite ordinul cu distanțele SL și TP în pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Identificatorul ordinului: {ticket}")
    print("Risc țintă: 2% | SL: 50 pips | TP: 100 pips | Raport risc/câștig: 1:2")
```

---

Poți estima volumul cu `calculate_position_size()`, verifica cererea cu `can_open_position()` și trimite ordinul cu `buy_market_with_sltp()`.
