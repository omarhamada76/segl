import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import { login, getAuthStatus, bootstrapAdmin, signup } from '@/api/auth'
import { cn } from '@/lib/utils'
import { businessConfig } from '@/config/business'

export default function Login() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [needsBootstrap, setNeedsBootstrap] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const s = await getAuthStatus()
        if (!cancelled) setNeedsBootstrap(s.needsBootstrap)
      } catch {
        if (!cancelled) setNeedsBootstrap(false)
      } finally {
        if (!cancelled) setChecking(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (isSignup) {
      if (!businessName.trim() || !email.trim() || !password) {
        setError('يرجى ملء جميع الحقول المطلوبة للتسجيل')
        return
      }
      if (password.length < 6) {
        setError('كلمة المرور 6 أحرف على الأقل')
        return
      }
    } else {
      if (!email.trim() || !password) {
        setError('يرجى إدخال البريد الإلكتروني وكلمة المرور')
        return
      }
      if (needsBootstrap) {
        if (password.length < 8) {
          setError('كلمة المرور 8 أحرف على الأقل لحساب المسؤول الأول')
          return
        }
      } else if (password.length < 6) {
        setError('كلمة المرور 6 أحرف على الأقل')
        return
      }
    }
    setLoading(true)
    try {
      const res = isSignup
        ? await signup({
            businessName: businessName.trim(),
            email: email.trim(),
            password,
            displayName: displayName.trim() || undefined,
          })
        : needsBootstrap
        ? await bootstrapAdmin({
            email: email.trim(),
            password,
            display_name: displayName.trim() || undefined,
          })
        : await login({ email: email.trim(), password })
      setAuth(res.accessToken, res.refreshToken ?? null, res.user, remember)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل العملية')
    } finally {
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <div className="w-full max-w-md mx-auto px-2 text-center text-gray-500 dark:text-gray-400 py-12">
        جاري التحقق...
      </div>
    )
  }

  return (
    <div className="w-full max-w-md mx-auto px-2 sm:px-0">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-5 sm:p-8 border border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-center mb-2">
          {needsBootstrap ? 'إنشاء حساب المسؤول الأول' : isSignup ? 'تسجيل نشاط جديد' : 'تسجيل الدخول'}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-center text-sm mb-6">
          {needsBootstrap
            ? 'لا يوجد مستخدمون بعد. أنشئ حساب المسؤول ثم سجّل الدخول لاحقاً من هذه الشاشة.'
            : isSignup
            ? 'سجل نشاطاً تجارياً جديداً وابدأ الإدارة فوراً بمخازن وفواتير مستقلة.'
            : businessConfig.name}
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}
          {isSignup && (
            <div>
              <label htmlFor="businessName" className="block text-sm font-medium mb-1">
                اسم النشاط التجاري / المؤسسة
              </label>
              <input
                id="businessName"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className={cn(
                  'w-full px-3 py-2 rounded-lg border bg-gray-50 dark:bg-gray-900',
                  'border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100',
                  'focus:ring-2 focus:ring-primary-500 focus:border-transparent'
                )}
                placeholder="مثال: سوبرماركت الأمل، شركة المقاولات"
                required
                dir="rtl"
              />
            </div>
          )}
          {(needsBootstrap || isSignup) && (
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium mb-1">
                الاسم الشخصي (المعروض)
              </label>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className={cn(
                  'w-full px-3 py-2 rounded-lg border bg-gray-50 dark:bg-gray-900',
                  'border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100',
                  'focus:ring-2 focus:ring-primary-500 focus:border-transparent'
                )}
                placeholder="مثال: أحمد محمد"
                dir="rtl"
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={cn(
                'w-full px-3 py-2 rounded-lg border bg-gray-50 dark:bg-gray-900',
                'border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100',
                'focus:ring-2 focus:ring-primary-500 focus:border-transparent'
              )}
              placeholder="admin@example.com"
              autoComplete="email"
              dir="ltr"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1">
              {needsBootstrap ? 'كلمة المرور (8 أحرف على الأقل)' : 'كلمة المرور'}
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={cn(
                  'w-full pl-3 pr-10 py-2 rounded-lg border bg-gray-50 dark:bg-gray-900',
                  'border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100',
                  'focus:ring-2 focus:ring-primary-500 focus:border-transparent'
                )}
                placeholder="••••••••"
                autoComplete={needsBootstrap || isSignup ? 'new-password' : 'current-password'}
                dir="ltr"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                {showPassword ? (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
          {!needsBootstrap && !isSignup && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm">تذكرني</span>
            </label>
          )}
          <button
            type="submit"
            disabled={loading}
            className={cn(
              'w-full py-2.5 rounded-lg font-medium text-white',
              'bg-primary-600 hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {loading
              ? needsBootstrap
                ? 'جاري الإنشاء...'
                : isSignup
                ? 'جاري إنشاء النشاط...'
                : 'جاري الدخول...'
              : needsBootstrap
              ? 'إنشاء الحساب والدخول'
              : isSignup
              ? 'إنشاء النشاط والدخول'
              : 'تسجيل الدخول'}
          </button>
        </form>
        {!needsBootstrap && (
          <div className="mt-4 flex flex-col items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <button
              type="button"
              onClick={() => {
                setIsSignup((prev) => !prev)
                setError('')
              }}
              className="text-primary-600 dark:text-primary-400 hover:underline font-medium"
            >
              {isSignup ? 'لديك حساب بالفعل؟ تسجيل الدخول' : 'إنشاء نشاط تجاري جديد (سجل الآن)'}
            </button>
            {!isSignup && (
              <button type="button" className="hover:underline text-xs text-gray-400">
                نسيت كلمة المرور؟
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
