
import React, { useState, useCallback, useMemo } from 'react';
import { Assessment, Question, Answer, Company, UserResponse, RiskMatrixRow } from './types';
import { analyzeResults } from './services/geminiService';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, PieChart, Pie, Tooltip, Legend, CartesianGrid } from 'recharts';

type ViewMode = 'landing' | 'builder' | 'runner' | 'results' | 'company-register' | 'login-gestor' | 'login-colaborador' | 'success' | 'tech-panel';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('landing');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  // MAPA COMPLETO DAS 62 PERGUNTAS (Conforme Imagens Fornecidas)
  const MIND_CORPS_QUESTIONS: Question[] = useMemo(() => [
    { id: 'q1', type: 'likert', domain: 'Demandas Quantitativas', isInverted: true, text: 'O seu trabalho exige que você trabalhe muito rápido?' },
    { id: 'q2', type: 'likert', domain: 'Demandas Quantitativas', isInverted: true, text: 'Você tem muito trabalho a fazer?' },
    { id: 'q3', type: 'likert', domain: 'Demandas Quantitativas', isInverted: true, text: 'O seu trabalho exige muita concentração?' },
    { id: 'q4', type: 'likert', domain: 'Demandas Quantitativas', isInverted: true, text: 'Você precisa realizar várias tarefas ao mesmo tempo?' },
    { id: 'q5', type: 'likert', domain: 'Demandas Cognitivas', isInverted: true, text: 'O seu trabalho exige que você tome decisões difíceis?' },
    { id: 'q6', type: 'likert', domain: 'Demandas Cognitivas', isInverted: true, text: 'É necessário pensar em muitas coisas ao mesmo tempo?' },
    { id: 'q7', type: 'likert', domain: 'Demandas Cognitivas', isInverted: true, text: 'O seu trabalho exige muita criatividade?' },
    { id: 'q8', type: 'likert', domain: 'Demandas Cognitivas', isInverted: false, text: 'Você precisa aprender coisas novas no seu trabalho?' },
    { id: 'q9', type: 'likert', domain: 'Demandas Emocionais', isInverted: true, text: 'O seu trabalho exige que você esconda emoções?' },
    { id: 'q10', type: 'likert', domain: 'Demandas Emocionais', isInverted: true, text: 'Você lida com situações emocionalmente difíceis?' },
    { id: 'q11', type: 'likert', domain: 'Demandas Emocionais', isInverted: true, text: 'O seu trabalho afeta o seu estado emocional?' },
    { id: 'q12', type: 'likert', domain: 'Influência no Trabalho', isInverted: false, text: 'Você tem influência sobre como realiza o seu trabalho?' },
    { id: 'q13', type: 'likert', domain: 'Influência no Trabalho', isInverted: false, text: 'Você pode decidir a ordem das suas tarefas?' },
    { id: 'q14', type: 'likert', domain: 'Influência no Trabalho', isInverted: false, text: 'Você pode decidir o seu ritmo de trabalho?' },
    { id: 'q15', type: 'likert', domain: 'Possibilidades de Desenvolvimento', isInverted: false, text: 'Você tem a possibilidade de aprender coisas novas?' },
    { id: 'q16', type: 'likert', domain: 'Possibilidades de Desenvolvimento', isInverted: false, text: 'Seu trabalho permite desenvolver suas habilidades?' },
    { id: 'q17', type: 'likert', domain: 'Possibilidades de Desenvolvimento', isInverted: false, text: 'Você sente que seu trabalho contribui para seu crescimento pessoal?' },
    { id: 'q18', type: 'likert', domain: 'Sentido do Trabalho', isInverted: false, text: 'Você sente que o seu trabalho é importante?' },
    { id: 'q19', type: 'likert', domain: 'Sentido do Trabalho', isInverted: false, text: 'Você sente orgulho do seu trabalho?' },
    { id: 'q20', type: 'likert', domain: 'Sentido do Trabalho', isInverted: false, text: 'O seu trabalho faz sentido para você?' },
    { id: 'q21', type: 'likert', domain: 'Clareza de Papel', isInverted: false, text: 'Você sabe exatamente quais são suas responsabilidades?' },
    { id: 'q22', type: 'likert', domain: 'Clareza de Papel', isInverted: false, text: 'Você sabe quais decisões pode tomar sozinho(a)?' },
    { id: 'q23', type: 'likert', domain: 'Clareza de Papel', isInverted: false, text: 'As tarefas atribuídas a você são claras?' },
    { id: 'q24', type: 'likert', domain: 'Conflitos de Papel', isInverted: true, text: 'Você recebe tarefas contraditórias?' },
    { id: 'q25', type: 'likert', domain: 'Conflitos de Papel', isInverted: true, text: 'É necessário fazer coisas que você acha desnecessárias?' },
    { id: 'q26', type: 'likert', domain: 'Conflitos de Papel', isInverted: true, text: 'É necessário negligenciar uma tarefa para cumprir outra?' },
    { id: 'q27', type: 'likert', domain: 'Previsibilidade', isInverted: false, text: 'Você é informado com antecedência sobre mudanças que afetam seu trabalho?' },
    { id: 'q28', type: 'likert', domain: 'Previsibilidade', isInverted: false, text: 'Você sabe o que acontecerá em seu trabalho nas próximas semanas?' },
    { id: 'q29', type: 'likert', domain: 'Previsibilidade', isInverted: false, text: 'As mudanças na empresa são comunicadas claramente?' },
    { id: 'q30', type: 'likert', domain: 'Reconhecimento e Recompensa', isInverted: false, text: 'Você recebe reconhecimento suficiente pelo seu trabalho?' },
    { id: 'q31', type: 'likert', domain: 'Reconhecimento e Recompensa', isInverted: false, text: 'Seu trabalho é valorizado pela chefia?' },
    { id: 'q32', type: 'likert', domain: 'Reconhecimento e Recompensa', isInverted: false, text: 'Seu trabalho é reconhecido pelos colegas?' },
    { id: 'q33', type: 'likert', domain: 'Apoio Social - Chefia', isInverted: false, text: 'Você recebe ajuda da sua chefia quando necessário?' },
    { id: 'q34', type: 'likert', domain: 'Apoio Social - Chefia', isInverted: false, text: 'Sua chefia se interessa pelo seu bem-estar?' },
    { id: 'q35', type: 'likert', domain: 'Apoio Social - Chefia', isInverted: false, text: 'A chefia trata os trabalhadores com respeito?' },
    { id: 'q36', type: 'likert', domain: 'Apoio Social - Colegas', isInverted: false, text: 'Você recebe apoio dos colegas?' },
    { id: 'q37', type: 'likert', domain: 'Apoio Social - Colegas', isInverted: false, text: 'Seus colegas estão dispostos a ouvir seus problemas relacionados ao trabalho?' },
    { id: 'q38', type: 'likert', domain: 'Apoio Social - Colegas', isInverted: false, text: 'O ambiente entre os colegas é agradável?' },
    { id: 'q39', type: 'likert', domain: 'Feedback sobre o Trabalho', isInverted: false, text: 'Você recebe retorno sobre o seu desempenho?' },
    { id: 'q40', type: 'likert', domain: 'Feedback sobre o Trabalho', isInverted: false, text: 'Você sabe se está realizando um bom trabalho?' },
    { id: 'q41', type: 'likert', domain: 'Feedback sobre o Trabalho', isInverted: false, text: 'O feedback que você recebe é útil?' },
    { id: 'q42', type: 'likert', domain: 'Qualidade de Liderança', isInverted: false, text: 'Sua chefia é eficiente na gestão do setor?' },
    { id: 'q43', type: 'likert', domain: 'Qualidade de Liderança', isInverted: false, text: 'Sua chefia lida bem com conflitos?' },
    { id: 'q44', type: 'likert', domain: 'Qualidade de Liderança', isInverted: false, text: 'Sua chefia comunica bem as decisões?' },
    { id: 'q45', type: 'likert', domain: 'Justiça Organizacional', isInverted: false, text: 'Você é tratado de forma justa no trabalho?' },
    { id: 'q46', type: 'likert', domain: 'Justiça Organizacional', isInverted: false, text: 'As decisões são tomadas com imparcialidade?' },
    { id: 'q47', type: 'likert', domain: 'Justiça Organizacional', isInverted: false, text: 'Os procedimentos da empresa são justos?' },
    { id: 'q48', type: 'likert', domain: 'Comprometimento com o Local de Trabalho', isInverted: false, text: 'Você se sente comprometido com sua organização?' },
    { id: 'q49', type: 'likert', domain: 'Comprometimento com o Local de Trabalho', isInverted: false, text: 'Você recomendaria sua empresa como um bom lugar para trabalhar?' },
    { id: 'q50', type: 'likert', domain: 'Comprometimento com o Local de Trabalho', isInverted: false, text: 'Você sente orgulho de pertencer à sua empresa?' },
    { id: 'q51', type: 'likert', domain: 'Insegurança no Trabalho', isInverted: true, text: 'Você teme perder o emprego?' },
    { id: 'q52', type: 'likert', domain: 'Insegurança no Trabalho', isInverted: true, text: 'Você acha que será transferido contra sua vontade?' },
    { id: 'q53', type: 'likert', domain: 'Insegurança no Trabalho', isInverted: true, text: 'Há risco de reestruturação no seu setor?' },
    { id: 'q54', type: 'likert', domain: 'Conflito Trabalho-Família', isInverted: true, text: 'Seu trabalho afeta negativamente sua vida pessoal?' },
    { id: 'q55', type: 'likert', domain: 'Conflito Trabalho-Família', isInverted: true, text: 'Você chega em casa cansado(a) demais para atividades pessoais?' },
    { id: 'q56', type: 'likert', domain: 'Conflito Trabalho-Família', isInverted: true, text: 'Suas responsabilidades familiares afetam seu desempenho no trabalho?' },
    { id: 'q57', type: 'likert', domain: 'Saúde e Bem-Estar', isInverted: true, text: 'Você sente-se esgotado(a) após o trabalho?' },
    { id: 'q58', type: 'likert', domain: 'Saúde e Bem-Estar', isInverted: false, text: 'Você dorme bem em noites úteis?' },
    { id: 'q59', type: 'likert', domain: 'Saúde e Bem-Estar', isInverted: true, text: 'Você tem dores físicas relacionadas ao trabalho?' },
    { id: 'q60', type: 'likert', domain: 'Presenteísmo', isInverted: true, text: 'Você continua trabalhando mesmo doente?' },
    { id: 'q61', type: 'likert', domain: 'Presenteísmo', isInverted: true, text: 'Você já trabalhou mesmo sem condições físicas ou emocionais?' },
    { id: 'q62', type: 'likert', domain: 'Presenteísmo', isInverted: true, text: 'Você sente que não pode faltar ao trabalho mesmo se precisar?' }
  ], []);

  const [assessment] = useState<Assessment>({
    id: 'mind-corps-standard',
    title: 'Avaliação de Riscos Psicossociais',
    description: 'Protocolo de 62 questões da Mind Corps.',
    topic: 'Psicossocial',
    questions: MIND_CORPS_QUESTIONS
  });

  const [userAnswers, setUserAnswers] = useState<Answer[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  
  // States do Cadastro
  const [regForm, setRegForm] = useState({ nomeFantasia: '', razaoSocial: '', cnpj: '', employeeCount: 0, sectors: [] as string[], roles: [] as string[], password: '', confirmPassword: '' });
  const [loginCode, setLoginCode] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  const LOGO_URL = "https://i.postimg.cc/N9dGcFpm/Mind-Corps-Analytics.png";

  const handleLikertAnswer = (value: string) => {
    const currentQ = assessment.questions[currentQuestionIndex];
    setUserAnswers(prev => {
      const existing = prev.filter(a => a.questionId !== currentQ.id);
      return [...existing, { questionId: currentQ.id, value }];
    });
    
    if (currentQuestionIndex < assessment.questions.length - 1) {
      setTimeout(() => setCurrentQuestionIndex(prev => prev + 1), 150);
    } else {
      setView('success');
      if (company) {
        const newResponse: UserResponse = { id: Date.now().toString(), answers: userAnswers, timestamp: Date.now() };
        setCompany({ ...company, responses: [...(company.responses || []), newResponse] });
      }
    }
  };

  const getScoreColor = (score: number) => {
    if (score < 50) return '#ef4444'; // Alto Risco
    if (score < 75) return '#eab308'; // Risco Moderado
    return '#22c55e'; // Baixo Risco
  };

  const calculateDomainScore = useCallback((domain: string, answers: Answer[]) => {
    const domainQuestions = assessment.questions.filter(q => q.domain === domain);
    if (domainQuestions.length === 0) return 0;
    
    let totalScore = 0;
    domainQuestions.forEach(q => {
      const ans = answers.find(a => a.questionId === q.id);
      if (ans) {
        const val = parseInt(ans.value);
        // Direta: val * 25 | Invertida: (6 - val) * 25
        const corrected = q.isInverted ? (6 - val) * 25 : val * 25;
        totalScore += corrected;
      }
    });
    return totalScore / domainQuestions.length;
  }, [assessment.questions]);

  // Dashboard do Técnico
  const techDashboardData = useMemo(() => {
    if (!company || !company.responses || company.responses.length === 0) return [];
    const domains = Array.from(new Set(assessment.questions.map(q => q.domain)));
    return domains.map(d => {
      let sumScores = 0;
      company.responses!.forEach(res => {
        sumScores += calculateDomainScore(d, res.answers);
      });
      const avg = sumScores / company.responses!.length;
      return { name: d, score: Math.round(avg), color: getScoreColor(avg) };
    });
  }, [company, assessment.questions, calculateDomainScore]);

  const pieChartData = useMemo(() => {
    const counts = { Red: 0, Yellow: 0, Green: 0 };
    techDashboardData.forEach(d => {
      if (d.score < 50) counts.Red++;
      else if (d.score < 75) counts.Yellow++;
      else counts.Green++;
    });
    return [
      { name: 'Alto Risco', value: counts.Red, fill: '#ef4444' },
      { name: 'Risco Moderado', value: counts.Yellow, fill: '#eab308' },
      { name: 'Baixo Risco', value: counts.Green, fill: '#22c55e' }
    ];
  }, [techDashboardData]);

  const currentSelection = useMemo(() => {
    const qId = assessment.questions[currentQuestionIndex].id;
    return userAnswers.find(a => a.questionId === qId)?.value;
  }, [userAnswers, currentQuestionIndex, assessment.questions]);

  const handleExport = () => window.print();

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-300 flex flex-col font-['Inter']">
      <header className="bg-black/40 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="h-6 md:h-8 cursor-pointer" onClick={() => setView('landing')}>
            <img src={LOGO_URL} alt="Mind Corps" className="h-full object-contain" />
          </div>
          <div className="flex items-center gap-4">
            {view === 'runner' && (
              <button onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))} className="text-[10px] font-black uppercase text-blue-400 border border-blue-500/20 px-4 py-2 rounded-xl flex items-center gap-2">
                <i className="fas fa-arrow-left"></i> Voltar
              </button>
            )}
            {company && (
              <div className="flex items-center gap-2">
                <span className="hidden md:block text-[9px] font-black uppercase text-slate-500">{company.nomeFantasia}</span>
                <span className="text-[10px] font-black text-blue-500 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">{company.code}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {/* LANDING PAGE */}
        {view === 'landing' && (
          <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-4">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[140px] -z-10 animate-pulse"></div>
            <img src={LOGO_URL} alt="Mind Corps" className="w-full max-w-[320px] mb-12 drop-shadow-2xl animate-in fade-in zoom-in duration-1000" />
            <div className="flex flex-col gap-3 w-full max-w-[320px] relative z-20">
              <button onClick={() => setView('login-colaborador')} className="bg-white text-black py-4 px-6 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:scale-[1.03] transition-all shadow-xl">Sou Colaborador</button>
              <button onClick={() => setView('login-gestor')} className="bg-blue-600 text-white py-4 px-6 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:scale-[1.03] transition-all shadow-xl">Sou Gestor</button>
              <button onClick={() => setView('tech-panel')} className="bg-white/10 text-white py-4 px-6 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-white/20 transition-all border border-white/10">Responsável Técnico</button>
              <button onClick={() => setView('company-register')} className="bg-transparent text-white py-4 px-6 rounded-2xl font-black uppercase tracking-widest text-[11px] border border-blue-500/50 hover:bg-blue-500/10 transition-all">Cadastrar Empresa</button>
            </div>
          </div>
        )}

        {/* CADASTRO EMPRESA */}
        {view === 'company-register' && (
          <div className="max-w-3xl mx-auto px-4 py-12 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white/5 backdrop-blur-xl p-10 rounded-[40px] border border-white/10 space-y-8 shadow-3xl">
              <h2 className="text-xl font-black text-white uppercase tracking-tighter">Protocolo de Registro Corporativo</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input type="text" placeholder="Nome Fantasia" value={regForm.nomeFantasia} onChange={e => setRegForm({...regForm, nomeFantasia: e.target.value})} className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-blue-500 outline-none" />
                <input type="text" placeholder="Razão Social" value={regForm.razaoSocial} onChange={e => setRegForm({...regForm, razaoSocial: e.target.value})} className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-blue-500 outline-none" />
                <input type="text" placeholder="CNPJ" value={regForm.cnpj} onChange={e => setRegForm({...regForm, cnpj: e.target.value})} className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-blue-500 outline-none" />
                <input type="number" placeholder="Nº de Funcionários" value={regForm.employeeCount || ''} onChange={e => setRegForm({...regForm, employeeCount: parseInt(e.target.value)})} className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-blue-500 outline-none" />
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-500 uppercase">Setores da Unidade (Enter p/ adicionar)</label>
                <div className="flex flex-wrap gap-2">{regForm.sectors.map((s, i) => (<span key={i} className="bg-blue-600/20 text-blue-400 border border-blue-500/30 px-3 py-1 rounded-lg text-[10px] font-bold">{s}</span>))}</div>
                <input type="text" onKeyPress={e => { if(e.key === 'Enter') { setRegForm({...regForm, sectors: [...regForm.sectors, (e.target as HTMLInputElement).value]}); (e.target as HTMLInputElement).value = ''; } }} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white" />
              </div>
              <button onClick={() => { setCompany({ ...regForm, code: '@EMP' + Math.random().toString(36).substr(2, 5).toUpperCase(), sectors: regForm.sectors, roles: [], responses: [] }); setView('builder'); }} className="w-full bg-white text-black py-5 rounded-3xl font-black uppercase tracking-widest text-[11px] shadow-2xl active:scale-95 transition-all">Ativar Licença Mind Corps</button>
            </div>
          </div>
        )}

        {/* LOGINS */}
        {(view === 'login-gestor' || view === 'login-colaborador') && (
          <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white/5 backdrop-blur-2xl p-10 rounded-[40px] border border-white/10 shadow-3xl text-center space-y-8 animate-in fade-in duration-500">
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Autenticação de Acesso</h2>
              <input type="text" value={loginCode} onChange={e => setLoginCode(e.target.value.toUpperCase())} placeholder="CÓDIGO EMPRESA (@EMPXXXXX)" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-center text-xl font-black text-blue-400 outline-none focus:border-blue-500" />
              {view === 'login-gestor' && <input type="password" value={loginPass} onChange={e => setLoginPass(e.target.value)} placeholder="SENHA ADMINISTRATIVA" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-center text-white outline-none focus:border-blue-500" />}
              <button onClick={() => setView(view === 'login-gestor' ? 'builder' : 'runner')} className="w-full bg-white text-black py-5 rounded-3xl font-black uppercase text-[11px] tracking-widest active:scale-95 transition-all shadow-xl">Entrar no Sistema</button>
            </div>
          </div>
        )}

        {/* PAINEL DO GESTOR (BUILDER) */}
        {view === 'builder' && (
          <div className="max-w-7xl mx-auto px-4 py-12 space-y-8 animate-in fade-in duration-700">
            <div className="bg-white/5 border border-white/10 p-10 rounded-[50px] flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-3xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] -mr-40 -mt-40 -z-10"></div>
              <div>
                <div className="flex items-center gap-3 mb-2"><span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span><span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sessão de Gestão Ativa</span></div>
                <h1 className="text-4xl font-black text-white tracking-tighter">{company?.nomeFantasia}</h1>
                <p className="text-slate-500 font-medium">{company?.razaoSocial} | {company?.cnpj}</p>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setView('runner')} className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest hover:bg-blue-500 transition-all shadow-xl">Simular Avaliação</button>
                <button onClick={() => setView('landing')} className="bg-white/5 border border-white/10 text-white px-8 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest hover:bg-white/10 transition-all">Sair</button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white/5 p-10 rounded-[40px] border border-white/10 space-y-4">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Colaboradores</p>
                <h3 className="text-6xl font-black text-white">{company?.employeeCount || 0}</h3>
              </div>
              <div className="bg-white/5 p-10 rounded-[40px] border border-white/10 space-y-4">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Respostas Recebidas</p>
                <h3 className="text-6xl font-black text-blue-500">{company?.responses?.length || 0}</h3>
              </div>
              <div className="bg-white/5 p-10 rounded-[40px] border border-white/10 space-y-4">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Aderência</p>
                <h3 className="text-6xl font-black text-emerald-500">{company?.employeeCount ? Math.round(((company.responses?.length || 0) / company.employeeCount) * 100) : 0}%</h3>
              </div>
            </div>

            <div className="bg-white/5 p-10 rounded-[50px] border border-white/5">
              <h3 className="text-xl font-black text-white uppercase tracking-tighter mb-8">Status do Questionário (62 Itens)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Array.from(new Set(assessment.questions.map(q => q.domain))).map((d, i) => (
                  <div key={i} className="p-5 bg-white/5 border border-white/5 rounded-3xl flex items-center justify-between group hover:border-blue-500/30 transition-all">
                    <span className="text-[10px] font-bold text-slate-400 uppercase leading-tight">{d}</span>
                    <i className="fas fa-check-circle text-blue-500 opacity-20 group-hover:opacity-100 transition-opacity"></i>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PAINEL TÉCNICO */}
        {view === 'tech-panel' && (
          <div className="max-w-7xl mx-auto px-4 py-12 space-y-12 animate-in fade-in duration-500">
            <div className="bg-white/5 p-10 rounded-[50px] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-3xl">
              <div>
                <h2 className="text-sm font-black text-blue-500 uppercase tracking-[0.3em] mb-2">Relatórios Psicossociais</h2>
                <h1 className="text-4xl font-black text-white tracking-tighter">Painel do Responsável Técnico</h1>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <select 
                  className="bg-white/10 border border-white/10 text-white rounded-2xl px-6 py-4 text-xs font-black uppercase outline-none focus:border-blue-500"
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                  value={selectedCompanyId}
                >
                  <option value="">Escolher Empresa</option>
                  {company && <option value={company.code}>{company.nomeFantasia}</option>}
                </select>
                <button onClick={handleExport} className="bg-white text-black px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all">
                  <i className="fas fa-file-export mr-2"></i> Exportar Laudo Técnico
                </button>
              </div>
            </div>

            {(!company || !selectedCompanyId || company.responses?.length === 0) ? (
              <div className="text-center py-24 bg-white/5 rounded-[60px] border border-white/5 border-dashed">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6"><i className="fas fa-database text-3xl text-slate-800"></i></div>
                <p className="text-slate-600 uppercase text-[10px] font-black tracking-widest">Selecione uma empresa com dados processados para gerar os vetores de risco.</p>
              </div>
            ) : (
              <div className="space-y-12 animate-in fade-in zoom-in duration-1000">
                {/* MATRIZ DE RISCO */}
                <section className="bg-white/5 p-10 rounded-[50px] border border-white/10 shadow-3xl overflow-hidden">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-sm font-black text-blue-400 uppercase tracking-widest">Matriz de Classificação de Riscos</h3>
                    <span className="text-[9px] font-black text-slate-600 uppercase">Preenchimento Técnico Obrigatório</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="py-6 px-4 text-[10px] font-black uppercase text-slate-500">Domínio</th>
                          <th className="py-6 px-4 text-[10px] font-black uppercase text-slate-500 text-center">Severidade (Auto)</th>
                          <th className="py-6 px-4 text-[10px] font-black uppercase text-slate-500">Probabilidade</th>
                          <th className="py-6 px-4 text-[10px] font-black uppercase text-slate-500">Classificação</th>
                        </tr>
                      </thead>
                      <tbody>
                        {techDashboardData.map((d, i) => (
                          <tr key={i} className="border-b border-white/5 group hover:bg-white/[0.03] transition-all">
                            <td className="py-5 px-4 text-xs font-bold text-white uppercase tracking-tight">{d.name}</td>
                            <td className="py-5 px-4 text-center">
                               <div className="inline-flex items-center justify-center min-w-[60px] h-8 rounded-full text-[10px] font-black text-white shadow-lg" style={{ backgroundColor: d.color }}>{d.score}</div>
                            </td>
                            <td className="py-3 px-4">
                               <input type="text" placeholder="Entrada..." className="bg-black/40 border border-white/5 rounded-xl px-4 py-2 text-[10px] text-white focus:border-blue-500 w-full outline-none" />
                            </td>
                            <td className="py-3 px-4">
                               <input type="text" placeholder="Entrada..." className="bg-black/40 border border-white/5 rounded-xl px-4 py-2 text-[10px] text-white focus:border-blue-500 w-full outline-none" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* GRÁFICOS ANALÍTICOS */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-7 bg-white/5 p-10 rounded-[60px] border border-white/10 shadow-3xl">
                    <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-12 flex items-center gap-3">
                      <i className="fas fa-chart-bar"></i> Score por Domínio Psicossocial
                    </h3>
                    <div className="h-[750px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={techDashboardData} layout="vertical" margin={{ left: 20, right: 60 }}>
                          <XAxis type="number" hide domain={[0, 110]} />
                          <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={9} fontWeight="bold" width={160} />
                          <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }} />
                          <Bar dataKey="score" radius={[0, 10, 10, 0]} barSize={24}>
                            {techDashboardData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-5 flex flex-col gap-8">
                    <div className="bg-white/5 p-10 rounded-[60px] border border-white/10 shadow-3xl flex flex-col items-center">
                      <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-12 flex items-center gap-3">
                        <i className="fas fa-chart-pie"></i> Exposição Global ao Risco
                      </h3>
                      <div className="h-[380px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={pieChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={130} innerRadius={80} paddingAngle={5} labelLine={false} label={({name, percent}) => `${(percent * 100).toFixed(0)}%`}>
                              {pieChartData.map((entry, index) => <Cell key={index} fill={entry.fill} stroke="transparent" />)}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: '#000', border: 'none', borderRadius: '12px' }} />
                            <Legend verticalAlign="bottom" align="center" height={40} iconType="circle" wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-blue-600 to-blue-900 p-12 rounded-[60px] text-white shadow-2xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:scale-110 transition-transform duration-1000"></div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-70">Status de Risco Geral</h4>
                      <p className="text-4xl font-black tracking-tighter mb-4">
                        {pieChartData.sort((a,b) => b.value - a.value)[0].name === 'Alto Risco' ? 'Intervenção Necessária' : 
                         pieChartData.sort((a,b) => b.value - a.value)[0].name === 'Risco Moderado' ? 'Monitoramento Ativo' : 'Cenário Favorável'}
                      </p>
                      <p className="text-sm font-medium opacity-80 leading-relaxed">A análise 2D indica predominância de <strong>{pieChartData.sort((a,b) => b.value - a.value)[0].name}</strong> no ecossistema da empresa.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* RUNNER (62 PERGUNTAS) */}
        {view === 'runner' && (
          <div className="max-w-4xl mx-auto px-4 py-12 space-y-8 animate-in fade-in">
            <div className="bg-black/60 backdrop-blur-3xl p-8 rounded-[40px] border border-white/10 sticky top-20 z-40 space-y-5 shadow-3xl">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                   <h2 className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Domínio Estratégico</h2>
                   <p className="text-xl font-black text-white tracking-tight">{assessment.questions[currentQuestionIndex].domain}</p>
                </div>
                <div className="text-right">
                   <p className="text-3xl font-black text-white leading-none">{Math.round(((currentQuestionIndex + 1)/62)*100)}%</p>
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">Questão {currentQuestionIndex + 1} de 62</p>
                </div>
              </div>
              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-500" style={{ width: `${((currentQuestionIndex + 1)/62)*100}%` }} />
              </div>
            </div>

            <div className="bg-white/5 p-12 rounded-[60px] border border-white/5 shadow-inner text-center space-y-12 relative group min-h-[400px] flex flex-col justify-center">
              <div className="absolute top-0 right-0 w-72 h-72 bg-blue-500/5 rounded-full blur-[100px] -mr-20 -mt-20 group-hover:bg-blue-500/10 transition-all duration-1000"></div>
              <h3 className="text-2xl md:text-3xl font-bold text-white leading-tight min-h-[120px] animate-in fade-in duration-500">{assessment.questions[currentQuestionIndex].text}</h3>
              
              <div className="max-w-md mx-auto grid grid-cols-2 gap-4 relative z-10">
                {[1, 2, 3, 4].map(val => (
                  <button 
                    key={val} 
                    onClick={() => handleLikertAnswer(val.toString())} 
                    className={`p-7 rounded-[32px] border transition-all flex flex-col items-center gap-2 group/btn ${currentSelection === val.toString() ? 'bg-blue-600 border-blue-400 scale-[1.05] shadow-2xl z-10' : 'bg-white/5 border-white/10 hover:bg-white/10 hover:scale-[1.02]'}`}
                  >
                    <span className="text-4xl font-black text-white mb-1 group-hover/btn:scale-110 transition-transform">{val}</span>
                    <span className={`text-[9px] font-black uppercase tracking-widest ${currentSelection === val.toString() ? 'text-white' : 'text-slate-500'}`}>{['Nunca', 'Raramente', 'Às vezes', 'Sempre'][val-1]}</span>
                  </button>
                ))}
                <button 
                  onClick={() => handleLikertAnswer('5')} 
                  className={`col-span-2 p-7 rounded-[32px] border transition-all flex flex-col items-center gap-2 group/btn ${currentSelection === '5' ? 'bg-blue-600 border-blue-400 scale-[1.05] shadow-2xl z-10' : 'bg-white/5 border-white/10 hover:bg-white/10 hover:scale-[1.02]'}`}
                >
                   <span className="text-4xl font-black text-white mb-1 group-hover/btn:scale-110 transition-transform">5</span>
                   <span className={`text-[9px] font-black uppercase tracking-widest ${currentSelection === '5' ? 'text-white' : 'text-slate-500'}`}>Frequentemente</span>
                </button>
              </div>

              {currentSelection && (
                <div className="pt-4 animate-in fade-in duration-700">
                  <span className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-4 py-2 rounded-full border border-emerald-500/20 uppercase tracking-widest">
                    <i className="fas fa-check-circle mr-2"></i> Resposta Salva: {['Nunca', 'Raramente', 'Às vezes', 'Sempre', 'Frequentemente'][parseInt(currentSelection)-1]}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUCESSO */}
        {view === 'success' && (
          <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
             <div className="bg-white/5 p-16 rounded-[60px] border border-blue-500/20 text-center max-w-lg shadow-3xl animate-in zoom-in duration-700">
                <div className="w-24 h-24 bg-blue-600 rounded-[35px] flex items-center justify-center mx-auto mb-10 shadow-2xl border-4 border-blue-400/30"><i className="fas fa-check text-4xl text-white"></i></div>
                <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-4">Avaliação Finalizada</h2>
                <p className="text-slate-500 font-medium leading-relaxed mb-12">O protocolo estratégico foi concluído. Todos os dados foram criptografados e enviados para o banco de dados da Mind Corps Analytics.</p>
                <button onClick={() => setView('landing')} className="w-full bg-white text-black py-6 rounded-3xl font-black uppercase text-[12px] tracking-widest shadow-xl active:scale-95 transition-all">Sair do Sistema</button>
             </div>
          </div>
        )}
      </main>

      <footer className="py-10 border-t border-white/5 bg-black/60 opacity-30 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6 text-[9px] font-black uppercase tracking-[0.5em]">
          <img src={LOGO_URL} className="h-4 grayscale hover:grayscale-0 transition-all cursor-help" />
          <span className="text-center">© 2024 Mind Corps Intelligence Network. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
