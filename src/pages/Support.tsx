import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, MessageCircle, Phone, ArrowRight, Send, CheckCircle2, ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const faqs = [
  {
    question: {
      en: 'How do the courses work? Is it live or recorded?',
      fr: 'Comment fonctionnent les cours ? Est-ce en direct ou enregistré ?',
      ar: 'كيف تعمل هذه الدورات؟ هل هي مباشرة أم مسجلة؟',
    },
    answer: {
      en: 'We offer dual studying trajectories: Recorded Mode provides you with flexible, self-paced access to pre-recorded cinematic lessons, while Online Live Mode connects you with interactive group sessions scheduled around official start dates. Both pathways include 1-on-1 personalized task reviews and support.',
      fr: 'Nous proposons deux approches : le Mode Enregistré offre un accès autonome et flexible à nos leçons préenregistrées, tandis que le Mode En Ligne Live vous réunit lors de sessions collectives interactives à des dates précises. Les deux parcours incluent des revues individuelles de vos projets.',
      ar: "نوفر طريقتين للدراسة: 'الدراسة المسجلة' تمنحك وصولاً مرناً للمحاضرات المسجلة لتتعلم في أي وقت والسرعة التي تناسبك، و'الدراسة التفاعلية المباشرة' تجمعك في حصص جماعية أونلاين بمواعيد مجدولة. كلا الاتجاهين يتضمنان مراجعة وتقييم مشاريعك ومتابعة مستمرة.",
    },
  },
  {
    question: {
      en: 'What software and specifications do I need to learn?',
      fr: 'Quels logiciels et configurations dois-je posséder pour apprendre ?',
      ar: 'ما هي البرمجيات والمواصفات التي أحتاج إليها للتعلم؟',
    },
    answer: {
      en: 'Our specialized curriculum revolves primarily around Adobe Premiere Pro and DaVinci Resolve. Detailed software recommendations and recommended PC specifications are outlined under each corresponding course chapter in the requirements panel.',
      fr: 'Notre spécialisation se concentre principalement sur Adobe Premiere Pro et DaVinci Resolve. Les recommandations détaillées de logiciels ainsi que les spécifications de PC recommandées sont listées sous chaque chapitre de cours correspondant.',
      ar: 'يركز المنهج المخصص لدينا بشكل أساسي على Adobe Premiere Pro و DaVinci Resolve. تتوفر توصيات تفصيلية حول البرمجيات الضرورية ومواصفات الكمبيوتر الموصى بها مسبقاً في تبويب متطلبات كل دورة تعليمية.',
    },
  },
  {
    question: {
      en: 'Will I receive an official certificate upon graduation?',
      fr: 'Est-ce que je recevrai un certificat de réussite officiel ?',
      ar: 'هل سأحصل على شهادة تخرج رسمية معتمدة؟',
    },
    answer: {
      en: 'Absolutely! After finishing all interactive chapters, submitting your exercises, and passing homework critiques evaluated directly by our veteran instructors, you will generate and secure a verified digital completion certificate ready for download.',
      fr: 'Absolument ! Après avoir complété tous les chapitres interactifs, soumis vos exercices et validé vos revues de projets évaluées par nos formateurs, vous débloquerez un certificat de réussite officiel et vérifiable immédiatement téléchargeable.',
      ar: 'بكل تأكيد! بمجرد إكمال جميع الفصول الدراسية وتطبيق التمارين واجتياز تقييم الواجبات اليومية ومراجعتها من قبل المدربين الخبراء، سيتم إصدار شهادة تخرج رقمية معتمدة جاهزة للتحميل الفوري.',
    },
  },
  {
    question: {
      en: 'How can I reach my instructors if I get stuck?',
      fr: 'Comment puis-je contacter mes formateurs en cas de blocage ?',
      ar: 'كيف يمكنني التواصل مع المدربين إذا واجهتني أي صعوبة؟',
    },
    answer: {
      en: 'We offer multiple connection pathways. You can write directly to our technical desk via WhatsApp, send us an email, or issue a formal request using the support form below.',
      fr: "Nous offrons de multiples canaux de communication : vous pouvez nous écrire directement via WhatsApp, par e-mail ou envoyer un message d'assistance via le formulaire ci-dessous.",
      ar: 'يمكنك التواصل معنا مباشرة عبر واتساب، أو عبر البريد الإلكتروني، أو إرسال استفسار رسمي عبر نموذج الدعم أدناه.',
    },
  },
  {
    question: {
      en: 'Do you offer team plans or corporate training solutions?',
      fr: "Proposez-vous des formules d'équipe ou pour les entreprises ?",
      ar: 'هل توفرون باقات مخصصة للفرق وحلول التدريب للمؤسسات؟',
    },
    answer: {
      en: 'Yes, we coordinate group learning plans and customized enterprise setups! Feel free to reach out to our administration desk via phone call or direct support email with your team details to design a tailored masterclass.',
      fr: "Oui, nous concevons des plans de formation pour les groupes et les entreprises ! N'hésitez pas à contacter notre administration par téléphone ou par e-mail avec les détails de votre équipe pour concevoir un programme parfaitement adapté.",
      ar: 'نعم بالطبع! نحن ننسق خططاً تدريبية مخصصة ومناسبة للمجموعات والشركات. يسعدنا تواصلك مع إدارة المنصة هاتفياً أو عبر البريد الإلكتروني لمطابقة الأهداف وصياغة منهج مخصص لفريقك.',
    },
  },
];

