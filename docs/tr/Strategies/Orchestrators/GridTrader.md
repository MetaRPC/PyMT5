# Grid Trader Orkestratörü

> Mevcut fiyatın çevresine sabit aralıklarla bekleyen stop emirleri yerleştirir. Bir emir tetiklenip kapandığında aynı seviyeye yenisini koyarak çalışma boyunca grid yapısını korur.

!!! warning "Yalnızca demo amaçlıdır — gerçek kullanım için hazır değildir"
    Bu orkestratör, stratejinin temel fikrini ve kullanılan API çağrılarını gösterir. Canlı ortamda kullanmadan önce pozisyon büyüklüğü doğru belirlenmeli; slippage kontrolü, kayıt tutma, izleme ve kapsamlı testler eklenmelidir. Yalnızca **demo hesapta** çalıştırın.

→ Kaynak: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Ne yapar

Merkez fiyatın üstünde ve altında sabit pip aralıklarıyla bekleyen emirlerden oluşan bir grid kurar. Her emrin take-profit seviyesi bir sonraki kademeye ayarlanır. Tetiklenen emir TP seviyesinde kapandığında gridin çalışmaya devam etmesi için aynı seviyeye yeni bir emir koyar. Bu yaklaşım yatay ve dalgalı piyasalar için uygundur.

## Nasıl çalışır

1. Mevcut fiyatı okur ve bu fiyatı merkez alarak grid seviyelerini hesaplar.
2. Bekleyen emirleri yerleştirir: hedging grid için üst seviyelere `BUY_STOP`, alt seviyelere `SELL_STOP` koyar.
3. `stream_opened_tickets()` aracılığıyla emir ve pozisyon ticket'larını düzenli aralıklarla sorgular.
4. Bir seviyedeki emir tetiklenip TP ile kapandığında aynı seviyeye yeni bir emir koyar.
5. Yapıyı `duration_minutes` süresince korur ve kapanırken tüm bekleyen emirleri iptal eder.

### İki çalışma modu

- **Hedging** (iki yönlü): üstte `BUY_STOP`, altta `SELL_STOP` kullanır; fiyatın her iki yöndeki dalgalanmasından yararlanmayı amaçlar.
- **Directional** (tek yönlü): yalnızca `BUY_STOP` veya `SELL_STOP` kullanır; belirgin bir trendi izler ve daha az işlem yapar.

## Parametreler

| Parametre | Tür | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Emir gönderme, ticket akışı ve kotasyonlar. |
| `sugar` | `MT5Sugar` | — | Point değeri ve basamak sayısı için `get_symbol_info()`. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` veya `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Seviyeler arasındaki mesafe. |
| `levels_above` | `int` | `3` | Merkezin üzerindeki kademe sayısı. |
| `levels_below` | `int` | `3` | Merkezin altındaki kademe sayısı. |
| `volume_per_level` | `float` | `0.01` | Her emir için kullanılacak hacim. |
| `take_profit_pips` | `float \| None` | `None` | TP mesafesi (`None` ise `grid_step_pips` kullanılır). |
| `update_interval_ms` | `int` | `1000` | Sorgulama aralığı (ms). |
| `dry_run` | `bool` | `False` | Gerçek emir göndermeden simülasyon yapar. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` döngüyü çalıştırır.

## Grid örneği

EURUSD, merkez 1.2000, kademe aralığı 20 pip, merkezin üstünde 3 / altında 3 seviye (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

1.2020 seviyesindeki BUY emri tetiklenip TP seviyesinde (1.2040) kapandığında, aynı seviyeye yeni bir `BUY_STOP` yerleştirilir.

## Çalıştırma

```bash
cd examples
python main.py grid          # alternatifler: gridtrading veya menü öğesi [13]
```

## Temel kullanım

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType, orkestratör modülünde tanımlıdır (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Kullanılan API metotları

- **MT5Service:** `stream_opened_tickets()` (temel polling metodu), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Notlar

- **Yatay (ranging)** piyasalarda daha iyi çalışır; güçlü ve tek yönlü bir trendde yanlış taraftaki stop emirleri art arda tetiklenebilir (bu durumda `DIRECTIONAL` kullanın).
- `OrderSendRequest` ile `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` kullanır; bekleyen emirleri `close_order()` ile iptal eder.
- Ticket takibi, event tabanlı `stream_trade_updates()` yerine **düzenli sorgulamaya dayalı** `stream_opened_tickets()` kullanır.
- Düzgün kapanış sırasında gridin oluşturduğu tüm bekleyen emirler iptal edilir.

## Ayrıca bakınız

- [Stratejiler — Ana Genel Bakış](../Strategies.Master.Overview.md)
- [İz süren Stop Loss](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
