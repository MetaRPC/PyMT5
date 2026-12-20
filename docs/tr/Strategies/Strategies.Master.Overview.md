# Stratejiler — Ana Genel Bakış

> PyMT5 SDK ile sunulan orkestratörleri, aralarından seçim yapma ve çalıştırma yöntemlerini, ayrıca her stratejinin ayrıntılı belgesine giden bağlantıları bu sayfada bulabilirsiniz.

---

!!! warning "Yalnızca eğitim ve demo amaçlıdır"
    Buradaki her orkestratör, PyMT5 API'sini tanıtan ve kendi stratejilerinizi geliştirirken örnek alabileceğiniz bir **demo uygulamasıdır**. Bunlar canlı ortamda kullanıma hazır alım satım sistemleri **değildir**: piyasa analizi basitleştirilmiştir, risk kontrolleri sınırlıdır ve emir yürütme mantığı temeldir (slippage yönetimi ve olumsuz piyasa koşullarını algılama özellikleri yoktur).

    **Yalnızca demo hesap kullanın.** Canlı hesapta çalıştırmadan önce kodun her satırını anlayın, backtest yapın, demo hesapta uzun süre ileriye dönük test yapın ve gerçek risk yönetimi ile izleme/uyarı mekanizmaları ekleyin. Alım satım ciddi zarar riski taşır; verdiğiniz kararların sorumluluğu size aittir.

---

## Orkestratörler

Beş orkestratörün tamamı [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) klasöründedir ve etkileşimli menüden (`examples/main.py`) çalıştırılır.

| # | Strateji | Ne yapar | Hangi amaç için uygun | Çalıştırma |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Kârda olan pozisyonu stop-loss ile takip eder; ilerlemeyen veya zarardaki işlemleri otomatik kapatır. | Kârı güvenli biçimde büyütmek | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Hacim sınırını aşmadan belirli seviyelerde pyramiding veya averaging yapar. | Fiyat hareketi boyunca pozisyonu kademeli büyütmek | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Seviyeler doldukça emirleri yenileyen bir bekleyen emir grid'i kurar. | Yatay ve dalgalı piyasalarda işlem yapmak | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Hesabın tamamını izler ve bir limit aşılınca tüm pozisyonları kapatır. | Hesabı korumak | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Birden fazla sembolden oluşan portföyü hedef ağırlıklarında tutar. | Birden fazla sembol içeren portföyleri yönetmek | `python main.py rebalancer` |

## Amacınıza göre seçim yapın

- **Açık ve kârlı bir pozisyonu korumak** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Pozisyonu adım adım büyütmek** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Yatay bir aralıkta otomatik işlem yapmak** → [Grid Trader](Orchestrators/GridTrader.md)
- **Hesap genelindeki risk limitlerini uygulamak** → [Risk Manager](Orchestrators/RiskManager.md)
- **Birden fazla sembolü belirli ağırlıklarda tutmak** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Orkestratörlerin SDK içindeki yeri

Orkestratörler üç katmanlı API'nin üzerinde yer alır. `MT5Service` ve `MT5Sugar` bileşenlerini kullanan standart Python sınıflarıdır:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async döngü; pozisyonların P/L akışını izler, karar verir ve işlem yapar
        ▼
MT5Sugar      üst seviye yardımcılar  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    tip güvenli facade  (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    düşük seviyeli gRPC
```

Her orkestratör **async** çalışır, pozisyonları bir akış metodu (çoğunlukla `stream_position_profits()`) aracılığıyla izler ve `Ctrl+C` geldiğinde iptal olayı üzerinden düzgün biçimde kapanır. Streaming yapısı hakkında bilgi için [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) belgesine bakın.

## Genel çalıştırma düzeni

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) Bağlantıyı kurun
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) Orkestratörü yapılandırıp çalıştırın
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) Bağlantıyı kesin
    await account.disconnect()

asyncio.run(main())
```

Bunlardan birini denemenin en hızlı yolu menüyü kullanmaktır:

```bash
cd examples
python main.py              # etkileşimli menü
python main.py trailing     # veya doğrudan birini çalıştırın: trailing / scaler / grid / risk / rebalancer
```

## Ortak özellikler

- **Demo güvenliği:** her demo kendi küçük test pozisyonlarını açar ve çıkışta **yalnızca bunları** kapatır.
- **Pip ve point farkı:** pip büyüklüğü sembole göre belirlenir (3/5 haneli sembollerde 1 pip = 10 point).
- **Deneme modu (dry run):** çoğu orkestratör, hesaba müdahale etmeden planlanan işlemleri kaydetmek için `dry_run=True` kabul eder.
- **Düzgün durdurma:** `Ctrl+C` akışı iptal eder ve bekleyen emirleri/pozisyonları temizler.

---

## İlgili belgeler

- [MT5Account — Ana Genel Bakış](../MT5Account/MT5Account.Master.Overview.md) — düşük seviyeli gRPC API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — tip güvenli wrapper metotları.
- [MT5Sugar — Ana Genel Bakış](../MT5Sugar/MT5Sugar.Master.Overview.md) — üst seviye yardımcılar.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — abonelikler ve iptal.
- [Sync ve Async](../All_Guides/SYNC_VS_ASYNC.md) — async kullanım biçimleri.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — kendi stratejinizi yazın.

## Hızlı erişim

- [İz süren Stop Loss](Orchestrators/TrailingStop.md)
- [Pozisyon ölçekleyici](Orchestrators/PositionScaler.md)
- [Grid işlem stratejisi](Orchestrators/GridTrader.md)
- [Risk yöneticisi](Orchestrators/RiskManager.md)
- [Portföy dengeleyici](Orchestrators/PortfolioRebalancer.md)
