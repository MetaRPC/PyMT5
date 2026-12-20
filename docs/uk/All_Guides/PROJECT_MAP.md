# 🗺️ Карта проєкту PyMT5

> Увесь проєкт як одне анотоване дерево з посиланнями. **Посилання ведуть до *оглядів* розділів, ніколи до окремих сторінок методів** — відкрийте огляд, щоб заглибитися в його методи.

---

## 🧱 Три шари

PyMT5 побудований на трьох розв'язаних шарах. Ваш код може входити на будь-якому рівні.

| Шар | Джерело | Що робить | Огляд |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Зручність поверх Service: розрахунок обсягу за ризиком, нормалізація ціни/обсягу, помічники для зміщення в пунктах, пакетне закриття/скасування. | [Огляд MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Типізований фасад: чисті сигнатури, що повертають готові дані Python (без сирого proto). Те, що використовує більшість коду. | [Огляд MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Низькорівневий gRPC: proto request/reply, підключення/сесія, автоматичне перепідключення, streaming. Усе інше будується на ньому. | [Огляд MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Дерево репозиторію

- **`PyMT5/`** — корінь репозиторію (приклади/демо-проєкт; сам SDK — це імпортований пакет `pymt5`)
  - **`src/pymt5/`** — пакет, який ви `import`
    - `mt5_service.py` — джерело **шару 2** → [Огляд MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — джерело **шару 3** → [Огляд MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — низькорівневий шар gRPC
    - `mt5_account.py` — джерело **шару 1** → [Огляд MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, помічники підключення та повторних спроб
    - `*_pb2.py` / `*_pb2_grpc.py` — згенеровані gRPC / protobuf stub'и (сирий контракт)
  - **`examples/`** — демо для запуску (нумероване меню), що запускаються з `main.py`
    - `main.py` — інтерактивне меню / CLI-запускач → [Початок роботи](GETTING_STARTED.md)
    - **`0_common/`** — спільні помічники (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (ваші облікові дані MT5) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Огляд MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [Огляд MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [Огляд MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Огляд Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — цей сайт документації (дивіться карту нижче)
  - **`tests/`** — модульні тести
  - `mkdocs.yml` — конфігурація сайту документації · `.github/workflows/` — CI

---

## 📚 Дерево документації

- **`docs/`**
  - [Home](../index.md) — головна сторінка
  - **`All_Guides/`** — гайди (Початок роботи, Ваш перший проєкт, Глосарій, Sync vs Async, gRPC Streaming, ENUMs, Return Codes, …); переглядайте їх у лівій навігації або на [сайті документації](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — документація низькорівневого gRPC → [огляд](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(всередині сторінки по кожному методу)*
  - **`MT5Service/`** — документація типізованого фасаду → [огляд](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(всередині сторінки по кожному методу)*
  - **`MT5Sugar/`** — документація зручного API → [огляд](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(всередині сторінки по кожному методу)*
  - **`Strategies/`** — п'ять оркестраторів → [огляд](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(всередині сторінки по кожній стратегії)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — ресурси та тема

> Теки `MT5Account/`, `MT5Service/`, `MT5Sugar/` та `Strategies/` містять сторінки по кожному методу / кожній стратегії. За задумом ця карта посилається лише на їхні **огляди** — кожен огляд є покажчиком на свої детальні сторінки.

---

## 🎯 Який шар варто використовувати?

- **Більшість торгових застосунків → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Розрахунок обсягу за ризиком та автонормалізація захищають вас від відмов через off-quote та некоректний обсяг.
- **Власне виконання → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Типізовані виклики, коли ви самі керуєте розрахунком обсягу/нормалізацією.
- **Контроль на рівні протоколу → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Сирі proto-структури та stream'и.
