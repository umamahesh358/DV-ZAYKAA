import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus, Edit, Trash2, Image as ImageIcon } from "lucide-react"
import { menuAPI } from "../../api/menu.js"
import { useAuthStore } from "../../store/authStore.js"
import { Button } from "../../components/ui/button.jsx"
import { Badge } from "../../components/ui/badge.jsx"
import { Skeleton } from "../../components/ui/skeleton.jsx"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog.jsx"
import { Input } from "../../components/ui/input.jsx"
import { Label } from "../../components/ui/label.jsx"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select.jsx"
import { useToast } from "../../components/ui/use-toast.js"

export default function ChefMenuManager() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  
  const initForm = { name: "", description: "", price: "", category: "Lunch", isVeg: "true", isSpecial: "false", image: "" }
  const [form, setForm] = useState(initForm)

  const { data: menu, isLoading } = useQuery({ queryKey: ["my-menu"], queryFn: () => menuAPI.getChefMenu().then(r => r.data.items), enabled: !!user?.isVerified })

  const mutation = useMutation({
    mutationFn: (data) => editId ? menuAPI.update(editId, data) : menuAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(["my-menu"])
      toast({ title: editId ? "Updated!" : "Added!", variant: "success" })
      setOpen(false)
      setEditId(null)
      setForm(initForm)
    },
    onError: (err) => toast({ title: "Error", description: err.response?.data?.message, variant: "destructive" })
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => menuAPI.toggleAvailability(id),
    onSuccess: () => { queryClient.invalidateQueries(["my-menu"]); toast({ title: "Availability updated!" }) }
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => menuAPI.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(["my-menu"]); toast({ title: "Item deleted" }) }
  })

  const handleEdit = (item) => {
    setEditId(item._id)
    setForm({ name: item.name, description: item.description, price: item.price, category: item.category, isVeg: item.isVeg ? "true" : "false", isSpecial: item.isSpecial ? "true" : "false", image: item.image || "" })
    setOpen(true)
  }

  const handleOpenNew = () => {
    setEditId(null)
    setForm(initForm)
    setOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate({ ...form, isVeg: form.isVeg === "true", isSpecial: form.isSpecial === "true", price: Number(form.price) })
  }

  if (!user?.isVerified) return <div className="text-center py-20 text-gray-500">Please complete verification first.</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Manage Menu</h1>
          <p className="text-gray-400 text-sm">Add or update your offerings</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button onClick={handleOpenNew} variant="saffron" className="gap-2"><Plus className="h-4 w-4" /> Add Item</Button></DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editId ? "Edit Item" : "New Menu Item"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><Label>Name</Label><Input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Chicken Biryani" /></div>
              <div><Label>Description</Label><Input required value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Short description" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Price (?)</Label><Input required type="number" min="1" value={form.price} onChange={e => setForm({...form, price: e.target.value})} /></div>
                <div>
                  <Label>Type</Label>
                  <Select value={form.isVeg} onValueChange={v => setForm({...form, isVeg: v})}>
                    <SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="true">Veg</SelectItem><SelectItem value="false">Non-Veg</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm({...form, category: v})}>
                    <SelectTrigger><SelectValue/></SelectTrigger><SelectContent>
                      {["Breakfast","Lunch","Dinner","Snacks","Sweets","Thali"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Weekly Special?</Label>
                  <Select value={form.isSpecial} onValueChange={v => setForm({...form, isSpecial: v})}>
                    <SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="true">Yes</SelectItem><SelectItem value="false">No</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Image URL (Optional)</Label><Input value={form.image} onChange={e => setForm({...form, image: e.target.value})} placeholder="https://..." /></div>
              <Button type="submit" disabled={mutation.isPending} variant="saffron" className="w-full">{mutation.isPending ? "Saving..." : "Save Item"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : menu?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <p className="text-gray-400">Your menu is empty. Start adding some delicious items!</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-4">
          {menu?.map(item => (
            <div key={item._id} className={`bg-white border rounded-2xl p-4 flex gap-4 ${!item.isAvailable ? "opacity-60 grayscale" : "border-gray-100 shadow-sm"}`}>
              <div className="w-20 h-20 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden text-2xl flex items-center justify-center">
                {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : "??"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-gray-900 truncate pr-2">{item.name}</h3>
                  <div className="flex gap-2">
                    <button onClick={() => toggleMutation.mutate(item._id)} className="text-xs px-2 py-1 bg-gray-100 rounded-md hover:bg-gray-200">
                      {item.isAvailable ? "Hide" : "Show"}
                    </button>
                    <button onClick={() => handleEdit(item)} className="text-blue-500 hover:bg-blue-50 p-1 rounded"><Edit className="h-4 w-4" /></button>
                    <button onClick={() => window.confirm("Delete item?") && deleteMutation.mutate(item._id)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <p className="text-xs text-gray-400 truncate mt-0.5">{item.description}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="font-bold text-gray-900">?{item.price}</span>
                  <Badge variant={item.isVeg ? "veg" : "nonveg"}>{item.isVeg ? "Veg" : "Non-Veg"}</Badge>
                  {item.isSpecial && <Badge variant="special">Special</Badge>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
