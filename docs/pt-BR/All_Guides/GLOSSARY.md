# Glossário do PyMT5

> Termos e conceitos específicos do projeto. Este glossário cobre a arquitetura, os componentes e a terminologia de automação de trading do PyMT5 usados ao longo da base de código.

---

## 🏗️ Termos de arquitetura

### Three-Tier Architecture

Padrão de design central do PyMT5 com três níveis de abstração:

- **Tier 1 (MT5Account):** comunicação gRPC de baixo nível com o terminal MT5
- **Tier 2 (MT5Service):** métodos wrapper com dataclasses e tipos Python
- **Tier 3 (MT5Sugar):** métodos de conveniência de alto nível com padrões prontos

---

### MT5Account

**🔹 Tier 1 - API de baixo nível**

Camada base que fornece acesso direto ao terminal MT5 via protocolo gRPC.

**Características principais:**

- Chamadas gRPC cruas ao terminal MT5
- Resiliência de conexão embutida com reconexão automática
- Trabalha com objetos Request/Response protobuf
- Controle total, complexidade máxima
- **43 métodos async**, cobrindo todas as operações do MT5
- Retorna objetos Data protobuf
- Reconexão automática com backoff exponencial
- Gerenciamento de sessão com rastreamento por UUID

**Quando usar:** usuários avançados que precisam de controle granular, integrações personalizadas, construção de wrappers personalizados.

**Localização:** `package/MetaRpcMT5/mt5_account.py` (~1900 linhas) — a classe exportada por `MetaRpcMT5`

**Documentação:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 - API de wrappers**

Camada intermediária que fornece assinaturas de método simplificadas sem a complexidade do proto.

**Características principais:**

- Retorna tipos Python limpos (float, int, str, datetime)
- Desempacota automaticamente os wrappers `.data` do protobuf
- Converte Timestamp em objetos datetime
- Conversão de tipos (proto para primitivos/dataclasses do Python)
- Nomes de método simplificados
- Sem auto-normalização (você controla a precisão)
- **37 métodos** para cenários comuns
- Propósito principal: camada de middleware arquitetural para o MT5Sugar

**Distribuição de valor:**

- ✅ **11 métodos de valor ALTO/MUITO ALTO** - Agregam múltiplas chamadas RPC, desempacotamento protobuf complexo, conversões de datetime

- ⚪ **25 métodos de valor NENHUM/BAIXO** - Repasse direto ou extração simples de um único campo

**Quando usar:** construir estratégias personalizadas que precisam de mais controle que o Sugar, mas menos complexidade que o MT5Account.

**Localização:** `src/pymt5/mt5_service.py` (1200+ linhas)

**Documentação:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 - API de conveniência**

API de alto nível para operações comuns de trading.

**Características principais:**

- Propriedades para acesso instantâneo (`await sugar.balance`)
- Suporte a context manager (`async with MT5Sugar(service) as sugar`)
- Enums em vez de números mágicos (`Period.TODAY`, `OrderType.BUY`)
- Métodos unificados com padrões inteligentes
- Operações de uma linha
- Type hints em todo lugar
- API mais simples, lida com casos extremos
- **Melhor ponto de partida** para 95% dos casos de uso
- **62 métodos + 7 propriedades = 69 no total**

**Recursos principais:**

- `buy_market(symbol, volume)` - uma linha para abrir uma posição
- `calculate_position_size(symbol, risk_percent, sl_pips)` - cálculo automático de volume por risco
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - abre com SL/TP em pips
- `get_balance()`, `get_equity()` - métodos async para informações da conta
- `close_all_positions()` - saída de emergência

**Quando usar:** desenvolvimento rápido, prototipagem, estratégias simples, scripts rápidos.

**Localização:** `src/pymt5/mt5_sugar.py` (2100+ linhas)

**Documentação:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Conceitos específicos do Python

### Async/Await Pattern
Modelo de programação assíncrona embutido no Python.

