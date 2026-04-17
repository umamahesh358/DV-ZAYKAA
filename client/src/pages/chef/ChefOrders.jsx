import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { io } from "socket.io-client"
import { Check, Clock, Package, CheckCircle2 } from "lucide-react"
import { orderAPI } from "../../api/orders.js"
import { useAuthStore } from "../../store/authStore.js"
import { Button } from "../../components/ui/button.jsx"
import { Badge } from "../../components/ui/badge.jsx"
import { Skeleton } from "../../components/ui/skeleton.jsx"
import { useToast } from "../../components/ui/use-toast.js"

const NEXT_STATUS = {
  pending: { next: "accepted", label: "Accept Order", icon: Check },
  accepted: { next: "preparing", label: "Start Prep", icon: Clock },
  preparing: { next: "ready", label: "Mark Ready", icon: Package },
}

export default function ChefOrders() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState("active")

  const { data: orders, isLoading } = useQuery({ queryKey: ["chef-orders"], queryFn: () => orderAPI.getChefOrders().then(r => r.data.orders), enabled: !!user?.isVerified })

  useEffect(() => {
    if (!user?.chefProfileId) return
    const socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000")
    socket.emit("join-chef", user.chefProfileId)
    socket.on("new-order", () => {
      toast({ title: "New Order! ???", variant: "success" })
      queryClient.invalidateQueries(["chef-orders"])
    })
    return () => socket.disconnect()
  }, [user, queryClient, toast])

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => orderAPI.updateStatus(id, status),
    onSuccess: () => { queryClient.invalidateQueries(["chef-orders"]); toast({ title: "Order status updated" }) }
  })

  if (!user?.isVerified) return <div className="text-center py-20 text-gray-500">Verification pending.</div>

  const filteredOrders = orders?.filter(o => 
    filter === "active" ? !["delivered", "cancelled"].includes(o.status) : 
    filter === "past" ? ["delivered", "cancelled"].includes(o.status) : true
  )

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Manage Orders</h1>
          <p className="text-gray-400 text-sm">Keep your customers updated</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button onClick={() => setFilter("active")} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === "active" ? "bg-white shadow-sm text-amber-700" : "text-gray-500 hover:text-gray-700"}`}>Active</button>
          <button onClick={() => setFilter("past")} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === "past" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>Past</button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}</div>
      ) : filteredOrders?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <div className="text-4xl mb-4">???</div>
          <p className="text-gray-500 font-medium tracking-tight">No {filter} orders right now.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders?.map(order => (
            <div key={order._id} className="bg-white border rounded-3xl p-6 shadow-sm flex flex-col md:flex-row gap-6 border-gray-100">
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-gray-900">Order #{order._id.slice(-6).toUpperCase()}</h3>
                  <Badge variant={order.status === "pending" ? "destructive" : order.status === "delivered" ? "success" : "warning"}>{order.status.replace(/_/g, " ")}</Badge>
                </div>
                
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 text-sm">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between py-1">
                      <span className="text-gray-700"><span className="font-semibold text-amber-700">{item.qty}x</span> {item.name}</span>
                      <span className="text-gray-900 font-medium">?{item.price * item.qty}</span>
                    </div>
                  ))}
                  {order.specialInstructions && (
                    <div className="mt-2 pt-2 border-t border-amber-100 text-amber-800 text-xs font-medium">
                      ?? Note: {order.specialInstructions}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col justify-between w-full md:w-48 bg-amber-50 rounded-2xl p-4 border border-amber-100">
                <div>
                  <p className="text-xs text-amber-800">Total Bill</p>
                  <p className="text-2xl font-bold text-amber-900 mb-1">?{order.pricing.total}</p>
                  <p className="text-xs text-amber-700 font-medium mt-2">To: {order.customerId?.name || "Customer"}</p>
                  <p className="text-xs text-amber-600 truncate mt-0.5">{order.deliveryAddress}</p>
                  <p className="text-xs text-amber-800 font-semibold mt-2">Time: {order.scheduledDeliveryTime}</p>
                </div>
                
                {NEXT_STATUS[order.status] && (
                  <Button 
                    onClick={() => statusMutation.mutate({ id: order._id, status: NEXT_STATUS[order.status].next })}
                    disabled={statusMutation.isPending}
                    variant="saffron" 
                    size="sm" 
                    className="w-full mt-4 gap-2"
                  >
                    {(() => { const Icon = NEXT_STATUS[order.status].icon; return <Icon className="h-4 w-4" /> })()}
                    {NEXT_STATUS[order.status].label}
                  </Button>
                )}
                {["ready", "out_for_delivery"].includes(order.status) && (
                  <div className="mt-4 text-center text-xs text-gray-500 font-medium">Waiting for delivery partner</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
