---
hide:
  - navigation
  - toc
---

# PyMT5 SDK Dokümantasyonu

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` ile bağlanırken MetaRPC otomatik olarak bir terminal oturumu GUID'si oluşturur ve bunu `terminalInstanceGuid` içinde döndürür. Bağlanmadan önce `GetId` çağırmanıza veya `id` başlığı sağlamanıza gerek yoktur. Sonraki çağrılar (abonelikler veya order request’leri gibi) bu oturum kimliğini otomatik olarak kullanır.

!!! info "MT5 SDK’yı MetaRPC ile kullanın"

    MetaRPC, geliştiricilere API’ler ve barındırılan terminal altyapısı sağlar. İstemciyi Windows, macOS veya Linux üzerinde siz kurarsınız; aracı hesaplar ve işlem kararları sizde kalır.

    API kurulum kılavuzuyla başlayın, tarayıcıdaki deneme alanını deneyin veya işlem kopyalama akışını bağlayın.

    [API kurulumu ve fiyatlar](https://mrpc.pro/start/api?lang=tr&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [API deneme alanını dene](https://mrpc.pro/api?lang=tr&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [İşlem kopyalamayı incele](https://mrpc.pro/start/copier?lang=tr&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Python ile bir MT5 hesap özeti okuyun](https://mrpc.pro/sdks/python?lang=tr&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_tr&platform=mt5#request) REST üzerinden. Bu ayrı örnek, bağlı bir deneme terminali gerektirir. API anahtarını kendi sunucunuzda tutun.

<details>
<summary>MT5 eğitimleri ve demo videoları</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_tr">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_tr">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_tr">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_tr">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_tr">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_tr">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_tr">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_tr">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_tr">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>16 dilde salt okunur örnek</summary>
<p>
<a lang="en" dir="auto" href="https://mrpc.pro/sdks/python?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_en&amp;platform=mt5#request">English</a> ·
<a lang="es" dir="auto" href="https://mrpc.pro/sdks/python?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_es&amp;platform=mt5#request">Español</a> ·
<a lang="pt" dir="auto" href="https://mrpc.pro/sdks/python?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_pt&amp;platform=mt5#request">Português</a> ·
<a lang="fr" dir="auto" href="https://mrpc.pro/sdks/python?lang=fr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_fr&amp;platform=mt5#request">Français</a> ·
<a lang="ru" dir="auto" href="https://mrpc.pro/sdks/python?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ru&amp;platform=mt5#request">Русский</a> ·
<a lang="zh" dir="auto" href="https://mrpc.pro/sdks/python?lang=zh&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_zh&amp;platform=mt5#request">中文</a> ·
<a lang="ja" dir="auto" href="https://mrpc.pro/sdks/python?lang=ja&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ja&amp;platform=mt5#request">日本語</a> ·
<a lang="ko" dir="auto" href="https://mrpc.pro/sdks/python?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ko&amp;platform=mt5#request">한국어</a> ·
<a lang="vi" dir="auto" href="https://mrpc.pro/sdks/python?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_vi&amp;platform=mt5#request">Tiếng Việt</a> ·
<a lang="id" dir="auto" href="https://mrpc.pro/sdks/python?lang=id&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_id&amp;platform=mt5#request">Bahasa Indonesia</a> ·
<a lang="th" dir="auto" href="https://mrpc.pro/sdks/python?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_th&amp;platform=mt5#request">ไทย</a> ·
<a lang="tr" dir="auto" href="https://mrpc.pro/sdks/python?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_tr&amp;platform=mt5#request">Türkçe</a> ·
<a lang="ar" dir="auto" href="https://mrpc.pro/sdks/python?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ar&amp;platform=mt5#request">العربية</a> ·
<a lang="hi" dir="auto" href="https://mrpc.pro/sdks/python?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_hi&amp;platform=mt5#request">हिन्दी</a> ·
<a lang="bn" dir="auto" href="https://mrpc.pro/sdks/python?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_bn&amp;platform=mt5#request">বাংলা</a> ·
<a lang="ur" dir="auto" href="https://mrpc.pro/sdks/python?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ur&amp;platform=mt5#request">اردو</a>
</p>
</details>

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">gRPC &amp; REST üzerinden MetaTrader 5 işlem otomasyonu için eksiksiz Python SDK — bağlanın, canlı tick akışı alın ve herhangi bir Python uygulamasından işlem gerçekleştirin.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API katmanları</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST protokolü</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">bulut terminali</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">çalışma ortamı</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Başlayın</div>
      <div class="hx-gcTitle">Hızlı başlangıç</div>
      <p class="hx-gcDesc">İlk projenizi sıfırdan 10 dakikada oluşturun. Bağlanın, bakiyenizi okuyun ve işlem açın.</p>
      <div class="hx-gcCount">10 dk · uygulamalı</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Öğrenin</div>
      <div class="hx-gcTitle">İlk adımlar</div>
      <p class="hx-gcDesc">İlk kez mi buradasınız? Kurulum, yapılandırma ve SDK’nın yapısına genel bakışla başlayın.</p>
      <div class="hx-gcCount">kurulum · genel bakış</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Mimari</div>
      <div class="hx-gcTitle">Proje haritası</div>
      <p class="hx-gcDesc">Mimari genel bakış — düşük seviyeli, orta seviyeli ve MT5Sugar katmanları nasıl bir araya gelir.</p>
      <div class="hx-gcCount">yapı · katmanlar</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ekosistem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Bir stratejiyi hesaplar arasında yansıtın — PyMT5’in PyCopier ile nasıl birlikte çalıştığını gösterir (ana hesap → takipçi hesaplar).</p>
      <div class="hx-gcCount">kopyalayıcı · ana hesap → takipçiler</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referans · Düşük seviye</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Doğrudan gRPC / protobuf katmanı. Her request ve response üzerinde en üst düzey kontrol.</p>
      <div class="hx-gcCount">ham gRPC · tam kontrol</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referans · Orta seviye</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">MT5Account üzerinde yerel Python türleri ve kullanışlı metotlar sunan sade bir wrapper.</p>
      <div class="hx-gcCount">%30–50 daha az kod</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referans · Yüksek seviye</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Tek satırlık işlemler, riske dayalı boyutlandırma ve akıllı varsayılanlar.</p>
      <div class="hx-gcCount">tek satır · riske göre</div>
    </div>
  </a>

</div>

</div>
