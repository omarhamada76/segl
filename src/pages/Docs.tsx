import { useState } from 'react'
import {
  HelpCircle,
  Search,
  BookOpen,
  Keyboard,
  Compass,
  ChevronLeft,
  ChevronRight,
  Package,
  Receipt,
  Wallet,
  Target,
  Settings,
  Lightbulb,
} from 'lucide-react'

interface Article {
  id: string
  title: string
  category: string
  content: string[]
}

const ARTICLES: Article[] = [
  {
    id: 'inv-add',
    title: 'كيفية إضافة منتج جديد وإدارة المخزون',
    category: 'inventory',
    content: [
      'اذهب إلى صفحة **المخزون** من القائمة الجانبية.',
      'انقر فوق زر **إضافة منتج جديد** في أعلى الصفحة.',
      'أدخل بيانات المنتج الأساسية: الاسم باللغة العربية، والباركود (يمكنك كتابته أو قراءته بجهاز الباركود).',
      'حدد نوع التسعير (جملة أو تجزئة)، وسعر الشراء، وسعر البيع الافتراضي.',
      'أدخل الرصيد الافتتاحي وحدد المخزن، ثم انقر فوق **حفظ**.',
    ],
  },
  {
    id: 'inv-adjust',
    title: 'كيفية عمل تسوية كميات المخزون',
    category: 'inventory',
    content: [
      'من جدول المخزون، ابحث عن المنتج المطلوب.',
      'انقر على زر الخيارات بجانب المنتج واختر **تسوية كمية** أو **تعديل المخزون**.',
      'أدخل الكمية الفعلية الجديدة في المخزن.',
      'أدخل سبب التسوية (تلف، جرد سنوي، هدايا عينية).',
      'احفظ التعديل وسيتم تسجيل عملية التسوية تلقائياً في سجلات النظام.',
    ],
  },
  {
    id: 'sales-invoice',
    title: 'طريقة إنشاء فاتورة مبيعات جديدة',
    category: 'sales',
    content: [
      'انقر على **فاتورة بيع جديدة** (أو اضغط على زر الاختصار `F2`).',
      'اختر العميل من القائمة المنسدلة، أو أضف عميلاً جديداً بالضغط على رمز الإضافة بجانب اسم العميل.',
      'ابحث عن المنتجات بالاسم أو الباركود وأضفها إلى الفاتورة مع تحديد الكمية المطلوبة.',
      'أدخل الخصم الإجمالي إن وُجد (مبلغ محدد أو نسبة مئوية).',
      'اختر طريقة الدفع (نقدي لسداد كامل القيمة، أو آجل لتسجيلها في ذمة حساب العميل).',
      'انقر فوق **حفظ وطباعة** لإصدار الفاتورة وتحديث المخزون والمالية فوراً.',
    ],
  },
  {
    id: 'sales-return',
    title: 'إصدار مرتجع مبيعات (كامل أو جزئي)',
    category: 'sales',
    content: [
      'اذهب إلى صفحة **مرتجع مبيعات** من القائمة الجانبية.',
      'ابحث عن رقم الفاتورة الأصلية التي تود إرجاعها.',
      'حدد المنتجات والكميات التي سيتم إرجاعها للمخازن.',
      'اختر طريقة رد المبلغ للعميل (نقداً من الخزينة، أو رصيد دائن بالحساب).',
      'أكد العملية؛ سيقوم النظام بإعادة البضاعة للمخزن وتحديث رصيد العميل أو الخزينة تلقائياً.',
    ],
  },
  {
    id: 'finance-safe',
    title: 'إدارة حركة الخزينة وتسجيل المصاريف',
    category: 'finance',
    content: [
      'اذهب إلى صفحة **الخزينة** لمشاهدة الرصيد الفعلي الحالي وتاريخ المعاملات.',
      'لتسجيل سحب نقدي أو مصروفات (مثلاً إيجار، كهرباء)، انقر على زر **تسجيل مصروف**.',
      'أدخل قيمة المصروف والبيان المناسب.',
      'لتسجيل إيداع خارجي أو رصيد افتتاحي، استخدم زر **تسوية رصيد الخزينة**.',
      'يقوم النظام بحظر أي عملية صرف تفوق الرصيد الحالي المتوفر في الخزينة لضمان دقة الحسابات.',
    ],
  },
  {
    id: 'crm-pipeline',
    title: 'متابعة الصفقات والعملاء المحتملين في الـ CRM',
    category: 'crm',
    content: [
      'تأكد من تفعيل وحدة إدارة علاقات العملاء (CRM) من صفحة التطبيقات أو الإعدادات.',
      'افتح صفحة **الـ CRM** لتشاهد لوحة كانبان للفرص التسويقية.',
      'يمكنك إضافة عميل محتمل جديد وتحديد قيمة الصفقة التقريبية والمرحلة الحالية له.',
      'اسحب بطاقات العملاء لتغيير حالتهم (مثلاً من "مفاوضات" إلى "مغلقة بنجاح").',
      'سيقوم النظام بتحديث إحصائيات المبيعات المتوقعة والفرص النشطة فوراً.',
    ],
  },
]

