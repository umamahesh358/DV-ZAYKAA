import { useState, useEffect } from "react"
import { useNavigate, useSearchParams, Link } from "react-router-dom"
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight, ChefHat } from "lucide-react"
import { Button } from "../../components/ui/button.jsx"
import { Input } from "../../components/ui/input.jsx"
import { Label } from "../../components/ui/label.jsx"
import { authAPI } from "../../api/auth.js"
import { useAuthStore } from "../../store/authStore.js"
import { useToast } from "../../components/ui/use-toast.js"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select.jsx"

const STEPS = { FORM: "form", OTP: "otp" }
const ROLES = [{ value: "customer", label: "Customer — I want to order" }, { value: "chef", label: "Chef — I want to cook & sell" }]

export default function AuthPage() {
  const [params] = useSearchParams()
  const [mode, setMode] = useState("login")
  const [step, setStep] = useState(STEPS.FORM)
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", role: params.get("role") || "customer" })
  const [otp, setOtp] = useState("")
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()
  const { toast } = useToast()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === "login") {
        const { data } = await authAPI.login({ email: form.email, password: form.password })
        setAuth(data.user, data.token)
        toast({ title: "Welcome back! ??", variant: "success" })
        redirectUser(data.user)
      } else {
        await authAPI.register(form)
        setStep(STEPS.OTP)
        toast({ title: "OTP sent to your email!", description: "Check your inbox." })
      }
    } catch (err) {
      toast({ title: "Error", description: err.response?.data?.message || "Something went wrong", variant: "destructive" })
    } finally { setLoading(false) }
  }

  const handleVerifyOtp = async () => {
    setLoading(true)
    try {
      const { data } = await authAPI.verifyOtp({ email: form.email, otp })
      setAuth(data.user, data.token)
      toast({ title: "Email verified! ??", variant: "success" })
      if (!data.user.region) { navigate("/select-region") } else { redirectUser(data.user) }
    } catch (err) {
      toast({ title: "Invalid OTP", description: err.response?.data?.message, variant: "destructive" })
    } finally { setLoading(false) }
  }

  const redirectUser = (user) => {
    if (!user.region && user.role === "customer") { navigate("/select-region"); return }
    const paths = { customer: "/customer", chef: "/chef", admin: "/admin", delivery: "/delivery" }
    navigate(paths[user.role] || "/")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-3xl mb-4">
            <span className="text-4xl">??</span>
            <span className="bg-gradient-saffron bg-clip-text text-transparent">Zaykaa</span>
          </Link>
          <p className="text-gray-500">Ghar Ka Khana, Delivered Fresh</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-amber-100 p-8">
          {step === STEPS.OTP ? (
            <div className="space-y-6">
              <div className="text-center">
                <div className="text-5xl mb-4">??</div>
                <h2 className="text-2xl font-display font-bold text-gray-900">Verify Your Email</h2>
                <p className="text-gray-500 mt-2 text-sm">We sent a 6-digit OTP to <strong>{form.email}</strong></p>
              </div>
              <div>
                <Label>Enter OTP</Label>
                <Input value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter 6-digit OTP" maxLength={6} className="text-center text-2xl tracking-widest font-mono mt-1.5" />
              </div>
              <Button onClick={handleVerifyOtp} disabled={loading || otp.length < 6} size="lg" variant="saffron" className="w-full">
                {loading ? "Verifying..." : "Verify & Continue"} <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
              <button onClick={async () => { await authAPI.resendOtp({ email: form.email }); toast({ title: "OTP resent!" }) }} className="w-full text-sm text-amber-600 hover:underline text-center">
                Resend OTP
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex rounded-xl border border-gray-200 p-1 mb-6">
                {["login", "register"].map(m => (
                  <button key={m} onClick={() => setMode(m)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === m ? "bg-gradient-saffron text-white shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                    {m === "login" ? "Sign In" : "Create Account"}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "register" && (
                  <>
                    <div>
                      <Label>Full Name</Label>
                      <div className="relative mt-1.5">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input value={form.name} onChange={set("name")} placeholder="Priya Sharma" className="pl-10" required />
                      </div>
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <div className="relative mt-1.5">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input value={form.phone} onChange={set("phone")} placeholder="+91 98765 43210" className="pl-10" />
                      </div>
                    </div>
                    <div>
                      <Label>I am joining as</Label>
                      <Select value={form.role} onValueChange={v => setForm(f => ({ ...f, role: v }))}>
                        <SelectTrigger className="mt-1.5">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ROLES.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
                <div>
                  <Label>Email</Label>
                  <div className="relative mt-1.5">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" className="pl-10" required />
                  </div>
                </div>
                <div>
                  <Label>Password</Label>
                  <div className="relative mt-1.5">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input type={showPass ? "text" : "password"} value={form.password} onChange={set("password")} placeholder="••••••••" className="pl-10 pr-10" required />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" disabled={loading} size="lg" variant="saffron" className="w-full mt-2">
                  {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </form>
            </div>
          )}
        </div>
        <p className="text-center text-xs text-gray-400 mt-6">By continuing, you agree to our Terms & Privacy Policy</p>
      </div>
    </div>
  )
}
