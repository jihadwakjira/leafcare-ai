import { useEffect, useRef, useState } from 'react';
import { image as imageTools, api } from '@appdeploy/client';
import {
  Camera,
  Leaf,
  Upload,
  Sprout,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  MapPin,
  Languages,
  MessageCircle,
  Send,
  Sparkles,
} from 'lucide-react';

type Language = 'en' | 'am' | 'om';
type Result = { label: string; guidance: string; note: string };

const translations: Record<Language, Record<string, string>> = {
  en: {
    cropAssistant: 'Crop health assistant',
    language: 'Language',
    english: 'English',
    amharic: 'Amharic',
    oromo: 'Afaan Oromo',
    aboutLink: 'About',
    eyebrow: 'SMART AGRICULTURE • IMAGE ANALYSIS',
    heroFirst: 'Healthier crops',
    heroSecond: 'start with a leaf.',
    intro: 'Upload a clear photo of a crop leaf to explore possible disease symptoms and learn what to check next.',
    uploadTitle: 'Upload a leaf photo',
    formats: 'JPG · PNG · WEBP',
    chooseImage: 'Choose a leaf image',
    browse: 'Tap to browse photos from your device',
    photoTip: 'For best results, use good lighting and show one leaf clearly.',
    changePhoto: 'Change photo',
    analyse: 'Analyse crop leaf',
    analysing: 'Analysing image…',
    resultTitle: 'Analysis result',
    aiAssistant: 'AI ASSISTANT',
    possibleMatch: 'POSSIBLE MATCH',
    analyseAnother: 'Analyse another leaf',
    resultPlaceholder: 'Your result will appear here',
    resultDescription: 'After you upload a photo and start the analysis, the possible match and suggested next steps will be shown here.',
    clearer: 'Get a clearer result',
    lighting: 'Good lighting',
    lightingTip: 'Take the photo in daylight without strong shadows.',
    focus: 'Focus on the leaf',
    focusTip: 'Keep the leaf in focus and avoid busy backgrounds.',
    showSymptoms: 'Show symptoms',
    symptomsTip: 'Include the affected areas and the full leaf when possible.',
    aboutKicker: 'ABOUT LEAFCARE AI',
    aboutTitle: 'Practical crop care, rooted in possibility.',
    aboutDescription: 'LeafCare AI is a crop-health learning assistant that helps farmers explore possible concerns from a leaf photo and understand useful next steps.',
    mission: 'Our mission is to help farmers identify possible crop diseases and learn better crop-care practices, with clear guidance that supports observation and informed decisions.',
    developer: 'THE DEVELOPER',
    role: 'Founder & Developer',
    footer: 'LeafCare AI · Learning project for smarter agriculture',
    invalidFile: 'Please choose a leaf photo in JPG, PNG, or WEBP format.',
    analysisError: 'Analysis could not be completed. Please try again with a clearer leaf photo.',
    careTitle: 'Care tips & treatment guidance',
    treatmentSafety: 'This is general guidance, not a diagnosis. Do not choose or apply crop medicine from a photo result alone. Ask a local agricultural expert to confirm the crop and problem and recommend only locally approved products.',
    careLoading: 'Preparing crop-care guidance…',
    careUnavailable: 'Care guidance is temporarily unavailable. Please try again.',
    followUpLabel: 'Ask a follow-up question',
    followUpPlaceholder: 'For example: What should I check on nearby plants?',
    sendQuestion: 'Ask',
    answerHeading: 'Answer',
  },
  am: {
    cropAssistant: 'የሰብል ጤና አጋዥ',
    language: 'ቋንቋ',
    english: 'English',
    amharic: 'አማርኛ',
    oromo: 'Afaan Oromo',
    aboutLink: 'ስለ እኛ',
    eyebrow: 'ዘመናዊ ግብርና • የምስል ትንተና',
    heroFirst: 'ጤናማ ሰብሎች',
    heroSecond: 'ከቅጠል ይጀምራሉ።',
    intro: 'ሊኖሩ የሚችሉ የበሽታ ምልክቶችን ለመመርመርና ቀጥሎ ምን ማድረግ እንደሚገባ ለማወቅ ግልጽ የቅጠል ፎቶ ይጫኑ።',
    uploadTitle: 'የቅጠል ፎቶ ይጫኑ',
    formats: 'JPG · PNG · WEBP',
    chooseImage: 'የቅጠል ምስል ይምረጡ',
    browse: 'ከመሣሪያዎ ፎቶዎች ለመምረጥ ይንኩ',
    photoTip: 'ለተሻለ ውጤት በብርሃን ስፍራ አንድ ቅጠል በግልጽ ያሳዩ።',
    changePhoto: 'ፎቶ ቀይር',
    analyse: 'የቅጠሉን ምስል መርምር',
    analysing: 'ምስሉን በመመርመር ላይ…',
    resultTitle: 'የትንተና ውጤት',
    aiAssistant: 'የAI አጋዥ',
    possibleMatch: 'ሊሆን የሚችል ውጤት',
    analyseAnother: 'ሌላ ቅጠል መርምር',
    resultPlaceholder: 'ውጤቱ እዚህ ይታያል',
    resultDescription: 'ፎቶ ከጫኑና ትንተናውን ከጀመሩ በኋላ ሊሆን የሚችለው ውጤትና ቀጣይ ምክሮች እዚህ ይታያሉ።',
    clearer: 'የተሻለ ውጤት ያግኙ',
    lighting: 'ጥሩ ብርሃን',
    lightingTip: 'ጠንካራ ጥላ በሌለበት የቀን ብርሃን ፎቶ ያንሱ።',
    focus: 'ቅጠሉን ግልጽ ያድርጉ',
    focusTip: 'ቅጠሉን በትኩረት ያሳዩ፤ የተወሳሰበ ጀርባ አይጠቀሙ።',
    showSymptoms: 'ምልክቶቹን ያሳዩ',
    symptomsTip: 'ከተቻለ የተጎዳውን ክፍልና ሙሉ ቅጠሉን ያካትቱ።',
    aboutKicker: 'ስለ LEAFCARE AI',
    aboutTitle: 'ተግባራዊ የሰብል እንክብካቤ፣ በጥንቃቄ የተመሠረተ።',
    aboutDescription: 'LeafCare AI ገበሬዎች ከቅጠል ፎቶ ሊኖሩ የሚችሉ ችግሮችን እንዲመለከቱና ቀጣይ እርምጃዎችን እንዲያውቁ የሚረዳ የሰብል ጤና መማሪያ ነው።',
    mission: 'ተልዕኳችን ገበሬዎች ሊኖሩ የሚችሉ የሰብል በሽታዎችን እንዲለዩና የተሻሉ የሰብል እንክብካቤ ልምዶችን እንዲማሩ መርዳት ነው።',
    developer: 'ገንቢ',
    role: 'መስራች እና ገንቢ',
    footer: 'LeafCare AI · ለተሻለ ግብርና የተዘጋጀ የመማሪያ ፕሮጀክት',
    invalidFile: 'እባክዎ JPG፣ PNG ወይም WEBP የቅጠል ፎቶ ይምረጡ።',
    analysisError: 'ትንተናው አልተሳካም። ግልጽ የሆነ የቅጠል ፎቶ ሞክረው እንደገና ይሞክሩ።',
    careTitle: 'የሰብል እንክብካቤ ምክሮች',
    treatmentSafety: 'ይህ አጠቃላይ መረጃ ነው፣ ምርመራ አይደለም። በፎቶ ውጤት ብቻ የሰብል መድኃኒት አይምረጡ ወይም አይጠቀሙ። የሰብሉንና ችግሩን ለማረጋገጥ እና በአካባቢው የተፈቀደ ምርት ለማወቅ የግብርና ባለሙያ ያማክሩ።',
    careLoading: 'የሰብል እንክብካቤ ምክሮችን በማዘጋጀት ላይ…',
    careUnavailable: 'የእንክብካቤ ምክር ለጊዜው አይገኝም። እባክዎ እንደገና ይሞክሩ።',
    followUpLabel: 'ተጨማሪ ጥያቄ ይጠይቁ',
    followUpPlaceholder: 'ለምሳሌ፦ በአቅራቢያ ባሉ ተክሎች ላይ ምን ልመልከት?',
    sendQuestion: 'ጠይቅ',
    answerHeading: 'መልስ',
  },
  om: {
    cropAssistant: 'Gargaaraa fayyaa midhaanii',
    language: 'Afaan',
    english: 'English',
    amharic: 'አማርኛ',
    oromo: 'Afaan Oromo',
    aboutLink: 'Waa’ee',
    eyebrow: 'QONNAA AMMAYYAA • XIINXALA SUURAA',
    heroFirst: 'Midhaan fayya qabeessa',
    heroSecond: 'baala irraa jalqaba.',
    intro: 'Mallattoolee dhukkuba mudachuu danda’an ilaaluuf, akkasumas maal akka hordofuu qabdan baruuf suuraa baala midhaanii ifa ta’e olkaa’aa.',
    uploadTitle: 'Suuraa baalaa olkaa’i',
    formats: 'JPG · PNG · WEBP',
    chooseImage: 'Suuraa baalaa filadhu',
    browse: 'Suuraawwan meeshaa kee keessaa filachuuf tuqi',
    photoTip: 'Bu’aa gaarii argachuuf ifa gaarii keessatti baala tokko ifatti agarsiisi.',
    changePhoto: 'Suuraa jijjiiri',
    analyse: 'Baala midhaanii xiinxali',
    analysing: 'Suuraa xiinxamaa jira…',
    resultTitle: 'Bu’aa xiinxalaa',
    aiAssistant: 'GARGAARAA AI',
    possibleMatch: 'WALITTI FIDUU DANDA’A',
    analyseAnother: 'Baala biraa xiinxali',
    resultPlaceholder: 'Bu’aan asitti mul’ata',
    resultDescription: 'Suuraa erga olkaa’anii xiinxala jalqabdan booda, bu’aan ta’uu danda’uu fi tarkaanfiin itti aanu asitti mul’ata.',
    clearer: 'Bu’aa ifa ta’e argadhu',
    lighting: 'Ifa gaarii',
    lightingTip: 'Guyyaa, gaaddisa cimaa hin qabne keessatti suuraa kaasi.',
    focus: 'Baala irratti xiyyeeffadhu',
    focusTip: 'Baala ifatti kaasi; duubbee jeequmsa qabu irraa fagaadhu.',
    showSymptoms: 'Mallattoolee agarsiisi',
    symptomsTip: 'Yoo danda’ame, kutaa miidhamee fi baala guutuu dabali.',
    aboutKicker: 'WAA’EE LEAFCARE AI',
    aboutTitle: 'Kunuunsa midhaanii hojii irra oolu, hubannoo irratti hundaa’e.',
    aboutDescription: 'LeafCare AI gargaaraa barnoota fayyaa midhaanii yoo ta’u, qonnaan bultoonni suuraa baalaa irraa rakkoolee mudachuu danda’an akka qoratan fi tarkaanfii itti aanu akka hubatan gargaara.',
    mission: 'Kaayyoon keenya qonnaan bultoonni dhukkuboota midhaanii mudachuu danda’an adda baasanii fi tooftaalee kunuunsa midhaanii fooyya’an akka baratan gargaaruudha.',
    developer: 'GUDDISAA',
    role: 'Hundeeessaa fi Guddisaa',
    footer: 'LeafCare AI · Pirojektii barnootaa qonna fooyya’aaf',
    invalidFile: 'Maaloo suuraa baalaa JPG, PNG ykn WEBP filadhu.',
    analysisError: 'Xiinxalli hin milkoofne. Suuraa baalaa ifa ta’e yaaliitii irra deebi’i.',
    careTitle: 'Gorsa kunuunsa midhaanii',
    treatmentSafety: 'Kun gorsa waliigalaa malee qorannoo mirkanaa’e miti. Bu’aa suuraa qofaan qoricha midhaanii hin filatinaa ykn hin fayyadaminaa. Midhaan fi rakkoo mirkaneessuuf ogeessa qonnaa naannoo mariisisaa; oomisha naannotti hayyamame qofa akka gorsu gaafadhaa.',
    careLoading: 'Gorsi kunuunsa midhaanii qophaa’aa jira…',
    careUnavailable: 'Gorsi kunuunsaa yeroo ammaa hin argamu. Maaloo irra deebi’ii yaali.',
    followUpLabel: 'Gaaffii itti aanu gaafadhu',
    followUpPlaceholder: 'Fakkeenyaaf: Biqiltoota naannoo jiran irratti maal ilaalu qaba?',
    sendQuestion: 'Gaafadhu',
    answerHeading: 'Deebii',
  },
};

