'use client';

import { useState } from 'react';
import { useCartStore } from '@/store/useCartStore';
import { orderService } from '@/services/orderService';
import { X, ShoppingCart, Trash2 } from 'lucide-react';
import SuccessState from './SuccessState';
import toast from 'react-hot-toast';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  tenantId: string;
  tableId: string;
  onOrderSuccess?: () => void;
}

export default function CartDrawer({ 
  isOpen, 
  onClose, 
  tenantId, 
  tableId,
  onOrderSuccess 
}: CartDrawerProps) {
  const { items, updateQuantity, removeItem, getTotalAmount, getTotalItems, clearCart } = useCartStore();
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
        notes: '',
      });

      setOrderNumber(order.orderNumber);
      setOrderPlaced(true);
      clearCart();
      toast.success('Order placed successfully!');
      
      // Wait a bit then redirect
      setTimeout(() => {
        setOrderPlaced(false);
        onClose();
        onOrderSuccess?.();
      }, 3000);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  // Show success modal
  if (orderPlaced) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black bg-opacity-50">
        <div className="max-w-md w-full">
          <SuccessState
            title="Order Placed Successfully!"
            subtitle="Your order number is"
            highlightText={orderNumber}
            description="Your order has been sent to the kitchen. We'll bring it to your table soon!"
          />
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md theme-card-bg shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 theme-border border-b">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-6 h-6 theme-text-primary" />
            <h2 className="text-xl font-bold theme-text-heading">Your Cart</h2>
            <span className="text-sm font-medium px-2.5 py-0.5 rounded-full min-w-[24px] text-center theme-button">
              {getTotalItems()}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:opacity-80 rounded transition-colors"
          >
            <X className="w-6 h-6 theme-text-primary" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto theme-bg">
          {items.length === 0 ? (
            <div className="text-center py-12 theme-text-secondary">
              <ShoppingCart size={48} className="mx-auto mb-4 opacity-50" />
              <p>Your cart is empty</p>
            </div>
          ) : (
            <div>
              {items.map((item) => (
                <div
                  key={item.menuItemId}
                  className="theme-card-bg px-6 py-5 mb-3"
                >
                  {/* Item Header */}
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 pr-4">
                      <h3 className="font-semibold theme-text-primary text-base mb-1">
                        {item.name}
                      </h3>
                      <p className="text-sm theme-text-price font-medium">
                        ₹{item.price}
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(item.menuItemId)}
                      className="p-1 hover:opacity-80 rounded transition-colors"
                      aria-label="Remove item"
                      style={{ color: 'var(--theme-primaryColor)' }}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Quantity Controls and Total */}
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-4 theme-card-bg rounded-lg theme-border border px-3 py-2">
                      <button
                        onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                        className="theme-text-secondary hover:opacity-80 font-bold text-lg w-6 h-6 flex items-center justify-center"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="font-semibold theme-text-primary min-w-[20px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                        className="theme-text-secondary hover:opacity-80 font-bold text-lg w-6 h-6 flex items-center justify-center"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-semibold theme-text-price text-base">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="theme-border border-t theme-card-bg px-6 py-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xl font-bold theme-text-heading">Total</span>
              <span className="text-2xl font-bold theme-text-price">
                ₹{getTotalAmount()}
              </span>
            </div>
            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
              className="w-full py-4 rounded-lg font-semibold text-base hover:opacity-90 transition-colors shadow-sm disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center theme-button"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2" />
                  Placing Order...
                </>
              ) : (
                'Place Your Order'
              )}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

