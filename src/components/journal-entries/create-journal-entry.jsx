"use client"

import { useState } from "react"
import { createJournalEntry } from "./actions"
import { z } from "zod"
import moment from "moment"
import { cn } from "../../lib/utils"
import { Button } from "../../components/ui/button"
import { Calendar } from "../../components/ui/calendar"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../components/ui/card"
import { Input } from "../../components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover"
import { Textarea } from "../../components/ui/textarea"
import { CalendarIcon, PlusCircle, Trash2 } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { Toaster, toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "../../components/ui/alert"

// Schema for a single line item (debit or credit)
const lineItemSchema = z.object({
  accountId: z.string().min(1, "Account is required"),
  description: z.string().optional(),
  debit: z.coerce.number().min(0, "Amount must be positive"),
  credit: z.coerce.number().min(0, "Amount must be positive"),
})

// Schema for the entire journal entry form
const journalEntrySchema = z.object({
  date: z.date({
    required_error: "Date is required",
  }),
  reference: z.string().optional(),
  description: z.string().min(3, "Description must be at least 3 characters"),
  lineItems: z
    .array(lineItemSchema)
    .min(2, "At least two line items are required")
    .refine(
      (items) => {
        const totalDebits = items.reduce((sum, item) => sum + (item.debit || 0), 0)
        const totalCredits = items.reduce((sum, item) => sum + (item.credit || 0), 0)
        return Math.abs(totalDebits - totalCredits) < 0.01 // Allow for small floating point differences
      },
      {
        message: "Total debits must equal total credits",
        path: ["lineItems"],
      },
    ),
})

// Mock account data - in a real app, this would come from your API
const accounts = [
  { id: "1001", name: "Cash", type: "Asset" },
  { id: "1002", name: "Accounts Receivable", type: "Asset" },
  { id: "1003", name: "Inventory", type: "Asset" },
  { id: "1004", name: "Office Supplies", type: "Asset" },
  { id: "2001", name: "Accounts Payable", type: "Liability" },
  { id: "2002", name: "Loans Payable", type: "Liability" },
  { id: "3001", name: "Common Stock", type: "Equity" },
  { id: "3002", name: "Retained Earnings", type: "Equity" },
  { id: "4001", name: "Sales Revenue", type: "Revenue" },
  { id: "4002", name: "Service Revenue", type: "Revenue" },
  { id: "5001", name: "Cost of Goods Sold", type: "Expense" },
  { id: "5002", name: "Salaries Expense", type: "Expense" },
  { id: "5003", name: "Rent Expense", type: "Expense" },
  { id: "5004", name: "Utilities Expense", type: "Expense" },
]

export function CreateJournalEntry({ onEntryCreated }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState({})
  const [formData, setFormData] = useState({
    date: new Date(),
    reference: "",
    description: "",
    lineItems: [
      { accountId: "", description: "", debit: 0, credit: 0 },
      { accountId: "", description: "", debit: 0, credit: 0 },
    ],
  })

  // Calculate totals for display
  const totalDebits = formData.lineItems.reduce((sum, item) => sum + (Number(item.debit) || 0), 0)
  const totalCredits = formData.lineItems.reduce((sum, item) => sum + (Number(item.credit) || 0), 0)
  const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01

  // Validate form data
  const validateForm = () => {
    try {
      journalEntrySchema.parse(formData)
      setErrors({})
      return true
    } catch (error) {
      const formattedErrors = {}
      error.errors.forEach((err) => {
        formattedErrors[err.path.join('.')] = err.message
      })
      setErrors(formattedErrors)
      return false
    }
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      // Create the journal entry in Firebase
      await createJournalEntry(formData)

      toast.success("Journal entry created successfully")

      // Reset form
      setFormData({
        date: new Date(),
        reference: "",
        description: "",
        lineItems: [
          { accountId: "", description: "", debit: 0, credit: 0 },
          { accountId: "", description: "", debit: 0, credit: 0 },
        ],
      })

      // Notify parent component
      onEntryCreated()
    } catch (error) {
      console.error("Error creating journal entry:", error)
      toast.error("There was an error creating your journal entry. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle input changes
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  // Handle line item changes
  const handleLineItemChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      lineItems: prev.lineItems.map((item, i) => {
        if (i === index) {
          // If setting debit/credit amount, clear the other
          if (field === 'debit' && value > 0) {
            return { ...item, [field]: value, credit: 0 }
          }
          if (field === 'credit' && value > 0) {
            return { ...item, [field]: value, debit: 0 }
          }
          return { ...item, [field]: value }
        }
        return item
      }),
    }))
  }

  // Add a new line item
  const addLineItem = () => {
    setFormData((prev) => ({
      ...prev,
      lineItems: [...prev.lineItems, { accountId: "", description: "", debit: 0, credit: 0 }],
    }))
  }

  // Remove a line item
  const removeLineItem = (index) => {
    if (formData.lineItems.length <= 2) {
      toast.error("A journal entry must have at least two line items.")
      return
    }

    setFormData((prev) => ({
      ...prev,
      lineItems: prev.lineItems.filter((_, i) => i !== index),
    }))
  }

  return (
    <>
      <Toaster />
      <Card>
      <CardHeader>
        <CardTitle>Create Journal Entry</CardTitle>
        <CardDescription>Record a new journal entry with balanced debits and credits</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Date Field */}
            <div className="flex flex-col">
              <label className="text-sm font-medium">Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn("w-full pl-3 text-left font-normal", !formData.date && "text-muted-foreground")}
                  >
                    {formData.date ? moment(formData.date).format("MMMM D, YYYY") : <span>Pick a date</span>}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.date ? formData.date : undefined}
                    onSelect={(date) => handleInputChange('date', date)}
                    fromDate={new Date("1900-01-01")}
                    toDate={new Date()}
                    disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.date && <p className="text-sm text-red-500 mt-1">{errors.date}</p>}
            </div>

            {/* Reference Number Field */}
            <div className="flex flex-col">
              <label className="text-sm font-medium">Reference Number (Optional)</label>
              <Input
                placeholder="e.g., INV-2023-001"
                value={formData.reference}
                onChange={(e) => handleInputChange('reference', e.target.value)}
              />
              <p className="text-sm text-muted-foreground mt-1">Enter an invoice or reference number if applicable</p>
              {errors.reference && <p className="text-sm text-red-500 mt-1">{errors.reference}</p>}
            </div>
          </div>

          {/* Description Field */}
          <div className="flex flex-col">
            <label className="text-sm font-medium">Description</label>
            <Textarea
              placeholder="Enter a description for this journal entry"
              className="resize-none"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
            />
            <p className="text-sm text-muted-foreground mt-1">Provide a clear description of the transaction</p>
            {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description}</p>}
          </div>

          {/* Line Items Section */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium">Line Items</h3>
              <p className="text-sm text-muted-foreground">Add the accounts and amounts for this journal entry</p>
            </div>

            {/* Line Items Header */}
            <div className="grid grid-cols-12 gap-2 py-2 font-medium text-sm">
              <div className="col-span-4">Account</div>
              <div className="col-span-3">Description</div>
              <div className="col-span-2 text-right">Debit</div>
              <div className="col-span-2 text-right">Credit</div>
              <div className="col-span-1"></div>
            </div>

            {/* Dynamic Line Items */}
            {formData.lineItems.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 items-start">
                {/* Account Selection */}
                <div className="col-span-4">
                  <Select
                    value={item.accountId}
                    onValueChange={(value) => handleLineItemChange(index, 'accountId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.name} ({account.type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors[`lineItems.${index}.accountId`] && (
                    <p className="text-sm text-red-500 mt-1">{errors[`lineItems.${index}.accountId`]}</p>
                  )}
                </div>

                {/* Line Item Description */}
                <div className="col-span-3">
                  <Input
                    placeholder="Description (optional)"
                    value={item.description}
                    onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
                  />
                </div>

                {/* Debit Amount */}
                <div className="col-span-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="text-right"
                    value={item.debit}
                    onChange={(e) => handleLineItemChange(index, 'debit', parseFloat(e.target.value) || 0)}
                  />
                  {errors[`lineItems.${index}.debit`] && (
                    <p className="text-sm text-red-500 mt-1">{errors[`lineItems.${index}.debit`]}</p>
                  )}
                </div>

                {/* Credit Amount */}
                <div className="col-span-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="text-right"
                    value={item.credit}
                    onChange={(e) => handleLineItemChange(index, 'credit', parseFloat(e.target.value) || 0)}
                  />
                  {errors[`lineItems.${index}.credit`] && (
                    <p className="text-sm text-red-500 mt-1">{errors[`lineItems.${index}.credit`]}</p>
                  )}
                </div>

                {/* Remove Button */}
                <div className="col-span-1 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLineItem(index)}
                    className="h-8 w-8"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Remove line item</span>
                  </Button>
                </div>
              </div>
            ))}

            {/* Add Line Item Button */}
            <Button type="button" variant="outline" size="sm" className="mt-2" onClick={addLineItem}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Line Item
            </Button>

            {/* Totals Display */}
            <div className="grid grid-cols-12 gap-2 pt-4 border-t">
              <div className="col-span-7 text-right font-medium">Totals:</div>
              <div className="col-span-2 text-right font-medium">{totalDebits.toFixed(2)}</div>
              <div className="col-span-2 text-right font-medium">{totalCredits.toFixed(2)}</div>
              <div className="col-span-1"></div>
            </div>

            {/* Balance Status */}
            <div className="pt-2">
              {isBalanced ? (
                <Alert className="bg-green-50 border-green-200">
                  <AlertTitle className="text-green-800">Balanced</AlertTitle>
                  <AlertDescription className="text-green-700">Debits and credits are equal.</AlertDescription>
                </Alert>
              ) : (
                <Alert variant="destructive">
                  <AlertTitle>Unbalanced</AlertTitle>
                  <AlertDescription>
                    Debits and credits must be equal. Current difference:{" "}
                    {Math.abs(totalDebits - totalCredits).toFixed(2)}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>

          <CardFooter className="flex justify-between px-0">
            <Button
              variant="outline"
              type="button"
              onClick={() => setFormData({
                date: new Date(),
                reference: "",
                description: "",
                lineItems: [
                  { accountId: "", description: "", debit: 0, credit: 0 },
                  { accountId: "", description: "", debit: 0, credit: 0 },
                ],
              })}
            >
              Reset
            </Button>
            <Button type="submit" disabled={isSubmitting || !isBalanced}>
              {isSubmitting ? "Creating..." : "Create Journal Entry"}
            </Button>
          </CardFooter>
        </form>
      </CardContent>
    </Card>
    </>
  )
}
