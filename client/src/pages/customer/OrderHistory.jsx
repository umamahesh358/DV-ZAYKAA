import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { Clock, CheckCircle2, Package, ArrowRight, Star } from "lucide-react"
import { orderAPI } from "../../api/orders.js"
import { Button } from "../../components/ui/button.jsx"
import { Badge } from "../../components/ui/badge.jsx"
import { Skeleton } from "../../components/ui/skeleton.jsx"

export default function OrderHistory() {
  const { data, isLoading } = useQuery({ queryKey: ["my-orders"], queryFn: () => orderAPI.getCustomerOrders().then(r => r.data.orders) })

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">My Orders</h1>
        <p className="text-gray-400 text-sm">Your past home-cooked meals</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>
      ) : data?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
          <div className="text-6xl mb-4">???</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h3>
          <p className="text-gray-400 mb-6">Looks like you haven't ordered any meals.</p>
          <Link to="/customer/menu"><Button variant="saffron">Explore Food</Button></Link>
        </div>
      ) : (
        <div className="space-y-4">
          {data?.map(order => (
            <div key={order._id} className="bg-white border border-gray-100 rounded-3xl shadow-sm p-6 flex flex-col md:flex-row gap-6 hover:shadow-md transition-shadow">
              <div className="flex-1 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">{order.chefId?.kitchenName?.[0] || "C"}</div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{order.chefId?.kitchenName || "Unknown Chef"}</h3>
                      <p className="text-xs text-gray-400 font-mono">#{order._id.slice(-8).toUpperCase()} • {new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge variant={order.status === "delivered" ? "success" : order.status === "cancelled" ? "destructive" : "warning"}>{order.status.replace(/_/g, " ")}</Badge>
                </div>
                
                <div className="text-sm text-gray-600">
                  {order.items.map(i => `${i.qty}x ${i.name}`).join(", ")}
                </div>

                <div className="flex items-center justify-between border-t pt-4">
                  <div className="font-bold text-gray-900">Total: ?{order.pricing.total}</div>
                  <Link to={`/customer/orders/${order._id}`}>
                    <Button variant="outline" size="sm" className="gap-2 text-amber-700 border-amber-200 hover:bg-amber-50">
                      {["delivered", "cancelled"].includes(order.status) ? "View Details" : "Track Order"} <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
