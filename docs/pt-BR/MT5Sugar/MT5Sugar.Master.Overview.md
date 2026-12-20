# MT5Sugar - Visão geral principal

> Métodos de conveniência de alto nível para automação de trading no MetaTrader 5 em Python

O **MT5Sugar** envolve uma instância de `MT5Service` (composição, não herança) e adiciona métodos convenientes para:

- Dimensionamento de posição baseado em risco (risco percentual, SL/TP em pips)
- Normalização automática de volume e preço
- Operações em lote (fechar todas as posições, gerenciar vários trades)
- Análise e estatísticas históricas
- Validação pré-trade e verificação de margem
- Monitoramento de P&L em tempo real e acompanhamento de posições
- Gerenciamento de conexão simplificado

---

## Navegação por categoria

### 🔌 [01] CONNECTION

**Conecte-se ao terminal MT5 e verifique o status da conexão**

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `quick_connect()` | Conecta usando o nome do cluster (RECOMENDADO) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | Verifica se está conectado ao MT5 | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | Verifica se a conexão está ativa | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] ACCOUNT PROPERTIES

**Acesso rápido ao saldo da conta e às métricas de margem**

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `get_balance()` | Saldo da conta (somente lucro realizado) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Patrimônio líquido atual (saldo + P&L flutuante) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Margem atualmente utilizada | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Margem disponível para novas posições | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Nível de margem em percentual (Equity / Margin x 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Lucro/prejuízo flutuante total de todas as posições abertas | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Snapshot completo da conta em uma única chamada | [Docs](2.%20Account_Properties/get_account_info.md) |

**Sintaxe de propriedade:**

- `balance` -- propriedade async, equivalente a `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**Estruturas de dados:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PRICES AND QUOTES

**Trabalhando com os preços de mercado atuais**

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `get_bid()` | Preço BID atual do símbolo | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Preço ASK atual do símbolo | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Spread atual (ASK - BID) em unidades de preço | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Snapshot completo de preço (bid, ask, spread, time) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Aguarda um preço válido com timeout | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**Estruturas de dados:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] SIMPLE TRADING

**Envie ordens a mercado e ordens pendentes sem SL/TP**

#### Market Orders

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `buy_market()` | BUY ao preço ASK atual | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL ao preço BID atual | [Docs](4.%20Simple_Trading/sell_market.md) |

#### Pending Orders

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- compra abaixo do preço atual | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- vende acima do preço atual | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- compra acima do preço atual (breakout) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- vende abaixo do preço atual (breakdown) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRADING WITH SL/TP

**Envie ordens com Stop Loss e Take Profit em uma única chamada**

Suporta tanto valores absolutos de preço quanto notação baseada em pips via os parâmetros `sl_pips` / `tp_pips`.

#### Market Orders com SL/TP

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY com SL/TP (preços ou pips) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL com SL/TP (preços ou pips) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Pending Orders com SL/TP

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit com SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit com SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Exemplo:**
```python
# BUY EURUSD: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POSITION MANAGEMENT

**Modifique e feche posições existentes**

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `close_position()` | Fecha a posição inteira pelo ticket | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Fechamento parcial com o volume especificado | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Fecha todas as posições abertas (opcionalmente por símbolo) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Modifica SL e/ou TP (passe None para manter) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Modifica apenas o Stop Loss | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Modifica apenas o Take Profit | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POSITION INFORMATION

**Consulte e analise posições abertas**

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `get_open_positions()` | Obtém todas as posições abertas | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Obtém uma posição específica pelo ticket (None se não encontrada) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Obtém todas as posições de um símbolo específico | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Verifica se existem posições (opcionalmente por símbolo) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Número total de posições abertas | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | P&L flutuante total de todas as posições | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | P&L flutuante de um símbolo específico | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**Estruturas de dados:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORY AND STATISTICS

**Recupere o histórico de trading e análises de desempenho**

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `get_deals()` | Posições fechadas no período especificado | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | P&L realizado total no período especificado | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Estatísticas diárias abrangentes | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**Wrappers de conveniência para `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (de segunda-feira até agora)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Wrappers de conveniência para `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Estruturas de dados:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SYMBOL INFORMATION

**Propriedades do símbolo e condições de trading**

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `get_symbol_info()` | Parâmetros completos do símbolo em uma única chamada | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Lista de todos os símbolos disponíveis no broker | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Verifica se o símbolo existe e está disponível | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Distância mínima de SL/TP em points | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Precisão decimal do preço do símbolo | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**Estruturas de dados:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RISK MANAGEMENT

**Dimensionamento de posição, cálculos de margem e validação pré-trade**

| Método | Descrição | Documentação |
|--------|-------------|---------------|
| `calculate_position_size()` | Calcula automaticamente o tamanho do lote pelo percentual de risco | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Margem necessária para uma posição específica | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Validação pré-trade completa via order_check do MT5 | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Volume máximo negociável para o símbolo | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**Exemplo:**
```python
# Calcula automaticamente o tamanho do lote para arriscar 2% com SL de 50 pips
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Casos de uso comuns

### 1. Ordem a mercado simples
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Posição aberta: #{ticket}")
```

### 2. Ordem a mercado com SL/TP em pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} aberta (1:2 R:R)")
```

### 3. Dimensionamento de posição baseado em risco
```python
symbol = "EURUSD"
risk_percent = 2.0      # Arriscar 2% do saldo
sl_pips = 50            # stop loss de 50 pips

# Calcula o tamanho do lote automaticamente
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Valida antes de operar
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Não é possível operar: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Posição #{ticket} aberta (arriscando {risk_percent}%)")
```

### 4. Fluxo de trading completo
```python
# Passo 1: Conectar
await sugar.quick_connect("FxPro-MT5 Demo")

# Passo 2: Verificar o símbolo
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol not available")

# Passo 3: Calcular o tamanho da posição (risco de 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Passo 4: Validar
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Cannot trade: {reason}")

# Passo 5: Operar
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Posição #{ticket} aberta")
```

### 5. Monitorar posições e fechar em caso de drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"P&L flutuante: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown de $500 -- fechando todas as posições")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} posições fechadas")
```

### 6. Relatório diário de desempenho
```python
info = await sugar.get_account_info()
print(f"Conta: #{info.login}, Saldo: ${info.balance:.2f}, Patrimônio líquido: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Hoje -- Negócios: {stats.deals_count}, Lucro: ${stats.profit:.2f}")
```

### 7. Análise específica por símbolo
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} tem posição aberta: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"P&L flutuante de {symbol}: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{closed} posições fechadas para {symbol}")
```

### 8. Ordem pendente com validação
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Obter o preço atual
price_info = await sugar.get_price_info(symbol)
print(f"Bid atual: {price_info.bid}, ask: {price_info.ask}")

# Validar a margem
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Insufficient margin")

# Enviar Buy Limit abaixo do preço atual
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit enviada: #{ticket}")
```

