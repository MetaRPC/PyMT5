# Váš první projekt za 10 minut (Python)

> **Praktický rychlý start** - Vytvořte malý, kompletní skript v PyMT5: připojte se, přečtěte kotaci, obchodujte s dimenzováním podle rizika a vytvořte report.

---

## Krok 0: Získejte svůj API klíč

Pro připojení k endpointům MetaRPC (`mt5.mrpc.pro:443`) si získejte svůj API klíč:

1. Zaregistrujte se zdarma na [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Vygenerujte si API token v dashboardu na [https://mrpc.pro/my](https://mrpc.pro/my).
3. Mějte token po ruce — předejte jej přes proměnnou prostředí `MRPC_API_KEY` (nebo předejte literální hodnotu `TRIAL` pro první pohled bez klíče).

Před spuštěním skriptu nastavte proměnnou ve svém shellu:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Potřebujete také **demo** účet MT5 (login / heslo / server, např. `MetaQuotes-Demo`) — viz [MT5 for Beginners](MT5_For_Beginners.md), kde se dozvíte, jak jej vytvořit.

---

## Krok 1: Nastavte svůj projekt

Třívrstvé SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) se dodává společně s repozitářem, takže jej naklonujte a nainstalujte nízkoúrovňového klienta:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

V kořeni repozitáře vytvořte soubor `main.py`. Každé volání je asynchronní, takže celý skript běží uvnitř `asyncio.run(...)`.

---

## Krok 2: Připojení

PyMT5 je organizováno do **tří vrstev**, které můžete libovolně kombinovat — nízkoúrovňová `MT5Account` (čisté gRPC), střední `MT5Service` (typované objekty) a vysokoúrovňová `MT5Sugar` (jednořádkové pomocné metody). Tento projekt využívá přívětivou vrstvu **Sugar**, která obaluje zbylé dvě:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Sestavíme nízkoúrovňového klienta (session id se vygeneruje a připojí automaticky).
    account = MT5Account(
        user=591129415,                  # váš MT5 login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # adresa brány MetaRPC
    )

    # Obalíme jej do Service + Sugar, s výchozím symbolem pro každou pomocnou metodu.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Připojení podle názvu brokera/clusteru (využívá výše uvedené přihlašovací údaje).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("připojeno?", sugar.is_connected())
```

> Nechcete mít tajné údaje natvrdo v kódu? Načtěte `user` / `password` z proměnných prostředí a svůj API klíč předejte přes `MRPC_API_KEY` (nebo `TRIAL` pro rychlý test bez klíče). Viz [Getting Started → API Key](GETTING_STARTED.md).

---

## Krok 3: Podívejte se na trh

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` vrací objekt `PriceInfo` s atributy `.bid`, `.ask`, `.spread` (ask − bid, v cenových jednotkách) a `.time`.

---

## Krok 4: Obchodování s dimenzováním podle rizika

Nechte SDK, aby za vás stanovilo velikost pozice — riskujte 1 % zůstatku na 20pipsovém stop lossu, s cílem 40 pipů:

```python
    # Stanovíme velikost obchodu: riziko 1 % zůstatku na 20pipsovém stopu.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Předběžná kontrola před odesláním čehokoli brokerovi.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # Market BUY se SL/TP vyjádřenými v pipsech.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"otevřeno #{ticket}, objem {lots} lots")
```

`can_open_position()` vrací dvojici `(can_open, reason)`; `buy_market_with_pips()` vrací **ticket pozice**.

---

## Krok 5: Správa a reporting

```python
    print("otevřené pozice:", await sugar.count_open_positions())
    print("plovoucí P/L:", await sugar.get_total_profit())

    # Uklidíme po demu — zavřeme vše, co jsme otevřeli.
    await sugar.close_all_positions()

    # Denní souhrn, přímo z historie pozic.
    stats = await sugar.get_daily_stats()
    print(f"dnes: {stats.deals_count} obchodů, netto {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` vrací počet pozic, které zavřelo; `get_daily_stats()` vrací objekt `DailyStats` s atributy `.deals_count`, `.profit`, `.volume`, `.commission` a `.swap`.

---

## Krok 6: Spusťte to

```bash
python main.py
```

Měli byste vidět příznak připojení, živou kotaci, ticket otevřené pozice a denní souhrn, například:

```
připojeno? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
otevřeno #123456789, objem 0.5 lots
otevřené pozice: 1
plovoucí P/L: -0.17
dnes: 1 obchodů, netto -0.02
```

---

## 🚀 Kam dál

Gratulujeme! Vytvořili jste kompletní smyčku připojení → kotace → obchod → report. Dále:

- Streamování živých cen → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Strategické smyčky → **[Strategies Overview](../Strategies/Strategies.Master.Overview.md)**.
- Všechny pomocné metody → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 metod + 7 vlastností).
- Kompletní API terminálu → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 metod).
