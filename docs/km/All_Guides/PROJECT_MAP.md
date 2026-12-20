# 🗺️ ផែនទីគម្រោង PyMT5

> គម្រោងទាំងមូលជាផែនទីមានចំណារតែមួយ ព្រមទាំងតំណ។ **តំណចង្អុលទៅ *ទិដ្ឋភាពទូទៅ* នៃផ្នែក មិនមែនទៅទំព័រវិធីនីមួយៗ** — បើកទិដ្ឋភាពទូទៅ ដើម្បីចុះទៅវិធីរបស់វា។

---

## 🧱 ស្រទាប់ទាំងបី

PyMT5 សង់ជាស្រទាប់បីច្បាស់ពីគ្នា។ កូដរបស់អ្នកអាចចូលនៅកម្រិតណាក៏បាន។

| ស្រទាប់ | ប្រភព | វាធ្វើអ្វី | ទិដ្ឋភាពទូទៅ |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | ភាពងាយស្រួលលើ Service៖ ទំហំតាមហានិភ័យ, ការធ្វើឱ្យតម្លៃ/បរិមាណធម្មតា, ជំនួយ offset ជាចំណុច, បិទ/លុបជាក្រុម។ | [ទិដ្ឋភាពទូទៅ MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | facade មានប្រភេទ៖ ហត្ថលេខាស្អាតដែលត្រឡប់ទិន្នន័យ Python រួច (គ្មាន proto ឆៅ)។ អ្វីដែលកូដភាគច្រើនប្រើ។ | [ទិដ្ឋភាពទូទៅ MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC កម្រិតទាប៖ proto ស្នើ/ឆ្លើយ, ភ្ជាប់/សម័យ, ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិ, streaming។ អ្វីៗផ្សេងទៀតសង់លើវា។ | [ទិដ្ឋភាពទូទៅ MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 ដើមឈើ repository

- **`PyMT5/`** — ឫស repo (គម្រោងឧទាហរណ៍/demo។ SDK ខ្លួនឯងគឺកញ្ចប់ `pymt5` ដែល import បាន)
  - **`src/pymt5/`** — កញ្ចប់ដែលអ្នក `import`
    - `mt5_service.py` — ប្រភព **ស្រទាប់ 2** → [ទិដ្ឋភាពទូទៅ MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — ប្រភព **ស្រទាប់ 3** → [ទិដ្ឋភាពទូទៅ MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — ស្រទាប់ gRPC កម្រិតទាប
    - `mt5_account.py` — ប្រភព **ស្រទាប់ 1** → [ទិដ្ឋភាពទូទៅ MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, ជំនួយតភ្ជាប់ និងព្យាយាមឡើងវិញ
    - `*_pb2.py` / `*_pb2_grpc.py` — stub gRPC / protobuf ដែលបង្កើតរួច (កិច្ចសន្យាឆៅ)
  - **`examples/`** — demo ដែលរត់បាន (ម៉ឺនុយលេខ) បើកពី `main.py`
    - `main.py` — ម៉ឺនុយអន្តរកម្ម / អ្នករត់ CLI → [ចាប់ផ្តើម](GETTING_STARTED.md)
    - **`0_common/`** — ជំនួយរួម (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (ព័ត៌មានចូល MT5 របស់អ្នក) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [ទិដ្ឋភាពទូទៅ MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [ទិដ្ឋភាពទូទៅ MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [ទិដ្ឋភាពទូទៅ MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [ទិដ្ឋភាពទូទៅ Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — វេបសាយឯកសារនេះ (មើលផែនទីខាងក្រោម)
  - **`tests/`** — តេស្តឯកតា
  - `mkdocs.yml` — ការកំណត់វេបសាយឯកសារ · `.github/workflows/` — CI

---

## 📚 ដើមឈើឯកសារ

- **`docs/`**
  - [ទំព័រដើម](../index.md) — ទំព័រដំបូង
  - **`All_Guides/`** — មគ្គុទេសក៍ (ចាប់ផ្តើម, គម្រោងដំបូង, សទ្ទានុក្រម, Sync ធៀប Async, gRPC Streaming, ENUM, កូដត្រឡប់, …)។ រកក្នុង nav ខាងឆ្វេង ឬនៅ [វេបសាយឯកសារ](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — ឯកសារ gRPC កម្រិតទាប → [ទិដ្ឋភាពទូទៅ](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(ទំព័រវិធីនីមួយៗនៅខាងក្នុង)*
  - **`MT5Service/`** — ឯកសារ facade មានប្រភេទ → [ទិដ្ឋភាពទូទៅ](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(ទំព័រវិធីនីមួយៗនៅខាងក្នុង)*
  - **`MT5Sugar/`** — ឯកសារ API ភាពងាយស្រួល → [ទិដ្ឋភាពទូទៅ](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(ទំព័រវិធីនីមួយៗនៅខាងក្នុង)*
  - **`Strategies/`** — orchestrator ប្រាំ → [ទិដ្ឋភាពទូទៅ](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(ទំព័រយុទ្ធសាស្ត្រនីមួយៗនៅខាងក្នុង)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — រូបភាព និងរចនាប័ទ្ម

> ថត `MT5Account/`, `MT5Service/`, `MT5Sugar/` និង `Strategies/` ផ្ទុកទំព័រវិធី / យុទ្ធសាស្ត្រនីមួយៗ។ តាមការរចនា ផែនទីនេះភ្ជាប់តែ **ទិដ្ឋភាពទូទៅ** របស់ពួកវា — ទិដ្ឋភាពទូទៅនីមួយៗជាសន្ទស្សន៍ចូលទៅទំព័រលម្អិតរបស់ខ្លួន។

---

## 🎯 គួរប្រើស្រទាប់ណា?

- **កម្មវិធីជួញភាគច្រើន → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)។** ទំហំតាមហានិភ័យ និងការបង្គត់តម្លៃ និងបរិមាណដោយស្វ័យប្រវត្តិ ការពារអ្នកពីការបដិសេធព្រោះតម្លៃខុស ឬបរិមាណមិនត្រឹមត្រូវ។
- **ការប្រតិបត្តិផ្ទាល់ខ្លួន → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)។** ការហៅមានប្រភេទ នៅពេលអ្នកគ្រប់គ្រងទំហំ និងការបង្គត់ផ្ទាល់ខ្លួន។
- **ការគ្រប់គ្រងកម្រិតពិធីការ → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)។** រចនាសម្ព័ន្ធ proto ឆៅ និង stream។
