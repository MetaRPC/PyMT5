# MT5 para Iniciantes: Seus Primeiros Passos no Trading

Bem-vindo! Este guia foi criado para iniciantes completos que nunca trabalharam com MetaTrader 5 ou com trading. Vamos orientá-lo em tudo o que você precisa saber para começar.

---

## O que é o MetaTrader 5 (MT5)?

O **MetaTrader 5** é uma poderosa plataforma de trading usada por milhões de traders em todo o mundo. Ela permite que você:

- Negocie forex, ações, commodities e criptomoedas
- Analise mercados com gráficos e indicadores
- Execute estratégias de trading automatizadas
- Monitore suas posições em tempo real

Pense no MT5 como o seu "cockpit" para acessar os mercados financeiros. O PyMT5 permite que você controle esse cockpit de forma programática usando Python.

---

## Conta Demo vs Conta Real: Comece com Segurança

### Por que começar com uma conta demo?

Uma **conta demo** é uma conta de prática sem risco, com dinheiro virtual. Nós **recomendamos fortemente** começar pela demo por vários motivos:

- ✅ **Risco zero** - pratique com fundos virtuais (normalmente $10.000 - $100.000)
- ✅ **Condições reais de mercado** - preços ao vivo e comportamento real do mercado
- ✅ **Aprenda a plataforma** - entenda como o MT5 funciona antes de arriscar dinheiro real
- ✅ **Teste seu código** - perfeito para desenvolver e testar suas aplicações PyMT5

### Conta Real

Uma **conta real** usa o seu dinheiro de verdade. Só passe para o trading real quando você:

- Entender como o MT5 funciona
- Tiver testado exaustivamente suas estratégias na demo
- Estiver ciente dos riscos envolvidos

---

## Início Rápido: Criando uma Conta Demo

Você pode obter uma conta demo MT5 de duas formas — **instantaneamente por $1** via MetaRPC Explorer, ou **gratuitamente** criando uma no terminal MT5 (o caminho passo a passo abaixo).

### ⚡ Mais rápido — um clique em mrpc.pro ($1)

O **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (um playground de API ao vivo) cria uma conta demo instantaneamente — sem instalar o terminal:

1. Abra o **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (faça login primeiro). Sua **API key** já aparece no topo (*Active* · **Copy key**).
2. O **server da demo é fixo em `MetaQuotes-Demo`**. Clique em **Open demo account ($1)**. O **$1 é cobrado do seu saldo MetaRPC** (a conta que detém sua API key) — e *não* de um broker.
3. A demo é criada **instantaneamente** com um **login / senha / server** prontos — você pode até rodar chamadas de API reais na própria página (a key é anexada automaticamente).

Copie o **login / senha / server** da demo e vá direto para [Getting Started](GETTING_STARTED.md) para se conectar a partir do Python.

### 🖥️ Grátis — crie uma demo no terminal MT5

O caminho sem custo: crie uma conta demo MetaQuotes diretamente pela aplicação do terminal MT5. O restante desta seção percorre isso passo a passo.

### Passo 1️⃣: Baixe e Instale o Terminal MT5

1. Visite o site oficial do MetaTrader: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Baixe a versão para o seu sistema operacional (Windows/Mac/Linux)

3. Instale a aplicação

---

### Passo 2️⃣: Inicie o MT5 e Localize o Painel Navigator

Ao abrir a aplicação MetaTrader 5, você normalmente verá uma janela pop-up oferecendo:

- Registrar-se na comunidade MQL

- Abrir uma nova conta ou entrar em uma conta existente

Se esse pop-up não aparecer automaticamente, você precisa encontrar o painel **Navigator**.

![Navigator Panel Location](../Guide_Images/1.%20NAV.png)


**Encontrando o painel Navigator:**

O painel **Navigator** geralmente fica no **lado esquerdo** da tela, abaixo do painel **Market Watch**.

**Dentro do painel Navigator** você verá várias seções:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- E outras

---

### Passo 3️⃣: Abrindo uma Nova Conta Demo

1. No painel **Navigator**, encontre a seção **Accounts**
2. **Clique com o botão direito** em "Accounts"
3. Selecione **"Open an account"** no menu de contexto

