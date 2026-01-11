"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  DollarSign, 
  Package, 
  ShoppingCart, 
  Users, 
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Eye,
  Clock,
  AlertTriangle,
  CheckCircle,
  Plus,
  RefreshCw,
  Calendar,
  BarChart3
} from "lucide-react"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const statusColors: Record<string, string> = {
  placed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  processing: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  shipped: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  delivered: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
}

export default function AdminDashboard() {
  const { data, isLoading, mutate } = useSWR("/api/admin/stats", fetcher)
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = async () => {
    setRefreshing(true)
    await mutate()
    setRefreshing(false)
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Here&apos;s what&apos;s happening.</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-secondary rounded w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-secondary rounded w-3/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const stats = data || {}
  const lowStockProducts = stats.lowStockProducts || []
  const pendingOrders = stats.pendingOrders || 0
  const revenue = stats.revenue || { today: 0, week: 0, month: 0, quarter: 0, year: 0, todayGrowth: 0, weekGrowth: 0, monthGrowth: 0 }
  const orderCounts = stats.orders || { today: 0, week: 0, month: 0 }

  const formatCurrency = (amount: number) => {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`
    return `₹${amount.toLocaleString()}`
  }

  const GrowthIndicator = ({ value }: { value: number }) => {
    if (value === 0) return <span className="text-xs text-muted-foreground">No change</span>
    const isPositive = value > 0
    return (
      <span className={`text-xs flex items-center gap-0.5 ${isPositive ? "text-green-600" : "text-red-600"}`}>
        {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
        {Math.abs(value)}%
      </span>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here&apos;s what&apos;s happening.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Link href="/admin/products">
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      {/* Alert Banners */}
      {(pendingOrders > 0 || lowStockProducts.length > 0) && (
        <div className="grid gap-3 md:grid-cols-2">
          {pendingOrders > 0 && (
            <Link href="/admin/orders?status=placed">
              <div className="flex items-center gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors cursor-pointer">
                <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                <div className="flex-1">
                  <p className="font-medium text-yellow-800 dark:text-yellow-200">{pendingOrders} orders awaiting processing</p>
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">Click to view and process</p>
                </div>
                <ArrowRight className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              </div>
            </Link>
          )}
          {lowStockProducts.length > 0 && (
            <Link href="/admin/products?lowStock=true">
              <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors cursor-pointer">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                <div className="flex-1">
                  <p className="font-medium text-red-800 dark:text-red-200">{lowStockProducts.length} products low on stock</p>
                  <p className="text-sm text-red-600 dark:text-red-400">Click to restock inventory</p>
                </div>
                <ArrowRight className="h-4 w-4 text-red-600 dark:text-red-400" />
              </div>
            </Link>
          )}
        </div>
      )}

      {/* Revenue Overview Card */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium">Revenue Overview</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="today" className="w-full">
            <TabsList className="grid w-full grid-cols-5 h-9">
              <TabsTrigger value="today" className="text-xs">Today</TabsTrigger>
              <TabsTrigger value="week" className="text-xs">Week</TabsTrigger>
              <TabsTrigger value="month" className="text-xs">Month</TabsTrigger>
              <TabsTrigger value="quarter" className="text-xs">Quarter</TabsTrigger>
              <TabsTrigger value="year" className="text-xs">Year</TabsTrigger>
            </TabsList>
            <TabsContent value="today" className="mt-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-bold">{formatCurrency(revenue.today)}</p>
                  <p className="text-sm text-muted-foreground mt-1">{orderCounts.today} orders today</p>
                </div>
                <div className="text-right">
                  <GrowthIndicator value={revenue.todayGrowth} />
                  <p className="text-xs text-muted-foreground">vs yesterday</p>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="week" className="mt-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-bold">{formatCurrency(revenue.week)}</p>
                  <p className="text-sm text-muted-foreground mt-1">{orderCounts.week} orders this week</p>
                </div>
                <div className="text-right">
                  <GrowthIndicator value={revenue.weekGrowth} />
                  <p className="text-xs text-muted-foreground">vs last week</p>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="month" className="mt-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-bold">{formatCurrency(revenue.month)}</p>
                  <p className="text-sm text-muted-foreground mt-1">{orderCounts.month} orders this month</p>
                </div>
                <div className="text-right">
                  <GrowthIndicator value={revenue.monthGrowth} />
                  <p className="text-xs text-muted-foreground">vs last month</p>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="quarter" className="mt-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-bold">{formatCurrency(revenue.quarter)}</p>
                  <p className="text-sm text-muted-foreground mt-1">This quarter (Q{Math.floor(new Date().getMonth() / 3) + 1})</p>
                </div>
                <div className="text-right">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </TabsContent>
            <TabsContent value="year" className="mt-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-bold">{formatCurrency(revenue.year)}</p>
                  <p className="text-sm text-muted-foreground mt-1">Year {new Date().getFullYear()}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">All time: {formatCurrency(stats.totalRevenue || 0)}</p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Stats Cards - Clickable */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/orders">
          <Card className="hover:shadow-md hover:border-primary/50 transition-all cursor-pointer group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">All Time Revenue</CardTitle>
              <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue || 0)}</div>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-muted-foreground">Avg: ₹{(stats.avgOrderValue || 0).toLocaleString()}/order</p>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/orders">
          <Card className="hover:shadow-md hover:border-primary/50 transition-all cursor-pointer group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
              <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <ShoppingCart className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalOrders || 0}</div>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-muted-foreground">Today: {orderCounts.today} orders</p>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/products">
          <Card className="hover:shadow-md hover:border-primary/50 transition-all cursor-pointer group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Products</CardTitle>
              <div className="h-8 w-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <Package className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalProducts || 0}</div>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-muted-foreground">{stats.activeProducts || 0} active</p>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/users">
          <Card className="hover:shadow-md hover:border-primary/50 transition-all cursor-pointer group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Customers</CardTitle>
              <div className="h-8 w-8 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                <Users className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers || 0}</div>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-muted-foreground">{stats.verifiedUsers || 0} verified</p>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/admin/products" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="h-4 w-4 mr-2" />
                Add New Product
              </Button>
            </Link>
            <Link href="/admin/categories" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </Link>
            <Link href="/admin/coupons" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="h-4 w-4 mr-2" />
                Create Coupon
              </Button>
            </Link>
            <Link href="/admin/orders" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Eye className="h-4 w-4 mr-2" />
                View All Orders
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Order Status Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Order Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { status: "placed", label: "Placed", count: stats.ordersByStatus?.placed || 0 },
                { status: "processing", label: "Processing", count: stats.ordersByStatus?.processing || 0 },
                { status: "shipped", label: "Shipped", count: stats.ordersByStatus?.shipped || 0 },
                { status: "delivered", label: "Delivered", count: stats.ordersByStatus?.delivered || 0 },
              ].map((item) => (
                <Link key={item.status} href={`/admin/orders?status=${item.status}`}>
                  <div className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary transition-colors cursor-pointer">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        item.status === "placed" ? "bg-blue-500" :
                        item.status === "processing" ? "bg-yellow-500" :
                        item.status === "shipped" ? "bg-purple-500" : "bg-green-500"
                      }`} />
                      <span className="text-sm">{item.label}</span>
                    </div>
                    <span className="text-sm font-medium">{item.count}</span>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Low Stock Alert</CardTitle>
              <Badge variant="destructive" className="text-xs">{lowStockProducts.length}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length > 0 ? (
              <div className="space-y-2">
                {lowStockProducts.slice(0, 4).map((product: { _id: string; name: string; stock: number }) => (
                  <Link key={product._id} href="/admin/products">
                    <div className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary transition-colors cursor-pointer">
                      <span className="text-sm truncate max-w-[150px]">{product.name}</span>
                      <Badge variant="outline" className="text-destructive border-destructive">
                        {product.stock} left
                      </Badge>
                    </div>
                  </Link>
                ))}
                {lowStockProducts.length > 4 && (
                  <Link href="/admin/products?lowStock=true">
                    <p className="text-xs text-center text-muted-foreground hover:text-foreground cursor-pointer pt-2">
                      +{lowStockProducts.length - 4} more items
                    </p>
                  </Link>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-4 text-center">
                <CheckCircle className="h-8 w-8 text-green-500 mb-2" />
                <p className="text-sm text-muted-foreground">All products well stocked!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Orders</CardTitle>
          <Link href="/admin/orders">
            <Button variant="ghost" size="sm">
              View All
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {stats.recentOrders?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentOrders.map(
                (order: {
                  _id: string
                  total: number
                  orderStatus: string
                  createdAt: string
                  shippingAddress: { name: string }
                  items: { name: string }[]
                }) => (
                  <Link key={order._id} href="/admin/orders">
                    <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors cursor-pointer">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <p className="font-mono font-medium">#{order._id.slice(-8).toUpperCase()}</p>
                          <Badge className={statusColors[order.orderStatus] || "bg-secondary"}>
                            {order.orderStatus?.charAt(0).toUpperCase() + order.orderStatus?.slice(1)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {order.shippingAddress?.name || "Guest"} • {order.items?.length || 0} items
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">₹{order.total?.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </p>
                      </div>
                    </div>
                  </Link>
                ),
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No orders yet</p>
              <p className="text-sm text-muted-foreground">Orders will appear here once customers start purchasing.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
