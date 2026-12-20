# Portfolio Rebalancer Orkestratörü

> Birden fazla sembolden oluşan portföyü hedef ağırlıklarında tutar. Pozisyon hacimlerini hesap özkaynağına göre belirler, her sembolün payını izler ve sapma eşiği aşıldığında dağılımı hedef değerlere döndürmek için işlem yapar.

!!! warning "Yalnızca demo amaçlıdır — gerçek kullanım için hazır değildir"
    Bu orkestratör, stratejinin temel fikrini ve kullanılan API çağrılarını gösterir. Canlı ortamda kullanmadan önce pozisyon büyüklüğü doğru belirlenmeli; slippage kontrolü, kayıt tutma, izleme ve kapsamlı testler eklenmelidir. Yalnızca **demo hesapta** çalıştırın.

→ Kaynak: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Ne yapar

Birden fazla sembolde hedef dağılımı korur (ör. EURUSD %40 / GBPUSD %30 / USDJPY %30). Mevcut özkaynağa göre her hedef için uygun hacmi hesaplayıp pozisyonları açar, ardından her sembolün özkaynak içindeki payını izler. Bir sembolün payındaki sapma `rebalance_threshold` değerini aşınca hedef dağılıma dönmek için işlem yapar.

## Nasıl çalışır

1. Hesap özkaynağını okur ve hedef yüzdelere göre her sembol için işlem hacmini hesaplar.
   *(ör. özkaynak $9,600 ise EURUSD %40 ≈ 0.64 lot, GBPUSD %30 ≈ 0.48 lot)*
2. Portföy pozisyonlarını açar (her hedef için bir pozisyon).
3. `stream_position_profits()` üzerinden P&L değerlerini akış halinde alır ve her sembolün güncel portföy payını yeniden hesaplar.
4. Herhangi bir semboldeki sapma `rebalance_threshold` değerini aşarsa yeniden dengeleme başlatır: portföydeki payı hedefin üzerinde olan sembolleri azaltır, payı hedefin altında kalanlara ekleme yapar.
5. `duration_minutes` boyunca çalışır ve çıkışta portföydeki tüm pozisyonları kapatır.

## Parametreler

| Parametre | Tür | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Akış verileri ve kotasyonlar. |
| `sugar` | `MT5Sugar` | — | Hesap ve sembol bilgileri, pozisyonlar, pozisyon açma ve kapatma işlemleri. |
| `targets` | `list[PortfolioTarget]` | — | Hedef dağılım (aşağıya bakın). |
| `rebalance_threshold` | `float` | `5.0` | Yeniden dengelemeyi başlatan minimum sapma yüzdesi. |
| `check_interval_ms` | `int` | `5000` | Portföy dağılımının kontrol edilme aralığı (ms). |
| `dry_run` | `bool` | `False` | Yeniden dengeleme işlemlerini uygulamadan kaydeder. |

`PortfolioTarget` alanları: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` veya `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` döngüyü çalıştırır.

## Örnek senaryo

Hedef dağılım: EURUSD %40 / GBPUSD %30 / USDJPY %30. Fiyat hareketlerinden sonra EURUSD’nin payı %50’ye (+%10), GBPUSD ve USDJPY’nin payı ise ayrı ayrı %25’e (−%5) çıkar. Yeniden dengeleme yapılır: EURUSD azaltılır, GBPUSD ve USDJPY artırılır ve dağılım tekrar %40/%30/%30 olur.

## Çalıştırma

```bash
cd examples
python main.py rebalancer    # alternatifler: portfolio veya menü öğesi [15]
```

## Temel kullanım

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget, orkestratör modülünde tanımlıdır (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Kullanılan API metotları

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (`OrderCloseRequest` ile pozisyonları kapatır).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Notlar

- Hacimler özkaynak ve hedef yüzdelere göre hesaplanır; bu nedenle demo pozisyonları oldukça büyük olabilir (çoğu zaman her biri 0.5–1.0 lot). Güvenlik üst sınırı 5.0 lot’tur.
- Demo, **demo hesaplarda çalışacak şekilde tasarlanmıştır**: basit bir teminat tahmini kullanır (lot başına yaklaşık $6,000) ve `order_check()` / `order_calc_margin()` çağrılarını atlar.
- Çalışma sona erdiğinde portföydeki tüm pozisyonlar otomatik kapatılır.

## Ayrıca bakınız

- [Stratejiler — Ana Genel Bakış](../Strategies.Master.Overview.md)
- [Grid işlem stratejisi](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
