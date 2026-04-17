import { Link, useNavigate } from "react-router-dom"
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react"
import { useCartStore } from "../../store/cartStore.js"
import { Button } from "../../components/ui/button.jsx"

export default function CartPage() {
  const { items, updateQty, removeItem, getTotal } = useCartStore()
  const total = getTotal()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="text-center py-24">
        <ShoppingBag className="h-20 w-20 text-gray-200 mx-auto mb-6" />
        <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-400 mb-8">Add some delicious home-cooked meals!</p>
        <Link to="/customer/menu"><Button variant="saffron" size="lg">Explore Meals</Button></Link>
      </div>
    )
  }

  const delivery = total >= 300 ? 0 : 30
  const gst = Math.round(total * 0.05)
  const grand = total + delivery + gst

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-display font-bold text-gray-900">Your Cart ({items.length} items)</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map(item => (
            <div key={item._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center text-3xl flex-shrink-0 overflow-hidden">
                {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-xl" /> : "??"}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{item.name}</h3>
                <p className="text-sm text-amber-600 font-semibold">?{item.price}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => updateQty(item._id, item.qty - 1)} className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"><Minus className="h-3 w-3" /></button>
                <span className="w-6 text-center font-semibold text-sm">{item.qty}</span>
                <button onClick={() => updateQty(item._id, item.qty + 1)} className="w-7 h-7 rounded-lg bg-amber-100 hover:bg-amber-200 flex items-center justify-center transition-colors text-amber-700"><Plus className="h-3 w-3" /></button>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="font-bold text-gray-900">?{item.price * item.qty}</div>
                <button onClick={() => removeItem(item._id)} className="text-red-400 hover:text-red-600 mt-1"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-fit space-y-4 lg:sticky lg:top-24">
          <h3 className="font-display font-bold text-gray-900">Order Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>?{total}</span></div>
            <div className="flex justify-between text-gray-600"><span>Delivery</span><span>{delivery === 0 ? <span className="text-green-600 font-medium">FREE</span> : `?${delivery}`}</span></div>
            <div className="flex justify-between text-gray-600"><span>GST (5%)</span><span>?{gst}</span></div>
            {total < 300 && <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded-lg">Add ?{300 - total} more for free delivery!</p>}
          </div>
          <div className="border-t pt-3 flex justify-between font-bold text-gray-900 text-lg">
            <span>Total</span><span>?{grand}</span>
          </div>
          <Button onClick={() => navigate("/customer/checkout")} size="lg" variant="saffron" className="w-full gap-2">
            Checkout <ArrowRight className="h-4 w-4" />
          </Button>
          <Link to="/customer/menu" className="block text-center text-sm text-amber-600 hover:underline">Continue Shopping</Link>
        </div>
      </div>
    </div>
  )
}
