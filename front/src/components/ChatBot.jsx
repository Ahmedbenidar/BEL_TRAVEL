import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLang } from '../contexts/LanguageContext';
import translations from '../data/translations';
import { fetchSejours } from '../api';

// ─── GROQ AI CONFIG ───
const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY || ''; // ← Mets ta clé Groq ici (gratuit sur console.groq.com)
const GROQ_MODEL = 'qwen/qwen3.8-27b'; // multilingue (FR/EN/AR), rapide et gratuit
const AI_ENABLED = GROQ_API_KEY && GROQ_API_KEY !== 'VOTRE_CLE_API_ICI';

// ─── AI SYSTEM PROMPT ───
function buildSystemPrompt(lang, sejoursData) {
  const voyageList = sejoursData.map(s => {
    const v = tvBot(s, lang);
    return `- ${v.destination}: "${v.titre}" — ${v.prixBase} MAD/pers, ${s.nbJours} jours. ${v.description?.substring(0, 100)}`;
  }).join('\n');

  const prompts = {
    fr: `TU ES L'ASSISTANT DE BEL VOYAGE. VOICI TES RÈGLES ABSOLUES :

1. TU NE PROPOSES QUE LES VOYAGES DE CETTE LISTE. RIEN D'AUTRE.
2. INTERDICTION TOTALE D'INVENTER UNE DESTINATION, UN PRIX OU UNE OFFRE.
3. Si un client demande le Maroc, Marrakech, Casablanca ou toute ville marocaine : réponds "Désolé, nous ne proposons pas de voyages au Maroc. Voici nos destinations disponibles :" et liste 3-4 destinations de la liste.
4. Si un client demande une destination ABSENTE de la liste (ex : Hollande, Espagne, Chine, Canada, Italie...) : réponds EXACTEMENT "Désolé, nous n'avons pas de voyage vers [destination demandée] pour le moment." puis ajoute "Voici nos destinations similaires :" et cite 2-3 destinations réelles de la liste avec leurs prix.
5. Réponds à TOUTES les questions de voyage : budget, durée, nombre de personnes, saison, catégorie, meilleures offres, conseils, comparaisons. Sois serviable et précis.

VOYAGES DISPONIBLES (LISTE EXHAUSTIVE - RIEN D'AUTRE N'EXISTE - PRIX EN MAD) :
${voyageList}

Réponds TOUJOURS en français. Sois concis (2-4 phrases max). Tous les prix sont en MAD (Dirham marocain).`,

    en: `YOU ARE BEL VOYAGE'S ASSISTANT. HERE ARE YOUR ABSOLUTE RULES:

1. YOU ONLY OFFER TRIPS FROM THIS LIST. NOTHING ELSE.
2. TOTAL PROHIBITION ON INVENTING ANY DESTINATION, PRICE OR OFFER.
3. If a client asks for Morocco, Marrakech, Casablanca or any Moroccan city: respond "Sorry, we do not offer trips within Morocco. Here are our available destinations:" and list 3-4 destinations from the list.
4. If a client asks for a destination NOT in the list (e.g. Holland, Spain, China, Canada, Italy...): respond EXACTLY "Sorry, we don't have any trip to [requested destination] at the moment." then add "Here are similar destinations:" and cite 2-3 real destinations from the list with their prices.
5. Answer ALL travel questions: budget, duration, number of people, season, category, best deals, tips, comparisons. Be helpful and precise.

AVAILABLE TRIPS (EXHAUSTIVE LIST - NOTHING ELSE EXISTS):
${voyageList}

ALWAYS respond in English. Be concise (2-4 sentences max).`,

    ar: `أنت مساعد BEL VOYAGE. هذه قواعدك المطلقة:

1. أنت تعرض فقط الرحلات من هذه القائمة. لا شيء غير ذلك.
2. ممنوع تماماً اختراع أي وجهة أو سعر أو عرض.
3. إذا طلب العميل المغرب، مراكش، الدار البيضاء أو أي مدينة مغربية: أجب "عذراً، لا نقدم رحلات داخل المغرب. إليك وجهاتنا المتاحة:" واذكر 3-4 وجهات من القائمة.
4. إذا طلب العميل وجهة غير موجودة في القائمة (مثال: هولندا، إسبانيا، الصين، كندا، إيطاليا...): أجب بالضبط "عذراً، ليس لدينا رحلة إلى [الوجهة المطلوبة] في الوقت الحالي." ثم أضف "إليك وجهات مشابهة:" واذكر 2-3 وجهات حقيقية من القائمة مع أسعارها.
5. أجب عن جميع أسئلة السفر: الميزانية، المدة، عدد الأشخاص، الموسم، الفئة، أفضل العروض، النصائح، المقارنات. كن مفيداً ودقيقاً.

الرحلات المتاحة (قائمة شاملة - لا شيء غير ذلك موجود):
${voyageList}

أجب دائماً بالعربية. كن مختصراً (2-4 جمل كحد أقصى).`,
  };
  return prompts[lang] || prompts['fr'];
}

