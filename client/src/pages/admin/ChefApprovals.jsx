import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Check, X, ShieldAlert } from "lucide-react"
import { adminAPI } from "../../api/admin.js"
import { Button } from "../../components/ui/button.jsx"
import { Skeleton } from "../../components/ui/skeleton.jsx"
import { useToast } from "../../components/ui/use-toast.js"

export default function ChefApprovals() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ["admin-pending-chefs"], queryFn: () => adminAPI.getPendingChefs().then(r => r.data.chefs) })

  const approveMut = useMutation({
    mutationFn: (id) => adminAPI.approveChef(id),
    onSuccess: () => { queryClient.invalidateQueries(["admin-pending-chefs"]); toast({ title: "Chef verified successfully!", variant: "success" }) }
  })

  const rejectMut = useMutation({
    mutationFn: (id) => adminAPI.rejectChef(id, "Rejected by admin"),
    onSuccess: () => { queryClient.invalidateQueries(["admin-pending-chefs"]); toast({ title: "Chef rejected" }) }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Chef Approvals</h1>
        <p className="text-gray-400 text-sm">Review incoming chef applications</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}</div>
      ) : data?.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm">
          <ShieldAlert className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No pending approvals found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data?.map(chef => (
            <div key={chef._id} className="bg-white border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3"><h3 className="text-lg font-bold text-gray-900">{chef.kitchenName}</h3><span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-xs font-semibold">{chef.region}</span></div>
                <div className="text-sm text-gray-600">
                  <p><strong>Owner:</strong> {chef.userId.name} ({chef.userId.email})</p>
                  <p><strong>Phone:</strong> {chef.userId.phone}</p>
                  <p><strong>Address:</strong> {chef.address}</p>
                  <p><strong>Specialties:</strong> {chef.specialties.join(", ")}</p>
                  <p><strong>FSSAI:</strong> {chef.fssaiNumber || "Not provided"}</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 min-w-[200px]">
                <Button onClick={() => approveMut.mutate(chef._id)} disabled={approveMut.isPending} className="bg-green-600 hover:bg-green-700 text-white gap-2"><Check className="h-4 w-4" /> Approve & Verify</Button>
                <Button onClick={() => window.confirm("Reject this profile?") && rejectMut.mutate(chef._id)} disabled={rejectMut.isPending} variant="destructive" className="gap-2"><X className="h-4 w-4" /> Reject</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
