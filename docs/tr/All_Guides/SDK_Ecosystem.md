# MetaRPC SDK aileleri

> PyMT5'in ekosistemdeki yeri ve hesaplar arasında strateji kopyalamak için **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) ile nasıl birlikte çalıştığı.

MetaRPC iki SDK ailesi sunar. İki aile de **aynı owner API key'i**, `*.mrpc.pro` adresine **aynı gRPC-over-TLS taşıma katmanını**, aynı [mrpc.pro](https://mrpc.pro/explorer/mt5-client) portalını ve aynı demo başlangıç sürecini kullanır; ancak farklı işlevler üstlenir.

| Aile | Görev | Uç nokta | SDK'lar |
| ------ | --- | -------- | ---- |
| **Terminal SDK'ları** | **tek bir** alım satım hesabını yönetir: bağlanma, bilgi alma, işlem yapma ve veri akışlarını alma | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4 varyantları) |
| **Copier SDK'ları** | hesaplar **arasında** işlemleri kopyalar (master → follower hesaplar) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 bir Terminal SDK'sıdır.** Bir hesapta gerçekleşen işlemleri diğer hesaplara *kopyalamak* istiyorsanız **Copier** SDK'sını kullanın. Python için bu SDK **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`) paketidir.

---

## PyMT5 ile PyCopier arasındaki ilişki

|  | **PyMT5** (bu SDK) | **PyCopier** |
| --- | --- | --- |
| Kapsam | tek hesap | master → follower **çifti** |
| İşlevler | `quick_connect`, kotasyonlar, `buy_market_with_sltp`, stream'ler | copier için `start` · `list` · `pause` · `remove` |
| Uç nokta | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| İşlediği veriler | tick'ler, pozisyonlar, emirler | risk bazlı hacim, duraklatma/devam ettirme, kopyalama kayıtları |
| Kullanım biçimi | **async** (`await`) | **async** (`await`) |

**Özetle:** PyMT5 ile bir hesapta işlemler *gerçekleştirilir ve izlenir*; PyCopier ise bunları follower hesaplarına *dağıtır*.

Her ikisi de `asyncio` tabanlıdır ve aynı event loop içinde çalışır. Aynı `async def main()` içinden PyMT5 ile master hesabı yönetip PyCopier ile copier başlatabilirsiniz.

---

## Copier hesaplara nasıl bağlanır

Copier, `pycopier.Account` ile tanımlanan **iki** hesabı sisteme ekler: bir `master` ve bir `slave`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Alan | Açıklama |
| ----- | ------- |
| `type` | Hesap platformu: `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker) ve `*_MTAPI` / `*_MRPC` varyantları. Dağıtım yapılandırmasında ilgili platform etkin olmalıdır. |
| `user` | Giriş numarası (`int`) |
| `password` | Hesap parolası |
| `server` | Aracı kurum sunucusu / kümesi |
| `id` | Bağlı terminal/oturum kimliği — **yalnızca `CT` / `TL` için gereklidir**; MT5 için boş bırakın, copier kimlik bilgileriyle bağlanır. Değer girerseniz biçimini aynen koruyun. |

> PyCopier'da (bazı kardeş SDK'ların aksine) **GUID-bridge yardımcı fonksiyonu yoktur**. MT4/MT5 için copier, `user` / `password` / `server` bilgileriyle master ve slave hesaplarına kendisi bağlanır; PyMT5 session handle'ını ona **sizin vermeniz gerekmez**.

---

## PyCopier'ı yükleme

PyCopier, ayrıca runtime indirmeyi gerektirmeyen **kaynak koddan kurulum** ile yüklenir ve Python **3.10+** gerektirir:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Ardından:

```python
from pycopier import CopierService, StartRequest, Account
```

### Owner key (`user_key`)

Copier, `user_key` parametresiyle ilettiğiniz **owner API key** üzerinden kimlik doğrulaması yapar (gRPC metadata header'ında `apikey` olarak gönderilir):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` isteğe bağlıdır; belirtilmezse `user_key` kullanılır.
- Copier, **`TRIAL` değerini kabul etmez**; gerçek bir owner key gerekir (yazdırılabilir ASCII karakterleri, boşluk içermeyen). TRIAL/boş bir key ile `CopierService.start` çağrısı `ok=False` reply döndürmek yerine `ValueError` yükseltir.

