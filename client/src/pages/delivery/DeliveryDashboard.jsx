import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Package, MapPin, CheckCircle } from "lucide-react"
import api from "../../api/axios.js"
import { useAuthStore } from "../../store/authStore.js"
import { Button } from "../../components/ui/button.jsx"
import { Badge } from "../../components/ui/badge.jsx"
import { Skeleton } from "../../components/ui/skeleton.jsx"
import { useToast } from "../../components/ui/use-toast.js"
import { useNavigate } from "react-router-dom"

export default function DeliveryDashboard() {
  const { user, logout } = useAuthStore()
  const { toast } = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Simplified basic flow for demo
  const { data, isLoading } = useQuery({ 
    queryKey: ["delivery-assignments"], 
    queryFn: () => api.get("/delivery/assigned").then(r => r.data.deliveries) 
  })

  const updateStatus = useMutation({
    mutationFn: ({ id, dropStatus }) => api.patch(`/delivery/${id}/status`, { dropStatus }),
    onSuccess: () => { queryClient.invalidateQueries(["delivery-assignments"]); toast({ title: "Status updated!", variant: "success" }) }
  })

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-indigo-600 text-white p-4 flex justify-between items-center sticky top-0 z-10 shadow-md">
        <div>
          <h1 className="font-bold text-lg flex items-center gap-2"><Package className="h-5 w-5" /> Zaykaa Partner</h1>
          <p className="text-xs text-indigo-200">{user?.name}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { logout(); navigate("/") }} className="text-white hover:bg-indigo-700">Logout</Button>
      </header>

      <main className="flex-1 p-4 space-y-4 max-w-lg mx-auto w-full">
        {isLoading ? (
          <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}</div>
        ) : data?.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-indigo-100 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="h-10 w-10" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg">No active deliveries</h3>
            <p className="text-gray-500 text-sm">Relax! We'll assign you orders soon.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {data?.map(delivery => (
              <div key={delivery._id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <Badge variant={delivery.dropStatus === "delivered" ? "success" : "warning"}>{delivery.dropStatus.toUpperCase()}</Badge>
                  <span className="text-xs font-mono text-gray-400">#{delivery.orderId?._id?.slice(-6).toUpperCase()}</span>
                </div>

                <div className="space-y-4 text-sm relative before:absolute before:left-[11px] before:top-4 before:bottom-4 before:w-0.5 before:bg-gray-200 pl-3">
                  <div className="relative">
                    <div className="absolute -left-[14px] top-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-4 ring-white"></div>
                    <div className="font-bold text-gray-900 flex items-center gap-1">Pickup <MapPin className="h-3 w-3 text-amber-500" /></div>
                    <p className="font-medium text-gray-700 mt-1">{delivery.orderId?.chefId?.kitchenName}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{delivery.orderId?.chefId?.address}</p>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-[14px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-white"></div>
                    <div className="font-bold text-gray-900 flex items-center gap-1">Drop <MapPin className="h-3 w-3 text-indigo-500" /></div>
                    <p className="font-medium text-gray-700 mt-1">{delivery.orderId?.customerId?.name}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{delivery.orderId?.customerId?.phone}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{delivery.orderId?.customerId?.address}</p>
                  </div>
                </div>

                {delivery.dropStatus !== "delivered" && (
                  <Button 
                    onClick={() => updateStatus.mutate({ id: delivery._id, dropStatus: "delivered" })}
                    disabled={updateStatus.isPending}
                    className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" /> Mark as Delivered
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
