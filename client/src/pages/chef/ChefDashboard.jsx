import { useQuery } from "@tanstack/react-query"
import { Link, useNavigate } from "react-router-dom"
import { IndianRupee, ClipboardList, Star, TrendingUp, AlertTriangle } from "lucide-react"
import { chefAPI } from "../../api/chef.js"
import { useAuthStore } from "../../store/authStore.js"
import { Skeleton } from "../../components/ui/skeleton.jsx"
import { Button } from "../../components/ui/button.jsx"

export default function ChefDashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  
  if (!user?.isVerified) {
    if (!user?.chefProfileId) navigate("/chef/onboarding")
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-800 flex items-start gap-4">
        <AlertTriangle className="h-6 w-6 flex-shrink-0 mt-1" />
        <div>
          <h3 className="text-lg font-bold">Profile Pending Verification</h3>
          <p className="opacity-90">You cannot manage menu or receive orders until your profile is verified. Our team is reviewing it.</p>
        </div>
      </div>
    )
  }

  const { data, isLoading } = useQuery({ queryKey: ["chef-dashboard"], queryFn: () => chefAPI.getDashboard().then(r => r.data) })

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-32 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>

  const stats = [
    { label: "Today's Revenue", value: `?${data?.stats.todayRevenue}`, icon: IndianRupee, color: "text-green-600", bg: "bg-green-100" },
    { label: "Active Orders", value: data?.stats.activeOrders, icon: ClipboardList, color: "text-amber-600", bg: "bg-amber-100" },
    { label: "Total Orders", value: data?.stats.totalOrders, icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Rating", value: `${data?.profile.rating || 0}?`, icon: Star, color: "text-purple-600", bg: "bg-purple-100", append: `(${data?.profile.totalReviews || 0})` },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Welcome, {data?.profile.kitchenName || user?.name}!</h1>
          <p className="text-gray-400 text-sm">Here's what's happening today.</p>
        </div>
        <Link to="/chef/menu"><Button variant="saffron">+ Add New Meal</Button></Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg, append }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${bg} ${color}`}><Icon className="h-6 w-6" /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{label}</p>
              <h3 className="text-2xl font-bold text-gray-900">{value} <span className="text-xs text-gray-400 font-normal">{append}</span></h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-900">Recent Orders</h3>
            <Link to="/chef/orders" className="text-sm text-amber-600 hover:underline">View all</Link>
          </div>
          {data?.recentOrders.length === 0 ? (
            <p className="text-gray-400 text-center py-10">No recent orders.</p>
          ) : (
             <div className="space-y-3">
               {data?.recentOrders.map(o => (
                 <div key={o._id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl transition-colors">
                   <div>
                     <p className="font-medium text-sm text-gray-900">#{o._id.slice(-6).toUpperCase()}</p>
                     <p className="text-xs text-gray-500">{o.items.map(i => `${i.qty}x ${i.name}`).join(", ")}</p>
                   </div>
                   <div className="text-right">
                     <p className="font-bold text-sm text-gray-900">?{o.pricing.total}</p>
                     <p className="text-xs text-amber-600 font-medium">{o.status.replace(/_/g, " ")}</p>
                   </div>
                 </div>
               ))}
             </div>
          )}
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-orange-100 border border-amber-200 rounded-3xl p-6 shadow-sm">
          <h3 className="font-bold text-amber-900 mb-2">Tips for success ??</h3>
          <ul className="space-y-3 text-sm text-amber-800">
            <li className="flex gap-2"><span>?</span> Always accept orders quickly so customers aren't waiting.</li>
            <li className="flex gap-2"><span>?</span> Update order status to "Ready" right as you pack it.</li>
            <li className="flex gap-2"><span>?</span> Use the "Weekly Special" tag to boost your best dish!</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
