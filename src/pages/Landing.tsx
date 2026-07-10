import { Link, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import { businessConfig } from '@/config/business'
import {
  Sparkles,
  ArrowLeft,
  CheckCircle,
  Shield,
  Layers,
  Zap,
  MessageSquare,
  BarChart3,
  Users,
  Package,
  TrendingUp,
  CreditCard,
  Building,
  DollarSign,
  Settings,
  ShoppingCart,
  FileSpreadsheet,
} from 'lucide-react'

export default function Landing() {
  const token = useAuthStore((s) => s.token)

  if (token) {
    return <Navigate to="/dashboard" replace />
  }

  const featuresList = [
    {
      icon: BarChart3,
      title: 'لوحة تحليلات ذكية',
      desc: 'رسوم بيانية تفاعلية لمراقبة مبيعاتك اليومية، أرباحك، وتوزيع مبيعاتك حسب التصنيف والمنتج.',
      color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/20 border-sky-100 dark:border-sky-900/30',
    },
    {
      icon: Package,
      title: 'إدارة المخازن والشحنات',
      desc: 'تتبع حركة المنتجات بين المستودعات، الجرد الآلي، وتنبيهات مستويات المخزون المنخفضة.',
      color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30',
    },
    {
      icon: Users,
      title: 'CRM متكامل للعملاء',
      desc: 'مراقبة ديون العملاء، ضبط حد ائتمان أقصى لكل حساب مع تحذيرات بيع ذكية تمنع الخسائر.',
      color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/30',
    },
    {
      icon: MessageSquare,
      title: 'مشاركة الفواتير عبر واتساب',
      desc: 'أرسل الفواتير وتفاصيل كشوف الحسابات للعملاء بنص عربي منسق عبر واتساب بنقرة واحدة.',
      color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/20 border-teal-100 dark:border-teal-900/30',
    },
    {
      icon: CreditCard,
      title: 'الخزينة والمصروفات',
      desc: 'سجل حركات السحب والإيداع، راقب رصيد الخزنة الفعلي وتتبع النفقات التشغيلية والمصروفات.',
      color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/30',
    },
    {
      icon: Building,
      title: 'قوالب قطاع الأعمال',
      desc: 'مهيأ ومعد مسبقاً لقطاعات التجزئة والجملة، الصيدليات البيطرية، قطاع الدواجن والأعلاف، والخدمات.',
      color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30',
    },
  ]

  const floatingApps = [
    { name: 'المبيعات', icon: ShoppingCart, color: 'text-sky-500 bg-sky-50 dark:bg-sky-900/20' },
    { name: 'العملاء CRM', icon: Users, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' },
    { name: 'المخازن', icon: Package, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' },
    { name: 'الخزينة', icon: CreditCard, color: 'text-rose-500 bg-rose-50 dark:bg-rose-900/20' },
    { name: 'التقارير', icon: BarChart3, color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' },
    { name: 'الفواتير', icon: FileSpreadsheet, color: 'text-teal-500 bg-teal-50 dark:bg-teal-900/20' },
    { name: 'الإعدادات', icon: Settings, color: 'text-slate-500 bg-slate-50 dark:bg-slate-900/20' },
  ]

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans" dir="rtl">
      {/* Premium Glassmorphism Navbar */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/50 dark:border-slate-800/50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center text-white font-bold shadow-md shadow-primary-500/20">
              {businessConfig.name.charAt(0)}
            </div>
            <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-500 dark:from-primary-400 dark:to-indigo-300">
              {businessConfig.name}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              تسجيل الدخول
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4.5 py-2 text-sm font-bold rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 text-white shadow-md shadow-primary-500/10 hover:shadow-primary-500/20 transition-all transform active:scale-95 animate-pulse-glow"
            >
              ابدأ الآن - مجاناً
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 bg-white dark:from-slate-950 dark:to-slate-900 border-b border-slate-200/50 dark:border-slate-800/50">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-400/5 dark:bg-primary-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          {/* Main Odoo-Style Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-slate-900 dark:text-white leading-tight max-w-4xl mx-auto">
            عملك بأكمله في{' '}
            <span className="relative inline-block px-4 py-1.5">
              <span className="absolute inset-0 bg-amber-400/85 dark:bg-amber-500/80 -skew-y-2 rounded-xl" />
              <span className="relative text-black">منصة واحدة.</span>
            </span>
          </h1>

          <p className="mt-6 text-xl sm:text-2xl lg:text-3xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed font-semibold">
            بسيط، ذو كفاءة عالية، وبأقل{' '}
            <span className="relative inline-block border-b-4 border-dashed border-sky-400">التكاليف!</span>
          </p>

          {/* CTA Row with Handdrawn Arrow and discount bubble */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 relative">
            
            {/* Handdrawn indicator banner */}
            <div className="hidden lg:block absolute right-[12%] top-[-30px] text-right transform -rotate-12 select-none">
              <span className="text-[10px] sm:text-xs font-bold text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-2.5 py-1.5 rounded-full shadow-sm">
                ⚡ تجربة مجانية بالكامل بدون فيزا
              </span>
              <svg className="w-10 h-10 text-red-500 dark:text-red-400 mt-1 mr-8 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>

            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-4.5 text-lg font-bold rounded-2xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 text-white shadow-xl shadow-primary-500/15 hover:shadow-primary-500/25 transition-all transform hover:-translate-y-0.5 active:scale-95"
            >
              ابدأ الآن - إنه مجاني
              <ArrowLeft className="w-5 h-5" />
            </Link>

            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4.5 text-base font-bold rounded-2xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-300"
            >
              استكشف التطبيقات والمزايا
            </a>
          </div>
        </div>

        {/* Floating Apps curve bar (Odoo style) */}
        <div className="mt-20 relative">
          {/* Curved boundary line */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-100 to-transparent dark:from-slate-900 pointer-events-none" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 relative z-10">
              {floatingApps.map((app, idx) => {
                const Icon = app.icon
                return (
                  <div
                    key={idx}
                    className="flex flex-col items-center p-4 w-28 sm:w-32 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2.5 ${app.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">{app.name}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Industries presets selector (Highlight templates) */}
      <section className="py-20 bg-slate-100/50 dark:bg-slate-900/50 border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">مهيأ ومصمم ليناسب طبيعة عملك</h2>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              لا داعي للتعقيد، اختر نوع نشاطك وسيقوم النظام بتفعيل المميزات وتسمية القوائم بما يلائم تخصصك مباشرة.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 shadow-sm transition-all hover:shadow-md">
              <div className="h-2.5 w-8 rounded bg-sky-500 mb-4" />
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">التجزئة والجملة</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                قوائم بيع سريعة، قارئ باركود نشط، وإدارة الكاش والآجل ومستحقات الموردين بكفاءة.
              </p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 shadow-sm transition-all hover:shadow-md">
              <div className="h-2.5 w-8 rounded bg-emerald-500 mb-4" />
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">الصيدليات والعيادات</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                تتبع تواريخ صلاحية الأدوية والباتشات، تنبيهات الأصناف التي قاربت على الانتهاء.
              </p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 shadow-sm transition-all hover:shadow-md">
              <div className="h-2.5 w-8 rounded bg-amber-500 mb-4" />
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">الأعلاف والدواجن</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                إدارة وزنات الشكائر والسنابل، حسابات العنابر والدورات والوزن الصافي والمتبقي.
              </p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 shadow-sm transition-all hover:shadow-md">
              <div className="h-2.5 w-8 rounded bg-indigo-500 mb-4" />
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">الخدمات والصيانة</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                إصدار فواتير خدمات الصيانة، تركيب قطع غيار، وتتبع تكاليف العمليات مباشرة.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">حلول إدارية مصممة للنمو والتطوير</h2>
          <p className="mt-4 text-slate-500 dark:text-slate-400">
            أدوات متطورة تساعدك على تجنب المشاكل الحسابية، تتبع التدفقات النقدية، والتواصل السلس مع العملاء.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {featuresList.map((item, index) => {
            const Icon = item.icon
            return (
              <div
                key={index}
                className="group relative bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm hover:shadow-md transition-all duration-300 hover:border-slate-300 dark:hover:border-slate-700"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-5 ${item.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Trust banner */}
      <section className="py-20 bg-slate-900 dark:bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-indigo-950/50 via-slate-900 to-slate-900 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-6">احمِ استثماراتك ودورتك النقدية اليوم</h2>
          <p className="text-indigo-200 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed mb-10">
            انضم الآن وابدأ بإدارة فروعك ومخازنك وعملائك بصلاحيات أمان مشددة، ومستويات تحذير ائتمان للعملاء تحميك من الديون المتراكمة والتعثر المالي.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto mb-10 text-center">
            <div>
              <div className="text-3xl font-black text-indigo-400 mb-1">100%</div>
              <div className="text-xs text-slate-400">حماية البيانات والخصوصية</div>
            </div>
            <div>
              <div className="text-3xl font-black text-indigo-400 mb-1">24/7</div>
              <div className="text-xs text-slate-400">مراقبة وتشغيل السحابة</div>
            </div>
            <div>
              <div className="text-3xl font-black text-indigo-400 mb-1">0</div>
              <div className="text-xs text-slate-400">تكاليف تثبيت أو تنزيل</div>
            </div>
            <div>
              <div className="text-3xl font-black text-indigo-400 mb-1">1</div>
              <div className="text-xs text-slate-400">نقرة واحدة للمشاركة</div>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-8 py-4 text-base font-bold rounded-xl bg-white hover:bg-slate-100 text-slate-900 shadow-lg transition-all active:scale-95"
          >
            اشترك وابدأ الآن مجاناً
            <ArrowLeft className="w-5 h-5 text-primary-600" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-100 dark:bg-slate-950 border-t border-slate-200/50 dark:border-slate-800/50 py-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex justify-center items-center gap-2">
            <span className="font-bold text-slate-800 dark:text-slate-300">{businessConfig.name}</span>
            <span>— جميع الحقوق محفوظة © {new Date().getFullYear()}</span>
          </div>
          <p className="max-w-md mx-auto leading-relaxed">
            نظام متقدم متكامل لإدارة نقاط البيع، المخازن، حسابات الخزينة، علاقات الموردين والعملاء.
          </p>
        </div>
      </footer>
    </div>
  )
}
