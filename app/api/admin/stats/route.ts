import { NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAdmin, isAuthError } from "@/lib/auth"

export async function GET() {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()

    // Date ranges
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    const weekStart = new Date(today)
    weekStart.setDate(weekStart.getDate() - weekStart.getDay()) // Start of week (Sunday)
    
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    
    const quarterMonth = Math.floor(now.getMonth() / 3) * 3
    const quarterStart = new Date(now.getFullYear(), quarterMonth, 1)
    
    const yearStart = new Date(now.getFullYear(), 0, 1)
    
    // Previous periods for comparison
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    const lastWeekStart = new Date(weekStart)
    lastWeekStart.setDate(lastWeekStart.getDate() - 7)
    
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

    const [
      totalOrders,
      totalProducts,
      totalUsers,
      verifiedUsers,
      recentOrders,
      orderStats,
      lowStockProducts,
      ordersByStatus,
      activeProducts,
      // Revenue by period
      todayRevenue,
      yesterdayRevenue,
      weekRevenue,
      lastWeekRevenue,
      monthRevenue,
      lastMonthRevenue,
      quarterRevenue,
      yearRevenue,
      // Order counts by period
      todayOrders,
      weekOrders,
      monthOrders,
    ] = await Promise.all([
      db.collection("orders").countDocuments(),
      db.collection("products").countDocuments(),
      db.collection("users").countDocuments({ role: "user" }),
      db.collection("users").countDocuments({ role: "user", emailVerified: true }),
      db.collection("orders").find({}).sort({ createdAt: -1 }).limit(5).toArray(),
      db.collection("orders").aggregate([
        { $group: { _id: null, totalRevenue: { $sum: "$total" }, avgOrderValue: { $avg: "$total" } } }
      ]).toArray(),
      db.collection("products").find({ stock: { $lte: 5 } }).project({ name: 1, stock: 1 }).sort({ stock: 1 }).limit(10).toArray(),
      db.collection("orders").aggregate([{ $group: { _id: "$orderStatus", count: { $sum: 1 } } }]).toArray(),
      db.collection("products").countDocuments({ stock: { $gt: 0 } }),
      // Today's revenue
      db.collection("orders").aggregate([
        { $match: { createdAt: { $gte: today, $lt: tomorrow } } },
        { $group: { _id: null, revenue: { $sum: "$total" } } }
      ]).toArray(),
      // Yesterday's revenue
      db.collection("orders").aggregate([
        { $match: { createdAt: { $gte: yesterday, $lt: today } } },
        { $group: { _id: null, revenue: { $sum: "$total" } } }
      ]).toArray(),
      // This week's revenue
      db.collection("orders").aggregate([
        { $match: { createdAt: { $gte: weekStart } } },
        { $group: { _id: null, revenue: { $sum: "$total" } } }
      ]).toArray(),
      // Last week's revenue
      db.collection("orders").aggregate([
        { $match: { createdAt: { $gte: lastWeekStart, $lt: weekStart } } },
        { $group: { _id: null, revenue: { $sum: "$total" } } }
      ]).toArray(),
      // This month's revenue
      db.collection("orders").aggregate([
        { $match: { createdAt: { $gte: monthStart } } },
        { $group: { _id: null, revenue: { $sum: "$total" } } }
      ]).toArray(),
      // Last month's revenue
      db.collection("orders").aggregate([
        { $match: { createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
        { $group: { _id: null, revenue: { $sum: "$total" } } }
      ]).toArray(),
      // This quarter's revenue
      db.collection("orders").aggregate([
        { $match: { createdAt: { $gte: quarterStart } } },
        { $group: { _id: null, revenue: { $sum: "$total" } } }
      ]).toArray(),
      // This year's revenue
      db.collection("orders").aggregate([
        { $match: { createdAt: { $gte: yearStart } } },
        { $group: { _id: null, revenue: { $sum: "$total" } } }
      ]).toArray(),
      // Order counts
      db.collection("orders").countDocuments({ createdAt: { $gte: today, $lt: tomorrow } }),
      db.collection("orders").countDocuments({ createdAt: { $gte: weekStart } }),
      db.collection("orders").countDocuments({ createdAt: { $gte: monthStart } }),
    ])

    const stats = orderStats[0] || { totalRevenue: 0, avgOrderValue: 0 }
    
    // Convert ordersByStatus array to object
    const statusCounts: Record<string, number> = {}
    ordersByStatus.forEach((item: { _id: string; count: number }) => {
      statusCounts[item._id] = item.count
    })

    // Calculate growth percentages
    const todayRev = todayRevenue[0]?.revenue || 0
    const yesterdayRev = yesterdayRevenue[0]?.revenue || 0
    const weekRev = weekRevenue[0]?.revenue || 0
    const lastWeekRev = lastWeekRevenue[0]?.revenue || 0
    const monthRev = monthRevenue[0]?.revenue || 0
    const lastMonthRev = lastMonthRevenue[0]?.revenue || 0

    const calcGrowth = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0
      return Math.round(((current - previous) / previous) * 100)
    }

    return NextResponse.json({
      totalOrders,
      totalProducts,
      activeProducts,
      totalUsers,
      verifiedUsers,
      totalRevenue: stats.totalRevenue,
      avgOrderValue: Math.round(stats.avgOrderValue || 0),
      recentOrders,
      lowStockProducts,
      ordersByStatus: statusCounts,
      pendingOrders: statusCounts.placed || 0,
      // Detailed revenue stats
      revenue: {
        today: todayRev,
        todayGrowth: calcGrowth(todayRev, yesterdayRev),
        week: weekRev,
        weekGrowth: calcGrowth(weekRev, lastWeekRev),
        month: monthRev,
        monthGrowth: calcGrowth(monthRev, lastMonthRev),
        quarter: quarterRevenue[0]?.revenue || 0,
        year: yearRevenue[0]?.revenue || 0,
      },
      // Order counts by period
      orders: {
        today: todayOrders,
        week: weekOrders,
        month: monthOrders,
      }
    })
  } catch (error) {
    console.error("Admin stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