Isso abrirá o painel de busca de servers de broker.

---

### Passo 4️⃣: Selecione o Server MetaQuotes Demo

Na janela de busca de broker, você verá uma lista de servers MT5 disponíveis.

**Para a sua primeira conta demo, vamos usar a opção mais simples:**

- Procure por **"MetaQuotes-Demo"** ou **"MetaQuotes Ltd"** na lista
- Este é o server demo padrão fornecido pelos desenvolvedores do MetaTrader
- Se não encontrá-lo de imediato, use o campo de busca no topo para localizá-lo

**Selecione o server MetaQuotes** e clique em **Next**.

![MetaQuotes Server Selection](../Guide_Images/2.%20META.png)

---

### Passo 5️⃣: Seleção do Tipo de Conta

Na tela seguinte, você terá as opções:

- **Open a new demo account** (opção de cima)
- Entrar em uma conta existente (demo ou real)

**Selecione "Open a new demo account"** e clique em **Next**.

![Open New Demo Account](../Guide_Images/3.%20OPEN.png)


---

### Passo 6️⃣: Preencha Suas Informações Pessoais

Agora você verá um formulário solicitando seus dados:

- **Name**: Seu primeiro nome
- **Last Name**: Seu sobrenome
- **Email**: Seu endereço de e-mail
- **Phone**: Opcional (pode pular na demo)
- **Account Type**: Escolha as configurações de conta que preferir
- **Deposit**: Valor virtual (por exemplo, $10.000)
- **Leverage**: 1:100 é um bom ponto de partida
- **Currency**: USD, EUR, etc.

**Marque a caixa** para concordar com os termos e condições e clique em **Next**.

![Personal Information Form](../Guide_Images/4.%20creator.png)

---

### Passo 7️⃣: Salve as Credenciais da Sua Conta

O MT5 agora criará sua conta demo e exibirá suas credenciais:

**Credenciais importantes exibidas:**

- **Login**: O número da sua conta (por exemplo, 591129415)
- **Password**: Sua senha master para trading
- **Investor Password**: Senha somente leitura (para monitoramento)
- **Server**: Nome do server (por exemplo, "MetaQuotes-Demo")

**⚠️ EXTREMAMENTE IMPORTANTE**: **Salve essas credenciais imediatamente!** Você precisará delas para:

- Fazer login novamente no MT5
- Configurar o PyMT5 em `examples/0_common/settings.json`

Clique em **Finish** para concluir a criação da conta.

![Account Credentials](../Guide_Images/5.%20OKK.png)

---

### Passo 8️⃣: Configure o PyMT5 com Suas Credenciais

Agora que você tem uma conta demo MT5, precisa configurar o PyMT5 para se conectar a ela.

1. Abra seu projeto PyMT5
2. Navegue até **`examples/0_common/settings.json`**
3. Preencha as credenciais que você acabou de salvar:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Observações importantes:**

- **user**: Substitua pelo número do seu login
- **password**: Substitua pela sua senha
- **mt_cluster**: Use o nome exato do server do MT5 (por exemplo, "MetaQuotes-Demo")
- **host, port, grpc_server**: Fornecidos pela equipe MetaRPC (deixe como está)
- **api_key**: Sua key MetaRPC; `"TRIAL"` funciona para experimentar (ou defina `MRPC_API_KEY` no lugar)

---

### Passo 9️⃣: Verifique a Conexão com o MT5

De volta ao terminal MT5:

1. O MT5 deve fazer login automaticamente na sua nova conta demo
2. Verifique o **canto inferior direito** da janela do terminal - você deve ver:
   - **Indicador de conexão verde** (significa conectado ao server)
   - **O saldo da sua conta** (por exemplo, $10.000)

**Agora você está pronto para testar!**

---

### Passo 🔟: Comece a Testar o PyMT5

Com sua conta demo MT5 criada e o `settings.json` configurado, você pode começar a rodar exemplos:

```bash
# Navegue até a pasta examples
cd examples

# Rode seu primeiro exemplo
python main.py 1

# Ou rode de forma interativa
python main.py
```

