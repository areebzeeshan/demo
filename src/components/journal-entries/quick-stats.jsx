"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { fetchJournalStats } from "./actions"

export function QuickStats({ refreshTrigger }) {
  const [stats, setStats] = useState({
    totalEntriesThisMonth: 0,
    lastEntry: null,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true)
        const data = await fetchJournalStats()
        setStats(data)
      } catch (error) {
        console.error("Error loading stats:", error)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [refreshTrigger]) // Reload when refreshTrigger changes

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>Quick Stats</CardTitle>
        <CardDescription>Summary of your journal activity</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium">Total Entries This Month</p>
            <p className="text-2xl font-bold">
              {loading ? "..." : stats.totalEntriesThisMonth}
            </p>
          </div>
          <div className="pt-2 border-t">
            <p className="text-sm font-medium">Last Entry</p>
            <p className="text-base">
              {loading
                ? "Loading..."
                : stats.lastEntry
                ? `${stats.lastEntry.description} - ${stats.lastEntry.timeAgo}`
                : "No entries yet"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
