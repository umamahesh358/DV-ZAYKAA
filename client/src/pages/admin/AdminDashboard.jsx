import { useQuery } from "@tanstack/react-query"
import { Users, ChefHat, ClipboardList, TrendingUp } from "lucide-react"
import { adminAPI } from "../../api/admin.js"
import { Skeleton } from "../../components/ui/skeleton.jsx"

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["admin-dash"], queryFn: () => adminAPI.getDashboard().then(r => r.data) })

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-32 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>

  const stats = [
    { label: "Total Users", value: data?.stats.totalUsers, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Verified Chefs", value: data?.stats.verifiedChefs, icon: ChefHat, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Total Orders", value: data?.stats.totalOrders, icon: ClipboardList, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Revenue Base", value: `?${data?.stats.totalOrderValue}`, icon: TrendingUp, color: "text-purple-500", bg: "bg-purple-500/10" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Platform Overview</h1>
        <p className="text-gray-400 text-sm">Zaykaa system metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${bg} ${color}`}><Icon className="h-6 w-6" /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{label}</p>
              <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
        <h3 className="font-bold text-gray-900 mb-4">Pending Verifications Alerts</h3>
        {data?.pendingChefs > 0 ? (
          <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-100">
            <strong>{data.pendingChefs}</strong> chef profile(s) are awaiting verification. Please review them in the Approvals tab.
          </div>
        ) : (
          <p className="text-gray-500">No pending approvals. All caught up!</p>
        )}
      </div>
    </div>
  )
}
