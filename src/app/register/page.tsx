'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signUp } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Eye, EyeOff, ArrowRight, Loader2, Zap, Building2 } from 'lucide-react'
import { toast } from 'sonner'

const ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'procurement_officer', label: 'Procurement Officer' },
  { value: 'vendor', label: 'Vendor' },
  { value: 'manager', label: 'Manager' },
]

const CATEGORIES = ['IT', 'Furniture', 'Logistics', 'Software', 'Stationery', 'Other']

const COUNTRIES = [
  'India', 'United States', 'United Kingdom', 'Canada', 'Australia',
  'Germany', 'France', 'Singapore', 'UAE', 'Japan', 'Other',
]

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedRole, setSelectedRole] = useState('')
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const password = formData.get('password') as string
    const confirmPassword = formData.get('confirmPassword') as string

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      setLoading(false)
      return
    }

    formData.set('role', selectedRole)

    const result = await signUp(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    toast.success('Account created! Please check your email to verify.')
    router.push('/login')
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 items-center justify-center p-12">
        <div className="absolute top-20 left-20 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-teal-500/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 bg-[linear-gradient(oklch(1_0_0/3%)_1px,transparent_1px),linear-gradient(90deg,oklch(1_0_0/3%)_1px,transparent_1px)] bg-[size:60px_60px]" />

        <div className="relative z-10 max-w-lg">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center glow-emerald">
              <Zap className="w-6 h-6 text--600 dark:text--400" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">VendorBridge</span>
          </div>

          <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
            Join the{' '}
            <span className="text-gradient">Modern</span>{' '}
            Procurement Platform
          </h1>
          <p className="text-lg text--600 dark:text--400 mb-8 leading-relaxed">
            Whether you&apos;re a vendor, procurement officer, or manager — create your account and start streamlining procurement today.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { num: '500+', label: 'Active Vendors' },
              { num: '₹12Cr+', label: 'Processed' },
              { num: '98%', label: 'On-Time Delivery' },
              { num: '4.8/5', label: 'Satisfaction' },
            ].map((stat) => (
              <div key={stat.label} className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                <p className="text-2xl font-bold text--600 dark:text--400">{stat.num}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Register Form */}
      <div className="w-full lg:w-[55%] flex items-start justify-center p-6 sm:p-12 bg-background overflow-y-auto">
        <div className="w-full max-w-xl py-4">
          {/* Mobile Logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <Zap className="w-5 h-5 text--600 dark:text--400" />
            </div>
            <span className="text-xl font-bold tracking-tight">VendorBridge</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight mb-2">Create your account</h2>
            <p className="text-muted-foreground">Fill in your details to get started</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm" id="register-error">
                {error}
              </div>
            )}

            {/* Name Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input id="firstName" name="firstName" required minLength={2} maxLength={50} placeholder="John" className="h-11 bg-muted/50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input id="lastName" name="lastName" required minLength={2} maxLength={50} placeholder="Doe" className="h-11 bg-muted/50" />
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input id="email" name="email" type="email" required placeholder="you@company.com" className="h-11 bg-muted/50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input id="phone" name="phone" type="tel" required placeholder="+91 9876543210" className="h-11 bg-muted/50" />
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <div className="relative">
                  <Input id="password" name="password" type={showPassword ? 'text' : 'password'} required minLength={8} placeholder="Min 8 characters" className="h-11 pr-10 bg-muted/50" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <div className="relative">
                  <Input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} required minLength={8} placeholder="Re-enter password" className="h-11 pr-10 bg-muted/50" />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Role & Country */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Role *</Label>
                <Select value={selectedRole} onValueChange={(val) => val && setSelectedRole(val)} required>
                  <SelectTrigger className="h-11 bg-muted/50" id="role-select">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((role) => (
                      <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Select name="country">
                  <SelectTrigger className="h-11 bg-muted/50" id="country-select">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Additional Info */}
            <div className="space-y-2">
              <Label htmlFor="additionalInfo">Additional Information</Label>
              <Textarea id="additionalInfo" name="additionalInfo" placeholder="Any additional details..." rows={2} className="bg-muted/50 resize-none" />
            </div>

            {/* Vendor-Specific Fields */}
            {selectedRole === 'vendor' && (
              <div className="space-y-4 p-5 rounded-xl border border--600/30 dark:border--500/20 bg-emerald-500/[0.03]">
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="w-4 h-4 text--600 dark:text--400" />
                  <span className="text-sm font-medium text--600 dark:text--400">Vendor Information</span>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name *</Label>
                  <Input id="companyName" name="companyName" required placeholder="Acme Corp" className="h-11 bg-muted/50" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gstNumber">GST Number *</Label>
                    <Input id="gstNumber" name="gstNumber" required placeholder="22AAAAA0000A1Z5" className="h-11 bg-muted/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Category *</Label>
                    <Select name="vendorCategory" required>
                      <SelectTrigger className="h-11 bg-muted/50" id="vendor-category-select">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessAddress">Business Address *</Label>
                  <Textarea id="businessAddress" name="businessAddress" required placeholder="Full business address..." rows={2} className="bg-muted/50 resize-none" />
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium transition-all duration-200 glow-emerald"
              id="register-button"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:text-primary/80 font-medium transition-colors" id="login-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