Quando operações de trading ocorrerem, o saldo da sua conta demo aumentará ou diminuirá de acordo. **Experimente à vontade** - é dinheiro virtual, então não há risco!

Todos os trades executados pelo PyMT5 aparecerão no seu terminal MT5 em tempo real.

---

## 💡 Conceitos Essenciais de Trading

Antes de automatizar qualquer coisa, estas são as poucas ideias que fazem o resto da documentação fazer sentido.

### As palavras do dinheiro

| Termo | Em uma linha |
| ---- | ----------- |
| **Balance (saldo)** | Seu dinheiro liquidado (sem contar trades abertos). |
| **Equity (patrimônio líquido)** | Saldo **mais** o lucro/prejuízo dos trades que você tem abertos agora. |
| **Margin (margem)** | Dinheiro "reservado" enquanto um trade está aberto. |
| **Free margin (margem livre)** | O que resta para abrir novos trades. |

Quando você abre um trade, o patrimônio líquido se move tick a tick. Quando você o fecha, o resultado é incorporado ao saldo. No PyMT5, esses são `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` e `sugar.get_free_margin()`.

### Comprar e vender

* **Buy** (ficar comprado) — você lucra se o preço **subir**.
* **Sell** (ficar vendido) — você lucra se o preço **cair**.

Você negocia em **lots** (volume). `0.01` é um micro lot — o menor tamanho típico, perfeito para aprender.

Duas formas de entrar:

