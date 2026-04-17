import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { CreditCard, MapPin, Clock, ArrowRight, CheckCircle } from "lucide-react"
import { useCartStore } from "../../store/cartStore.js"
import { useAuthStore } from "../../store/authStore.js"
import { orderAPI } from "../../api/orders.js"
import { Button } from "../../components/ui/button.jsx"
import { Input } from "../../components/ui/input.jsx"
import { Label } from "../../components/ui/label.jsx"
import { useToast } from "../../components/ui/use-toast.js"

export default function CheckoutPage() {
  const { items, getTotal, clearCart, chefId } = useCartStore()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [address, setAddress] = useState(user?.address || "")
  const [deliveryTime, setDeliveryTime] = useState("12:30")
  const [paymentMethod, setPaymentMethod] = useState("razorpay")
  const [notes, setNotes] = useState("")

  const subtotal = getTotal()
  const delivery = subtotal >= 300 ? 0 : 30
  const gst = Math.round(subtotal * 0.05)
  const grand = subtotal + delivery + gst

  const handleOrder = async () => {
    if (!address) { toast({ title: "Please enter delivery address", variant: "destructive" }); return }
    setLoading(true)
    try {
      const orderData = {
        chefId,
        items: items.map(i => ({ menuItemId: i._id, name: i.name, price: i.price, qty: i.qty })),
        deliveryAddress: address,
        scheduledDeliveryTime: deliveryTime,
        specialInstructions: notes,
        paymentMethod,
        pricing: { subtotal, deliveryCharge: delivery, gst, total: grand },
      }

      if (paymentMethod === "razorpay") {
        const { data } = await orderAPI.create(orderData)
        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY || "rzp_test_placeholder",
          amount: grand * 100,
          currency: "INR",
          name: "Zaykaa",
          description: "Home-cooked meal order",
          order_id: data.razorpayOrderId,
          handler: async (response) => {
            clearCart()
            toast({ title: "Order placed! ??", description: "Tracking your meal...", variant: "success" })
            navigate(`/customer/orders/${data.order._id}`)
          },
          prefill: { name: user?.name, email: user?.email, contact: user?.phone },
          theme: { color: "#F59E0B" },
        }
        if (window.Razorpay) {
          const rzp = new window.Razorpay(options)
          rzp.open()
        } else {
          clearCart()
          toast({ title: "Order placed! ?? (COD)", variant: "success" })
          navigate(`/customer/orders/${data.order._id}`)
        }
      } else {
        const { data } = await orderAPI.create({ ...orderData, paymentMethod: "cod" })
        clearCart()
        toast({ title: "Order placed! ??", description: "Pay on delivery.", variant: "success" })
        navigate(`/customer/orders/${data.order._id}`)
      }
    } catch (err) {
      toast({ title: "Order failed", description: err.response?.data?.message, variant: "destructive" })
    } finally { setLoading(false) }
  }

  if (items.length === 0) { navigate("/customer/cart"); return null }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-display font-bold text-gray-900">Checkout</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2 font-semibold text-gray-900 mb-4"><MapPin className="h-5 w-5 text-amber-500" /> Delivery Address</div>
            <div>
              <Label>Full Address</Label>
              <Input value={address} onChange={e => setAddress(e.target.value)} placeholder="Building, Street, City, Pincode" className="mt-1.5" />
            </div>
            <div>
              <Label>Preferred Delivery Time</Label>
              <Input type="time" value={deliveryTime} onChange={e => setDeliveryTime(e.target.value)} className="mt-1.5 w-36" />
            </div>
            <div>
              <Label>Special Instructions (optional)</Label>
              <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Less spicy, no onion..." className="mt-1.5" />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2 font-semibold text-gray-900 mb-4"><CreditCard className="h-5 w-5 text-amber-500" /> Payment Method</div>
            <div className="space-y-3">
              {[{ value: "razorpay", label: "Pay Online (UPI / Card / Net Banking)", icon: "??" }, { value: "cod", label: "Cash on Delivery", icon: "??" }].map(opt => (
                <label key={opt.value} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === opt.value ? "border-amber-500 bg-amber-50" : "border-gray-200"}`}>
                  <input type="radio" name="payment" value={opt.value} checked={paymentMethod === opt.value} onChange={() => setPaymentMethod(opt.value)} className="accent-amber-500" />
                  <span className="text-xl">{opt.icon}</span>
                  <span className="font-medium text-sm text-gray-800">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-fit space-y-4 lg:sticky lg:top-24">
          <h3 className="font-display font-bold text-gray-900">Order ({items.length} items)</h3>
          <div className="space-y-2 max-h-36 overflow-y-auto">
            {items.map(i => (
              <div key={i._id} className="flex justify-between text-sm text-gray-600">
                <span className="truncate flex-1">{i.name} x{i.qty}</span>
                <span className="ml-2 font-medium">?{i.price * i.qty}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>?{subtotal}</span></div>
            <div className="flex justify-between text-gray-600"><span>Delivery</span><span>{delivery === 0 ? <span className="text-green-600">FREE</span> : `?${delivery}`}</span></div>
            <div className="flex justify-between text-gray-600"><span>GST</span><span>?{gst}</span></div>
          </div>
          <div className="border-t pt-3 flex justify-between font-bold text-lg text-gray-900"><span>Total</span><span>?{grand}</span></div>
          <Button onClick={handleOrder} disabled={loading} size="lg" variant="saffron" className="w-full gap-2">
            {loading ? "Placing..." : `Pay ?${grand}`} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