### 9. Acompanhamento de desempenho semanal
```python
deals = await sugar.get_deals_this_week()
print(f"Trades nesta semana: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Taxa de acerto: {win_rate:.1f}%")
    print(f"Lucro total: ${total_profit:.2f}")
```

### 10. Portfólio com múltiplos símbolos
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("STATUS DO PORTFÓLIO")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} posições, P&L: ${profit:.2f}")

print(f"\nP&L flutuante total: ${total_floating:.2f}")
```

---

## Documentação relacionada

- **MT5Account** -- Métodos gRPC/Proto de baixo nível | [Visão geral do MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Camada de serviço de nível intermediário | [Visão geral do MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (este documento) -- Métodos de conveniência de alto nível

---

## Arquitetura

```
MT5Sugar (Alto nível)  <-- Você está aqui
    |  Trading simplificado, gerenciamento de risco, análises
    v
MT5Service (Nível intermediário)
    |  Conversão de tipos, gerenciamento de timeout
    v
MT5Account (Baixo nível)
    |  Chamadas gRPC/Protobuf diretas
    v
Terminal MetaTrader 5
```

**Comparação de camadas:**

| Recurso | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Complexidade | Proto de baixo nível | Tipado de nível intermediário | Conveniência de alto nível |
| Curva de aprendizado | Íngreme | Moderada | Suave |
| Verbosidade | Alta | Média | Baixa |
| Gerenciamento de risco | Manual | Manual | Embutido |
| Dimensionamento de posição | Manual | Manual | Automático |
| SL/TP | Apenas preços | Apenas preços | Pips ou preços |
| Caso de uso | Wrappers customizados | Aplicações padrão | Bots de trading |

---

## Convenções

- Todos os métodos são async -- sempre use `await`
- Os preços são sempre absolutos (por exemplo, 1.08500), não relativos
- Os volumes são sempre em lots (por exemplo, 0.1), não em unidades de moeda
- **Points** -- incremento mínimo de preço (para 5 dígitos: 0.00001)
- **Pips** -- unidade padrão do trader (para 5 dígitos: 1 pip = 10 points = 0.0001)
- Os parâmetros `sl_pips` / `tp_pips` aceitam pips
- `get_min_stop_level()` retorna points (não pips)
- Os timeouts são embutidos (tipicamente 5 segundos) -- não é necessário especificar
- Todos os horários são o horário do servidor MT5 (não o horário local)
- Os nomes de símbolos diferenciam maiúsculas de minúsculas -- use maiúsculas (por exemplo, "EURUSD")
- `get_profit()` retorna o lucro bruto -- não subtrai commission/swap. Use `get_daily_stats()` para o valor líquido
- `get_deals()` retorna até 10.000 posições por solicitação -- divida intervalos de datas grandes

---

## Boas práticas

### Gerenciamento de risco

```python
# SEMPRE use calculate_position_size para trading baseado em risco
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Bom

# Não use tamanhos de lote fixos -- não escala com o tamanho da conta
# volume = 0.1  # Ruim
```

### Validação pré-trade

```python
# SEMPRE valide antes de operar
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Não é possível operar: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Tratamento de erros

```python
# SEMPRE verifique os erros
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Sucesso: #{ticket}")
except RuntimeError as e:
    print(f"Trade falhou: {e}")
```

### Use métodos baseados em pips

```python
# Prefira a notação baseada em pips (mais intuitiva)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Bom

# Em vez de calcular os preços manualmente (propenso a erros)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Ruim -- cálculo manual
```

### Gerenciamento de conexão

```python
# Verifique a conexão antes de operar
if not sugar.is_connected():  # is_connected() é síncrono (sem await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Verifique com ping
if not await sugar.ping():
    raise RuntimeError("Connection lost")
```

---

## Início rápido

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Criar as instâncias
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Conectar
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Calcular o tamanho da posição (risco de 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Validar
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # 5. Operar com pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Posição #{ticket} aberta")
    print(f"Risco: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Comece com `buy_market_with_sltp()`, `calculate_position_size()` e `can_open_position()` -- esses três métodos cobrem 80% das necessidades de trading.