**Todos os métodos no PyMT5 são async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Cria e conecta
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Deve usar 'await' para todas as operações async
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Executa a função async
asyncio.run(main())
```

**Por que async?**

- I/O não bloqueante para chamadas gRPC
- Melhor desempenho para múltiplas operações
- Pode lidar com dados de streaming de forma eficiente
- Padrão Python padrão para operações de rede

**Documentação:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Contêineres de dados estruturados do Python.

**O MT5Service usa dataclasses para estruturas de dados limpas:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Número de login da conta
    balance: float                                  # Saldo da conta
    equity: float                                   # Patrimônio líquido (saldo + P&L flutuante)
    user_name: str                                  # Nome do cliente
    leverage: int                                   # Alavancagem da conta (ex.: 100)
    trade_mode: Any                                 # Modo de trade (demo/real/concurso)
    company_name: str                               # Nome da empresa do broker
    currency: str                                   # Moeda de depósito
    server_time: Optional[datetime]                 # Hora do servidor
    utc_timezone_shift_minutes: int                 # Deslocamento de fuso horário UTC
    credit: float                                   # Linha de crédito
    margin: float                                   # Margem usada
    free_margin: float                              # Margem livre
    margin_level: float                             # Nível de margem %
    profit: float                                   # P&L flutuante

# Uso
summary = await service.get_account_summary()
print(f"Saldo: {summary.balance}")  # Acesso limpo por atributo
print(f"Hora: {summary.server_time}")  # Já é um objeto datetime
```

**Benefícios:**

- Type hints para autocomplete da IDE
- Acesso limpo por atributo (sem chaves de dict)
- __repr__ e __eq__ automáticos
- Imutável com frozen=True

---

### Async Generators
A forma do Python de transmitir dados assincronamente.

**Métodos de streaming retornam async generators:**
```python
# O streaming retorna um async generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Hora: {tick.time}")

    # Pode interromper a qualquer momento
    if some_condition:
        break

# Limpeza automática quando o loop termina
```

**Regras críticas:**

- Use `async for` para consumir os dados
- O generator para sozinho quando você dá break
- Nenhuma limpeza manual é necessária
- Pode usar `async with` para streaming com escopo

**Exemplo com timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Timeout de processamento")
```

---

### ➕ Properties
Atributos computados do Python que parecem campos simples.

**O MT5Sugar usa propriedades para acesso instantâneo:**

```python
# Propriedades - sem parênteses!
balance = await sugar.balance       # Não sugar.get_balance()
equity = await sugar.equity         # Não sugar.get_equity()
margin = await sugar.margin         # Não sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Todas são propriedades async
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Benefícios:**

- Sintaxe mais limpa
- Parece acesso por atributo
- Continua async por baixo
- Melhor para scripts rápidos

---

### Context Managers
Padrão do Python para limpeza automática de recursos.

**O MT5Sugar suporta async with:**
```python
# Cria a stack completa
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Usa o sugar com context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Limpa quando termina
await account.disconnect()
```

**Por que context managers?**

- Estrutura de código mais limpa
- Padrão Python padrão
- Uso de recursos com escopo

**Importante: limpeza manual necessária**

Chame `await account.disconnect()` quando terminar. Ele fecha a conexão gRPC persistente (`account.channel`) e libera recursos:

- Fecha a conexão gRPC persistente
- Libera recursos de rede
- Previne vazamentos de conexão
- Evita erros DEADLINE_EXCEEDED na saída

Sem `disconnect()`, a conexão permanece aberta e pode causar vazamentos de recursos ou erros no encerramento do programa.

**Padrão recomendado com limpeza adequada:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Trabalhe aqui
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Sempre faça a limpeza
```

---

## 📦 Conceitos técnicos

### Auto-Normalization
Ajuste automático dos parâmetros de trading aos requisitos do broker.

**O que é normalizado:**

- **Volumes:** arredondados ao passo de volume do broker (ex.: 0,01 lot)
- **Preços:** arredondados ao tick size/dígitos do símbolo (ex.: 5 casas decimais para EURUSD)
- **Stop Loss / Take Profit:** ajustados à precisão do símbolo

**Onde:** o próprio terminal MT5 cuida da normalização (tanto MT5Service quanto MT5Sugar se beneficiam)

**Exemplo:**
```python
# Você passa: volume=0.0234
# O terminal normaliza para: volume=0.02 (se o passo do broker for 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Normalização manual, se necessário:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Obtém o passo de volume
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Arredonda ao passo
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Resultado: 0.02

# Obtém os dígitos do símbolo para normalização de preço
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Arredonda o preço aos dígitos
price = 1.09876543
normalized_price = round(price, digits)
# Resultado: 1.09877 (para broker de 5 dígitos)
```

---

### Risk-Based Volume Calculation

Calcula o tamanho da posição com base no risco em dólares, em vez de um tamanho de lot fixo.

**Fórmula:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parâmetros:**

- `risk_amount` - Quantia em dólares que você está disposto a arriscar (ex.: $50)
- `stop_loss_pips` - Distância até o SL em pips (ex.: 20 pips)
- Resultado: tamanho de lot que arrisca exatamente $50 se o SL for atingido

**Métodos (MT5Sugar):**

```python
# Calcula o volume para um dado risco
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% de risco com SL de 50 pips