function FAQItem({ item, lang }: { item: (typeof faqs)[0]; lang: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-[var(--border-subtle)] last:border-b-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full text-start py-5 px-1 flex items-center justify-between gap-4 select-none"
      >
        <span
          className={`font-semibold text-base sm:text-lg transition-colors ${
            isOpen ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
          }`}
        >
          {item.question[lang as keyof typeof item.question] || item.question.en}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0"
        >
          <ChevronDown
            className={`w-5 h-5 ${isOpen ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}`}
          />
        </motion.span>
      </button>

      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden"
      >
        <div className="pb-5 px-1 text-[var(--text-secondary)] leading-relaxed text-sm sm:text-base max-w-[70ch]">
          {item.answer[lang as keyof typeof item.answer] || item.answer.en}
        </div>
      </motion.div>
    </div>
  );
}

export default function Support() {
  const { t, language } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const faqTitles = {
    en: {
      title: 'Frequently Asked Questions',
      desc: 'Answers to common questions about Cutscene Academy, our learning format, and mentorship support.',
    },
    fr: {
      title: 'Questions Fréquemment Posées',
      desc: "Réponses aux questions courantes sur l'Académie Cutscene, le format des cours et le mentorat.",
    },
    ar: {
      title: 'الأسئلة الشائعة',
      desc: 'إجابات على الأسئلة الأكثر شيوعاً حول أكاديمية Cutscene وهيكل التعلم والدعم المتاح.',
    },
  };

  const currentFaqHeader = faqTitles[language as keyof typeof faqTitles] || faqTitles.en;
  const isRtl = language === 'ar';

  const supportItems = [
    {
      title: t('support.emailTitle'),
      desc: t('support.emailDesc'),
      contact: 'cutscenedz@gmail.com',
      icon: Mail,
      action: t('support.emailAction'),
      url: 'mailto:cutscenedz@gmail.com',
    },
    {
      title: t('support.whatsappTitle'),
      desc: t('support.whatsappDesc'),
      contact: '07 93 19 39 21',
      icon: MessageCircle,
      action: t('support.whatsappAction'),
      url: 'https://wa.me/213793193921',
    },
    {
      title: t('support.phoneTitle'),
      desc: t('support.phoneDesc'),
      contact: '07 93 19 39 21',
      icon: Phone,
      action: t('support.phoneAction'),
      url: 'tel:0793193921',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) {
      setError(
        language === 'ar'
          ? 'يرجى ملء جميع الحقول المطلوبة.'
          : language === 'fr'
          ? 'Veuillez remplir tous les champs requis.'
          : 'Please fill out all required fields.'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(
        language === 'ar'
          ? 'يرجى إدخال بريد إلكتروني صحيح.'
          : language === 'fr'
          ? 'Veuillez saisir une adresse e-mail valide.'
          : 'Please enter a valid email address.'
      );
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const mailtoFallbackUrl = `mailto:cutscenedz@gmail.com?subject=${encodeURIComponent(
    `Support Request from ${fullName || 'Student'}`
  )}&body=${encodeURIComponent(`${message}\n\nReply to: ${email}`)}`;

  return (
    <div className="min-h-screen bg-transparent text-[var(--text-primary)] pt-28 sm:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] mb-4">
            {t('support.title')}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            {t('support.desc')}
          </p>
        </div>

        {/* Contact Channels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {supportItems.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.35 }}
              className="surface-card p-7 flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center mb-5">
                  <item.icon className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2">{item.title}</h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5">
                  {item.desc}
                </p>
                <div className="text-sm font-bold font-mono tabular-nums text-[var(--text-primary)] mb-6">
                  {item.contact}
                </div>
              </div>
              <a
                href={item.url}
                target={item.url.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-text)] hover:opacity-80 transition-opacity"
              >
                <span>{item.action}</span>
                <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </a>
            </motion.div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto mb-20">
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight mb-2">
              {currentFaqHeader.title}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {currentFaqHeader.desc}
            </p>
          </div>

          <div className="border-t border-b border-[var(--border-subtle)]">
            {faqs.map((faq, idx) => (
              <FAQItem key={idx} item={faq} lang={language} />
            ))}
          </div>
        </div>

        {/* Working Contact Form */}
        <div className="max-w-4xl mx-auto surface-card overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-5">
            <div className="md:col-span-2 p-8 sm:p-10 bg-[var(--accent)] text-white flex flex-col justify-center keep-white">
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-4 leading-tight text-white">
                {t('support.sendMessage')}
              </h2>
              <p className="text-sm text-white/85 mb-8 leading-relaxed">
                {t('support.formDesc')}
              </p>
              <div className="space-y-3.5 text-sm">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-white/90 shrink-0" />
                  <span className="text-white/95">{t('support.feature1')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-white/90 shrink-0" />
                  <span className="text-white/95">{t('support.feature2')}</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-3 p-8 sm:p-10 bg-[var(--bg-surface)]">
              {submitted ? (
                <div className="h-full flex flex-col items-start justify-center py-8">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">
                    {language === 'ar'
                      ? 'تم تجهيز رسالتك'
                      : language === 'fr'
                      ? 'Votre message est prêt'
                      : 'Message ready to send'}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
                    {language === 'ar'
                      ? 'شكرًا لتواصلك معنا. يمكنك فتح تطبيق البريد الإلكتروني لإرسالها مباشرة أو بدء محادثة على واتساب.'
                      : language === 'fr'
                      ? 'Merci pour votre message. Vous pouvez ouvrir votre client e-mail pour envoyer directement ou continuer sur WhatsApp.'
                      : 'Thanks for reaching out. Open your email client below to dispatch it directly, or message our team on WhatsApp.'}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={mailtoFallbackUrl}
                      className="btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2 keep-white"
                    >
                      <Mail className="w-4 h-4" />
                      <span>
                        {language === 'ar'
                          ? 'إرسال عبر البريد'
                          : language === 'fr'
                          ? 'Envoyer par e-mail'
                          : 'Send via Email'}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFullName('');
                        setEmail('');
                        setMessage('');
                      }}
                      className="btn-secondary px-5 py-2.5 text-sm"
                    >
                      {language === 'ar'
                        ? 'رسالة جديدة'
                        : language === 'fr'
                        ? 'Nouveau message'
                        : 'Write another'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div>
                    <label
                      htmlFor="support-name"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-2"
                    >
                      {t('support.fullName')}
                    </label>
                    <input
                      id="support-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t('support.namePlaceholder')}
                      className="surface-input w-full py-3 px-4 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="support-email"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-2"
                    >
                      {t('support.emailAddress')}
                    </label>
                    <input
                      id="support-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('support.emailPlaceholder')}
                      className="surface-input w-full py-3 px-4 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="support-message"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-2"
                    >
                      {t('support.message')}
                    </label>
                    <textarea
                      id="support-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t('support.messagePlaceholder')}
                      className="surface-input w-full py-3 px-4 text-sm resize-none"
                    />
                  </div>

                  {error && (
                    <p className="text-xs font-medium text-red-500" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 keep-white"
                  >
                    <span>{t('support.send')}</span>
                    <Send className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
