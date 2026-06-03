"use client"

import { useState, useEffect } from "react"
import moment from "moment"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table"
import { fetchJournalEntries } from "./actions"

export function JournalEntrySummary({ refreshTrigger }) {
    const [entries, setEntries] = useState([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const loadEntries = async () => {
            setIsLoading(true)
            try {
                // Fetch only the last 5 entries
                const data = await fetchJournalEntries({
                    limit: 5,
                    sort: 'date',
                    order: 'desc'
                })
                setEntries(Array.isArray(data) ? data : [])
            } catch (error) {
                console.error("Failed to fetch journal entries:", error)
                setEntries([])
            } finally {
                setIsLoading(false)
            }
        }

        loadEntries()
    }, [refreshTrigger])

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Total Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center">
                                Loading...
                            </TableCell>
                        </TableRow>
                    ) : entries.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center">
                                No recent entries found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        entries.map((entry) => {
                            const totalAmount = entry.lineItems.reduce((sum, item) => {
                                return sum + (item.debit || 0)
                            }, 0)

                            return (
                                <TableRow key={entry.id}>
                                    <TableCell>{moment(entry.date).format("MMM D, YYYY")}</TableCell>
                                    <TableCell>{entry.description}</TableCell>
                                    <TableCell className="text-right">
                                        {totalAmount.toFixed(2)}
                                    </TableCell>
                                </TableRow>
                            )
                        })
                    )}
                </TableBody>
            </Table>
        </div>
    )
}