export default function App() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [language, setLanguage] = useState<Language>(() => {
    const saved = window.localStorage.getItem('leafcare-language');
    return saved === 'am' || saved === 'om' ? saved : 'en';
  });
  const t = translations[language];
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [careTips, setCareTips] = useState('');
  const [followUpAnswer, setFollowUpAnswer] = useState('');
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [careLoading, setCareLoading] = useState(false);
  const [careError, setCareError] = useState('');

  useEffect(() => {
    window.localStorage.setItem('leafcare-language', language);
    document.documentElement.lang = language;
  }, [language]);

  function chooseFile(next: File | undefined) {
    if (!next) return;
    if (!next.type.startsWith('image/')) {
      setError(t.invalidFile);
      return;
    }
    setFile(next);
    setPreview(URL.createObjectURL(next));
    setResult(null);
    setError('');
  }

  async function loadCareGuidance(analysis: Result, question = '') {
    setCareLoading(true);
    setCareError('');
    try {
      const response = await api.post('/api/care-guide', {
        label: analysis.label,
        guidance: analysis.guidance,
        question,
        language,
      });
      if (question) setFollowUpAnswer(response.data.text as string);
      else setCareTips(response.data.text as string);
      return true;
    } catch {
      setCareError(t.careUnavailable);
      return false;
    } finally {
      setCareLoading(false);
    }
  }

  async function analyse() {
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const prepared = await imageTools.resizeIfNeeded(file);
      const response = await api.post('/api/analyse', {
        image: prepared.data,
        mimeType: prepared.mimeType,
        language,
      });
      const analysis = response.data as Result;
      setResult(analysis);
      setCareTips('');
      setFollowUpAnswer('');
      setFollowUpQuestion('');
      await loadCareGuidance(analysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.analysisError);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null);
    setPreview('');
    setResult(null);
    setError('');
    setCareTips('');
    setFollowUpAnswer('');
    setFollowUpQuestion('');
    setCareError('');
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <main className="page-shell">
      <nav className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark"><Leaf size={20} /></span>
          LeafCare <b>AI</b>
        </a>
        <div className="nav-actions">
          <span className="nav-note"><ShieldCheck size={15} /> {t.cropAssistant}</span>
          <label className="language-picker">
            <Languages size={15} />
            <span className="sr-only">{t.language}</span>
            <select aria-label={t.language} value={language} onChange={e => setLanguage(e.target.value as Language)}>
              <option value="en">{t.english}</option>
              <option value="am">{t.amharic}</option>
              <option value="om">{t.oromo}</option>
            </select>
          </label>
          <a className="about-link" href="#about">{t.aboutLink}</a>
        </div>
      </nav>
      <section className="hero">
        <div className="eyebrow"><Sprout size={15} /> {t.eyebrow}</div>
        <h1>{t.heroFirst}<br /><span>{t.heroSecond}</span></h1>
        <p className="intro">{t.intro}</p>
      </section>
      <section className="workspace">
        <div className="upload-card">
          <div className="section-heading">
            <div><span className="step">01</span><h2>{t.uploadTitle}</h2></div>
            <span className="format">{t.formats}</span>
          </div>
          <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => chooseFile(e.target.files?.[0])} />
          {preview ? (
            <div className="preview-wrap">
              <img src={preview} alt={t.uploadTitle} className="preview" />
              <button className="change-photo" onClick={() => inputRef.current?.click()}><Camera size={16} /> {t.changePhoto}</button>
            </div>
          ) : (
            <button className="dropzone" onClick={() => inputRef.current?.click()}>
              <span className="upload-icon"><Upload size={24} /></span>
              <strong>{t.chooseImage}</strong>
              <span>{t.browse}</span>
              <small>{t.photoTip}</small>
            </button>
          )}
          <button className="analyse-button" disabled={!file || loading} onClick={analyse}>
            {loading ? <><RefreshCw className="spin" size={17} /> {t.analysing}</> : <><Leaf size={17} /> {t.analyse}</>}
          </button>
          {error && <p className="error"><AlertTriangle size={16} /> {error}</p>}
        </div>
        <div className="result-card">
          <div className="section-heading">
            <div><span className="step">02</span><h2>{t.resultTitle}</h2></div>
            <span className="format">{t.aiAssistant}</span>
          </div>
          {result ? (
            <div className="result-content">
              <span className="result-label">{t.possibleMatch}</span>
              <h3>{result.label}</h3>
              <p>{result.guidance}</p>
              <div className="notice"><ShieldCheck size={18} /><span>{result.note}</span></div>
              <section className="care-panel" aria-live="polite">
                <div className="care-panel-heading"><Sparkles size={17} /><h4>{t.careTitle}</h4></div>
                <p className="treatment-safety">{t.treatmentSafety}</p>
                {careLoading && <p className="care-status">{t.careLoading}</p>}
                {careTips && <div className="care-response">{careTips}</div>}
                {careError && <p className="care-error"><AlertTriangle size={15} /> {careError}</p>}
                {followUpAnswer && <div className="care-answer"><b>{t.answerHeading}</b><p>{followUpAnswer}</p></div>}
                <form className="follow-up-form" onSubmit={async event => {
                  event.preventDefault();
                  const question = followUpQuestion.trim();
                  if (!question || careLoading) return;
                  const sent = await loadCareGuidance(result, question);
                  if (sent) setFollowUpQuestion('');
                }}>
                  <label htmlFor="care-follow-up">{t.followUpLabel}</label>
                  <textarea id="care-follow-up" maxLength={500} value={followUpQuestion} onChange={event => setFollowUpQuestion(event.target.value)} placeholder={t.followUpPlaceholder} />
                  <button type="submit" disabled={!followUpQuestion.trim() || careLoading}><MessageCircle size={15} /> {careLoading ? t.careLoading : t.sendQuestion}</button>
                </form>
              </section>
              <button className="reset-button" onClick={reset}>{t.analyseAnother}</button>
            </div>
          ) : (
            <div className="empty-result">
              <div className="leaf-art"><Leaf size={42} /></div>
              <h3>{t.resultPlaceholder}</h3>
              <p>{t.resultDescription}</p>
            </div>
          )}
        </div>
      </section>
      <section className="tips">
        <h2>{t.clearer}</h2>
        <div className="tip-grid">
          <div><span>01</span><b>{t.lighting}</b><p>{t.lightingTip}</p></div>
          <div><span>02</span><b>{t.focus}</b><p>{t.focusTip}</p></div>
          <div><span>03</span><b>{t.showSymptoms}</b><p>{t.symptomsTip}</p></div>
        </div>
      </section>
      <section className="about-section" id="about">
        <div className="about-copy">
          <span className="about-kicker"><Sprout size={15} /> {t.aboutKicker}</span>
          <h2>{t.aboutTitle}</h2>
          <p>{t.aboutDescription}</p>
          <p>{t.mission}</p>
        </div>
        <article className="developer-card">
          <div className="developer-avatar" aria-hidden="true">JW</div>
          <div className="developer-details">
            <span className="developer-label">{t.developer}</span>
            <h3>Jihad Wakjira</h3>
            <p>{t.role}</p>
            <span className="developer-location"><MapPin size={15} /> Ethiopia</span>
          </div>
          <Leaf className="developer-leaf" size={34} aria-hidden="true" />
        </article>
      </section>
      <footer>{t.footer}</footer>
    </main>
  );
}