# Compra com cálculo baseado em risco
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Caso de uso:** gestão de risco consistente em todos os trades.

---

### Points vs Pips
**Point:** menor movimento de preço de um símbolo (1 tick).

**Pip:** unidade forex tradicional (0.0001 para a maioria dos pares).

**Relação:**

- **Brokers de 5 dígitos:** 1 pip = 10 points (EURUSD: 1.10000 para 1.10010 = 1 pip)
- **Brokers de 3 dígitos:** 1 pip = 1 point (USDJPY: 110.00 para 110.01 = 1 pip)

**No PyMT5:** todas as APIs usam **points** por consistência.

**Conversão:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Obtém o tamanho do point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 para broker de 5 dígitos

# Converte pips em points
pips = 20
points = pips * 10  # Para pares de 5 dígitos
```

**Por que points?** Universais entre todos os instrumentos (forex, metais, índices, cripto).

---

### Pip-Based Methods
Métodos de conveniência que trabalham com pips em vez de points para traders de forex.

**Métodos (MT5Sugar):**

```python
# Ordens a mercado com SL/TP em pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Ou use o alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Ou use o alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Ordens pendentes com SL/TP em pips (requer preço absoluto)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Benefícios:**

- SL/TP especificados em pips (familiar para traders de forex)
- Conversão automática para preços
- Menos erros que cálculos manuais

---

### Trailing Stop

Stop Loss dinâmico que acompanha o preço na direção do lucro.

**Como funciona:**

1. A posição abre com um SL inicial
2. Quando o lucro atinge um limiar (ex.: +40 pips)
3. O SL move-se para o breakeven ou melhor
4. O SL continua a acompanhar o preço a uma distância fixa
5. Trava o lucro conforme o preço se move favoravelmente

