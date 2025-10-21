'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCartStore } from '@/store/useCartStore';
import { orderService } from '@/services/orderService';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import SuccessState from '@/components/SuccessState';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const tenantId = params.tenantId as string;
  const tableId = params.tableId as string;

  const { items, getTotalAmount, clearCart } = useCartStore();
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await orderService.createOrder(tenantId, {
        tableId,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          notes: item.notes,
        })),
        notes,
      });

      setOrderNumber(order.orderNumber);
      setOrderPlaced(true);
      clearCart();
      toast.success('Order placed successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <SuccessState
        title="Order Placed Successfully!"
        subtitle="Your order number is"
        highlightText={orderNumber}
        description="Your order has been sent to the kitchen. We'll bring it to your table soon!"
        action={{
          label: 'Back to Menu',
          onClick: () => router.push(`/menu/${tenantId}/${tableId}`),
        }}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        type="cart"
        title="Your cart is empty"
        description="Add some items to your cart before checking out."
        action={{
          label: 'Back to Menu',
          onClick: () => router.push(`/menu/${tenantId}/${tableId}`),
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader title="Checkout" onBack={() => router.back()} />

      <main className="max-w-3xl mx-auto px-6 py-6">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.menuItemId}
                className="py-3 border-b border-gray-200 last:border-b-0"
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-semibold text-gray-900 text-base flex-1 pr-4">
                    {item.name}
                  </h3>
                  <span className="font-semibold text-gray-900 text-base">
                    ₹{item.price * item.quantity}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  ₹{item.price} × {item.quantity}
                </p>
                {item.notes && (
                  <p className="text-xs text-gray-500 italic mt-1">
                    Note: {item.notes}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-300">
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-gray-900">Total</span>
              <span className="text-2xl font-bold text-orange-500">
                ₹{getTotalAmount()}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Additional Notes</h2>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any special requests? (optional)"
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none text-gray-900"
          />
        </div>

        <button
          onClick={handlePlaceOrder}
          disabled={isSubmitting}
          className="w-full py-4 bg-orange-500 text-white rounded-lg font-semibold text-base hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center shadow-sm"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2" />
              Placing Order...
            </>
          ) : (
            'Place Order'
          )}
        </button>

        <p className="text-xs text-gray-500 text-center mt-4">
          By placing this order, you agree to our terms and conditions
        </p>
      </main>
    </div>
  );
}

