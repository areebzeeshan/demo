"use client"

import { format } from "date-fns"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table"
import { Badge } from "../../components/ui/badge"

export function JournalEntryDetails({ entry }) {
  // Calculate totals
  const totalDebits = entry.lineItems.reduce((sum, item) => sum + (item.debit || 0), 0)
  const totalCredits = entry.lineItems.reduce((sum, item) => sum + (item.credit || 0), 0)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">Date</h3>
          <p>{format(new Date(entry.date), "MMMM dd, yyyy")}</p>
        </div>
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">Reference</h3>
          <p>{entry.reference || "N/A"}</p>
        </div>
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
          <Badge
            variant={entry.status === "Posted" ? "success" : entry.status === "Pending" ? "outline" : "destructive"}
          >
            {entry.status}
          </Badge>
        </div>
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">Created By</h3>
          <p>{entry.createdBy}</p>
        </div>
        <div className="md:col-span-2">
          <h3 className="text-sm font-medium text-muted-foreground">Description</h3>
          <p>{entry.description}</p>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium mb-2">Line Items</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Account</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Debit</TableHead>
              <TableHead className="text-right">Credit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entry.lineItems.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.accountName}</TableCell>
                <TableCell>{item.description || "-"}</TableCell>
                <TableCell className="text-right">{item.debit ? item.debit.toFixed(2) : "-"}</TableCell>
                <TableCell className="text-right">{item.credit ? item.credit.toFixed(2) : "-"}</TableCell>
              </TableRow>
            ))}
            <TableRow className="font-medium">
              <TableCell colSpan={2} className="text-right">
                Totals
              </TableCell>
              <TableCell className="text-right">{totalDebits.toFixed(2)}</TableCell>
              <TableCell className="text-right">{totalCredits.toFixed(2)}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <div className="border-t pt-4">
        <h3 className="text-sm font-medium text-muted-foreground">Created At</h3>
        <p>{format(new Date(entry.createdAt), "MMMM dd, yyyy 'at' h:mm a")}</p>
      </div>
    </div>
  )
}
