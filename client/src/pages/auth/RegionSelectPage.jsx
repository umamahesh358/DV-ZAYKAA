import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, MapPin } from "lucide-react"
import { Button } from "../../components/ui/button.jsx"
import { authAPI } from "../../api/auth.js"
import { useAuthStore } from "../../store/authStore.js"
import { useToast } from "../../components/ui/use-toast.js"

const STATES = [
  { name: "Maharashtra", emoji: "??", foods: "Misal Pav, Puran Poli" },
  { name: "Tamil Nadu", emoji: "??", foods: "Sambar Rice, Chettinad" },
  { name: "Gujarat", emoji: "??", foods: "Dhokla, Thepla" },
  { name: "Punjab", emoji: "??", foods: "Dal Makhani, Sarson Saag" },
  { name: "Kerala", emoji: "??", foods: "Appam, Fish Curry" },
  { name: "Rajasthan", emoji: "??", foods: "Dal Baati, Gatte" },
  { name: "West Bengal", emoji: "??", foods: "Macher Jhol, Mishti Doi" },
  { name: "Karnataka", emoji: "??", foods: "Bisi Bele Bath, Idli" },
  { name: "Uttar Pradesh", emoji: "??", foods: "Dum Biryani, Kachori" },
  { name: "Andhra Pradesh", emoji: "??", foods: "Pesarattu, Gongura" },
  { name: "Odisha", emoji: "??", foods: "Dalma, Pakhala" },
  { name: "Himachal Pradesh", emoji: "??", foods: "Chha Gosht, Siddu" },
]

export default function RegionSelectPage() {
  const [selected, setSelected] = useState("")
  const [loading, setLoading] = useState(false)
  const { updateUser, user } = useAuthStore()
  const navigate = useNavigate()
  const { toast } = useToast()

  const handleContinue = async () => {
    if (!selected) return
    setLoading(true)
    try {
      await authAPI.updateRegion(selected)
      updateUser({ region: selected })
      toast({ title: `Great! Showing ${selected} flavours first ??`, variant: "success" })
      const paths = { customer: "/customer", chef: "/chef" }
      navigate(paths[user?.role] || "/customer")
    } catch (err) {
      toast({ title: "Error", description: "Could not save region", variant: "destructive" })
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">???</div>
          <h1 className="text-4xl font-display font-bold text-gray-900 mb-3">Where are you from?</h1>
          <p className="text-gray-500 text-lg">We'll show <span className="text-amber-600 font-semibold">your state's food</span> at the top — because home tastes best.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
          {STATES.map(state => (
            <button
              key={state.name}
              onClick={() => setSelected(state.name)}
              className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${selected === state.name ? "border-amber-500 bg-amber-50 shadow-md" : "border-gray-200 bg-white hover:border-amber-200"}`}
            >
              <div className="text-2xl mb-2">{state.emoji}</div>
              <div className="font-semibold text-gray-900 text-sm">{state.name}</div>
              <div className="text-xs text-gray-400 mt-0.5 truncate">{state.foods}</div>
              {selected === state.name && <div className="mt-2 text-xs text-amber-600 font-medium">? Selected</div>}
            </button>
          ))}
        </div>

        <div className="flex flex-col items-center gap-3">
          <Button onClick={handleContinue} disabled={!selected || loading} size="xl" variant="saffron" className="w-full max-w-sm">
            {loading ? "Saving..." : `Continue with ${selected || "your region"}`} <ArrowRight className="h-5 w-5 ml-1" />
          </Button>
          <button onClick={() => handleContinue()} className="text-sm text-gray-400 hover:text-gray-600">
            Skip for now
          </button>
        </div>
      </div>
    </div>
  )
}