---

## Baştan sona: stratejiyi master hesabında çalıştırıp follower hesabına kopyalama

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — Copier TRIAL değerini kabul etmez

async def main():
    # 1 · MASTER hesabını PyMT5 ile yönetin (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... master hesabındaki işlemleri her zamanki gibi açın ve izleyin; ör.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Copier'ı başlatın: MASTER -> FOLLOWER (PyCopier, copy.mrpc.pro üzerinde)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # veya "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # ondalık biçimde STRING — lot miktarı veya çarpan
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"Copier başlatılamadı: {rep.error}")
    print(f"Copier #{rep.copier_id} çalışıyor")

    # 3 · Copier'ı yönetin
    await svc.pause(rep.copier_id, True)    # duraklat
    await svc.pause(rep.copier_id, False)   # devam ettir (ayrı bir resume() yoktur — pause(id, False))
    # await svc.remove(rep.copier_id)       # kaldır
    await svc.close()

asyncio.run(main())
```

### Aynı işlemi fluent builder (`CopierSugar`) ile yapma

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # veya .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Copier'ın temel işlemleri

Tüm metotlar **async** çalışır ve basit reply nesneleri döndürür:

| Çağrı | Dönen değer | Açıklama |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | master → slave kopyalamasını başlatır; yaklaşık 180 saniyelik timeout |
| `await svc.list()` | `ListReply(ok, copiers, error)` | her `CopierSummary` şu alanları içerir: `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` duraklatır, `paused=False` devam ettirir |
| `await svc.remove(copier_id)` | `SimpleReply` | copier'ı kaldırır |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` stream | canlı kopyalama olayları |
| `await svc.close()` | — | istemci kanalını kapatır |

### Risk türüne göre hacim belirleme (`risk_type`)

| `risk_type` | `risk_value` değeri ne anlama gelir? |
| ----------- | ------------------ |
| `LotMultiplier` (varsayılan) | master hesabındaki lot miktarını bu katsayıyla çarpar |
| `FixedLot` | follower hesabında her zaman belirtilen lot miktarıyla işlem açar |
| `FixedBalanceMultiplier` | bakiye oranına göre ölçekler (payda olarak `fixed_master_balance` değerini ayarlayın) |

(İki ek hacim belirleme politikası daha vardır; burada ele alınmamıştır.)

---

## Dikkat edilmesi gerekenler

- **`start` / `list` / `pause` / `remove`, gRPC hatalarını `ok=False` reply'larına dönüştürür**; hatalı/boş/TRIAL key gibi *yapılandırma* hataları ise exception yükseltir. Her iki durumu da ele alın.
- **İstemciyi kapatmak sunucu tarafındaki copier'ı durdurmaz.** Copier'ı gerçekten kaldırmak için `remove()` çağırın; `close()` yalnızca yerel kanalı kapatır.
- **Faturalandırma, copier'ı devam ettirmenizi engelleyebilir**; `pause(id, False)` çağrısı `ok=False` ve `pause_reason` ile dönebilir.
- Wrapper, servisin tüm REST route'larını değil, yalnızca **temel** route'larını (`start` / `list` / `pause` / `remove` ve trade-log stream) sunar.

---

### Ayrıca bakınız

- **[PyCopier on GitHub](https://github.com/MetaRPC/PyCopier)** — kaynak kodu, örnekler (`examples/list.py`, `examples/sizing_preview.py`) ve başvuru dokümanı.
- [Getting Started](./GETTING_STARTED.md) · [Your First Project](./Your_First_Project.md) — PyMT5 (Terminal SDK) tarafı.
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — owner key'iniz ve ham proto dosyaları.
