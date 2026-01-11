import { baseTemplate } from "./email-templates"

interface OrderItem {
  name: string
  quantity: number
  price: number
  image?: string
}

interface ShippingAddress {
  name: string
  phone: string
  street: string
  city: string
  state: string
  pincode: string
}

interface OrderEmailData {
  orderId: string
  customerName: string
  items: OrderItem[]
  shippingAddress: ShippingAddress
  subtotal: number
  discount?: number
  deliveryFee: number
  tax: number
  total: number
  paymentMethod: string
  expectedDelivery?: Date
}

// Order confirmation email
export function orderConfirmationEmail(order: OrderEmailData): string {
  const itemsHtml = order.items.map(item => `
    <div class="order-item">
      <div style="flex: 1;">
        <strong>${item.name}</strong><br>
        <span class="text-muted">Qty: ${item.quantity}</span>
      </div>
      <div class="text-right">
        ₹${(item.price * item.quantity).toLocaleString()}
      </div>
    </div>
  `).join("")

  const expectedDate = order.expectedDelivery 
    ? new Date(order.expectedDelivery).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
    : "5-7 business days"

  return baseTemplate(`
    <div class="content">
      <h2>Order Confirmed! 🎉</h2>
      <p>Hi ${order.customerName},</p>
      <p>Thank you for your order. We've received it and will process it shortly.</p>
      
      <div style="background: #f0f9ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
        <strong>Order ID:</strong> #${order.orderId.slice(-8).toUpperCase()}<br>
        <strong>Expected Delivery:</strong> ${expectedDate}
      </div>

      <h3>Order Details</h3>
      ${itemsHtml}

      <div class="order-summary">
        <div class="summary-row">
          <span>Subtotal</span>
          <span>₹${order.subtotal.toLocaleString()}</span>
        </div>
        ${order.discount ? `
        <div class="summary-row" style="color: #388e3c;">
          <span>Discount</span>
          <span>-₹${order.discount.toLocaleString()}</span>
        </div>
        ` : ""}
        <div class="summary-row">
          <span>Delivery</span>
          <span>${order.deliveryFee === 0 ? "Free" : `₹${order.deliveryFee}`}</span>
        </div>
        <div class="summary-row">
          <span>Tax (GST)</span>
          <span>₹${order.tax.toLocaleString()}</span>
        </div>
        <div class="summary-row summary-total">
          <span>Total</span>
          <span>₹${order.total.toLocaleString()}</span>
        </div>
      </div>

      <div class="address-box">
        <strong>Shipping Address</strong><br>
        ${order.shippingAddress.name}<br>
        ${order.shippingAddress.street}<br>
        ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}<br>
        Phone: ${order.shippingAddress.phone}
      </div>

      <p><strong>Payment Method:</strong> ${order.paymentMethod.toUpperCase()}</p>

      <p style="text-align: center; margin-top: 24px;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/account/orders/${order.orderId}" class="button">Track Order</a>
      </p>
    </div>
  `)
}

// Order status update email
export function orderStatusEmail(
  customerName: string,
  orderId: string,
  status: string,
  trackingNumber?: string
): string {
  const statusMessages: Record<string, { title: string; message: string; color: string }> = {
    processing: {
      title: "Order Being Processed",
      message: "Great news! Your order is now being processed and will be shipped soon.",
      color: "#f57c00"
    },
    shipped: {
      title: "Order Shipped! 🚚",
      message: "Your order is on its way! You can track your package using the tracking number below.",
      color: "#7b1fa2"
    },
    delivered: {
      title: "Order Delivered! ✅",
      message: "Your order has been delivered. We hope you love your purchase!",
      color: "#388e3c"
    },
    cancelled: {
      title: "Order Cancelled",
      message: "Your order has been cancelled. If you have any questions, please contact our support team.",
      color: "#d32f2f"
    }
  }

  const statusInfo = statusMessages[status] || {
    title: "Order Update",
    message: `Your order status has been updated to: ${status}`,
    color: "#666"
  }

  return baseTemplate(`
    <div class="content">
      <h2>${statusInfo.title}</h2>
      <p>Hi ${customerName},</p>
      <p>${statusInfo.message}</p>
      
      <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0; border-left: 4px solid ${statusInfo.color};">
        <strong>Order ID:</strong> #${orderId.slice(-8).toUpperCase()}<br>
        <strong>Status:</strong> <span style="color: ${statusInfo.color}; font-weight: bold;">${status.charAt(0).toUpperCase() + status.slice(1)}</span>
        ${trackingNumber ? `<br><strong>Tracking Number:</strong> ${trackingNumber}` : ""}
      </div>

      <p style="text-align: center; margin-top: 24px;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/account/orders/${orderId}" class="button">View Order Details</a>
      </p>
    </div>
  `)
}

// Order delivered review request
export function reviewRequestEmail(customerName: string, orderId: string, productNames: string[]): string {
  return baseTemplate(`
    <div class="content">
      <h2>How was your order? ⭐</h2>
      <p>Hi ${customerName},</p>
      <p>We hope you're enjoying your recent purchase! We'd love to hear your feedback.</p>
      
      <p>You ordered:</p>
      <ul>
        ${productNames.map(name => `<li>${name}</li>`).join("")}
      </ul>

      <p>Your review helps other shoppers make informed decisions and helps us improve our products and services.</p>

      <p style="text-align: center; margin-top: 24px;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/account/orders/${orderId}" class="button">Write a Review</a>
      </p>
    </div>
  `)
}
