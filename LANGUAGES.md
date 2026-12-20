# Languages / Языки

Translations live in `docs/<code>/` (folder-per-locale, mkdocs-static-i18n).
Drop a translated file at the SAME relative path as the English one, e.g.
`docs/fr/MT5Account/5. Trading_Operations/order_send.md`.
Untranslated pages fall back to English automatically.

A locale only appears on the site once it is added to `mkdocs.yml` (`languages:` + its `nav_translations:`). Folders can exist before that.

| Code | Language | Region | Status |
|------|----------|--------|--------|
| en | English | — | built (default) |
| zh-Hans | 中文 (упрощённый) | Китай | ✅ готово |
| ja | 日本語 | Япония | folder ready — not yet in mkdocs.yml |
| ko | 한국어 | Корея | folder ready — not yet in mkdocs.yml |
| vi | Tiếng Việt | Вьетнам | ✅ готово |
| th | ไทย | Таиланд | ✅ готово |
| id | Bahasa Indonesia | Индонезия | folder ready — not yet in mkdocs.yml |
| zh-Hant | 中文 (традиционный) | Тайвань / Гонконг | folder ready — not yet in mkdocs.yml |
| hi | हिन्दी | Индия | ✅ готово |
| ar | العربية | Ближний Восток (RTL) | folder ready — not yet in mkdocs.yml |
| ms | Bahasa Melayu | Малайзия | folder ready — not yet in mkdocs.yml |
| tl | Filipino | Филиппины | built (docs/tl/; was fil → mkdocs code tl) |
| tr | Türkçe | Турция | ✅ готово |
| fa | فارسی | Иран (RTL) | folder ready — not yet in mkdocs.yml |
| ur | اردو | Пакистан (RTL) | built (docs/ur/; nav_translations + RTL via material) |
| bn | বাংলা | Бангладеш | ✅ готово |
| ta | தமிழ் | Индия / Сингапур / Малайзия | built (159 Tamil pages; editorial review in progress) |
| my | မြန်မာ | Мьянма | ✅ готово (159 файлов; mkdocs build:true, nav_translations) |
| km | ខ្មែរ | Камбоджа | ✅ готово (159 файлов; mkdocs build:true, nav_translations) |
| lo | ລາວ | Лаос | folder ready — not yet in mkdocs.yml |
| he | עברית | Израиль (RTL) | built (docs/he/; nav_translations) |
| es | Español | Лат. Америка / Испания | built |
| pt-BR | Português (Brasil) | Бразилия | folder ready — not yet in mkdocs.yml |
| ru | Русский | СНГ | built |
| fr | Français | Франция / Африка | folder ready — not yet in mkdocs.yml |
| de | Deutsch | Германия | built (in progress) |
| it | Italiano | Италия | folder ready — not yet in mkdocs.yml |
| pl | Polski | Польша | folder ready — not yet in mkdocs.yml |
| nl | Nederlands | Нидерланды / Бельгия | folder ready — not yet in mkdocs.yml |
| sv | Svenska | Швеция | folder ready — not yet in mkdocs.yml |
| nb | Norsk bokmål | Норвегия | ✅ готово (159 страниц; mkdocs build:true, nav_translations) |
| da | Dansk | Дания | folder ready — not yet in mkdocs.yml |
| fi | Suomi | Финляндия | folder ready — not yet in mkdocs.yml |
| cs | Čeština | Чехия | folder ready — not yet in mkdocs.yml |
| ro | Română | Румыния | folder ready — not yet in mkdocs.yml |
| hu | Magyar | Венгрия | ✅ готово (docs/hu/; nav_translations) |
| el | Ελληνικά | Греция | folder ready — not yet in mkdocs.yml |
| uk | Українська | Украина | folder ready — not yet in mkdocs.yml |
| zh-HK | 粵語 | Гонконг / Кантон | built (`docs/zh-HK/`; was `yue`) |

> Phases (target rollout order): Фаза 1 → Фаза 2 → Фаза 3 → Кандидаты.
