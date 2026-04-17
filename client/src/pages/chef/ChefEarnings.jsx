import { useQuery } from "@tanstack/react-query"
import { IndianRupee, HandCoins, ArrowRightLeft } from "lucide-react"
import { chefAPI } from "../../api/chef.js"
import { useAuthStore } from "../../store/authStore.js"
import { Skeleton } from "../../components/ui/skeleton.jsx"

export default function ChefEarnings() {
  const { user } = useAuthStore()
  const { data, isLoading } = useQuery({ queryKey: ["chef-earnings"], queryFn: () => chefAPI.getEarnings().then(r => r.data), enabled: !!user?.isVerified })

  if (!user?.isVerified) return <div className="text-center py-20 text-gray-500">Verification pending.</div>
  
  if (isLoading) return <div className="space-y-4"><Skeleton className="h-32 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Earnings</h1>
        <p className="text-gray-400 text-sm">Track your kitchen's income</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-saffron bg-opacity-10 shadow-sm rounded-3xl p-6 border border-amber-100 text-amber-900">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-white/40 p-2 rounded-xl"><IndianRupee className="h-6 w-6 text-amber-700" /></div>
            <p className="font-medium text-amber-800">Total Earnings</p>
          </div>
          <h2 className="text-4xl font-bold">?{data?.totalEarnings || 0}</h2>
          <p className="text-xs text-amber-700 mt-2 opacity-80">Lifetime revenue</p>
        </div>

        <div className="bg-white shadow-sm rounded-3xl p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-green-100 p-2 rounded-xl"><HandCoins className="h-6 w-6 text-green-600" /></div>
            <p className="font-medium text-gray-600">Pending Settlement</p>
          </div>
          <h2 className="text-4xl font-bold text-gray-900">?{data?.pendingPayouts || 0}</h2>
          <p className="text-xs text-gray-400 mt-2">To be credited next cycle</p>
        </div>

        <div className="bg-white shadow-sm rounded-3xl p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-100 p-2 rounded-xl"><ArrowRightLeft className="h-6 w-6 text-blue-600" /></div>
            <p className="font-medium text-gray-600">Total Orders</p>
          </div>
          <h2 className="text-4xl font-bold text-gray-900">{data?.totalOrders || 0}</h2>
          <p className="text-xs text-gray-400 mt-2">Delivered orders</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
         <h3 className="font-bold text-gray-900 mb-4 border-b border-gray-100 pb-3">Recent Transactions (Delivered Orders)</h3>
         {data?.earningsHistory?.length === 0 ? (
           <p className="text-gray-400 text-sm text-center py-6">No completed orders yet to show earnings.</p>
         ) : (
           <div className="space-y-4">
             {data?.earningsHistory?.map((tx, idx) => (
               <div key={idx} className="flex justify-between items-center py-2 px-4 hover:bg-gray-50 rounded-xl transition-colors">
                 <div>
                   <p className="font-medium text-sm text-gray-900">Order #{tx._id?.slice(-8).toUpperCase()}</p>
                   <p className="text-xs text-gray-400">{new Date(tx.createdAt).toLocaleDateString()}</p>
                 </div>
                 <div className="text-right">
                   <p className="font-bold text-green-600">+?{tx.amount}</p>
                 </div>
               </div>
             ))}
           </div>
         )}
      </div>
    </div>
  )
}
