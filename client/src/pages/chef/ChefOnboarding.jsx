import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { ChefHat, Info, ArrowRight, CheckCircle2 } from "lucide-react"
import { useAuthStore } from "../../store/authStore.js"
import { chefAPI } from "../../api/chef.js"
import { Button } from "../../components/ui/button.jsx"
import { Input } from "../../components/ui/input.jsx"
import { Label } from "../../components/ui/label.jsx"
import { useToast } from "../../components/ui/use-toast.js"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select.jsx"

const REGIONS = ["Maharashtra","Tamil Nadu","Gujarat","Punjab","Kerala","Rajasthan","West Bengal","Karnataka","Uttar Pradesh","Andhra Pradesh"]

export default function ChefOnboarding() {
  const { user, updateUser } = useAuthStore()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ kitchenName: "", region: "", address: "", fssaiNumber: "", specialties: "" })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await chefAPI.submitOnboarding({
        ...form, specialties: form.specialties.split(",").map(s => s.trim()).filter(Boolean)
      })
      updateUser({ ...data.user })
      toast({ title: "Application Under Review", description: "Our team will verify your details soon.", variant: "success" })
      navigate("/chef")
    } catch (err) {
      toast({ title: "Submission failed", description: err.response?.data?.message, variant: "destructive" })
    } finally { setLoading(false) }
  }

  if (user?.isVerified) {
    navigate("/chef")
    return null
  }

  if (user?.chefProfileId) {
    return (
      <div className="max-w-xl mx-auto text-center py-20">
        <div className="w-20 h-20 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle2 className="h-10 w-10" /></div>
        <h2 className="text-3xl font-display font-bold text-gray-900 mb-3">Application Received!</h2>
        <p className="text-gray-500 text-lg mb-8">Our team is reviewing your profile. We'll notify you once verified.</p>
        <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm flex gap-3 text-left">
          <Info className="h-5 w-5 flex-shrink-0" />
          <p>Verification usually takes 24-48 hours. Make sure your phone is reachable for physical kitchen verification.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-10">
        <div className="mx-auto w-16 h-16 bg-gradient-saffron text-white rounded-2xl flex items-center justify-center shadow-lg mb-4"><ChefHat className="h-8 w-8" /></div>
        <h1 className="text-3xl font-display font-bold text-gray-900">Setup your Profile</h1>
        <p className="text-gray-500 mt-2">Become a verified Zaykaa home chef and share your local flavors.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
        <div>
          <Label>Kitchen Name</Label>
          <Input required value={form.kitchenName} onChange={e => setForm({ ...form, kitchenName: e.target.value })} placeholder="e.g. Aunty's Andhra Meals" className="mt-1.5" />
        </div>
        
        <div>
          <Label>Region of Expertise</Label>
          <Select required value={form.region} onValueChange={v => setForm({ ...form, region: v })}>
            <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select region" /></SelectTrigger>
            <SelectContent>
              {REGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Pickup Address</Label>
          <Input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Full address for delivery partners" className="mt-1.5" />
        </div>

        <div>
          <Label>FSSAI Registration Number (Optional but recommended)</Label>
          <Input value={form.fssaiNumber} onChange={e => setForm({ ...form, fssaiNumber: e.target.value })} placeholder="14 digit number" className="mt-1.5" />
        </div>

        <div>
          <Label>Specialties (comma separated)</Label>
          <Input required value={form.specialties} onChange={e => setForm({ ...form, specialties: e.target.value })} placeholder="Biryani, Mutton Curry, Pesarattu" className="mt-1.5" />
        </div>

        <div className="bg-amber-50 rounded-xl p-4 flex gap-3 text-sm text-amber-800">
          <Info className="h-5 w-5 flex-shrink-0" />
          <p>By submitting this form, you agree to our hygiene and quality standards. Our team may call you for a brief video verification of your kitchen.</p>
        </div>

        <Button type="submit" disabled={loading} size="xl" variant="saffron" className="w-full">
          {loading ? "Submitting..." : "Submit Application"} <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </form>
    </div>
  )
}
