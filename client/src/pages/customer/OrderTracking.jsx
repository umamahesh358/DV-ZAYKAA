import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { io } from "socket.io-client"
import { CheckCircle2, Clock, ChefHat, MapPin, Package, ArrowLeft } from "lucide-react"
import { orderAPI } from "../../api/orders.js"
import { Skeleton } from "../../components/ui/skeleton.jsx"

const STATUS_MAP = {
  pending: { label: "Order Placed", desc: "Waiting for chef to accept", icon: Clock, color: "text-amber-500", bg: "bg-amber-100" },
  accepted: { label: "Accepted", desc: "Chef is starting prep", icon: CheckCircle2, color: "text-blue-500", bg: "bg-blue-100" },
  preparing: { label: "Preparing", desc: "Your meal is being cooked", icon: ChefHat, color: "text-orange-500", bg: "bg-orange-100" },
  ready: { label: "Ready", desc: "Packed and waiting for pickup", icon: Package, color: "text-purple-500", bg: "bg-purple-100" },
  out_for_delivery: { label: "On the way", desc: "Delivery partner picked it up", icon: MapPin, color: "text-indigo-500", bg: "bg-indigo-100" },
  delivered: { label: "Delivered", desc: "Enjoy your home-cooked meal!", icon: CheckCircle2, color: "text-green-500", bg: "bg-green-100" },
  cancelled: { label: "Cancelled", desc: "Order was cancelled", icon: Clock, color: "text-red-500", bg: "bg-red-100" },
}

const STATUS_ORDER = ["pending", "accepted", "preparing", "ready", "out_for_delivery", "delivered"]

export default function OrderTracking() {
  const { id } = useParams()
  const { data: initialOrder, isLoading } = useQuery({ queryKey: ["order", id], queryFn: () => orderAPI.getById(id).then(r => r.data.order) })
  const [liveStatus, setLiveStatus] = useState(null)

  useEffect(() => {
    if (!initialOrder) return
    setLiveStatus(initialOrder.status)
    const socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000")
    socket.emit("join-order", id)
    socket.on("status-update", ({ status }) => setLiveStatus(status))
    return () => socket.disconnect()
  }, [id, initialOrder])

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-64 rounded-2xl" /></div>
  if (!initialOrder) return <div className="text-center py-20 text-gray-400">Order not found</div>

  const status = liveStatus || initialOrder.status
  const currentIdx = STATUS_ORDER.indexOf(status)
  const isCancelled = status === "cancelled"

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/customer/orders" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-amber-600 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Orders
        </Link>
        <span className="text-xs text-gray-400 font-mono">ID: {initialOrder._id.slice(-8).toUpperCase()}</span>
      </div>

      {isCancelled ? (
        <div className="bg-red-50 border border-red-100 rounded-3xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4"><Clock className="h-8 w-8" /></div>
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">Order Cancelled</h2>
          <p className="text-gray-500">This order was cancelled and refunded.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-8 border-b border-amber-100 relative overflow-hidden">
            <div className="absolute -right-6 -top-6 text-9xl opacity-10">??</div>
            <div className="relative z-10 flex items-start gap-4">
              {(() => { const Cfg = STATUS_MAP[status]; const Icon = Cfg.icon; return <div className={`w-14 h-14 ${Cfg.bg} ${Cfg.color} rounded-2xl flex flex-shrink-0 items-center justify-center`}><Icon className="h-7 w-7" /></div> })()}
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900">{STATUS_MAP[status].label}</h2>
                <p className="text-amber-700 font-medium">{STATUS_MAP[status].desc}</p>
                <div className="bg-white/60 px-3 py-1 rounded-full text-xs font-semibold text-amber-800 inline-block mt-3 border border-amber-200 backdrop-blur-sm">ETA: {initialOrder.scheduledDeliveryTime}</div>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <div className="relative border-l-2 border-gray-100 ml-4 space-y-8">
              {STATUS_ORDER.map((step, idx) => {
                const Cfg = STATUS_MAP[step]
                const Icon = Cfg.icon
                const isActive = idx === currentIdx
                const isPast = idx < currentIdx
                return (
                  <div key={step} className={`relative flex items-center gap-4 ${isPast || isActive ? "opacity-100" : "opacity-40"}`}>
                    <div className={`absolute -left-[1.35rem] w-10 h-10 rounded-full flex items-center justify-center border-4 border-white ${isActive ? "bg-amber-500 text-white shadow-md animate-pulse" : isPast ? "bg-green-500 text-white" : "bg-gray-100 text-gray-400"}`}>
                      {isPast ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-4 w-4" />}
                    </div>
                    <div className="ml-8">
                      <h4 className={`font-bold ${isActive ? "text-amber-600" : isPast ? "text-gray-900" : "text-gray-400"}`}>{Cfg.label}</h4>
                      <p className="text-xs text-gray-400">{Cfg.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Order Details */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="font-display font-bold text-gray-900 border-b pb-3">Items Ordered</h3>
        <div className="space-y-3">
          {initialOrder.items.map(i => (
            <div key={i._id} className="flex justify-between text-sm">
              <span className="text-gray-700"><span className="text-gray-400 mr-2">{i.qty}x</span>{i.name}</span>
              <span className="font-medium text-gray-900">?{i.price * i.qty}</span>
            </div>
          ))}
        </div>
        <div className="border-t pt-3 flex justify-between font-bold text-gray-900 text-lg">
          <span>Total Paid</span><span>?{initialOrder.pricing.total}</span>
        </div>
      </div>
    </div>
  )
}
