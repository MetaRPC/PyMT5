---
hide:
  - navigation
  - toc
---

# Τεκμηρίωση PyMT5 SDK

> ℹ️ **Account ID / Session ID**: Κατά τη σύνδεση μέσω `Connect` / `ConnectEx`, το MetaRPC δημιουργεί αυτόματα ένα GUID συνεδρίας τερματικού και το επιστρέφει στο `terminalInstanceGuid`. Δεν χρειάζεται να καλέσετε το `GetId` ή να παρέχετε κεφαλίδα `id` πριν τη σύνδεση. Οι επόμενες κλήσεις (όπως συνδρομές ή εντολές) χρησιμοποιούν αυτό το ID συνεδρίας αυτόματα.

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
