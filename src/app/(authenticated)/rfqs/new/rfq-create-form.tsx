'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createRFQ } from '@/app/actions/rfqs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import { Plus, Trash2, Save, Send, Loader2, FileText, Package, Users, ArrowLeft, Paperclip, UploadCloud, CalendarIcon, X } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const CATEGORIES = ['IT', 'Furniture', 'Logistics', 'Software', 'Stationery', 'Other']
const UNITS = ['Nos', 'Kg', 'Ltr', 'Box', 'Set', 'Piece', 'Meter', 'Pack']

interface LineItem {
  id: string
  item_name: string
  quantity: number
  unit: string
  description: string
}

interface Vendor {
  id: string
  company_name: string
  category: string
}

export function RfqCreateForm({ vendors }: { vendors: Vendor[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [category, setCategory] = useState('')
  const [filterByCategory, setFilterByCategory] = useState(true)
  const [selectedVendors, setSelectedVendors] = useState<string[]>([])
  const [deadline, setDeadline] = useState<Date>()
  const [attachments, setAttachments] = useState<File[]>([])
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { id: crypto.randomUUID(), item_name: '', quantity: 1, unit: 'Nos', description: '' },
  ])

  // Get vendors matching the selected category
  const matchingVendors = category
    ? vendors.filter(v => v.category.toLowerCase() === category.toLowerCase())
    : []

  // Filtered vendors to show in the list
  const visibleVendors = filterByCategory && category
    ? matchingVendors
    : vendors

  function selectAllMatching() {
    const matchingIds = matchingVendors.map(v => v.id)
    setSelectedVendors(prev => {
      const newSelections = new Set([...prev, ...matchingIds])
      return Array.from(newSelections)
    })
  }

  function deselectAllMatching() {
    const matchingIds = matchingVendors.map(v => v.id)
    setSelectedVendors(prev => prev.filter(id => !matchingIds.includes(id)))
  }

  function addLineItem() {
    setLineItems([...lineItems, { id: crypto.randomUUID(), item_name: '', quantity: 1, unit: 'Nos', description: '' }])
  }

  function removeLineItem(id: string) {
    if (lineItems.length <= 1) return
    setLineItems(lineItems.filter(item => item.id !== id))
  }

  function updateLineItem(id: string, field: keyof LineItem, value: string | number) {
    setLineItems(lineItems.map(item => item.id === id ? { ...item, [field]: value } : item))
  }

  function toggleVendor(vendorId: string) {
    setSelectedVendors(prev =>
      prev.includes(vendorId)
        ? prev.filter(v => v !== vendorId)
        : [...prev, vendorId]
    )
  }

  async function handleSubmit(publish: boolean) {
    setLoading(true)
    const form = document.getElementById('rfq-form') as HTMLFormElement
    const formData = new FormData(form)

    if (!deadline) {
      toast.error('Please select a deadline')
      setLoading(false)
      return
    }

    const data = {
      title: formData.get('title') as string,
      category,
      deadline: deadline.toISOString(),
      description: formData.get('description') as string,
      lineItems: lineItems.map(item => ({
        item_name: item.item_name,
        quantity: Number(item.quantity),
        unit: item.unit,
      })),
      vendorIds: selectedVendors,
      publish,
    }

    const result = await createRFQ(data)

    if (result.error) {
      toast.error(result.error)
      setLoading(false)
      return
    }

    toast.success(publish ? 'RFQ published and sent to vendors!' : 'RFQ saved as draft')
    router.push('/rfqs')
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link href="/rfqs">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create New RFQ</h1>
          <p className="text-muted-foreground mt-1">Fill in details and assign vendors</p>
        </div>
      </div>

      <form id="rfq-form" className="space-y-6">
        {/* Basic Info */}
        <Card className="bg-card dark:bg-card/50 border-border/40">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="w-4 h-4 text--600 dark:text--400" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">RFQ Title *</Label>
              <Input id="title" name="title" required minLength={5} maxLength={200} placeholder="e.g. IT Equipment for Q3 2024" className="bg-muted/50" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select value={category} onValueChange={v => setCategory(v || '')} required>
                  <SelectTrigger className="bg-muted/50"><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 flex flex-col">
                <Label htmlFor="deadline">Deadline *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal bg-muted/50",
                        !deadline && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {deadline ? format(deadline, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={deadline}
                      onSelect={setDeadline}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {/* Hidden input to satisfy form submission if needed, though we use state */}
                <input type="hidden" name="deadline" value={deadline ? deadline.toISOString() : ''} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" rows={3} placeholder="Additional details about this RFQ..." className="bg-muted/50 resize-none" />
            </div>
          </CardContent>
        </Card>

        {/* Line Items */}
        <Card className="bg-card dark:bg-card/50 border-border/40">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="w-4 h-4 text--600 dark:text--400" />
                Items Required
              </CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={addLineItem} id="add-line-item">
                <Plus className="w-3 h-3 mr-1" /> Add Item
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {/* Header */}
              <div className="hidden sm:grid grid-cols-[1fr_100px_100px_40px] gap-3 px-1">
                <span className="text-xs text-muted-foreground font-medium uppercase">Item Name</span>
                <span className="text-xs text-muted-foreground font-medium uppercase">Quantity</span>
                <span className="text-xs text-muted-foreground font-medium uppercase">Unit</span>
                <span></span>
              </div>
              {lineItems.map((item, idx) => (
                <div key={item.id} className="grid grid-cols-1 sm:grid-cols-[1fr_100px_100px_40px] gap-3 p-3 rounded-lg bg-muted/20 border border-border/20">
                  <Input
                    placeholder={`Item ${idx + 1}`}
                    value={item.item_name}
                    onChange={e => updateLineItem(item.id, 'item_name', e.target.value)}
                    required
                    className="bg-background/50"
                  />
                  <Input
                    type="number"
                    min={1}
                    step="0.01"
                    value={item.quantity}
                    onChange={e => updateLineItem(item.id, 'quantity', Number(e.target.value))}
                    required
                    className="bg-background/50"
                  />
                  <Select value={item.unit} onValueChange={v => updateLineItem(item.id, 'unit', v || '')}>
                    <SelectTrigger className="bg-background/50"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {UNITS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLineItem(item.id)}
                    disabled={lineItems.length <= 1}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Attachments */}
        <Card className="bg-card dark:bg-card/50 border-border/40">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Paperclip className="w-4 h-4 text--600 dark:text--400" />
              Attachments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              className="border-2 border-dashed border-border/40 rounded-lg p-6 flex flex-col items-center justify-center text-center bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer" 
              onClick={() => document.getElementById('rfq-attachments')?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                if (e.dataTransfer.files) {
                  setAttachments(prev => [...prev, ...Array.from(e.dataTransfer.files)])
                }
              }}
            >
              <UploadCloud className="w-8 h-8 text-muted-foreground mb-3" />
              <p className="text-sm font-medium">Drag & drop files or click to upload</p>
              <p className="text-xs text-muted-foreground mt-1">Support for PDF, DOCX, XLSX, JPG, PNG (Max 10MB)</p>
              <Input 
                type="file" 
                multiple 
                className="hidden" 
                id="rfq-attachments" 
                onChange={(e) => {
                  if (e.target.files) {
                    setAttachments(prev => [...prev, ...Array.from(e.target.files!)])
                  }
                }}
              />
              <Button type="button" variant="outline" size="sm" className="mt-4" onClick={(e) => { e.stopPropagation(); document.getElementById('rfq-attachments')?.click(); }}>
                Select Files
              </Button>
            </div>
            {attachments.length > 0 && (
              <div className="mt-4 space-y-2">
                {attachments.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-md bg-slate-100 dark:bg-muted/30 border border-border/40 text-sm">
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="truncate">{file.name}</span>
                      <span className="text-xs text-muted-foreground">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={() => setAttachments(prev => prev.filter((_, i) => i !== idx))}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vendor Assignment */}
        <Card className="bg-card dark:bg-card/50 border-border/40">
          <CardHeader className="pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="w-4 h-4 text-purple-400" />
              Assign Vendors
              {selectedVendors.length > 0 && (
                <Badge variant="secondary" className="ml-2">{selectedVendors.length} selected</Badge>
              )}
            </CardTitle>
            {category && (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-xs h-7 px-2"
                  onClick={() => setFilterByCategory(prev => !prev)}
                >
                  {filterByCategory ? 'Show All Categories' : `Show Only ${category}`}
                </Button>
                {matchingVendors.length > 0 && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-xs h-7 px-2 bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20 hover:bg-emerald-500/20"
                      onClick={selectAllMatching}
                    >
                      Select All {category}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-xs h-7 px-2 bg-destructive/10 text-destructive-foreground border-destructive/20 hover:bg-destructive/20"
                      onClick={deselectAllMatching}
                    >
                      Deselect All {category}
                    </Button>
                  </>
                )}
              </div>
            )}
          </CardHeader>
          <CardContent>
            {visibleVendors.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No active vendors found</p>
                {filterByCategory && category && (
                  <p className="text-xs text-muted-foreground/60 mt-1">
                    No vendors registered under category "{category}".
                    <button type="button" onClick={() => setFilterByCategory(false)} className="text-primary underline ml-1">
                      Show all vendors
                    </button>
                  </p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {visibleVendors.map(vendor => {
                  const isSelected = selectedVendors.includes(vendor.id)
                  const isCategoryMatch = category && vendor.category.toLowerCase() === category.toLowerCase()
                  return (
                    <button
                      key={vendor.id}
                      type="button"
                      onClick={() => toggleVendor(vendor.id)}
                      className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all duration-200 ${
                        isSelected
                          ? 'border-primary/40 bg-primary/5 ring-1 ring-primary/20'
                          : 'border-border/30 bg-muted/10 hover:border-border/60'
                      } ${isCategoryMatch ? 'ring-1 ring-emerald-500/30 border-emerald-500/40 bg-emerald-500/5' : ''}`}
                    >
                      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                        isSelected ? 'border-primary bg-primary' : 'border-muted-foreground/30'
                      }`}>
                        {isSelected && <span className="text-primary-foreground text-[10px] font-bold">✓</span>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-sm font-medium truncate">{vendor.company_name}</p>
                          {isCategoryMatch && (
                            <Badge variant="outline" className="bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20 text-[9px] px-1 h-4">
                              Match
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{vendor.category}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </form>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pb-8">
        <Button
          type="button"
          variant="outline"
          onClick={() => handleSubmit(false)}
          disabled={loading}
          id="save-draft-btn"
        >
          {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Draft
        </Button>
        <Button
          type="button"
          onClick={() => handleSubmit(true)}
          disabled={loading}
          className="bg-primary hover:bg-primary/90 glow-emerald"
          id="publish-rfq-btn"
        >
          {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
          Save & Send to Vendors
        </Button>
      </div>
    </div>
  )
}
