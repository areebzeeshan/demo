"use server"

import moment from "moment"
import { collection, query, where, getDocs, addDoc, orderBy, Timestamp } from "firebase/firestore"
import { db } from "../../config/firebase"

export async function createJournalEntry(entryData) {
  try {
    const entriesRef = collection(db, "journalEntries")
    
    // Format the data for Firestore
    const formattedData = {
      ...entryData,
      date: Timestamp.fromDate(moment(entryData.date).toDate()),
      createdAt: Timestamp.fromDate(moment().toDate()),
      status: "Posted",
      amount: entryData.lineItems.reduce((sum, item) => sum + (item.debit || 0), 0),
      id: `JE-${moment().format('YYYY')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`
    }

    await addDoc(entriesRef, formattedData)
    return { success: true }
  } catch (error) {
    console.error("Error creating journal entry:", error)
    throw error
  }
}

export async function fetchJournalEntries(params) {
  try {
    const entriesRef = collection(db, "journalEntries")
    let q = query(entriesRef)

    // Apply date filters
    if (params.dateFrom) {
      q = query(q, where("date", ">=", Timestamp.fromDate(moment(params.dateFrom).startOf('day').toDate())))
    }
    if (params.dateTo) {
      q = query(q, where("date", "<=", Timestamp.fromDate(moment(params.dateTo).endOf('day').toDate())))
    }

    // Apply sorting
    if (params.sort === 'date') {
      q = query(q, orderBy("date", params.order || "desc"))
    }

    const querySnapshot = await getDocs(q)
    let entries = []

  // Convert Firestore documents to our format
  entries = querySnapshot.docs.map(doc => ({
    ...doc.data(),
    date: moment(doc.data().date.toDate()).toDate(),
    createdAt: moment(doc.data().createdAt.toDate()).toDate()
  }))

  // Apply text search filter in memory
  let filteredEntries = entries

  // Filter by search query
  if (params.search) {
    const searchLower = params.search.toLowerCase()
    filteredEntries = filteredEntries.filter(
      (entry) =>
        entry &&
        ((entry.id && entry.id.toLowerCase().includes(searchLower)) ||
          (entry.reference && entry.reference.toLowerCase().includes(searchLower)) ||
          (entry.description && entry.description.toLowerCase().includes(searchLower)) ||
          (entry.createdBy && entry.createdBy.toLowerCase().includes(searchLower))),
    )
  }

  // Sort entries
  if (params.sort) {
    filteredEntries.sort((a, b) => {
      if (params.sort === 'date') {
        const dateA = moment(a.date)
        const dateB = moment(b.date)
        return params.order === 'desc' ? dateB.diff(dateA) : dateA.diff(dateB)
      }
      return 0
    })
  }

  // Limit results
  if (params.limit && params.limit > 0) {
    filteredEntries = filteredEntries.slice(0, params.limit)
  }

  // Filter by account
  if (params.accountId) {
    filteredEntries = filteredEntries.filter(
      (entry) => entry && entry.lineItems && entry.lineItems.some((item) => item.accountId === params.accountId),
    )
  }

  return filteredEntries
  } catch (error) {
    console.error("Error fetching journal entries:", error)
    throw error
  }
}

export async function fetchJournalStats() {
  try {
    const entriesRef = collection(db, "journalEntries")
    
    // Get current month's start and end dates
    const startOfMonth = Timestamp.fromDate(moment().startOf('month').toDate())
    const endOfMonth = Timestamp.fromDate(moment().endOf('month').toDate())
    
    // Query for this month's entries
    const monthQuery = query(
      entriesRef,
      where("date", ">", startOfMonth),
      where("date", "<", endOfMonth)
    )
    
    // Query for latest entry
    const latestQuery = query(
      entriesRef,
      orderBy("createdAt", "desc")
    )
    
    // Execute all queries
    const [monthDocs, latestDocs] = await Promise.all([
      getDocs(monthQuery),
      getDocs(latestQuery)
    ])
    
    // Get the latest entry
    const latestEntry = latestDocs.docs[0] ? {
      ...latestDocs.docs[0].data(),
      date: moment(latestDocs.docs[0].data().createdAt.toDate()),
      description: latestDocs.docs[0].data().description
    } : null
    
    return {
      totalEntriesThisMonth: monthDocs.size,
      lastEntry: latestEntry ? {
        description: latestEntry.description,
        timeAgo: latestEntry.date.fromNow()
      } : null
    }
  } catch (error) {
    console.error("Error fetching journal stats:", error)
    throw error
  }
}

export async function fetchJournalEntrySummary() {
  // In a real application, this would fetch data from your database
  // For demonstration, we're using mock data

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500))

  // Monthly data
  const monthlyData = [
    { month: "Jan", credits: 5000, debits: 4500 },
    { month: "Feb", credits: 6200, debits: 5800 },
    { month: "Mar", credits: 7800, debits: 7200 },
    { month: "Apr", credits: 8500, debits: 7900 },
    { month: "May", credits: 9200, debits: 8700 },
    { month: "Jun", credits: 10500, debits: 9800 },
    { month: "Jul", credits: 11200, debits: 10500 },
    { month: "Aug", credits: 9800, debits: 9200 },
  ]

  // Account distribution data
  const accountData = [
    { name: "Cash", value: 15000, color: "#8884d8" },
    { name: "Accounts Receivable", value: 8500, color: "#83a6ed" },
    { name: "Inventory", value: 12000, color: "#8dd1e1" },
    { name: "Accounts Payable", value: 9500, color: "#82ca9d" },
    { name: "Revenue", value: 25000, color: "#a4de6c" },
  ]

  return {
    monthlyData,
    accountData,
  }
}