const KEYBOARD_SHORTCUTS = [
  { keys: ['F2'], description: 'فتح شاشة فاتورة مبيعات جديدة' },
  { keys: ['F4'], description: 'البحث السريع في الأصناف بالمخزن' },
  { keys: ['F8'], description: 'الذهاب السريع إلى الخزينة وحركة المال' },
  { keys: ['Ctrl', 'P'], description: 'طباعة الفاتورة أو التقرير الحالي' },
  { keys: ['Esc'], description: 'إغلاق أي نافذة منبثقة أو إلغاء الإجراء الحالي' },
]

const TOURS = [
  {
    title: 'دورة المبيعات الأساسية 🧾',
    steps: [
      { title: '1. اختيار العميل', text: 'حدد اسم العميل المناسب من القائمة، أو اضغط زر الإضافة (+) لإنشاء عميل جديد فوراً.' },
      { title: '2. إضافة المنتجات', text: 'قم بمسح باركود الأصناف أو ابحث عنها بالاسم لإضافتها لجدول الفاتورة وتعديل كمياتها.' },
      { title: '3. مراجعة الحساب والخصومات', text: 'تحقق من الأسعار الإجمالية وقيمة الضريبة، ويمكنك تطبيق خصم مباشر بقيمة محددة أو نسبة مئوية.' },
      { title: '4. الدفع والحفظ', text: 'اختر نوع الدفع (نقدي لسحب النقد للخزينة، أو آجل لترحيل الدين لكشف العميل)، ثم احفظ الفاتورة.' },
    ],
  },
  {
    title: 'دورة جرد وإدارة المخزون 📦',
    steps: [
      { title: '1. تعريف الأصناف', text: 'أدخل المنتجات الجديدة بالاسم والباركود والوحدة وسعر الشراء وسعر البيع الافتراضي.' },
      { title: '2. إدخال الأرصدة الافتتاحية', text: 'سجل كميات الجرد الأولى لكل منتج في مخازنك لبدء التتبع الفعلي.' },
      { title: '3. عمليات التحويل بين الفروع', text: 'استخدم نموذج تحويل بضاعة لنقل المنتجات من مخزن مركزي إلى فرع بيع فرعي.' },
      { title: '4. التسويات الدورية', text: 'قم بجرد دوري وتحديث كميات المخزن يدوياً عبر خيار تسوية الكمية لمطابقة الكميات الفعلية.' },
    ],
  },
]

