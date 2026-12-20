# Ordin de cumpărare la piață cu SL și TP (`buy_market_with_sltp`)

> **Metodă MT5Sugar:** trimite un ordin de cumpărare la piață cu nivelurile Stop Loss și Take Profit specificate.

**Informații despre API**

* **Method:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Rezultat:** identificatorul ordinului, ca `int`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def buy_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parametri

| Parametru | Tip | Obligatoriu | Valoare implicită | Descriere |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nu | `None` | Simbolul tranzacționat. Dacă lipsește, se folosește simbolul implicit. |
| `volume` | `float` | Nu | `0.01` | Volumul ordinului, în loturi. |
| `sl` | `Optional[float]` | Nu | `None` | Nivelul Stop Loss, ca preț absolut. |
| `tp` | `Optional[float]` | Nu | `None` | Nivelul Take Profit, ca preț absolut. |
| `sl_pips` | `Optional[float]` | Nu | `None` | Distanța până la Stop Loss, în pips. Dacă este transmisă, are prioritate față de `sl`. |
| `tp_pips` | `Optional[float]` | Nu | `None` | Distanța până la Take Profit, în pips. Dacă este transmisă, are prioritate față de `tp`. |
| `comment` | `str` | Nu | `""` | Comentariul ordinului, vizibil în terminal. |
| `magic` | `int` | Nu | `0` | Identificatorul numeric al strategiei sau al robotului. |

---

## Valoare returnată

| Tip | Descriere |
|------|-------------|
| `int` | Identificatorul ordinului din `result.order`. |

**Excepții:**

- `ValueError` dacă nu ai transmis simbolul și nu există unul implicit.
- `RuntimeError` dacă serverul returnează un cod diferit de `10009`. Verifică starea ordinului înainte de a retrimite cererea.

---

## 🏛️ Comportament

**Ce face metoda:**

- Trimite un ordin de cumpărare la piață, cu prețul Ask citit înainte de trimitere.
- Include nivelurile Stop Loss și Take Profit furnizate în cerere.
- Acceptă prețuri absolute și distanțe în pips.
- Calculează nivelurile exprimate în pips față de cotația folosită în cerere.

**Caracteristici:**

- Pentru o cumpărare, SL se stabilește sub nivelul de referință, iar TP peste.
- Poți alege separat, pentru fiecare nivel, un preț absolut sau o distanță în pips.
- Implementarea convertește distanța prin `pips × point × 10`.
- Dacă folosești pips, metoda citește valoarea `point` din proprietățile simbolului.
- Cererea include o abatere admisă de zece puncte. Conversia presupune că un pip are zece puncte.

---

## ⚡ Implementare

```
MT5Sugar.buy_market_with_sltp()
    ↓ citește cotația
MT5Service.get_symbol_tick()
    ↓ dacă ai transmis distanțe în pips, citește
MT5Sugar.get_symbol_info()
    ↓ calculează nivelurile SL și TP
    ↓ construiește OrderSendRequest cu SL și TP
MT5Service.place_order()
    ↓ apelează
MT5Account.order_send()
    ↓ trimite cererea gRPC
TradingHelperService.OrderSend()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar citește prețul Ask din ultimul tick disponibil.
2. Dacă ai transmis `sl_pips` sau `tp_pips`, MT5Sugar citește valoarea `point` a simbolului.
3. Calculează nivelurile exprimate în pips: `SL = ask − sl_pips × point × 10`, `TP = ask + tp_pips × point × 10`.
4. Construiește `OrderSendRequest` și completează `stop_loss` și `take_profit` dacă au fost specificate.
5. Trimite cererea prin MT5Service și MT5Account.
6. Dacă serverul confirmă execuția cu `10009`, returnează identificatorul ordinului.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:823`
- MT5Service: `src/pymt5/mt5_service.py:929`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1911`

---

## Când se folosește

**Folosește `buy_market_with_sltp()` când:**

- Vrei să incluzi nivelurile de ieșire în cererea inițială.
- Ai definit nivelurile de preț sau distanțele până la SL și TP.
- Ai nevoie de un apel care să calculeze prețurile nivelurilor exprimate în pips.
- Intenționezi să trimiți ordinul la piață.

**Metode și condiții conexe:**

- Pentru un ordin la piață fără niveluri de ieșire, folosește `buy_market()`.
- După deschiderea unei poziții, nivelurile ei se pot modifica prin `modify_position_sltp()`.
- Pentru a aplica reguli de risc, verifică nivelurile și condițiile de executare ale simbolului.

---

## 🔗 Exemple

### Exemplul 1. Distanțe exprimate în pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Trimite ordinul cu SL la 50 pips și TP la 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss la 50 pips sub cotația Ask de referință
        tp_pips=100,  # Take Profit la 100 pips peste cotația Ask de referință
        comment="Raport al distanțelor 1:2"
    )

    print(f"Identificatorul ordinului de cumpărare: {ticket}")
    print("SL: 50 pips, TP: 100 pips (raport al distanțelor 1:2)")

# Exemplu de rezultat:
# Identificatorul ordinului de cumpărare: 123456795
# SL: 50 pips, TP: 100 pips (raport al distanțelor 1:2)
```