**Exemplo de implementação:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Obtém a posição para verificar o lucro
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dólares
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Para 5 dígitos

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Só move o SL para cima (para posição BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Caso de uso:** travar lucro em mercados em tendência.

---

### Hedging
Abrir posição oposta para travar o nível atual de lucro/prejuízo.

**Como funciona:**

1. Posição principal aberta (ex.: BUY EURUSD 0.1 lot)
2. O preço se move contra você (-50 pips)
3. Hedge acionado: SELL EURUSD 0.1 lot
4. Posição líquida = 0 (prejuízo travado em -50 pips)

**Propósito:**

- Travar prejuízos em vez de fechar no stop-loss
- Proteger a posição durante volatilidade/notícias
- Aguardar uma oportunidade melhor para sair

**Implementação:**
```python
# Posição principal
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... o preço se move contra você ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Posição líquida = 0, prejuízo travado
```

**AVISO:** nem todos os brokers/regulações permitem hedging. Brokers dos EUA normalmente não suportam hedging.

---

### Pending Order
Ordem que executa automaticamente quando o preço atinge um nível especificado.

**Tipos:**

- **BUY LIMIT:** comprar a um preço ABAIXO do atual (espera recuo, depois alta)
- **SELL LIMIT:** vender a um preço ACIMA do atual (espera rali, depois queda)
- **BUY STOP:** comprar a um preço ACIMA do atual (rompimento para cima)
- **SELL STOP:** vender a um preço ABAIXO do atual (rompimento para baixo)

**Métodos (MT5Sugar):**

```python
# Buy limit sem SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit com SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop sem SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop com SL/TP (sem método dedicado, use sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Termos de gRPC e protocolo

### gRPC

Framework de RPC (Remote Procedure Call) de alto desempenho usando HTTP/2.

**No PyMT5:**

- A camada MT5Account envia solicitações gRPC ao terminal MT5
- O terminal roda um servidor gRPC (configurado via gateway)
- Padrão Request/Response para todas as operações
- Async/await para chamadas não bloqueantes

**Configuração da conexão:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Documentação:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - formato de serialização de dados neutro em linguagem da Google.

**No PyMT5:**

- Todos os métodos do MT5Account usam Request/Response protobuf
- Gerados a partir de arquivos .proto
- Serialização binária eficiente
- Estruturas de mensagem type-safe

**Exemplo:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Nível MT5Account - já desempacota a resposta protobuf internamente
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Retorna: float (ex.: 10000.0)
# NOTA: o método extrai internamente res.data.requested_value antes de retornar

# Nível MT5Service - mesmo resultado, apenas nome de método diferente
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Retorna: float (ex.: 10000.0)
```

**Tanto o MT5Account quanto o MT5Service retornam tipos Python limpos (float, int, str), não objetos protobuf.**

---

### ℹ️ Return Codes

Códigos de retorno protobuf que indicam sucesso/falha da operação.

**Códigos comuns:**

- **10009** = Sucesso (TRADE_RETCODE_DONE)
- **10008** = Ordem pendente colocada (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Solicitação rejeitada
- **10013** = Solicitação inválida
- **10014** = Volume inválido
- **10015** = Preço inválido
- **10016** = Stops inválidos
- **10018** = Mercado fechado
- **10019** = Dinheiro insuficiente
- **10031** = Sem conexão com o servidor de trade

**Sempre verifique returned_code nas operações de trading.**

**Exemplo:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Trade bem-sucedido! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Dinheiro insuficiente")
else:
    print(f"Trade falhou: código {result.returned_code}")
```

**Documentação:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming Pattern
Streams de dados em tempo real usando async generators.

**Métodos de streaming:**
```python
# Transmite dados de tick
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Limpeza automática

# Transmite eventos de trade
async for trade_data in account.on_trade():
    print(f"Tipo: {trade_data.type}")
    if trade_data.event_data:
        print(f"Novas ordens: {len(trade_data.event_data.new_orders)}")

# Transmite lucro de posição (poll a cada 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Regras críticas:**

- Use `async for` para consumir o stream
- Dê break para parar o stream (limpeza automática)
- Nenhuma limpeza manual é necessária
- Pode usar asyncio.timeout para limites de tempo (Python 3.11+)

**Com timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # máximo de 60 segundos
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 e anteriores - use asyncio.wait_for em vez disso
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Documentação:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Termos de trading

### Basic Trading Terms

Conceitos de trading fundamentais que todo trader deve entender antes de trabalhar com o MT5.

| Termo | Descrição | Exemplo / Detalhes |
|------|-------------|-------------------|
| **Bid** | Preço pelo qual o broker **compra** de você (você **vende** no Bid) | Bid do EURUSD: 1.10000 |
| **Ask** | Preço pelo qual o broker **vende** para você (você **compra** no Ask) | Ask do EURUSD: 1.10002 |
| **Spread** | Diferença entre Ask e Bid (comissão do broker) | Ask 1.10002 - Bid 1.10000 = 2 pips de spread |
| **Long / Buy** | Abrir uma posição BUY (lucro quando o preço sobe) | Compra EURUSD a 1.10000, fecha a 1.10050 = +50 pips de lucro |
| **Short / Sell** | Abrir uma posição SELL (lucro quando o preço cai) | Vende EURUSD a 1.10000, fecha a 1.09950 = +50 pips de lucro |
| **Position** | Trade aberto (BUY ou SELL) que pode resultar em lucro ou prejuízo | BUY 0.1 lot EURUSD a 1.10000 (atualmente em lucro +$50) |
| **Order** | Comando para abrir uma posição | Market Order (imediata), Pending Order (a um preço específico) |
| **Market Order** | Ordem que executa imediatamente ao preço atual | BUY EURUSD ao preço Ask atual |
| **Pending Order** | Ordem que dispara automaticamente quando o preço atinge o nível | BUY LIMIT a 1.09950 (quando o preço cai até esse nível) |
| **Lot / Volume** | Tamanho da posição (1 lot = 100.000 unidades da moeda base) | 0.01 lot = 1.000 unidades (micro lot) |
| **Stop Loss (SL)** | Nível de preço para saída automática que limita o prejuízo | SL a 1.09950 limita o prejuízo a 50 pips |
| **Take Profit (TP)** | Nível de preço para saída automática que realiza o lucro | TP a 1.10050 trava 50 pips de lucro |
| **Pip** | Unidade padrão de movimento de preço (0.0001 para a maioria do forex) | EURUSD: 1.10000 para 1.10001 = 1 pip |
| **Point** | Menor movimento de preço (1 tick) | Para broker de 5 dígitos: 1 pip = 10 points |
| **Leverage** | Capital emprestado do broker (ex.: 1:100) | Com 1:100, você controla $100.000 com $1.000 de margem |
| **Margin** | Fundos bloqueados como garantia para posições abertas | Abrir 1 lot EURUSD com alavancagem 1:100 = $1.000 de margem |
| **Free Margin** | Fundos disponíveis para abrir novas posições | Saldo $10.000 - Margem $1.000 = Margem livre $9.000 |
| **Balance** | Fundos da conta sem considerar posições abertas | Depósito inicial + lucro/prejuízo de trades fechados |
| **Equity** | Valor atual da conta (Saldo +/- lucro/prejuízo flutuante) | Saldo $10.000 + Lucro flutuante $500 = Patrimônio líquido $10.500 |
| **Floating P/L** | Lucro/prejuízo não realizado de posições abertas | Posição atualmente em lucro +$50 (ainda não fechada) |
| **Margin Level** | Razão entre Patrimônio líquido e Margem (%) | Patrimônio líquido $10.500 / Margem $1.000 = 1050% |
| **Margin Call** | Aviso quando o nível de margem cai abaixo do limiar | O broker avisa a 100% de nível de margem |
| **Stop Out** | Fechamento forçado de posições quando o nível de margem está criticamente baixo | O broker fecha posições a 50% de nível de margem |
| **Drawdown** | Queda a partir do pico de saldo/patrimônio líquido | Pico $11.000 para atual $10.000 = $1.000 de drawdown (9,09%) |
| **Slippage** | Diferença entre o preço esperado e o executado | Solicitado 1.10000, executado a 1.10003 = 3 pips de slippage |

**Crítico para o uso da API:**

```python
# Obtém preços
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Obtém o estado da conta
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Abre posições
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Fecha posições
await sugar.close_position(buy_ticket)

# Modifica SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk Amount
Quantia em dólares que você está disposto a arriscar se o Stop Loss for atingido.

**Exemplo:** $50 de risco por trade significa que, se o SL for atingido, você perde exatamente $50.

**Usado em:**

```python
# Calcula o volume para 2% de risco com SL de 50 pips
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Abre com cálculo baseado em risco
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Arrisca exatamente 2% do saldo
```

---

### Breakeven
Mover o Stop Loss para o preço de entrada para eliminar o risco.

**Exemplo:**

- Entrada: BUY a 1.10000
- O preço sobe para 1.10050 (+50 pips de lucro)
- Mova o SL de 1.09950 para 1.10000 (breakeven)
- Agora livre de risco: pior caso = breakeven

**Implementação:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Estratégia que coloca múltiplas ordens pendentes a intervalos iguais acima e abaixo do preço atual.

**Como funciona:**

1. Coloque ordens Buy Limit abaixo do preço atual (ex.: a cada 20 pips)
2. Coloque ordens Sell Limit acima do preço atual (ex.: a cada 20 pips)
3. Conforme o preço oscila, as ordens disparam e fecham no TP
4. Funciona melhor em mercados laterais

**Exemplo:**
```
Preço: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Implementação:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Converte pips em points

    # Buy Limit abaixo do Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit acima do Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**AVISO:** alta volatilidade pode disparar muitas ordens, aumentando a exposição.

---

### Scalping
Estratégia de trading rápido com lucros pequenos (5-25 pips) e stops apertados (10-20 pips).

**Características:**

- Tempos de retenção muito curtos (segundos-minutos)
- Alta taxa de acerto, pouco lucro por trade
- Risco:Retorno tipicamente de 1:1 a 1:2
- Requer spreads baixos

**Implementação:**
```python
# Scalp com SL de 10 pips, TP de 15 pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
Colocar ordens em ambos os lados do preço antes de grandes eventos de notícias.

**Como funciona:**

1. Antes da notícia: coloque Buy Stop acima + Sell Stop abaixo
2. Notícia é divulgada: o preço rompe em uma direção
3. Uma ordem dispara, cancele a outra
4. Capture o pico de volatilidade

**Exemplo:**
```
Preço atual: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Notícia -> Preço dispara para 1.10050 -> Buy Stop dispara -> Cancela Sell Stop
```

**Implementação:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... aguarde a notícia ...

# NOTA: o MT5Sugar não tem um método delete_order
# Para cancelar ordens pendentes, use métodos de nível MT5Service ou MT5Account
```

**AVISO:** slippage durante notícias pode disparar ambas as ordens.

---

### Volume Limits
Restrições do broker sobre o tamanho da posição.

**Obtenha via:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Usado para:** validação de volume.

**Validação:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Arredonda ao passo
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Termos de configuração

### settings.json

Os exemplos leem sua configuração de **`examples/0_common/settings.json`** — JSON simples carregado por `load_settings()` em `examples/0_common/demo_helpers.py`. Não há camada de `.env` / variável de ambiente neste projeto.

**Campos:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Obrigatórios** (validados por `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Opcional:** `api_key` — recorre à variável de ambiente `MRPC_API_KEY`, depois a `"TRIAL"`.
- `host`, `port` e `test_volume` são mantidos para referência, mas **não** são lidos por `load_settings()` / `create_and_connect_mt5()`.

`grpc_server` é o endereço do gateway MetaRPC; `mt_cluster` é o nome do servidor MT5 passado para `connect_by_server_name()`.

**Uso:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # lê settings.json
account = await create_and_connect_mt5(config)  # constrói MT5Account, depois connect_by_server_name(server_name=config["mt_cluster"])
```

**AVISO:** `settings.json` guarda credenciais reais — mantenha-o fora do git (adicione-o ao `.gitignore`).

---

## Termos entre componentes

### Batch Operations
Executar uma ação em múltiplas posições/ordens de uma só vez.

**Métodos (MT5Sugar):**
```python
# Fecha todas as posições
count = await sugar.close_all_positions()          # Todas as posições
count = await sugar.close_all_positions("EURUSD")  # Somente por símbolo
```

**Nota:** para excluir ordens pendentes, use métodos de nível MT5Service ou MT5Account.

**Caso de uso:** saídas de emergência, limpeza de fim de sessão, reset de estratégia.

---

### 📝 History Queries
Recuperar ordens e posições passadas para análise.

**Métodos (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obtém o histórico de ordens
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Obtém o histórico de posições
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Caso de uso:** análise de desempenho, logs de trade, validação de estratégia.

---

### Educational Project

Os exemplos e helpers do PyMT5 são materiais educacionais e demonstrações de API, NÃO sistemas de trading de produção.

**Implicações:**

- Estudar o código e os padrões (SIM)
- Modificar para suas necessidades (SIM)
- Testar em contas demo (SIM)
- Usar como templates para construir suas estratégias (SIM)
- Não usar como está com dinheiro real (NÃO)
- Não esperar gestão de risco de nível de produção (NÃO)
- Não esperar tratamento de erro adequado para todos os casos extremos (NÃO)

**Lembre-se:** estes são exemplos educacionais, não sistemas de produção testados em batalha.

---

## Padrões específicos do Python

### Exception Handling
Mecanismo de tratamento de erro do Python para erros de API.

**Exceptions personalizadas:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Conexão falhou: {e}")
except ApiExceptionMT5 as e:
    print(f"Erro de API: {e}")
```

**Erros de operação de trading:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Posição aberta: ticket {ticket}")
except RuntimeError as e:
    # O MT5Sugar lança RuntimeError se returned_code != 10009
    print(f"Trade falhou: {e}")
except Exception as e:
    print(f"Erro inesperado: {e}")
```

---

### Type Hints
Tipagem estática opcional do Python para melhor suporte da IDE.

**Todo o código do PyMT5 usa type hints:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Get account balance."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Open BUY position at market price.

    Returns:
        int: Ticket number
    """
    pass
```

**Benefícios:**

- Autocomplete da IDE
- Verificação estática de tipos (mypy)
- Melhor documentação
- Capturar erros antes do runtime

---

### 🧱 Enums
Tipos de enumeração do Python para constantes nomeadas.

**O PyMT5 usa enums em vez de números mágicos:**
```python
# Enums do MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# Enums do protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Em vez de números mágicos
order_type = OrderType.BUY  # Não 0
period = Period.TODAY       # Não 0

# Propriedades do símbolo
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Não 1
)

# Propriedades da conta
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Não 0
)
```

**Documentação:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## Veja também

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - Referência completa da API de baixo nível
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - API de wrappers de nível intermediário
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - API Sugar de alto nível
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - Guia de assinaturas de streaming
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - Referência completa dos códigos de retorno
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - Como escrever código personalizado
- **[Your First Project](Your_First_Project.md)** - Guia de configuração e início rápido
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - Todos os enums disponíveis
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** - Explore os tipos protobuf

---

"Faça trades com segurança, escreva código limpo e que suas funções async sempre aguardem com elegância."
