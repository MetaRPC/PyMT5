# Trailing Stop Orchestrator

> Automatizovaná správa trailing stop-lossu s inteligentním automatickým zavíráním. Otevírá testovací pozice, sleduje je v reálném čase a posouvá stop-loss blíž k ceně, aby uzamkl zisk — a přitom uřezává pozice, které uvíznou nebo ztrácejí.

!!! warning "Pouze demonstrace — není připraveno pro produkci"
    Tento orchestrátor ukazuje myšlenku strategie a volání API za ní. Skutečné nasazení potřebuje řádné dimenzování pozic, kontrolu skluzu, logování, monitorování a rozsáhlé testování. Spouštějte jej pouze na **demo účtu**.

→ Zdroj: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Co dělá

Udržuje ochranný stop-loss posouvaný za ziskovou pozicí tak, aby jste si po obrátce ceny ponechali většinu zisku, místo abyste jej celý vrátili. Vynucuje také dvě bezpečnostní východiska: tvrdý strop ztráty a timeout „nevyšlo to včas".

Spravuje **pouze pozice, které sám otevřel** (sledované podle ticket), takže zbytek vašeho účtu nechává nedotčený.

## Jak to funguje

1. Automaticky otevře 2 testovací pozice (BUY + SELL, každá `0.01` lotu).
2. Streamuje jejich živé P&L přes `stream_position_profits()` každou sekundu.
3. **Kontroly automatického zavření** (při každé aktualizaci):
   - ztráta překročí `max_loss_pips` → okamžitě zavřít;
   - zisk nedosáhl `activation_profit_pips` během `max_wait_minutes` → zavřít.
4. **Aktivace trailingu** (zisk ≥ `activation_profit_pips`):
   - stop začne následovat cenu ve vzdálenosti `trail_distance_pips` za ní;
   - stop se vždy pohybuje jen v příznivém směru (nikdy se neuvolňuje).
5. Každých 30 sekund vypíše podrobný stav s odpočtovými časovači.
6. Běží po dobu `duration_minutes`, poté vypíše souhrn s celkovým P&L.

## Parametry

| Parametr | Typ | Výchozí | Význam |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Typovaná facade používaná pro streamování, kotace a `modify_order`. |
| `sugar` | `MT5Sugar` | — | Vysokoúrovňové pomocné metody (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Vzdálenost udržovaná mezi cenou a stopem, jakmile je trailing aktivní. |
| `activation_profit_pips` | `float` | `30.0` | Minimální zisk, než se trailing zapne. |
| `update_interval_ms` | `int` | `1000` | Jak často stream pozice reportuje (ms). |
| `symbols` | `list \| None` | `None` | Omezit na tyto symboly (`None` = všechny). |
| `dry_run` | `bool` | `False` | Logovat zamýšlené akce bez úpravy pokynů. |
| `max_wait_minutes` | `float` | `2.0` | Automaticky zavřít, pokud se trailing během této doby nikdy neaktivuje. |
| `max_loss_pips` | `float` | `50.0` | Automaticky zavřít, jakmile ztráta překročí tuto hodnotu. |
| `managed_tickets` | `list \| None` | `None` | Spravovat pouze tyto tickety (`None` = každá pozice). |

`await start(duration_minutes=3.0, cancellation_event=None)` spouští smyčku.

## Příklad scénáře

BUY EURUSD na 1.2000 — trail 20 pipů, aktivace 30 pipů, max ztráta 50 pipů, max čekání 2 min.

- **Ziskové:** cena → 1.2040 (+40p) aktivuje trailing, SL nastaven na 1.2020. Cena → 1.2060 (+60p), SL → 1.2040. Cena se obrátí na 1.2038 → SL na 1.2040 se spustí = **uzamčeno +40 pipů**.
- **Žádná aktivace:** cena osciluje ±10p po dobu 2 minut (nikdy nedosáhne +30p) → automatické zavření kolem nuly.
- **Velká ztráta:** cena klesne na 1.1950 (−50p) → automatické zavření na stropu ztráty.

## Spuštění

```bash
cd examples
python main.py trailing      # nebo: trailingstop, nebo položka nabídky [11]
```

## Minimální použití

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Použité metody API

- **MT5Service:** `stream_position_profits()` (jádro), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Poznámky

- Posouvá stop **pouze** v příznivém směru — uzamyká zisk, nikdy nerozšiřuje riziko.
- Velikost pipu se odvozuje pro každý symbol: u 3/5místných symbolů 1 pip = 10 bodů.
- Streamování (1 s) udržuje nízkou latenci; `Ctrl+C` spustí elegantní ukončení přes událost zrušení.
- `dry_run=True` loguje každou zamýšlenou úpravu/zavření bez zásahu do účtu — použijte jej k bezpečnému sledování logiky.

## Viz také

- [Strategie — Master Overview](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
