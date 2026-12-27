---
hide:
  - navigation
  - toc
---

# Τεκμηρίωση PyMT5 SDK

> ℹ️ **Account ID / Session ID**: Κατά τη σύνδεση μέσω `Connect` / `ConnectEx`, το MetaRPC δημιουργεί αυτόματα ένα GUID συνεδρίας τερματικού και το επιστρέφει στο `terminalInstanceGuid`. Δεν χρειάζεται να καλέσετε το `GetId` ή να παρέχετε κεφαλίδα `id` πριν τη σύνδεση. Οι επόμενες κλήσεις (όπως συνδρομές ή εντολές) χρησιμοποιούν αυτό το ID συνεδρίας αυτόματα.

!!! info "Χρησιμοποιήστε το SDK του MT5 με τη MetaRPC"

    Η MetaRPC παρέχει API και φιλοξενούμενη υποδομή τερματικών για προγραμματιστές. Χτίζετε τον πελάτη σε Windows, macOS ή Linux· οι λογαριασμοί του μεσίτη και οι αποφάσεις συναλλαγών μένουν δικές σας.

    Ξεκινήστε με τον οδηγό ρύθμισης του API, δοκιμάστε τον χώρο δοκιμών στο πρόγραμμα περιήγησης ή συνδέστε ροή αντιγραφής συναλλαγών.

    [Ρύθμιση API και τιμές](https://mrpc.pro/start/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [Δοκιμή του χώρου δοκιμών API](https://mrpc.pro/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [Εξερεύνηση αντιγραφής συναλλαγών](https://mrpc.pro/start/copier?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Ανάγνωση σύνοψης λογαριασμού MT5 σε Python](https://mrpc.pro/sdks/python?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_en&platform=mt5#request) μέσω REST. Αυτό το ξεχωριστό παράδειγμα χρειάζεται συνδεδεμένο δοκιμαστικό τερματικό. Κρατήστε το κλειδί API στον δικό σας διακομιστή.

<details>
<summary>Εκπαιδευτικά βίντεο και βίντεο επίδειξης MT5 — βίντεο στα αγγλικά</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>Παράδειγμα μόνο για ανάγνωση σε 16 γλώσσες</summary>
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
  <p class="hx-sub">Πλήρες Python SDK για αυτοματοποίηση συναλλαγών στο MetaTrader 5 μέσω gRPC &amp; REST — συνδεθείτε, μεταδώστε ζωντανά ticks και εκτελέστε συναλλαγές από οποιαδήποτε εφαρμογή Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">επίπεδα API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ πρωτόκολλο REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">cloud τερματικό</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">περιβάλλον εκτέλεσης</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ξεκινήστε</div>
      <div class="hx-gcTitle">Γρήγορη εκκίνηση</div>
      <p class="hx-gcDesc">Το πρώτο σας έργο από το μηδέν σε 10 λεπτά. Συνδεθείτε, διαβάστε το υπόλοιπο, ανοίξτε μια συναλλαγή.</p>
      <div class="hx-gcCount">10 λεπτά · πρακτικό</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Μάθετε</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Νέος εδώ; Ξεκινήστε με εγκατάσταση, ρύθμιση και μια επισκόπηση της δομής του SDK.</p>
      <div class="hx-gcCount">εγκατάσταση · επισκόπηση</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Αρχιτεκτονική</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Επισκόπηση αρχιτεκτονικής — πώς ταιριάζουν τα επίπεδα χαμηλό, μεσαίο και sugar.</p>
      <div class="hx-gcCount">δομή · επίπεδα</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Οικοσύστημα</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Αντιγράψτε μια στρατηγική μεταξύ λογαριασμών — πώς το PyMT5 συνεργάζεται με το PyCopier (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Αναφορά · Χαμηλό επίπεδο</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Άμεσο επίπεδο gRPC / protobuf. Μέγιστος έλεγχος σε κάθε αίτημα και απόκριση.</p>
      <div class="hx-gcCount">καθαρό gRPC · πλήρης έλεγχος</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Αναφορά · Μεσαίο επίπεδο</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Καθαρό wrapper πάνω από το MT5Account με εγγενείς τύπους Python και βολικές μεθόδους.</p>
      <div class="hx-gcCount">30–50% λιγότερος κώδικας</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Αναφορά · Υψηλό επίπεδο</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Λειτουργίες μίας γραμμής, διαστασιολόγηση βάσει κινδύνου και έξυπνες προεπιλογές.</p>
      <div class="hx-gcCount">μία γραμμή · βάσει κινδύνου</div>
    </div>
  </a>

</div>

</div>
