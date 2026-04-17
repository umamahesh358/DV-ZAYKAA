import { useQuery } from "@tanstack/react-query"
import { adminAPI } from "../../api/admin.js"
import { Badge } from "../../components/ui/badge.jsx"
import { Skeleton } from "../../components/ui/skeleton.jsx"

export default function AdminOrders() {
  const { data, isLoading } = useQuery({ queryKey: ["admin-orders"], queryFn: () => adminAPI.getOrders({ limit: 100 }).then(r => r.data.orders) })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">All Orders</h1>
        <p className="text-gray-400 text-sm">Monitor platform-wide order status</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-[600px] w-full rounded-3xl" />
      ) : (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Chef / Kitchen</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.map(o => (
                  <tr key={o._id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-mono text-xs text-gray-500">{o._id.slice(-8).toUpperCase()}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{o.customerId.name}</td>
                    <td className="px-6 py-4 text-gray-600">{o.chefId.kitchenName}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">?{o.pricing.total}</td>
                    <td className="px-6 py-4">
                      <Badge variant={o.status === "delivered" ? "success" : o.status === "cancelled" ? "destructive" : "warning"}>{o.status.replace(/_/g, " ")}</Badge>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{new Date(o.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
