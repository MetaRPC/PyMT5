# Position Scaler Orkestratörü

> Mevcut pozisyona önceden belirlenmiş fiyat seviyelerinde hacim ekler. Kârda olan pozisyonlarda **pyramiding**, zarardaki pozisyonlarda **averaging** uygular ve toplam hacmin belirlenen üst sınırı aşmasına izin vermez.

!!! warning "Yalnızca demo amaçlıdır — gerçek kullanım için hazır değildir"
    Bu orkestratör, stratejinin temel fikrini ve kullanılan API çağrılarını gösterir. Canlı ortamda kullanmadan önce pozisyon büyüklüğü doğru belirlenmeli; slippage kontrolü, kayıt tutma, izleme ve kapsamlı testler eklenmelidir. Yalnızca **demo hesapta** çalıştırın.

→ Kaynak: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Ne yapar

Tek bir baz pozisyonu kademeli olarak büyütür. Fiyat ayarlanan bir sonraki seviyeye ulaştığında pozisyona belirli miktarda hacim ekler ve bu seviyenin tetiklendiğini kaydeder; böylece aynı seviyede ikinci kez ekleme yapmaz. Toplam pozisyon hacmi her zaman `max_total_volume` sınırında tutulur.

## Nasıl çalışır

1. Bir baz pozisyon seçer (`base_ticket` verilmemişse test pozisyonları açar) ve `stream_position_profits()` ile P&L değerini canlı akış üzerinden izler.
2. Her güncellemede kâr/zararı pip cinsinden ölçer ve `scale_levels_pips` değerleriyle karşılaştırır.
3. Bir seviyeye ulaşıldığında baz hacmin `scale_volume_percent` oranında hacim ekler; ancak yeni toplam `max_total_volume` sınırını aşmamalı ve teminat yeterli olmalıdır.
4. Her seviye yalnızca **bir kez** tetiklenir. Canlı ilerleme çubuğu ve düzenli durum bilgileri toplam hacmi ve tetiklenen kademe sayısını gösterir.

### İki çalışma modu

- **Pyramiding** (trend takibi): `+30/+60/+90` pip seviyelerinde **kârlı** pozisyonlara ekleme yapar. Riski daha düşüktür ancak belirgin bir trend gerektirir.
- **Averaging** (ortalamaya dönüş): `−30/−60/−90` pip seviyelerinde **zarardaki** pozisyonlara ekleme yapar. Riski daha yüksektir; sıkı limitler kullanın.

## Parametreler

| Parametre | Tür | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Akış verileri, kotasyonlar ve hesap özeti. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, teminat ve sembol yardımcıları, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` veya `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Hacmin ekleneceği pip seviyeleri. |
| `scale_volume_percent` | `float` | `50.0` | Her seviyede eklenecek baz hacim yüzdesi. |
| `max_total_volume` | `float` | `0.50` | Toplam hacim için kesin üst sınır (lot). |
| `update_interval_ms` | `int` | `1000` | Pozisyon akışının güncellenme aralığı (ms). |
| `dry_run` | `bool` | `False` | Hacim eklemelerini uygulamadan simüle eder. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` döngüyü çalıştırır. `base_ticket` belirtilmezse demo kendi test pozisyonlarını açar.

## Örnek senaryo (pyramiding)

EURUSD’de 1.2000 seviyesinden BUY açın. Baz hacim `0.10`, seviyeler `+30/+60/+90`, her seviyede eklenecek miktar %50 (`0.05`), üst sınır `0.30` olsun:

- Fiyat → 1.2030 (+30 pip) → 0.05 lot eklenir → toplam 0.15 lot
- Fiyat → 1.2060 (+60 pip) → 0.05 lot eklenir → toplam 0.20 lot
- Fiyat → 1.2090 (+90 pip) → 0.05 lot eklenir → toplam 0.25 lot

## Çalıştırma

```bash
cd examples
python main.py scaler        # alternatifler: positionscaler veya menü öğesi [12]
```

## Temel kullanım

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType, orkestratör modülünde tanımlıdır (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Kullanılan API metotları

- **MT5Service:** `stream_position_profits()` (temel metot), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Notlar

- Her zaman `max_total_volume` sınırına uyar ve hacim eklemeden önce serbest teminatı kontrol eder.
- **Averaging**, zarardaki pozisyonlara ekleme yapar ve daha yüksek risk taşır; `max_total_volume` değerini düşük tutun.
- Demo iki küçük test pozisyonu açar; ilkini baz, ikincisini yedek olarak kullanır ve çıkışta **yalnızca** kendi test pozisyonlarını kapatır.

## Ayrıca bakınız

- [Stratejiler — Ana Genel Bakış](../Strategies.Master.Overview.md)
- [İz süren Stop Loss](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
