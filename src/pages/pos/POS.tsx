import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  User,
  Warehouse as WarehouseIcon,
  CreditCard,
  Percent,
  CheckCircle,
  QrCode,
  ArrowLeft,
  Loader2,
} from 'lucide-react'
import { getWarehouses } from '@/api/warehouses'
import { getClients } from '@/api/clients'
import { getProductsWithStockInWarehouse } from '@/api/products'
import { getCategoryOptions } from '@/api/categories'
import { createInvoice, CreateInvoiceBody } from '@/api/invoices'
import { formatCurrency } from '@/lib/utils'

interface CartItem {
  product_id: number
  product_name: string
  quantity: number
  unit_price: number
  max_stock: number
  discount: number // Individual item discount
}

export default function POS() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // State Management
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | ''>('')
  const [selectedClientId, setSelectedClientId] = useState<number | ''>('')
  const [walkInName, setWalkInName] = useState('عميل نقدي')
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartDiscount, setCartDiscount] = useState<number>(0)
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'deferred'>('cash')
  const [paidAmount, setPaidAmount] = useState<string>('')
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [createdInvoiceId, setCreatedInvoiceId] = useState<string | null>(null)
  
  // Barcode entry simulation state
  const [barcodeInput, setBarcodeInput] = useState('')
  const barcodeInputRef = useRef<HTMLInputElement>(null)

  // Fetching Data
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: getWarehouses,
  })

  const { data: clientsPayload } = useQuery({
    queryKey: ['clients'],
    queryFn: () => getClients({ limit: 1000 }),
  })
  const clients = clientsPayload?.data ?? []

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategoryOptions,
  })

  // Set default warehouse when loaded
  useEffect(() => {
    if (warehouses.length > 0 && !selectedWarehouseId) {
      setSelectedWarehouseId(warehouses[0].id)
    }
  }, [warehouses, selectedWarehouseId])

  // Fetch products scoped to selected warehouse
  const { data: productsWithStock = [], isLoading: isLoadingProducts } = useQuery({
    queryKey: ['productsWithStock', selectedWarehouseId],
    queryFn: () =>
      selectedWarehouseId
        ? getProductsWithStockInWarehouse(Number(selectedWarehouseId))
        : Promise.resolve([]),
    enabled: !!selectedWarehouseId,
  })

  // Checkout Mutation
  const checkoutMutation = useMutation({
    mutationFn: (body: CreateInvoiceBody) => createInvoice(body),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['productsWithStock'] })
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      setCreatedInvoiceId(String(data.id))
      setShowSuccessModal(true)
    },
  })

  // Cart Actions
  const addToCart = (product: any, maxStock: number) => {
    if (maxStock <= 0) return // Cannot add if out of stock

    setCart((prev) => {
      const existing = prev.find((item) => item.product_id === product.id)
      if (existing) {
        if (existing.quantity >= maxStock) return prev
        return prev.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [
        ...prev,
        {
          product_id: product.id,
          product_name: product.name,
          quantity: 1,
          unit_price: product.selling_price,
          max_stock: maxStock,
          discount: 0,
        },
      ]
    })
  }

  const updateQty = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product_id === productId) {
            const nextQty = item.quantity + delta
            if (nextQty > item.max_stock) return item
            return { ...item, quantity: nextQty }
          }
          return item
        })
        .filter((item) => item.quantity > 0)
    )
  }

  const updateItemDiscount = (productId: number, discountValue: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product_id === productId
          ? { ...item, discount: Math.max(0, discountValue) }
          : item
      )
    )
  }

  const removeItem = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product_id !== productId))
  }

  // Handle Barcode Scan Emulation
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!barcodeInput.trim()) return

    // Find product matching barcode in current warehouse list
    const foundItem = productsWithStock.find(
      (p) => p.product.barcode === barcodeInput.trim()
    )

    if (foundItem) {
      addToCart(foundItem.product, foundItem.stock)
      setBarcodeInput('')
    } else {
      alert('المنتج غير موجود أو غير متوفر في هذا المستودع')
    }
  }

  // Calculations
  const subtotal = cart.reduce(
    (sum, item) => sum + item.quantity * item.unit_price - item.discount,
    0
  )
  const total = Math.max(0, subtotal - cartDiscount)

  // Auto-fill paid amount when payment method changes or total changes
  useEffect(() => {
    if (paymentMethod === 'cash') {
      setPaidAmount(String(total))
    } else {
      setPaidAmount('0')
    }
  }, [total, paymentMethod])

  const handleCheckout = () => {
    if (!selectedWarehouseId || cart.length === 0) return

    const selectedClient = clients.find((c) => c.id === Number(selectedClientId))
    const customerName = selectedClient ? selectedClient.name : walkInName.trim()

    const body: CreateInvoiceBody = {
      warehouse_id: Number(selectedWarehouseId),
      client_id: selectedClientId ? Number(selectedClientId) : undefined,
      customer_name: customerName || 'عميل نقدي',
      payment_method: paymentMethod,
      paid_amount: Number(paidAmount) || 0,
      register_deferred: paymentMethod === 'deferred' && Number(paidAmount) < total,
      discount_amount: cartDiscount,
      items: cart.map((item) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.quantity * item.unit_price - item.discount,
      })),
    }

    checkoutMutation.mutate(body)
  }

  const handleReset = () => {
    setCart([])
    setCartDiscount(0)
    setPaymentMethod('cash')
    setPaidAmount('')
    setSelectedClientId('')
    setWalkInName('عميل نقدي')
    setCreatedInvoiceId(null)
    setShowSuccessModal(false)
  }

  // Filter Products
  const filteredProducts = productsWithStock.filter((p) => {
    const matchesSearch =
      p.product.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.product.barcode && p.product.barcode.includes(search))
    const matchesCategory =
      selectedCategory === 'all' || p.product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-7rem)] gap-5 overflow-hidden" dir="rtl">
      
      {/* Right Section: Catalog and Catalog Header (Flex-1) */}
      <div className="flex-1 flex flex-col space-y-4 overflow-hidden">
        {/* Catalog Settings Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white dark:bg-gray-900 p-4 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
          {/* Warehouse Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
              المستودع النشط
            </label>
            <div className="relative">
              <select
                value={selectedWarehouseId}
                onChange={(e) => {
                  setSelectedWarehouseId(Number(e.target.value))
                  setCart([]) // Clear cart when switching warehouses
                }}
                className="w-full pl-3 pr-9 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold outline-none focus:border-primary-500 cursor-pointer"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name_ar}
                  </option>
                ))}
              </select>
              <WarehouseIcon className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
            </div>
          </div>

          {/* Client Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
              العميل
            </label>
            <div className="relative">
              <select
                value={selectedClientId}
                onChange={(e) => {
                  const val = e.target.value
                  setSelectedClientId(val ? Number(val) : '')
                  if (val) {
                    setPaymentMethod('deferred') // Default to deferred for registered clients
                  } else {
                    setPaymentMethod('cash')
                  }
                }}
                className="w-full pl-3 pr-9 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold outline-none focus:border-primary-500 cursor-pointer"
              >
                <option value="">-- عميل نقدي (غير مسجل) --</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <User className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
            </div>
          </div>

          {/* Walk-in Client Name Input */}
          {!selectedClientId && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                اسم العميل النقدي
              </label>
              <input
                type="text"
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                placeholder="مثال: محمد أحمد"
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium outline-none focus:border-primary-500"
              />
            </div>
          )}
        </div>

        {/* Search, Filter, and Scan Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 bg-white dark:bg-gray-900 p-3 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          {/* Text Search */}
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-850 px-3 py-2 rounded-xl flex-1 w-full">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="ابحث باسم المنتج أو الباركود..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-0 outline-none text-sm w-full placeholder-gray-400"
            />
          </div>

          {/* Barcode scanner emulator */}
          <form onSubmit={handleBarcodeSubmit} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-850 px-3 py-2 rounded-xl w-full sm:w-auto">
            <QrCode className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              ref={barcodeInputRef}
              placeholder="امسح باركود..."
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              className="bg-transparent border-0 outline-none text-sm w-36 placeholder-gray-400"
            />
            <button type="submit" className="hidden" />
          </form>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin select-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50'
            }`}
          >
            الكل
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Catalog Products Grid */}
        <div className="flex-1 overflow-y-auto pr-1">
          {isLoadingProducts ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary-600" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20 text-gray-400 dark:text-gray-500">
              لا توجد منتجات مطابقة للبحث أو متوفرة في المستودع
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map(({ product, stock }) => {
                const inCartItem = cart.find((item) => item.product_id === product.id)
                const inCartQty = inCartItem?.quantity ?? 0
                const availableStock = stock - inCartQty

                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => addToCart(product, stock)}
                    disabled={availableStock <= 0}
                    className={`text-right flex flex-col p-4 rounded-3xl border bg-white dark:bg-gray-900 transition-all text-sm group relative ${
                      availableStock <= 0
                        ? 'border-gray-100 dark:border-gray-850 opacity-60 cursor-not-allowed'
                        : 'border-gray-200/70 dark:border-gray-800/70 hover:border-primary-500 hover:shadow-md active:scale-95'
                    }`}
                  >
                    {/* Stock badge */}
                    <span
                      className={`absolute left-3 top-3 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        stock <= 0
                          ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300'
                          : stock <= 5
                          ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      }`}
                    >
                      متاح: {availableStock}
                    </span>

                    {/* Product Initials/Image placeholder */}
                    <div className="w-full aspect-square rounded-2xl bg-gray-50 dark:bg-gray-850 mb-3 flex items-center justify-center text-gray-400 group-hover:text-primary-500 transition-colors">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full h-full object-cover rounded-2xl"
                        />
                      ) : (
                        <ShoppingCart className="w-8 h-8 opacity-40" />
                      )}
                    </div>

                    <div className="font-bold text-gray-900 dark:text-white line-clamp-1">
                      {product.name}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">{product.company || 'شركة عامة'}</div>

                    <div className="mt-2 flex items-center justify-between w-full">
                      <span className="font-extrabold text-primary-600 dark:text-primary-400">
                        {product.selling_price} ج.م
                      </span>
                      {inCartQty > 0 && (
                        <span className="bg-primary-100 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">
                          {inCartQty}
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Left Section: Cart Sidebar (Width: 96) */}
      <div className="w-full lg:w-96 flex flex-col bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-lg overflow-hidden">
        
        {/* Cart Header */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary-500" />
            <h2 className="font-bold text-gray-900 dark:text-white">سلة المبيعات</h2>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300">
            {cart.reduce((sum, item) => sum + item.quantity, 0)} قطعة
          </span>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 py-20">
              <ShoppingCart className="w-12 h-12 opacity-20 mb-2" />
              <div className="text-xs font-medium">سلة التسوق فارغة</div>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product_id}
                className="flex flex-col p-3 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-gray-50/50 dark:bg-gray-950/20"
              >
                <div className="flex items-start justify-between">
                  <div className="font-bold text-xs text-gray-900 dark:text-white line-clamp-1 w-2/3">
                    {item.product_name}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.product_id)}
                    className="text-red-500 hover:text-red-700 p-0.5"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateQty(item.product_id, -1)}
                      className="p-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 hover:bg-gray-50 active:scale-95"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 text-sm font-bold w-6 text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.product_id, 1)}
                      className="p-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 hover:bg-gray-50 active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="font-bold text-gray-900 dark:text-gray-200 text-xs">
                    {((item.quantity * item.unit_price) - item.discount).toLocaleString('ar-EG')} ج.م
                  </span>
                </div>

                {/* Individual item discount controls */}
                <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <span className="text-[10px] text-gray-400">خصم القطعة (ج.م):</span>
                  <input
                    type="number"
                    min={0}
                    value={item.discount || ''}
                    onChange={(e) => updateItemDiscount(item.product_id, Number(e.target.value))}
                    placeholder="0"
                    className="w-16 px-1.5 py-0.5 text-center text-xs bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md outline-none"
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pricing Summary and Checkout Controls */}
        <div className="p-4 bg-gray-50 dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 space-y-4">
          <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-400">
            <div className="flex justify-between">
              <span>المجموع الفرعي:</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {subtotal.toLocaleString('ar-EG')} ج.م
              </span>
            </div>
            
            {/* Cart Global Discount Input */}
            <div className="flex justify-between items-center py-1">
              <span className="flex items-center gap-1">
                <Percent className="w-3.5 h-3.5 text-gray-400" />
                خصم إضافي للفاتورة:
              </span>
              <input
                type="number"
                min={0}
                value={cartDiscount || ''}
                onChange={(e) => setCartDiscount(Number(e.target.value) || 0)}
                placeholder="0"
                className="w-20 px-2 py-1 text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none text-xs font-semibold text-red-500"
              />
            </div>

            <div className="flex justify-between border-t border-gray-200 dark:border-gray-800 pt-2 text-sm font-bold text-gray-900 dark:text-white">
              <span>الإجمالي النهائي:</span>
              <span className="text-lg text-primary-600 dark:text-primary-400">
                {total.toLocaleString('ar-EG')} ج.م
              </span>
            </div>
          </div>

          {/* Payment Method Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-200/50 dark:bg-gray-850 rounded-2xl">
            <button
              type="button"
              onClick={() => setPaymentMethod('cash')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
                paymentMethod === 'cash'
                  ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <CreditCard className="w-4 h-4 text-emerald-500" />
              <span>دفع كاش</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!selectedClientId) {
                  alert('الدفع الآجل يتطلب اختيار عميل مسجل أولاً!')
                  return
                }
                setPaymentMethod('deferred')
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
                paymentMethod === 'deferred'
                  ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <Percent className="w-4 h-4 text-yellow-500" />
              <span>دفع آجل</span>
            </button>
          </div>

          {/* Paid Amount controls (only if deferred/deferred partial payment is allowed) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400">
              المبلغ المدفوع حالياً
            </label>
            <input
              type="number"
              min={0}
              max={total}
              value={paidAmount}
              onChange={(e) => setPaidAmount(e.target.value)}
              placeholder="أدخل المبلغ المدفوع"
              className="w-full px-3 py-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold outline-none focus:border-primary-500"
            />
          </div>

          {/* Checkout Button */}
          <button
            type="button"
            onClick={handleCheckout}
            disabled={cart.length === 0 || checkoutMutation.isPending}
            className="w-full py-3.5 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-bold transition-all shadow-md shadow-primary-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 flex items-center justify-center gap-2"
          >
            {checkoutMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>جاري إتمام البيع...</span>
              </>
            ) : (
              <span>إتمام عملية البيع (شراء)</span>
            )}
          </button>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && createdInvoiceId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl text-center animate-in zoom-in-95 duration-200">
            <div className="flex justify-center mb-4 text-emerald-500">
              <CheckCircle className="w-16 h-16 animate-bounce" />
            </div>

            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              تم إتمام عملية البيع بنجاح!
            </h3>
            
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              رقم الفاتورة المسجل هو: <span className="font-mono font-bold text-gray-900 dark:text-white">#{createdInvoiceId}</span>
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setShowSuccessModal(false)
                  navigate(`/invoices/${createdInvoiceId}`)
                }}
                className="w-full py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white dark:bg-gray-800 dark:hover:bg-gray-700 font-bold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <span>عرض الفاتورة / طباعة الإيصال</span>
              </button>
              
              <button
                type="button"
                onClick={handleReset}
                className="w-full py-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-sm transition-colors"
              >
                بدء عملية بيع جديدة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
