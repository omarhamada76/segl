import { moduleRegistry, useModulesStore } from '@/platform/modules'

export default function AppsManager() {
  const {
    installedModules,
    installModule,
    uninstallModule,
  } = useModulesStore()

  return (
    <div className="p-6 space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          إدارة وحدات ERP
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          قم بتثبيت أو تعطيل وحدات النظام حسب احتياجات نشاطك التجاري
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {moduleRegistry.map((module) => {
          const installed = installedModules.includes(module.id)

          return (
            <div
              key={module.id}
              className="rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {module.name}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {module.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="px-2 py-1 rounded-full text-xs bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
                      {module.category}
                    </span>

                    <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                      v{module.version}
                    </span>
                  </div>
                </div>

                <div
                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    installed
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {installed ? 'مفعل' : 'غير مفعل'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (installed) {
                    uninstallModule(module.id)
                    return
                  }

                  installModule(module.id)
                }}
                disabled={module.id === 'core'}
                className={`w-full py-3 rounded-2xl font-semibold transition-all ${
                  installed
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-primary-500 hover:bg-primary-600 text-white'
                } ${module.id === 'core' ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {installed ? 'تعطيل الوحدة' : 'تثبيت الوحدة'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