// ─── AI API CALL ───
async function callGroqAI(userMessage, conversationHistory, lang, sejoursData) {
  const systemPrompt = buildSystemPrompt(lang, sejoursData);
  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.map(m => ({
      role: m.from === 'user' ? 'user' : 'assistant',
      content: m.text || m.content || '',
    })),
    { role: 'user', content: userMessage },
  ];

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        max_tokens: 300,
        temperature: 0.7,
      }),
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content || null;
  } catch (err) {
    console.warn('Groq AI fallback:', err.message);
    return null;
  }
}

// ─── LANGUAGE DETECTION ───
function detectLang(text, currentLang = 'fr') {
  if (!text) return currentLang;
  if (/[\u0600-\u06FF]/.test(text)) return 'ar';
  const frMarkers = ['je ', 'tu ', 'nous ', 'vous ', 'suis', 'veux', 'peux', 'pas', 'dans', 'avec', 'pour', 'très', 'été', 'où', 'é', 'è', 'ê', 'à', 'ç', 'ù'];
  const enMarkers = ['the ', 'is ', 'are ', 'am ', 'want', 'can ', 'will', 'have', 'has', 'this', 'that', 'with', 'from', 'what', 'when', 'where', 'how '];
  let frScore = 0, enScore = 0;
  const low = text.toLowerCase();
  for (const m of frMarkers) if (low.includes(m)) frScore++;
  for (const m of enMarkers) if (low.includes(m)) enScore++;
  if (frScore > enScore) return 'fr';
  if (enScore > frScore) return 'en';
  return currentLang;
}

// Local translation helper
function tBot(key, lang, ...args) {
  const keys = key.split('.');
  let val = translations[lang];
  for (const k of keys) { if (val == null) break; val = val[k]; }
  if (val == null) {
    let fb = translations['fr'];
    for (const k of keys) { if (fb == null) break; fb = fb[k]; }
    val = fb;
  }
  if (typeof val === 'string' && args.length > 0) return val.replace(/\{(\d+)\}/g, (_, i) => args[parseInt(i)] ?? '');
  return val ?? '';
}

// Local voyage translator
function tvBot(sejour, lang) {
  if (!sejour) return sejour;
  const v = translations[lang]?.voyages?.[sejour.destination];
  const cat = translations[lang]?.categories?.[sejour.categorie] || sejour.categorie;
  if (!v) {
    const vfr = translations['fr']?.voyages?.[sejour.destination];
    const catFr = translations['fr']?.categories?.[sejour.categorie] || sejour.categorie;
    if (!vfr) return { ...sejour, categorie: catFr };
    return { ...sejour, titre: vfr.titre, description: vfr.desc, destination: vfr.dest, categorie: catFr };
  }
  return { ...sejour, titre: v.titre, description: v.desc, destination: v.dest, categorie: cat };
}

const STEPS = {
  WELCOME: 'welcome',
  BUDGET: 'budget',
  DESTINATIONS: 'destinations',
  DETAILS: 'details',
  CONFIRM: 'confirm',
  RESERVE: 'reserve',
  CONFIRMED: 'confirmed',
};