* **Market order** — executa **agora** ao preço atual (`sugar.buy_market` / `sugar.sell_market`).
* **Pending order** — aguarda um preço. Uma **LIMIT** espera por um preço melhor; uma **STOP** espera por um rompimento (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Protegendo um trade

* **Stop-Loss (SL)** — fecha automaticamente se o preço se mover contra você além de um certo ponto. Limita a perda.
* **Take-Profit (TP)** — fecha automaticamente assim que você atinge seu alvo.

Defina-os como preços, ou deixe o SDK calculá-los a partir de distâncias em **pips**:

```python
# stop de 20 pips, alvo de 40 pips, dimensionado automaticamente (risco de 1% do saldo)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Ordens, posições, negócios

Isso costuma confundir os novatos, então lembre-se:

* Uma **ordem** (order) é a *instrução*.
* Uma **posição** (position) é o *trade aberto* resultante.
* Um **negócio** (deal) é cada *execução* (fill) que compõe uma posição.

No MT5 essas são coisas **separadas** (ao contrário do MT4). Um BUY a mercado executado gera uma **posição**, identificada por um **ticket** — o número que `buy_market()` retorna e que `close_position(ticket)` recebe.

---

## 🧩 Entendendo os Tipos de Senha do MT5

O MT5 usa **dois tipos de senha** para segurança e flexibilidade:

### Senha Master (Senha Principal)

- **Acesso total** à sua conta de trading
- Pode abrir/fechar trades, depositar/sacar fundos, alterar configurações
- **Esta é a senha que você criou** durante o registro da conta
- Use esta senha para:
  - Trading (incluindo aplicações PyMT5)
  - Alterar configurações da conta
  - Sacar fundos (contas reais)

### Investor Password (Senha Somente Leitura)

- **Acesso apenas de visualização** à sua conta
- Pode ver trades, saldo, histórico - **mas não pode negociar**
- Útil para:
  - Compartilhar seu desempenho de trading com outros (investidores, amigos)
  - Monitorar sua conta sem risco
  - Ferramentas de auditoria e análise

**Como obter sua investor password:**

1. No MT5, vá em **Tools → Options**
2. Selecione a aba **Server**
3. Clique em **Change** ao lado de "Investor Password"
4. Defina uma nova investor password

---

## Escolhendo um Broker (Opcional)

Embora você possa usar o server demo MetaQuotes para praticar, talvez queira escolher um broker específico para:

- Trading real mais adiante
- Melhores condições de demo (spreads, instrumentos)
- Suporte regional específico

### Brokers MT5 Populares:

**Observação**: Isto não é aconselhamento financeiro. Sempre faça sua própria pesquisa antes de escolher um broker.

- **IC Markets** - Popular para forex e spreads baixos
- **Pepperstone** - Bem regulado, amigável para iniciantes
- **OANDA** - Boa reputação, aceita clientes dos EUA
- **XM** - Abertura de conta fácil, muitos tipos de conta
- **RoboForex** - Bom para trading automatizado
- **FxPro** - Excelentes condições de demo trading (usado nos exemplos do PyMT5)

### O que observar:

- ✅ **Regulação** - Verifique se é regulado por FCA, ASIC, CySEC, etc.

- ✅ **Suporte a MT5** - Certifique-se de que oferecem MT5 (não apenas MT4).

- ✅ **Conta Demo** - Demo gratuita sem expiração (embora contas demo normalmente durem 30 dias e depois fiquem inativas).

- ✅ **Bons Spreads** - Spreads menores = menores custos de trading.

- ✅ **Suporte ao Cliente** - Suporte responsivo no seu idioma.

---

## E Agora?

Agora que você tem uma conta demo e entende o básico, está pronto para:

### 1. Configurar o PyMT5

Siga nosso guia principal de introdução para conectar o PyMT5 à sua conta MT5:

👉 **[Getting Started com PyMT5](GETTING_STARTED.md)**

### 2. Entender a Arquitetura da API

O PyMT5 é construído em **três níveis**, do baixo nível ao alto nível. Você pode escolher por onde começar de acordo com suas necessidades:

#### Nível 1: MT5Account (Base gRPC de Baixo Nível)
👉 **[MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)**

- **Chamadas gRPC diretas** ao terminal MT5
- **Base de tudo** - todos os outros níveis usam isto internamente
- Controle e flexibilidade máximos
- Melhor para: Usuários avançados que precisam de controle granular

#### Nível 2: MT5Service (Wrappers Práticos)
👉 **[MT5Service Overview](../MT5Service/MT5Service.Overview.md)**

- **Métodos wrapper** sobre as chamadas gRPC do MT5Account
- Tratamento de erro simplificado e parsing de resposta
- Mais fácil de usar do que gRPC puro
- Melhor para: A maioria dos cenários comuns de trading

#### Nível 3: MT5Sugar (Métodos Auxiliares de Alto Nível)
👉 **[MT5Sugar API Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Açúcar sintático** e métodos de conveniência
- Operações encadeáveis, padrões inteligentes
- O mais intuitivo e amigável para iniciantes
- Melhor para: Prototipagem rápida e estratégias simples

---

## Lembretes Importantes

### 🛡️ Segurança

- **Nunca compartilhe sua senha master** com ninguém
- Use a investor password para ferramentas de monitoramento/análise
- Mantenha suas credenciais seguras (use gerenciadores de senha)

### 📊 Gestão de Risco

- Contas demo são **sem risco**, mas crie bons hábitos:
  - Sempre use Stop Loss
  - Não arrisque mais de 1-2% por trade
  - Entenda os cálculos de dimensionamento de posição

### 🧪 Testes

- Teste todo o seu código PyMT5 **primeiro na demo**
- Verifique estratégias ao longo de semanas/meses, não dias
- Paper trading (demo) não garante resultados reais

### 📚 Educação

- O trading tem uma curva de aprendizado íngreme
- Foque em aprender, não em ganhar
- Considere cursos, livros e comunidades

---

## Comandos Python Úteis

### Instalação

```bash
# Instale o pacote PyMT5 com todas as dependências
pip install MetaRpcMT5
```

### Rodando os Exemplos

```bash
# Navegue primeiro até a pasta examples
cd examples

# Opção 1: Rodar um exemplo específico por número
python main.py 1

# Opção 2: Menu interativo
python main.py

# Opção 3: Rodar o arquivo de exemplo diretamente
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Verificando o Ambiente

```bash
# Verifique a versão do Python (requer 3.8+)
python --version
```

---

**Pronto para começar a programar?** Vá para [Getting Started](GETTING_STARTED.md) e conecte o PyMT5 à sua conta MT5!

**Boa sorte na sua jornada de trading! 🚀**
