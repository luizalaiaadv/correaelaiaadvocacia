import type { Post } from './types';

/**
 * Artigos do blog. Para publicar um novo: acrescente um objeto aqui (slug unico,
 * em minusculas e com hifens). A pagina, o indice e o sitemap se atualizam
 * sozinhos no proximo build.
 *
 * Conteudo informativo, dentro do Provimento 205/2021 da OAB: sem promessa de
 * resultado, sem preco, sem captacao. Revisao juridica das autoras antes de
 * publicar.
 */
export const POSTS: Post[] = [
  // ---------------------------------------------------------------------------
  // Dra. Luiza Laia — Direito do Trabalho
  // ---------------------------------------------------------------------------
  {
    slug: 'rescisao-indireta-quando-o-trabalhador-pode-encerrar-o-contrato',
    title: 'Rescisão indireta: quando o trabalhador pode encerrar o contrato por falta da empresa',
    description:
      'Atraso de salário, FGTS não depositado e assédio podem dar ao trabalhador o direito de sair da empresa recebendo tudo como se tivesse sido demitido.',
    author: 'luiza-laia',
    date: '2026-12-21',
    tags: ['Rescisão indireta', 'FGTS', 'Verbas rescisórias'],
    body: [
      {
        type: 'p',
        text: 'Muita gente acredita que só existem dois caminhos para sair de um emprego: pedir demissão, e abrir mão de vários direitos, ou esperar ser demitido. Existe um terceiro, pouco conhecido: a **rescisão indireta**, que é a “justa causa” aplicada pelo trabalhador à empresa.',
      },
      { type: 'h2', text: 'O que é a rescisão indireta' },
      {
        type: 'p',
        text: 'Ela está prevista no artigo 483 da CLT. Quando o empregador comete uma falta grave, o trabalhador pode considerar o contrato encerrado e receber as mesmas verbas de quem é dispensado sem justa causa. Na prática, o reconhecimento costuma acontecer por meio de uma ação na Justiça do Trabalho.',
      },
      { type: 'h2', text: 'Situações que podem justificar' },
      {
        type: 'p',
        text: 'A lei traz hipóteses abertas, e os tribunais foram definindo o que se encaixa nelas. Entre as mais comuns estão:',
      },
      {
        type: 'ul',
        items: [
          '**Atraso de salário** de forma repetida.',
          '**FGTS não depositado** ou depositado de forma irregular — a Justiça do Trabalho considera essa uma falta grave do empregador.',
          '**Assédio moral** ou tratamento com rigor excessivo por chefes.',
          'Exigir serviços **além das forças** do trabalhador, proibidos por lei ou fora do que foi contratado.',
          'Expor o trabalhador a **perigo** evidente, sem as proteções necessárias.',
          'Reduzir o trabalho de quem ganha por peça ou tarefa, a ponto de **diminuir o salário**.',
          'Descumprir de forma relevante **obrigações do contrato**, como não pagar horas extras de forma recorrente.',
        ],
      },
      {
        type: 'note',
        title: 'Dica',
        text: 'Você pode conferir os depósitos do seu FGTS pelo aplicativo oficial do FGTS, da Caixa. Meses em branco são um sinal de alerta.',
      },
      { type: 'h2', text: 'Quais verbas o trabalhador recebe' },
      {
        type: 'p',
        text: 'Se a rescisão indireta for reconhecida, o trabalhador tem direito ao mesmo pacote da dispensa sem justa causa:',
      },
      {
        type: 'ul',
        items: [
          'Saldo de salário.',
          'Aviso prévio indenizado.',
          '13º salário proporcional.',
          'Férias vencidas e proporcionais, com o adicional de 1/3.',
          'Saque do FGTS com a **multa de 40%**.',
          'Guias do seguro-desemprego, se cumpridos os requisitos.',
        ],
      },
      { type: 'h2', text: 'Preciso sair da empresa antes?' },
      {
        type: 'p',
        text: 'Depende da falta. Nos casos de descumprimento das obrigações do contrato — como salário atrasado ou FGTS em falta — a própria CLT permite que o trabalhador **continue trabalhando** enquanto o processo corre. Em outras situações, como assédio, normalmente não é razoável permanecer.',
      },
      {
        type: 'p',
        text: 'O ponto de atenção é não simplesmente parar de ir ao trabalho por conta própria. Sem orientação, a saída pode ser interpretada como pedido de demissão ou até como abandono de emprego, e aí os direitos se perdem.',
      },
      { type: 'h2', text: 'Como se preparar' },
      {
        type: 'ol',
        items: [
          'Reúna **holerites**, o extrato do FGTS e o contrato de trabalho.',
          'Guarde **mensagens, e-mails e áudios** que mostrem a situação.',
          'Anote **nomes de colegas** que presenciaram os fatos e podem testemunhar.',
          'Não demore demais para agir: a demora pode ser usada para dizer que a falta não era tão grave.',
        ],
      },
      { type: 'h2', text: 'Prazo para entrar na Justiça' },
      {
        type: 'p',
        text: 'A ação trabalhista deve ser proposta em até **2 anos** após o fim do contrato, e pode cobrar valores dos **últimos 5 anos**. Quem ainda está trabalhando também deve ficar atento: a cada mês que passa, o mês mais antigo pode sair desse período.',
      },
    ],
  },
  {
    slug: 'horas-extras-nao-pagas-como-calcular-e-reaver',
    title: 'Horas extras não pagas: como identificar, calcular e reaver',
    description:
      'Entenda o limite da jornada, quanto vale a hora extra, como funciona o banco de horas e quais provas ajudam a cobrar o que não foi pago.',
    author: 'luiza-laia',
    date: '2026-12-21',
    tags: ['Horas extras', 'Jornada de trabalho', 'Banco de horas'],
    body: [
      {
        type: 'p',
        text: 'Chegar mais cedo, sair mais tarde, almoçar em 20 minutos, responder mensagem do chefe à noite. Quando isso vira rotina e não aparece no holerite, pode haver horas extras não pagas — e elas pesam no bolso ao longo dos anos.',
      },
      { type: 'h2', text: 'Qual é o limite da jornada' },
      {
        type: 'p',
        text: 'Pela Constituição, a jornada padrão é de **8 horas por dia e 44 horas por semana**. Algumas profissões têm jornadas especiais, e convenções coletivas podem trazer regras próprias. Tudo o que passa do limite aplicável é hora extra.',
      },
      { type: 'h2', text: 'Quanto vale a hora extra' },
      {
        type: 'ul',
        items: [
          'Adicional mínimo de **50%** sobre o valor da hora normal.',
          'Trabalho em **domingos e feriados** sem folga compensatória deve ser pago **em dobro**.',
          'A convenção coletiva da categoria pode prever percentuais **maiores** — vale sempre conferir.',
        ],
      },
      { type: 'h3', text: 'Um exemplo simples' },
      {
        type: 'p',
        text: 'Quem ganha R$ 2.200,00 por mês e trabalha 220 horas mensais recebe R$ 10,00 por hora. Com o adicional de 50%, cada hora extra vale R$ 15,00. Vinte horas extras no mês somam R$ 300,00 — sem contar os **reflexos**.',
      },
      {
        type: 'p',
        text: 'Os reflexos são o efeito das horas extras habituais sobre outras verbas: descanso semanal remunerado, férias com 1/3, 13º salário e FGTS. É comum que o valor final da cobrança seja bem maior do que a soma das horas.',
      },
      { type: 'h2', text: 'Banco de horas: quando é válido' },
      {
        type: 'p',
        text: 'O banco de horas permite compensar horas a mais com folgas, em vez de pagá-las. Mas ele tem regras:',
      },
      {
        type: 'ul',
        items: [
          'Por **acordo individual escrito**, a compensação deve acontecer em até **6 meses**.',
          'Por **acordo ou convenção coletiva**, o prazo pode chegar a **1 ano**.',
          'Horas não compensadas no prazo devem ser **pagas como extras**.',
        ],
      },
      { type: 'h2', text: 'E o intervalo de almoço?' },
      {
        type: 'p',
        text: 'Para jornadas acima de 6 horas, o intervalo mínimo é de 1 hora. Se a empresa não concede o intervalo completo, deve pagar o tempo que faltou com acréscimo de 50%.',
      },
      { type: 'h2', text: 'Como provar as horas extras' },
      {
        type: 'p',
        text: 'Empresas com **mais de 20 trabalhadores** são obrigadas a controlar a jornada por registro de ponto. Quando a empresa não apresenta esses registros no processo, a jornada informada pelo trabalhador tende a ser presumida verdadeira, salvo prova em contrário.',
      },
      {
        type: 'p',
        text: 'Além do ponto, ajudam a comprovar a jornada real:',
      },
      {
        type: 'ul',
        items: [
          'Mensagens e e-mails enviados **fora do horário**.',
          'Registros de login em sistemas, aplicativos ou rastreamento de veículo.',
          'Fotos do cartão de ponto e anotações pessoais feitas na época.',
          'Testemunhas — colegas que viviam a mesma rotina.',
        ],
      },
      {
        type: 'note',
        title: 'Atenção',
        text: 'Cargos de confiança e alguns trabalhos externos podem ficar fora do controle de jornada, mas essa exceção tem requisitos e nem sempre é aplicada corretamente pelas empresas.',
      },
      { type: 'h2', text: 'Prazo para cobrar' },
      {
        type: 'p',
        text: 'A cobrança deve ser feita em até **2 anos** após o fim do contrato, alcançando as horas dos **últimos 5 anos**. Quanto antes a situação for analisada, menos meses ficam para trás.',
      },
    ],
  },
  {
    slug: 'acidente-de-trabalho-o-que-fazer-e-quais-sao-seus-direitos',
    title: 'Acidente de trabalho: o que fazer e quais são os seus direitos',
    description:
      'Do primeiro atendimento à estabilidade no emprego: entenda a CAT, o afastamento pelo INSS, o FGTS durante o afastamento e quando cabe indenização.',
    author: 'luiza-laia',
    date: '2026-12-21',
    tags: ['Acidente de trabalho', 'CAT', 'Estabilidade', 'INSS'],
    body: [
      {
        type: 'p',
        text: 'Um acidente de trabalho muda a rotina de uma hora para outra. Além da recuperação, surgem dúvidas sobre salário, emprego e responsabilidade da empresa. Saber os primeiros passos faz diferença para proteger os seus direitos.',
      },
      { type: 'h2', text: 'O que conta como acidente de trabalho' },
      {
        type: 'p',
        text: 'É o acidente que acontece **a serviço da empresa** e causa lesão, perda ou redução da capacidade de trabalho. A lei também equipara a ele as **doenças ocupacionais** — aquelas causadas ou agravadas pelo trabalho, como lesões por esforço repetitivo — e, para fins previdenciários, certas situações como o acidente sofrido no **percurso** entre a casa e o trabalho.',
      },
      { type: 'h2', text: 'O primeiro passo: atendimento e documentos' },
      {
        type: 'ol',
        items: [
          'Busque **atendimento médico** e guarde laudos, atestados, exames e receitas.',
          'Comunique a empresa e anote quem presenciou o acidente.',
          'Confirme se a **CAT** (Comunicação de Acidente de Trabalho) foi emitida.',
        ],
      },
      { type: 'h2', text: 'A CAT e por que ela importa' },
      {
        type: 'p',
        text: 'A empresa deve emitir a CAT até o **primeiro dia útil seguinte** ao acidente — e imediatamente, em caso de morte. Ela registra oficialmente o acidente e é importante para o benefício no INSS.',
      },
      {
        type: 'note',
        title: 'A empresa não emitiu?',
        text: 'A própria lei permite que a CAT seja emitida pelo trabalhador, por seus dependentes, pelo sindicato, pelo médico que fez o atendimento ou por uma autoridade pública.',
      },
      { type: 'h2', text: 'Afastamento e benefício do INSS' },
      {
        type: 'p',
        text: 'Os **primeiros 15 dias** de afastamento são pagos pela empresa. A partir do 16º dia, o trabalhador passa a receber do INSS o benefício por incapacidade de natureza **acidentária**. Durante esse afastamento, a empresa deve **continuar depositando o FGTS**.',
      },
      { type: 'h2', text: 'Estabilidade de 12 meses' },
      {
        type: 'p',
        text: 'Quem recebe o benefício acidentário tem **garantia de emprego por 12 meses** depois que o benefício termina. Nesse período, a dispensa sem justa causa é irregular. A Justiça também reconhece a estabilidade quando a doença ocupacional só é descoberta depois da demissão, desde que comprovada a relação com o trabalho.',
      },
      { type: 'h2', text: 'Auxílio-acidente: quando fica sequela' },
      {
        type: 'p',
        text: 'Se o acidente deixar uma sequela que **reduza a capacidade** para o trabalho habitual, o trabalhador pode ter direito ao auxílio-acidente, um benefício mensal do INSS de caráter indenizatório, que pode ser recebido junto com o salário.',
      },
      { type: 'h2', text: 'Indenização paga pela empresa' },
      {
        type: 'p',
        text: 'Além dos benefícios do INSS, a empresa pode ter de indenizar o trabalhador quando o acidente decorre de **culpa ou negligência** dela — por exemplo, falta de equipamento de proteção ou de treinamento. Em atividades de risco, a responsabilidade pode existir mesmo sem culpa. A indenização pode incluir:',
      },
      {
        type: 'ul',
        items: [
          '**Danos materiais:** despesas médicas, remédios, tratamentos e perda de renda, podendo chegar a uma pensão.',
          '**Danos morais:** o sofrimento causado pelo acidente.',
          '**Danos estéticos:** cicatrizes ou alterações permanentes na aparência.',
        ],
      },
      { type: 'h2', text: 'Cada caso precisa de análise' },
      {
        type: 'p',
        text: 'Benefício do INSS, estabilidade e indenização são caminhos diferentes, com regras e prazos próprios. Guardar os documentos desde o primeiro dia é o que permite, depois, avaliar com segurança quais direitos se aplicam à sua situação.',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // Dra. Luiza Corrêa — Família, Sucessões e Patrimônio
  // ---------------------------------------------------------------------------
  {
    slug: 'inventario-em-cartorio-ou-na-justica-qual-caminho-seguir',
    title: 'Inventário em cartório ou na Justiça: qual caminho seguir',
    description:
      'Quando é possível fazer o inventário em cartório, quando ele precisa ir para a Justiça, qual é o prazo para abrir e quais documentos separar.',
    author: 'luiza-correa',
    date: '2026-12-21',
    tags: ['Inventário', 'Sucessões', 'Herança'],
    body: [
      {
        type: 'p',
        text: 'Depois da perda de alguém da família, o inventário costuma ser visto como um processo longo e caro. Nem sempre precisa ser assim. Entender os dois caminhos possíveis ajuda a escolher o mais adequado e a evitar custos extras.',
      },
      { type: 'h2', text: 'O que é o inventário' },
      {
        type: 'p',
        text: 'É o procedimento que levanta os bens, as dívidas e os herdeiros de quem faleceu e formaliza a divisão do patrimônio. Sem ele, os herdeiros não conseguem, por exemplo, transferir um imóvel para o próprio nome ou movimentar valores deixados em banco.',
      },
      { type: 'h2', text: 'Inventário em cartório (extrajudicial)' },
      {
        type: 'p',
        text: 'Feito por escritura pública em um cartório de notas, costuma ser **mais rápido e menos burocrático**. Tradicionalmente, exige que:',
      },
      {
        type: 'ul',
        items: [
          'Todos os herdeiros estejam **de acordo** com a divisão.',
          'Todos sejam **maiores e capazes**.',
          'O procedimento seja acompanhado por **advogado** — a presença é obrigatória por lei.',
        ],
      },
      {
        type: 'p',
        text: 'Desde 2024, uma resolução do Conselho Nacional de Justiça passou a admitir o inventário em cartório também em casos com **herdeiros menores ou incapazes**, em condições específicas — como a concordância de todos e a manifestação favorável do Ministério Público. Vale verificar se o seu caso se encaixa.',
      },
      { type: 'h2', text: 'Inventário na Justiça (judicial)' },
      {
        type: 'p',
        text: 'É o caminho necessário quando não é possível usar o cartório — principalmente quando os herdeiros **não chegam a um acordo** sobre a divisão, ou quando a situação não atende às exigências da via extrajudicial. Tende a demorar mais, porque depende do andamento do processo.',
      },
      { type: 'h2', text: 'Existe prazo para abrir?' },
      {
        type: 'p',
        text: 'Sim. A lei prevê que o inventário seja aberto em até **2 meses** a partir do falecimento. O atraso pode gerar **multa sobre o ITCMD**, o imposto estadual sobre a herança, conforme as regras de cada estado.',
      },
      { type: 'h2', text: 'Quais são os custos envolvidos' },
      {
        type: 'ul',
        items: [
          '**ITCMD**, o imposto sobre a transmissão da herança, definido por cada estado.',
          '**Emolumentos** do cartório ou **custas** do processo judicial.',
          'Honorários advocatícios.',
          'Despesas de registro, como a transferência de imóveis.',
        ],
      },
      {
        type: 'note',
        title: 'Reforma tributária',
        text: 'A Emenda Constitucional 132/2023 tornou obrigatório que o ITCMD seja progressivo — ou seja, com alíquotas maiores para heranças maiores. Os estados estão adaptando suas leis, o que pode mudar o custo de um inventário.',
      },
      { type: 'h2', text: 'Documentos para começar' },
      {
        type: 'ul',
        items: [
          'Certidão de óbito.',
          'Documentos pessoais de quem faleceu e de todos os herdeiros, além da certidão de casamento, se houver.',
          'Documentos dos bens: matrículas de imóveis, documentos de veículos, extratos bancários e de investimentos.',
          'Informações sobre dívidas deixadas.',
        ],
      },
      { type: 'h2', text: 'Planejar evita o desgaste' },
      {
        type: 'p',
        text: 'Ferramentas como o **testamento** e a **holding familiar** podem simplificar a transmissão do patrimônio no futuro e reduzir conflitos entre os herdeiros. Pensar nisso com antecedência é uma forma de cuidado com a família.',
      },
    ],
  },
  {
    slug: 'holding-familiar-o-que-e-e-quando-vale-a-pena',
    title: 'Holding familiar: o que é, para que serve e quando vale a pena',
    description:
      'A holding pode organizar o patrimônio e facilitar a sucessão, mas não é blindagem contra dívidas nem solução para todo mundo. Entenda os cuidados.',
    author: 'luiza-correa',
    date: '2026-12-21',
    tags: ['Holding familiar', 'Planejamento sucessório', 'Proteção patrimonial'],
    body: [
      {
        type: 'p',
        text: 'A holding familiar virou assunto frequente quando o tema é proteger e organizar o patrimônio. Ela pode ser uma ferramenta muito útil — mas também é cercada de promessas exageradas. Vale entender o que ela faz e, principalmente, o que ela não faz.',
      },
      { type: 'h2', text: 'O que é uma holding familiar' },
      {
        type: 'p',
        text: 'É uma empresa, geralmente uma sociedade limitada, criada para **concentrar os bens da família**, como imóveis e participações em outras empresas. Em vez de cada pessoa ser dona dos bens diretamente, a família passa a ter **quotas** da empresa que detém esses bens.',
      },
      { type: 'h2', text: 'Para que ela serve' },
      {
        type: 'ul',
        items: [
          '**Planejamento sucessório:** a transmissão do patrimônio pode ser organizada ainda em vida, por exemplo com a doação das quotas aos herdeiros com reserva de usufruto, mantendo a gestão com os pais.',
          '**Menos conflito:** regras de administração e de entrada de novos sócios ficam definidas no contrato social, evitando que vários herdeiros fiquem “donos de pedaços” de cada imóvel.',
          '**Cláusulas de proteção:** é possível prever, nas doações, cláusulas como a de incomunicabilidade, que impede que as quotas entrem na partilha de um eventual divórcio do herdeiro.',
          '**Gestão organizada:** a administração dos bens fica centralizada e documentada.',
        ],
      },
      { type: 'h2', text: 'O que a holding não faz' },
      {
        type: 'p',
        text: 'A holding **não é blindagem contra dívidas já existentes**. Transferir bens para uma empresa para fugir de credores pode ser considerado fraude, e a Justiça pode desconsiderar a empresa para alcançar o patrimônio. Ela também **não elimina impostos**: em alguns casos pode haver economia, mas isso depende de cálculo cuidadoso.',
      },
      { type: 'h2', text: 'Cuidados tributários' },
      {
        type: 'p',
        text: 'Ao transferir imóveis para a holding, normalmente não incide ITBI, por uma imunidade prevista na Constituição. Mas há limites importantes:',
      },
      {
        type: 'ul',
        items: [
          'A imunidade **não vale** quando a atividade principal da empresa é a **compra, venda ou locação de imóveis**.',
          'Segundo o Supremo Tribunal Federal, a imunidade não alcança o valor dos imóveis que **exceder o capital** integralizado na empresa.',
          'A reforma tributária tornou o **ITCMD progressivo** e criou novos tributos sobre consumo que alcançam operações com imóveis em certas situações — o planejamento precisa considerar essas mudanças.',
        ],
      },
      {
        type: 'note',
        title: 'Custos de manutenção',
        text: 'A holding é uma empresa: tem contabilidade, obrigações fiscais e custos permanentes. Isso precisa entrar na conta antes da decisão.',
      },
      { type: 'h2', text: 'Quando vale a pena' },
      {
        type: 'p',
        text: 'A holding tende a fazer mais sentido para famílias com **patrimônio relevante**, especialmente com **vários imóveis** ou participação em empresas, mais de um herdeiro e interesse em organizar a sucessão. Para quem tem um único imóvel, os custos costumam superar os benefícios — e outras ferramentas, como o testamento, podem ser mais adequadas.',
      },
      { type: 'h2', text: 'Cada família, um desenho' },
      {
        type: 'p',
        text: 'Não existe holding padrão. A estrutura certa depende dos bens, dos objetivos e da dinâmica de cada família. Por isso, a análise individual é o primeiro passo antes de qualquer decisão.',
      },
    ],
  },
  {
    slug: 'contratos-clausulas-que-evitam-conflitos',
    title: '7 cláusulas que todo contrato precisa ter para evitar conflitos',
    description:
      'Partes, objeto, pagamento, prazos, multa, rescisão e foro: o que não pode faltar em um contrato, e o que mudou com a assinatura eletrônica.',
    author: 'luiza-correa',
    date: '2026-12-21',
    tags: ['Contratos', 'Direito Civil', 'Assinatura eletrônica'],
    body: [
      {
        type: 'p',
        text: 'Boa parte dos conflitos que chegam à Justiça poderia ter sido evitada com um contrato bem escrito. Copiar um modelo da internet parece prático, mas modelos genéricos raramente cobrem os detalhes que, depois, viram motivo de briga.',
      },
      { type: 'h2', text: '1. Identificação completa das partes' },
      {
        type: 'p',
        text: 'Nome completo, CPF ou CNPJ, endereço e, no caso de empresas, quem as representa. Parece óbvio, mas erros aqui podem dificultar a cobrança no futuro.',
      },
      { type: 'h2', text: '2. Objeto claro e detalhado' },
      {
        type: 'p',
        text: 'O contrato deve descrever **exatamente** o que está sendo vendido, alugado ou prestado. “Serviços de reforma” é vago; especificar etapas, materiais e o que está fora do escopo evita discussões.',
      },
      { type: 'h2', text: '3. Preço, forma de pagamento e reajuste' },
      {
        type: 'p',
        text: 'Valor, datas, meio de pagamento e o que acontece em caso de atraso. Em contratos longos, defina também o **índice de reajuste** e a periodicidade.',
      },
      { type: 'h2', text: '4. Prazos e condições de entrega' },
      {
        type: 'p',
        text: 'Quando começa, quando termina e o que acontece se uma das partes atrasar. Prazos sem consequência costumam ser descumpridos.',
      },
      { type: 'h2', text: '5. Multa por descumprimento' },
      {
        type: 'p',
        text: 'A chamada cláusula penal estimula o cumprimento do contrato. Pela lei civil, ela **não pode ultrapassar o valor da obrigação principal**, e o juiz pode reduzi-la se for excessiva. Uma multa bem calibrada é mais eficaz do que uma exagerada.',
      },
      { type: 'h2', text: '6. Rescisão' },
      {
        type: 'p',
        text: 'Em que situações o contrato pode ser encerrado, com quanto tempo de aviso e com quais consequências — devolução de valores, pagamento proporcional, multa. Essa cláusula costuma ser a mais consultada quando a relação acaba.',
      },
      { type: 'h2', text: '7. Foro e solução de conflitos' },
      {
        type: 'p',
        text: 'Define a cidade onde eventual processo será proposto. O contrato também pode prever **mediação** ou **arbitragem**, formas mais rápidas de resolver divergências.',
      },
      { type: 'h2', text: 'E a assinatura eletrônica?' },
      {
        type: 'p',
        text: 'Contratos assinados eletronicamente têm **validade jurídica**. Além disso, desde 2023, contratos assinados por meio eletrônico podem servir como título executivo **sem a assinatura de testemunhas**, quando a integridade do documento é conferida pelo provedor de assinatura — o que facilita a cobrança direta em caso de inadimplência.',
      },
      {
        type: 'note',
        title: 'Garantias',
        text: 'Dependendo do contrato, vale prever garantias como fiança, caução ou seguro. Elas aumentam a segurança de quem vai receber.',
      },
      { type: 'h2', text: 'Prevenir custa menos' },
      {
        type: 'p',
        text: 'Revisar um contrato antes de assinar é muito mais simples do que discutir um contrato mal feito depois. Na dúvida, leia com calma, pergunte e não assine nada que não esteja claro.',
      },
    ],
  },
];