export default function Docs() {
  const [activeTab, setActiveTab] = useState<'articles' | 'shortcuts' | 'tours'>('articles')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [selectedTourIdx, setSelectedTourIdx] = useState(0)
  const [tourStep, setTourStep] = useState(0)

  const filteredArticles = ARTICLES.filter((art) => {
    const matchesSearch =
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.content.some((step) => step.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = activeCategory === 'all' || art.category === activeCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-8 animate-in fade-in duration-200" dir="rtl">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-primary-600 to-indigo-600 rounded-3xl p-8 md:p-12 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            مركز الدعم والتعليم
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">كيف يمكننا مساعدتك اليوم؟</h1>
          <p className="text-primary-100 text-sm md:text-base">
            ابحث في التوثيقات الشاملة للنظام، أو تصفح اختصارات لوحة المفاتيح، أو ابدأ جولة إرشادية سريعة في أهم ميزات النظام.
          </p>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 max-w-md mt-6">
            <Search className="w-5 h-5 text-white/70 flex-shrink-0" />
            <input
              type="text"
              placeholder="ابحث عن المقالات أو التوجيهات المساعدة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-0 outline-none text-sm text-white placeholder-white/60"
            />
          </div>
        </div>

        {/* Abstract background graphics */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-500/20 rounded-full blur-2xl -ml-20 -mb-20"></div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 gap-6">
        <button
          onClick={() => setActiveTab('articles')}
          className={`pb-4 text-sm font-bold transition-all flex items-center gap-2 border-b-2 ${
            activeTab === 'articles'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-400 dark:text-gray-500 hover:text-gray-600'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          أدلة التشغيل والمقالات
        </button>
        <button
          onClick={() => setActiveTab('tours')}
          className={`pb-4 text-sm font-bold transition-all flex items-center gap-2 border-b-2 ${
            activeTab === 'tours'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-400 dark:text-gray-500 hover:text-gray-600'
          }`}
        >
          <Compass className="w-4 h-4" />
          جولات النظام التفاعلية
        </button>
        <button
          onClick={() => setActiveTab('shortcuts')}
          className={`pb-4 text-sm font-bold transition-all flex items-center gap-2 border-b-2 ${
            activeTab === 'shortcuts'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-400 dark:text-gray-500 hover:text-gray-600'
          }`}
        >
          <Keyboard className="w-4 h-4" />
          اختصارات لوحة المفاتيح
        </button>
      </div>

      {/* TAB 1: ARTICLES */}
      {activeTab === 'articles' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Categories Sidebar */}
          <div className="md:col-span-1 space-y-2">
            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider mb-3">
              تصنيفات الأدلة
            </h3>
            {[
              { id: 'all', label: 'كل التصنيفات', icon: HelpCircle },
              { id: 'inventory', label: 'المخزون والأصناف', icon: Package },
              { id: 'sales', label: 'المبيعات والفواتير', icon: Receipt },
              { id: 'finance', label: 'الخزينة والمالية', icon: Wallet },
              { id: 'crm', label: 'إدارة الصفقات (CRM)', icon: Target },
            ].map((cat) => {
              const Icon = cat.icon
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`w-full text-right p-3 rounded-2xl text-xs font-bold flex items-center gap-3 transition-colors ${
                    activeCategory === cat.id
                      ? 'bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-850/20 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.label}
                </button>
              )
            })}
          </div>

          {/* Articles Feed */}
          <div className="md:col-span-3 space-y-6">
            {filteredArticles.length === 0 ? (
              <div className="p-12 text-center border border-dashed border-gray-250 dark:border-gray-800 rounded-3xl text-gray-400">
                لا توجد مقالات مساعدة مطابقة للتصنيف أو البحث الحالي.
              </div>
            ) : (
              filteredArticles.map((art) => (
                <div
                  key={art.id}
                  className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-sm space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 uppercase">
                      {art.category}
                    </span>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">{art.title}</h2>
                  </div>
                  <ol className="list-decimal list-inside space-y-2.5 text-sm text-gray-600 dark:text-gray-300 mr-2 leading-relaxed">
                    {art.content.map((step, idx) => (
                      <li key={idx} className="marker:text-primary-500 marker:font-bold">
                        <span className="mr-1">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SYSTEM TOURS */}
      {activeTab === 'tours' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tours Selector */}
          <div className="md:col-span-1 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-sm space-y-3 h-fit">
            <h2 className="text-md font-extrabold text-gray-950 dark:text-white mb-4">اختر جولة لإرشادك:</h2>
            {TOURS.map((tour, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSelectedTourIdx(idx)
                  setTourStep(0)
                }}
                className={`w-full text-right p-4 rounded-2xl text-xs font-bold border transition-all ${
                  selectedTourIdx === idx
                    ? 'border-primary-500 bg-primary-50/20 text-primary-600 dark:text-primary-400'
                    : 'border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850/10 text-gray-700 dark:text-gray-300'
                }`}
              >
                {tour.title}
              </button>
            ))}
          </div>

          {/* Interactive Stepper Panel */}
          <div className="md:col-span-2 bg-gradient-to-br from-white to-gray-50/30 dark:from-gray-900 dark:to-gray-950/20 border border-gray-100 dark:border-gray-800 rounded-3xl p-8 shadow-sm flex flex-col justify-between min-h-[300px]">
            <div>
              {/* Stepper Header */}
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-bold text-primary-600 dark:text-primary-400">
                  الخطوة {tourStep + 1} من {TOURS[selectedTourIdx].steps.length}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                  {TOURS[selectedTourIdx].title}
                </span>
              </div>

              {/* Step Detail */}
              <div className="space-y-4 animate-in slide-in-from-left duration-250">
                <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">
                  {TOURS[selectedTourIdx].steps[tourStep].title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed max-w-xl">
                  {TOURS[selectedTourIdx].steps[tourStep].text}
                </p>
              </div>
            </div>

            {/* Stepper Controls */}
            <div className="flex justify-between items-center mt-12 border-t border-gray-100 dark:border-gray-800 pt-6">
              <button
                disabled={tourStep === 0}
                onClick={() => setTourStep((s) => s - 1)}
                className="px-4 py-2.5 rounded-2xl border border-gray-100 dark:border-gray-800 text-xs font-bold flex items-center gap-1.5 transition-colors enabled:hover:bg-gray-100 dark:enabled:hover:bg-gray-800 text-gray-600 dark:text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
                الخطوة السابقة
              </button>

              {/* Progress Dots */}
              <div className="flex gap-2">
                {TOURS[selectedTourIdx].steps.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-200 ${
                      idx === tourStep
                        ? 'bg-primary-500 scale-125'
                        : 'bg-gray-250 dark:bg-gray-850'
                    }`}
                  ></div>
                ))}
              </div>

              {tourStep < TOURS[selectedTourIdx].steps.length - 1 ? (
                <button
                  onClick={() => setTourStep((s) => s + 1)}
                  className="px-4 py-2.5 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  الخطوة التالية
                  <ChevronLeft className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setTourStep(0)}
                  className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  إعادة الجولة
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KEYBOARD SHORTCUTS */}
      {activeTab === 'shortcuts' && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <Keyboard className="w-6 h-6 text-primary-500" />
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">اختصارات لوحة المفاتيح العامة</h2>
          </div>
          <p className="text-gray-400 dark:text-gray-500 text-xs">
            استخدم هذه الاختصارات لتسريع عملك والوصول للميزات فوراً دون استخدام الفأرة:
          </p>

          <div className="divide-y divide-gray-100 dark:divide-gray-850">
            {KEYBOARD_SHORTCUTS.map((sc, idx) => (
              <div key={idx} className="py-4 flex justify-between items-center">
                <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                  {sc.description}
                </span>
                <div className="flex gap-1.5" dir="ltr">
                  {sc.keys.map((key, keyIdx) => (
                    <kbd
                      key={keyIdx}
                      className="px-2.5 py-1 rounded-xl bg-gray-50 border border-gray-200 dark:bg-gray-950 dark:border-gray-800 text-gray-600 dark:text-gray-300 text-xs font-mono font-bold shadow-sm"
                    >
                      {key}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-3 bg-amber-50/40 dark:bg-amber-950/10 border border-amber-100/50 dark:border-amber-950/20 p-4 rounded-2xl text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
            <Lightbulb className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <p>
              <strong>نصيحة:</strong> يمكنك تفعيل هذه الاختصارات تلقائياً في أي مكان بمجرد فتح التطبيق، مما يجعل إصدار الفواتير أسرع بـ 3 مرات للمشغلين ذوي الخبرة.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
