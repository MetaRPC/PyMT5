# MT5Account - Symbol Information - Visão geral

> Preços, propriedades, parâmetros e condições de trading dos símbolos. Consulte propriedades individuais ou obtenha os dados completos do símbolo.

## 📁 O que vive aqui

* **[symbols_total](./symbols_total.md)** - **contagem** de símbolos disponíveis.
* **[symbol_exist](./symbol_exist.md)** - **verifica se o símbolo existe** na plataforma.
* **[symbol_name](./symbol_name.md)** - **obtém o nome do símbolo** pela posição do índice.
* **[symbol_select](./symbol_select.md)** - **adiciona/remove símbolo** da Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **verifica se os dados do símbolo** estão sincronizados.
* **[symbol_info_double](./symbol_info_double.md)** - **uma única propriedade double** (BID, ASK, POINT, etc.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **uma única propriedade integer** (DIGITS, SPREAD, etc.).
* **[symbol_info_string](./symbol_info_string.md)** - **uma única propriedade string** (DESCRIPTION, CURRENCY_BASE, etc.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **dados do tick atual** (BID, ASK, volume, time).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **taxas de margem** para o símbolo e o tipo de ordem.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **horários da session de cotação** por dia da semana.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **horários da session de trading** por dia da semana.
* **[symbol_params_many](./symbol_params_many.md)** - **todos os parâmetros do símbolo de uma vez** (RECOMENDADO para múltiplas propriedades).

---

## 📚 Tutoriais passo a passo

Quer explicações detalhadas com a análise do código linha a linha? Confira estes guias:

* **[symbols_total - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Em bom português

* **symbols_total** - quantos símbolos estão disponíveis (todos ou somente a Market Watch).
* **symbol_exist** - verifica se o nome do símbolo é válido.
* **symbol_name** - obtém o nome do símbolo pelo número da posição.
* **symbol_select** - mostra/oculta o símbolo na Market Watch.
* **symbol_is_synchronized** - verifica se os dados do símbolo estão atualizados.
* **symbol_info_double** - obtém um valor numérico (preço, spread, etc.).
* **symbol_info_integer** - obtém um valor inteiro (digits, pontos de spread, etc.).
* **symbol_info_string** - obtém um valor de texto (descrição, moeda, etc.).
* **symbol_info_tick** - obtém um snapshot do preço atual.
* **symbol_info_margin_rate** - obtém os requisitos de margem.
* **symbol_info_session_quote/trade** - obtém o horário de funcionamento.
* **symbol_params_many** - obtém TODAS as propriedades em uma única chamada (mais eficiente).

> Regra prática: precisa de **todas as propriedades** - `symbol_params_many()` (RECOMENDADO); precisa de **uma propriedade** - `symbol_info_*`; precisa do **preço atual** - `symbol_info_tick()`.

---

## Escolha rápida

| Se você precisa de                                   | Use                           | Retorna                    | Entradas principais                 |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Contagem de símbolos                                 | `symbols_total`               | SymbolsTotalData (contagem)| selected_only (bool)                |
| Verificar se o símbolo existe                        | `symbol_exist`                | SymbolExistData (bool)     | nome do símbolo                     |
| Nome do símbolo por posição                          | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Adicionar/remover da Market Watch                    | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Verificar dados sincronizados                        | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | nome do símbolo                     |
| Um único valor double                                | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, enum de propriedade         |
| Um único valor integer                               | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, enum de propriedade         |
| Um único valor string                                | `symbol_info_string`          | SymbolInfoStringData       | symbol, enum de propriedade         |
| Tick atual (BID/ASK/volume)                          | `symbol_info_tick`            | MrpcMqlTick                | nome do símbolo                     |
| Taxas de margem                                      | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Horários da session de cotação                       | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Horários da session de trading                       | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| TODOS os parâmetros do símbolo (RECOMENDADO)         | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (opcional), paginação   |

---

## ℹ️ Referências cruzadas e pegadinhas

* **symbol_params_many** - RECOMENDADO para obter múltiplas propriedades (uma única chamada em vez de muitas).
* **BID vs ASK** - BID é o preço de venda, ASK é o preço de compra. Spread = ASK - BID.
* **DIGITS** - número de casas decimais do símbolo (ex.: 5 para EURUSD = 1.12345).
* **SPREAD** - spread atual em points, não em pips (para 5 digits: 1 pip = 10 points).
* **Market Watch** - os símbolos precisam estar na Market Watch para obter preços.
* **Sincronização** - verifique `symbol_is_synchronized()` antes de operar.
* **Horários da session** - retornados em segundos a partir da meia-noite (converta para horas:minutos).
* **Dados de tick** - use `symbol_info_tick()` para um snapshot de preço em tempo real.

---

## 🟢 Trechos mínimos

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obtenha os parâmetros completos do símbolo (RECOMENDADO)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
```

```python
# Obtenha o tick atual
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Obtenha propriedades específicas
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# Verifique se o símbolo existe
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD existe ({'custom' if data.is_custom else 'standard'})")
```

```python
# Obtenha todos os símbolos da Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Símbolos da Market Watch: {symbols}")
```

```python
# Adicione um símbolo à Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Símbolo adicionado à Market Watch")
```

```python
# Calcule o spread em pips
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# Obtenha todos os símbolos com parâmetros
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Total de símbolos: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Obtenha as taxas de margem
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Margem inicial: {rates.initial_margin_rate}")
print(f"Margem de manutenção: {rates.maintenance_margin_rate}")
```

```python
# Verifique o horário de funcionamento
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"Trading na segunda-feira: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Veja também

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - obtenha saldo, patrimônio líquido e alavancagem da conta
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - gerencie posições e ordens abertas
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - abra e gerencie trades
