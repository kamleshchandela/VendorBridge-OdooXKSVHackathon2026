'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { User, Building2, Bell, Shield, Loader2, Save } from 'lucide-react'
import { updateProfile } from '@/app/actions/settings'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'

/* eslint-disable @typescript-eslint/no-explicit-any */

export function SettingsView({ profile, vendor, email }: { profile: any, vendor: any, email?: string }) {
  const [loading, setLoading] = useState(false)

  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const result = await updateProfile(formData)
    
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Profile updated successfully')
    }
    setLoading(false)
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account settings and preferences.</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="profile" className="gap-2"><User className="w-4 h-4" /> Profile</TabsTrigger>
          {profile?.role === 'vendor' && <TabsTrigger value="company" className="gap-2"><Building2 className="w-4 h-4" /> Company Profile</TabsTrigger>}
          <TabsTrigger value="notifications" className="gap-2"><Bell className="w-4 h-4" /> Notifications</TabsTrigger>
          <TabsTrigger value="security" className="gap-2"><Shield className="w-4 h-4" /> Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6 outline-none">
          <Card className="bg-card dark:bg-card/50 border-border/40 shadow-sm">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details and public profile.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first_name">First Name</Label>
                    <Input id="first_name" name="first_name" defaultValue={profile?.first_name} required className="bg-background/50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input id="last_name" name="last_name" defaultValue={profile?.last_name} required className="bg-background/50" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" defaultValue={email} disabled className="bg-muted/50 cursor-not-allowed" />
                  <p className="text-[10px] text-muted-foreground">Email address cannot be changed.</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" name="phone" defaultValue={profile?.phone || ''} placeholder="+1 234 567 890" className="bg-background/50" />
                </div>

                <div className="space-y-2">
                  <Label>Account Role</Label>
                  <div>
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 capitalize">
                      {profile?.role?.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {profile?.role === 'vendor' && (
          <TabsContent value="company" className="space-y-6 outline-none">
            <Card className="bg-card dark:bg-card/50 border-border/40 shadow-sm">
              <CardHeader>
                <CardTitle>Company Details</CardTitle>
                <CardDescription>Your organization information visible to buyers.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Company Name</Label>
                    <Input defaultValue={vendor?.company_name} readOnly className="bg-muted/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Business Category</Label>
                    <Input defaultValue={vendor?.category} readOnly className="bg-muted/50" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Rating</Label>
                      <Input defaultValue={vendor?.rating} readOnly className="bg-muted/50" />
                    </div>
                    <div className="space-y-2">
                      <Label>Total Business</Label>
                      <Input defaultValue={`₹${Number(vendor?.total_spend || 0).toLocaleString('en-IN')}`} readOnly className="bg-muted/50" />
                    </div>
                  </div>
                  <div className="pt-4">
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 p-3 bg-slate-100 dark:bg-muted/30 rounded-md border border-border/40">
                      <Shield className="w-3.5 h-3.5 text--600 dark:text--400" />
                      Company details are managed by administrators. Contact support to request changes.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="notifications" className="space-y-6 outline-none">
          <Card className="bg-card dark:bg-card/50 border-border/40 shadow-sm">
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose what alerts you want to receive.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-border/40 rounded-lg bg-background/30">
                  <div>
                    <p className="font-medium text-sm">Email Alerts</p>
                    <p className="text-xs text-muted-foreground">Receive important updates via email</p>
                  </div>
                  <div className="w-9 h-5 bg-primary rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 bg-white w-3 h-3 rounded-full" />
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 border border-border/40 rounded-lg bg-background/30">
                  <div>
                    <p className="font-medium text-sm">In-App Notifications</p>
                    <p className="text-xs text-muted-foreground">Receive real-time alerts in the dashboard</p>
                  </div>
                  <div className="w-9 h-5 bg-primary rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 bg-white w-3 h-3 rounded-full" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 outline-none">
          <Card className="bg-card dark:bg-card/50 border-border/40 shadow-sm">
            <CardHeader>
              <CardTitle>Password & Security</CardTitle>
              <CardDescription>Manage your authentication settings.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Current Password</Label>
                  <Input type="password" placeholder="••••••••" className="bg-background/50" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>New Password</Label>
                    <Input type="password" placeholder="••••••••" className="bg-background/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Confirm Password</Label>
                    <Input type="password" placeholder="••••••••" className="bg-background/50" />
                  </div>
                </div>
                <div className="pt-4 flex justify-end">
                  <Button variant="outline" className="mr-2">Reset</Button>
                  <Button onClick={() => toast.success('Password update functionality is disabled in demo mode')} className="bg-primary hover:bg-primary/90">
                    Update Password
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