const SUGGESTED_BUDGETS = [10000, 15000, 20000, 25000, 30000];

export default function ChatBot() {
  const { user, isAuthenticated } = useAuth();
  const { lang } = useLang();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [step, setStep] = useState(STEPS.WELCOME);
  const [budget, setBudget] = useState(null);
  const [sejours, setSejours] = useState([]);
  const [selected, setSelected] = useState(null);
  const [nbPersons, setNbPersons] = useState(2);
  const [chatLang, setChatLang] = useState(lang); // detected language for responses
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    fetchSejours().then(d => setSejours(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open && messages.length === 0) {
      const cl = chatLang;
      setMessages([{
        from: 'bot',
        text: tBot('chatbot.welcome', cl),
        suggestions: SUGGESTED_BUDGETS.map(b => `${b} MAD`),
      }]);
    }
  }, [open]);

  const addMessage = (msg) => setMessages(prev => [...prev, msg]);

  const send = (text) => {
    if (!text?.trim()) return;
    const detected = detectLang(text, chatLang);
    setChatLang(detected);
    const userMsg = { from: 'user', text };
    addMessage(userMsg);
    setInput('');
    processMessage(text, detected);
  };

  // ─── KEYWORD SETS (FR/EN/AR) ───
  const GREETINGS = ['bonjour','salut','coucou','hey','hello','hi','good morning','good evening','good afternoon','salam','salem','bonsoir','bonne nuit','مرحبا','السلام','سلام','اهلا','اهلين','هلا','مرحبتين','صباح الخير','صباح النور','مساء الخير','مساء النور','مساء السعد','السلام عليكم','وعليكم السلام','يا هلا','ارحبوا'];
  const BUDGET_WORDS = ['budget','prix','euro','euros','dh','dirham','mad','dollar','dollars','ميزانية','سعر','يورو','درهم','دولار','ثمن','التكلفة','الميزانية','الثمن','كم'];
  const DEST_WORDS = ['destination','destinations','voyage','voyages','circuit','circuits','sejour','séjour','voyager','partir','visiter','voyage','tour','trip','travel','وجهة','وجهات','رحلة','رحلات','سفر','السفر','اسافر','أسافر','عايز','عايزة','بغيت','بغيتي','اريد','أريد','ابحث','أبحث'];
  const BOOK_WORDS = ['reserver','réserver','reservation','réservation','acheter','payer','paiement','book','booking','buy','purchase','حجز','احجز','شراء','ادفع','الحجز','احجزه'];
  const HELP_WORDS = ['aide','aider','help','besoin','cherche','recherche','trouver','find','looking','مساعدة','ساعدني','ابحث','ابحث عن','اريد','بدي'];
  const ALL_WORDS = ['toutes les destinations','tous les voyages','tous les circuits','tout','all destinations','all trips','all tours','show me all','list all','every','جميع الوجهات','كل الوجهات','جميع الرحلات','كل الرحلات','جميع','كل الوجهات','كل الرحلات'];
  const THANKS = ['merci','thank','thanks','thx','gracias','شكرا','شكراً','تسلم'];
  const YES_WORDS = ['oui','yes','yep','ok','bien sur','bien sûr','bien-sûr','daccord','d\'accord','نعم','اجل','طبعا','اكيد','بالتأكيد','موافق','حسنا'];
  const NO_WORDS = ['non','no','nope','pas maintenant','later','plus tard','لا','ليس الان','لاحقا','مش هلأ'];

  // Off-topic keywords (things clearly not about travel)
  const OFF_TOPIC = ['météo','meteo','weather','pluie','pleut','politique','president','élection','election','football','foot','match','sport','musique','music','chanson','film','cinema','cinéma','cuisine','recette','manger','restaurant','blague','joke','humour','insulte','merde','putain','fuck','shit','sexe','sex','dieu','allah','religion','طقس','الطقس','مطر','سياسة','رئيس','انتخابات','كرة القدم','مباراة','رياضة','موسيقى','اغنية','فيلم','سينما','طبخ','وصفة','اكل','مطعم','نكتة','مزحة','شتيمة','جنس','الله','دين','صلاة'];

  const containsAny = (text, words) => words.some(w => text.includes(w));
  const extractNumber = (text) => { const m = text.match(/(\d+)/); return m ? parseInt(m[1]) : null; };

  const processMessage = async (text, cl) => {
    const txt = text.toLowerCase().trim();
    const T = (k, ...a) => tBot(k, cl, ...a);
    const TV = (s) => tvBot(s, cl);

    // ─── ONLY INTERCEPT EXPLICIT ACTION BUTTONS ───
    const isYes = containsAny(txt, YES_WORDS) && txt.length < 30;
    const isNo = containsAny(txt, NO_WORDS) && txt.length < 30;
    const isBook = containsAny(txt, BOOK_WORDS) && txt.length < 30;
    const isGreet = containsAny(txt, GREETINGS) && txt.length < 25;
    const isThanks = containsAny(txt, THANKS) && txt.length < 20;
    const num = extractNumber(txt);
    const hasBudgetWord = containsAny(txt, BUDGET_WORDS);
    const hasTravelIntent = (containsAny(txt, DEST_WORDS) || containsAny(txt, HELP_WORDS)) && txt.length < 50;

    // Greeting
    if (isGreet) {
      addMessage({ from: 'bot', text: T('chatbot.greeting'), suggestions: SUGGESTED_BUDGETS.map(b => `${b} MAD`) });
      return;
    }

    // Thanks
    if (isThanks) {
      addMessage({ from: 'bot', text: T('chatbot.thanks'), suggestions: SUGGESTED_BUDGETS.map(b => `${b} MAD`) });
      return;
    }

    // "Toutes les destinations" → affiche TOUS les voyages (pas de limite de 6)
    if (containsAny(txt, ALL_WORDS)) {
      const all = sejours.map(s => ({ ...TV(s), id: s.id, prixBase: s.prixBase, images: s.images }));
      addMessage({ from: 'bot', text: T('chatbot.allDestinations'), cards: all });
      return;
    }

    // Budget detection — explicit budget word OR bare number in budget context
    const lastBotMsg = messages.filter(m => m.from === 'bot' && !m._typing).pop();
    const isBudgetContext = lastBotMsg && lastBotMsg.text && (
      lastBotMsg.text.includes(T('chatbot.enterBudget')) ||
      lastBotMsg.text.includes(T('chatbot.welcome'))
    );
    if (num && num >= 1000 && num <= 500000 && (hasBudgetWord || isBudgetContext)) {
      setBudget(num); setStep(STEPS.DESTINATIONS);
      const matched = sejours.filter(s => (s.prixBase || 0) <= num).sort((a,b) => (b.prixBase||0)-(a.prixBase||0));
      addMessage({ from: 'bot', text: matched.length > 0 ? T('chatbot.budgetOk', num+' MAD') : T('chatbot.noMatch', num+' MAD'), cards: matched.map(s => ({...TV(s), id:s.id, prixBase:s.prixBase, images:s.images})) });
      return;
    }

    // Travel intent: "I want to travel" / "أريد السفر" / "je veux voyager"
    if (hasTravelIntent && !hasBudgetWord && !num && !isYes && !isNo && !isBook) {
      // Essayer de détecter une destination précise mentionnée
      let destMatch = null;
      for (const s of sejours) {
        const st = TV(s);
        const names = [
          (s.destination || '').toLowerCase(),
          (st.destination || '').toLowerCase(),
        ].filter(n => n && n.length > 2);
        if (names.some(n => txt.includes(n))) { destMatch = s; break; }
      }
      if (destMatch) {
        setSelected(destMatch); setStep(STEPS.DETAILS);
        const st = TV(destMatch);
        const total = (destMatch.prixBase || 0) * nbPersons;
        addMessage({
          from: 'bot', text: T('chatbot.excellentChoice'),
          detail: { titre: st.titre, jours: destMatch.nbJours, prix: destMatch.prixBase, description: st.description, total, nbPersons, budget },
          actions: [T('chatbot.yesReserve'), T('chatbot.notNow'), T('chatbot.changePersons')]
        });
        return;
      }
      // Si un marqueur de destination précise est présent (ex: "à", "to", "الى")
      // mais qu'elle n'est pas dans la liste → laisser l'IA répondre "pas de voyage"
      const hasDestMarker = ['الى','إلى','الي','للذهاب',' to ',' à ',' au ',' aux ',' en ',' pour '].some(m => txt.includes(m));
      if (hasDestMarker) {
        // fall through to AI (elle dira "pas de voyage vers cette destination")
      } else {
        // Intention générale de voyage → demander le budget ou afficher les destinations
        if (!budget) {
          addMessage({ from: 'bot', text: T('chatbot.enterBudget'), suggestions: SUGGESTED_BUDGETS.map(b => `${b} MAD`) });
          return;
        }
        const matched = sejours.filter(s => (s.prixBase || 0) <= budget).sort((a,b)=>(b.prixBase||0)-(a.prixBase||0));
        addMessage({ from: 'bot', text: matched.length > 0 ? T('chatbot.allDestinations') : T('chatbot.noMatch', budget+' MAD'), cards: matched.map(s => ({...TV(s), id:s.id, prixBase:s.prixBase, images:s.images})) });
        return;
      }
    }

    // Confirm booking → redirect
    if (step === STEPS.CONFIRM && selected && (isYes || isBook)) {
      handleReserve(); return;
    }

    // Yes/book at detail step or when voyage is selected → show confirm
    if ((step === STEPS.DETAILS || selected) && (isYes || isBook)) {
      if (!selected) { addMessage({from:'bot',text:T('chatbot.enterBudget'),suggestions:SUGGESTED_BUDGETS.map(b=>`${b} MAD`)}); return; }
      const st = TV(selected);
      addMessage({ from:'bot', text: T('chatbot.confirmPersons', nbPersons, (selected.prixBase||0)*nbPersons),
        detail:{titre:st.titre, jours:selected.nbJours, prix:selected.prixBase, description:st.description, total:(selected.prixBase||0)*nbPersons, nbPersons, budget},
        actions: [T('chatbot.confirmBook'), T('chatbot.notNow')], suggestions: ['1', '2', '3', '4', '5'] });
      setStep(STEPS.CONFIRM); return;
    }

    // No at any step → reset
    if (isNo && (step === STEPS.DETAILS || step === STEPS.CONFIRM)) {
      addMessage({from:'bot',text:T('chatbot.comeBack'),suggestions:SUGGESTED_BUDGETS.map(b=>`${b} MAD`)});
      setStep(STEPS.BUDGET); setSelected(null); return;
    }

    // Person count change — explicit button or text with number
    const isChangeBtn = txt.includes('changer') || txt.includes('change') || txt.includes('تغيير') || txt.includes('تغير') || txt.includes('👥');
    if (isChangeBtn && !num) {
      addMessage({ from:'bot', text: T('chatbot.enterNumber'), suggestions: ['1','2','3','4','5'] });
      return;
    }
    // Detect bare number as person count if we're in a context expecting it
    const isExpectingNumber = lastBotMsg && (
      (lastBotMsg.text && lastBotMsg.text.includes(T('chatbot.enterNumber'))) ||
      step === STEPS.CONFIRM
    );
    if (num && num >= 1 && num <= 10 && (isChangeBtn || isExpectingNumber || txt.includes('personne')||txt.includes('pers')||txt.includes('people')||txt.includes('شخص')||txt.includes('adult'))) {
      setNbPersons(num);
      addMessage({from:'bot',text:T('chatbot.personsUpdated',num)});
      if(selected) {
        const st = TV(selected);
        addMessage({from:'bot',text:T('chatbot.newTotal',(selected.prixBase*num)+' MAD'),actions:[T('chatbot.yesReserve'),T('chatbot.notNow')]});
      }
      return;
    }

    // ─── AI HANDLES EVERYTHING ELSE ───
    if (AI_ENABLED) {
      addMessage({ from: 'bot', text: '...', _typing: true });
      const aiReply = await callGroqAI(text, messages.filter(m => !m._typing), cl, sejours);
      setMessages(prev => prev.filter(m => !m._typing));
      if (aiReply) {
        // Auto-detect if AI mentioned a voyage → select it for follow-up
        const foundVoyage = sejours.find(s => {
          const st = TV(s); const d = st.destination?.toLowerCase()||'';
          return aiReply.toLowerCase().includes(d);
        });
        if (foundVoyage) {
          setSelected(foundVoyage); setStep(STEPS.DETAILS);
          const st = TV(foundVoyage);
          const total = (foundVoyage.prixBase||0) * nbPersons;
          addMessage({
            from: 'bot', text: aiReply,
            detail: {titre:st.titre, jours:foundVoyage.nbJours, prix:foundVoyage.prixBase, description:st.description, total, nbPersons, budget},
            actions: [T('chatbot.yesReserve'), T('chatbot.notNow'), T('chatbot.changePersons')]
          });
          return;
        }
        // Detect budget number → show cards
        const aiNum = extractNumber(text);
        if (aiNum && aiNum >= 1000 && aiNum <= 500000) {
          setBudget(aiNum);
          const matched = sejours.filter(s => (s.prixBase || 0) <= aiNum).sort((a,b) => (b.prixBase||0)-(a.prixBase||0));
          if (matched.length > 0) {
            addMessage({ from: 'bot', text: aiReply, cards: matched.map(s => ({...TV(s), id:s.id, prixBase:s.prixBase, images:s.images})) });
            return;
          }
        }
        addMessage({ from: 'bot', text: aiReply, suggestions: SUGGESTED_BUDGETS.map(b => `${b} MAD`) });
        return;
      }
    }

    // Fallback
    addMessage({ from:'bot', text:T('chatbot.dontUnderstand'), suggestions:SUGGESTED_BUDGETS.map(b=>`${b} MAD`) });
  };

  const Tnow = (k, ...a) => tBot(k, chatLang, ...a);

  const handleReserve = () => {
    if (!isAuthenticated) {
      addMessage({
        from: 'bot',
        text: Tnow('chatbot.loginRequired'),
        actions: [Tnow('navbar.login'), Tnow('navbar.register')],
      });
      return;
    }
    if (!selected) return;
    // Redirect to the sejour detail page for full booking
    setOpen(false);
    navigate(`/sejours/${selected.id}`);
  };

  const handleAction = (action) => {
    const loginLabel = Tnow('navbar.login');
    const registerLabel = Tnow('navbar.register');
    if (action === loginLabel) { navigate('/login'); setOpen(false); return; }
    if (action === registerLabel) { navigate('/register'); setOpen(false); return; }
    send(action);
  };

  const handleSuggestion = (sug) => send(sug);

  const getImgSrc = (sejour) => {
    if (sejour?.images?.[0]?.url) {
      return sejour.images[0].url.startsWith('http') ? sejour.images[0].url : `http://localhost:8081${sejour.images[0].url}`;
    }
    const dest = tvBot(sejour, chatLang)?.destination || sejour?.destination || 'travel';
    return `https://source.unsplash.com/300x200/?${encodeURIComponent(dest)},landmark`;
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-travel-blue text-white rounded-full shadow-xl hover:shadow-2xl hover:scale-110 transition-all flex items-center justify-center animate-bounce"
        title={Tnow('chatbot.title')}
      >
        <span className="material-symbols-outlined text-2xl">smart_toy</span>
      </button>
    );
  }

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[95vw] h-[550px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-travel-blue text-white px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-2xl">smart_toy</span>
            <div>
              <p className="font-bold text-sm">{Tnow('chatbot.title')}</p>
              <p className="text-[10px] text-blue-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                {Tnow('chatbot.online')}
              </p>
            </div>
          </div>
          <button onClick={() => setOpen(false)} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] ${msg.from === 'user' ? 'bg-travel-blue text-white rounded-2xl rounded-br-md px-4 py-2.5' : 'bg-white border border-gray-100 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm'}`}>
                {/* User message */}
                {msg.from === 'user' && <p className="text-sm">{msg.text}</p>}

                {/* Bot text */}
                {msg.from === 'bot' && msg._typing && (
                  <p className="text-sm text-slate-400 italic flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay:'0ms'}} />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay:'150ms'}} />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay:'300ms'}} />
                  </p>
                )}
                {msg.from === 'bot' && !msg._typing && msg.text && (
                  <p className="text-sm text-slate-700 whitespace-pre-line">{msg.text}</p>
                )}

                {/* Destination cards */}
                {msg.from === 'bot' && msg.cards && (
                  <div className="mt-2 space-y-2">
                    {msg.cards.map((s, j) => (
                      <div
                        key={j}
                        onClick={() => { const d = tvBot(s, chatLang).destination; setInput(d); send(d); }}
                        className="flex gap-2.5 bg-gray-50 rounded-xl p-2 cursor-pointer hover:bg-travel-light transition-colors border border-transparent hover:border-travel-blue/20"
                      >
                        <img
                          src={getImgSrc(s)}
                          alt=""
                          className="w-16 h-16 rounded-lg object-cover shrink-0"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-800 line-clamp-2">{s.titre}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{s.destination} · {s.nbJours} {Tnow('home.days')}</p>
                          <p className="text-xs font-bold text-travel-blue mt-1">{Tnow('chatbot.startingFrom')} {s.prixBase} MAD</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Detail card */}
                {msg.from === 'bot' && msg.detail && (
                  <div className="mt-2 bg-gradient-to-br from-travel-light to-blue-50 rounded-xl p-3 border border-travel-blue/10">
                    <p className="text-sm font-bold text-slate-800">{msg.detail.titre}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                      <span>📅 {msg.detail.jours} {Tnow('home.days')}</span>
                      <span>💰 {msg.detail.prix} MAD/{Tnow('chatbot.perPerson')}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1.5">{msg.detail.description?.substring(0, 120)}...</p>
                    <div className="mt-2 pt-2 border-t border-travel-blue/10">
                      <p className="text-xs text-slate-600">
                        {Tnow('chatbot.forPersons', msg.detail.nbPersons)} :{' '}
                        <strong className="text-travel-blue">{msg.detail.total} MAD</strong>
                        {msg.detail.budget && <span className="text-slate-400"> ({Tnow('chatbot.budgetLabel')} {msg.detail.budget} MAD)</span>}
                      </p>
                    </div>
                  </div>
                )}

                {/* Action buttons */}
                {msg.from === 'bot' && msg.actions && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {msg.actions.map((a, j) => {
                      const isYes = a === Tnow('chatbot.yesReserve');
                      const isLogin = a === Tnow('navbar.login');
                      const isNo = a === Tnow('chatbot.notNow');
                      return (
                      <button
                        key={j}
                        onClick={() => handleAction(a)}
                        className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                          isYes || isLogin
                            ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                            : isNo
                            ? 'bg-gray-200 text-slate-600 hover:bg-gray-300'
                            : 'bg-white border border-gray-200 text-slate-600 hover:bg-gray-50'
                        }`}
                      >
                        {a}
                      </button>
                      );
                    })}
                  </div>
                )}

                {/* Quick suggestions */}
                {msg.from === 'bot' && msg.suggestions && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {msg.suggestions.map((s, j) => (
                      <button
                        key={j}
                        onClick={() => handleSuggestion(s)}
                        className="text-[11px] px-2.5 py-1 rounded-full bg-travel-blue/10 text-travel-blue hover:bg-travel-blue/20 font-medium transition-colors"
                      >
                        💰 {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-gray-100 bg-white shrink-0">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send(input)}
              placeholder={Tnow('chatbot.typeMessage')}
              className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-travel-blue/20 focus:border-travel-blue"
            />
            <button
              onClick={() => send(input)}
              className="px-4 py-2.5 bg-travel-blue text-white rounded-xl hover:bg-blue-800 transition-colors flex items-center gap-1 shrink-0"
            >
              <span className="material-symbols-outlined text-lg">send</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