### Exemplul 2. Niveluri exprimate ca prețuri absolute

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Citește cotația Ask înainte de trimitere
    ask = await sugar.get_ask()  # 1.0850

    # Trimite ordinul de cumpărare cu nivelurile SL și TP specificate
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss la 1,0800
        tp=1.0950,  # Take Profit la 1,0950
        comment="Niveluri de suport și rezistență"
    )

    print(f"Ask înainte de trimitere: {ask}. Ordin nr. {ticket}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Exemplul 3. Estimarea volumului pentru un risc țintă

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Folosește 1% din sold ca buget țintă de risc
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # Bugetul țintă de 1%

    # În acest exemplu, Stop Loss este la o distanță de 50 pips
    # Folosește calculul de volum oferit de MT5Sugar
    sl_pips = 50
    volume = await sugar.calculate_position_size("EURUSD", 1.0, sl_pips)

    # Trimite ordinul cu un raport al distanțelor de 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=2 * sl_pips,  # Distanță de două ori mai mare decât până la SL
        comment=f"Buget țintă de risc: ${risk_amount:.2f}"
    )

    print(f"Identificatorul ordinului: {ticket}")
    print(f"Buget țintă de risc: ${risk_amount:.2f} (1% din soldul de ${balance:.2f})")
    print(f"Volum calculat: {volume:.2f} loturi")
```

---

## Greșeli frecvente

**1. Confundarea priorității parametrilor**
```python
# Poți combina un SL fix cu un TP exprimat în pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Preț absolut pentru SL
    tp_pips=100     # Distanță în pips pentru TP
)
# Dacă sunt transmise ambele forme pentru același nivel, distanța în pips are prioritate
```

Alege forma potrivită pentru fiecare nivel.
```python
# Opțiunea 1. Ambele distanțe în pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Opțiunea 2. Ambele niveluri ca prețuri absolute
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**2. Inversarea nivelurilor SL și TP la cumpărare**
```python
# Exemplu de niveluri inversate: SL peste Ask și TP sub Ask
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # Peste cotația de referință
    tp=1.0800   # Sub cotația de referință
)
# Serverul poate respinge combinația de niveluri
```

Pentru cumpărare, stabilește SL sub nivelul de referință și TP peste acesta.
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Cu 50 pips sub Ask în acest exemplu
    tp=1.0950   # Cu 100 pips peste Ask în acest exemplu
)
```

**3. Distanțe SL și TP sub minimul brokerului**
```python
# Brokerul poate respinge nivelurile aflate prea aproape de cotație
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Exemplu de distanță care poate fi prea mică
        tp_pips=2
    )
except RuntimeError as e:
    print(f"Ordinul a eșuat: {e}")  # Serverul poate raporta niveluri nevalide
```

Verifică distanța minimă raportată pentru simbol înainte de a alege nivelurile.
```python
# Distanța minimă este în puncte. Aplică aceeași conversie ca metoda.
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Distanța ilustrativă trebuie verificată pentru simbol
    tp_pips=40
)
```

---

## Recomandări de utilizare

**Exprimă raportul distanțelor SL și TP**
```python
# Distanța până la TP este de două ori mai mare decât cea până la SL
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips în acest exemplu

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="Raport al distanțelor 1:2"
)
```

**Compară separat riscul monetar pentru fiecare simbol**
```python
# Aceeași distanță în pips poate reprezenta sume diferite între simboluri
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol}: ordin de cumpărare nr. {ticket}")
```

**Estimează riscul monetar înainte de a trimite ordinul**
```python
# Calculează o estimare pentru un cont în USD, fără costuri de executare
sl_pips = 50
volume = 0.1

# Ipoteză pentru EURUSD: un pip valorează aproximativ 1 USD la 0,1 loturi
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risc estimat: ${risk_dollars:.2f} pentru {volume} loturi și SL la {sl_pips} pips")

if risk_dollars <= 100:  # Prag orientativ ales pentru exemplu
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Vezi și

- [sell_market_with_sltp](sell_market_with_sltp.md) — vânzare la piață cu SL și TP.
- [buy_limit_with_sltp](buy_limit_with_sltp.md) — Buy Limit cu SL și TP.
- [buy_market](../4.%20Simple_Trading/buy_market.md) — cumpărare la piață fără SL și TP.
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — modifică nivelurile unei poziții deschise.
