import { useMemo, useState } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import { CafeIntroBanner } from '@/features/customer-menu/components/CafeIntroBanner';
import { MenuCard } from '@/features/customer-menu/components/MenuCard';
import { MenuFilters } from '@/features/customer-menu/components/MenuFilters';
import { ModifierModal } from '@/features/customer-menu/components/ModifierModal';
import { StorefrontHeader } from '@/features/customer-menu/components/StorefrontHeader';
import { MOCK_CATEGORIES, MOCK_MENU_ITEMS } from '@/features/customer-menu/data/mockCafeData';
import {
  NicknameSheet,
  OrderPanel,
  SplitBillModal,
  useGuestOrderState,
} from '@/features/ordering';
import type { DietTag, MenuItem } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

export function CustomerMenuPage() {
  const {
    cafe,
    tables,
    session,
    activeTable,
    hasConfirmedSession,
    setGuestSession,
    cart,
    cartItemCount,
    cartSubtotalPaise,
    cartTaxPaise,
    cartTotalPaise,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    orders,
    activeOrders,
    billSubtotalPaise,
    billTaxPaise,
    billTotalPaise,
    placeOrder,
    cancelOrder,
    advanceMockOrderStatus,
  } = useGuestOrderState();

  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [selectedDiet, setSelectedDiet] = useState<DietTag | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [isNicknameOpen, setIsNicknameOpen] = useState(false);
  const [isMobileOrderOpen, setIsMobileOrderOpen] = useState(false);
  const [isSplitBillOpen, setIsSplitBillOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return MOCK_MENU_ITEMS.filter((item) => {
      if (selectedCategoryId !== 'all' && item.categoryId !== selectedCategoryId) return false;
      if (selectedDiet !== 'all' && item.dietTag !== selectedDiet) return false;
      if (query) {
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc) return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategoryId, selectedDiet]);

  return (
    <div className="min-h-screen pb-24 lg:pb-12">
      <StorefrontHeader
        cafe={cafe}
        session={session}
        activeTable={activeTable}
        cartItemCount={cartItemCount}
        cartTotalPaise={cartTotalPaise}
        billTotalPaise={billTotalPaise}
        onOpenNicknameSheet={() => setIsNicknameOpen(true)}
        onOpenMobileOrderSheet={() => setIsMobileOrderOpen(true)}
        onOpenSplitBill={() => setIsSplitBillOpen(true)}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <CafeIntroBanner
          cafe={cafe}
          session={session}
          activeTable={activeTable}
          hasConfirmedSession={hasConfirmedSession}
          onOpenNicknameSheet={() => setIsNicknameOpen(true)}
        />

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <section id="menu-grid" className="space-y-5">
            <MenuFilters
              categories={MOCK_CATEGORIES}
              selectedCategoryId={selectedCategoryId}
              selectedDiet={selectedDiet}
              searchQuery={searchQuery}
              onSelectCategory={setSelectedCategoryId}
              onSelectDiet={setSelectedDiet}
              onSearchChange={setSearchQuery}
            />

            {filteredItems.length === 0 ? (
              <div className="cafe-card p-10 text-center">
                <p className="font-display text-lg font-bold text-espresso">
                  No menu items match your filters
                </p>
                <p className="mt-1 text-sm text-ink-secondary">
                  Try clearing your search or switching dietary tags.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredItems.map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    onQuickAdd={(selected) => addToCart(selected, [], 1, '')}
                    onCustomize={(selected) => setCustomizingItem(selected)}
                  />
                ))}
              </div>
            )}
          </section>

          <div className="hidden lg:sticky lg:top-24 lg:block">
            <OrderPanel
              session={session}
              activeTable={activeTable}
              cart={cart}
              cartSubtotalPaise={cartSubtotalPaise}
              cartTaxPaise={cartTaxPaise}
              cartTotalPaise={cartTotalPaise}
              orders={orders}
              billSubtotalPaise={billSubtotalPaise}
              billTaxPaise={billTaxPaise}
              billTotalPaise={billTotalPaise}
              isGstEnabled={cafe.isGstEnabled}
              taxRate={cafe.taxRate}
              onUpdateCartQuantity={updateCartQuantity}
              onRemoveFromCart={removeFromCart}
              onPlaceOrder={placeOrder}
              onCancelOrder={cancelOrder}
              onAdvanceMockStatus={advanceMockOrderStatus}
              onOpenSplitBill={() => setIsSplitBillOpen(true)}
              onOpenNicknameSheet={() => setIsNicknameOpen(true)}
            />
          </div>
        </div>
      </main>

      {(cartItemCount > 0 || orders.length > 0) && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-surface/95 px-4 py-3 backdrop-blur-sm lg:hidden">
          <button
            type="button"
            onClick={() => setIsMobileOrderOpen(true)}
            className="cafe-primary w-full justify-between"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
              <span>
                {cartItemCount > 0
                  ? `${cartItemCount} item${cartItemCount > 1 ? 's' : ''} in cart`
                  : `Open Bill #${session.billNumber}`}
              </span>
            </span>
            <span className="price">
              {formatINR(cartItemCount > 0 ? cartTotalPaise : billTotalPaise)}
            </span>
          </button>
        </div>
      )}

      {isMobileOrderOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-end lg:hidden"
          style={{ backgroundColor: 'var(--color-scrim)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile order and bill drawer"
        >
          <div className="max-h-[90vh] overflow-y-auto rounded-t-[20px] bg-canvas p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-lg font-bold text-espresso">Your Order &amp; Bill</p>
              <button
                type="button"
                onClick={() => setIsMobileOrderOpen(false)}
                aria-label="Close order drawer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-border-subtle bg-surface text-ink-secondary"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            <OrderPanel
              session={session}
              activeTable={activeTable}
              cart={cart}
              cartSubtotalPaise={cartSubtotalPaise}
              cartTaxPaise={cartTaxPaise}
              cartTotalPaise={cartTotalPaise}
              orders={orders}
              billSubtotalPaise={billSubtotalPaise}
              billTaxPaise={billTaxPaise}
              billTotalPaise={billTotalPaise}
              isGstEnabled={cafe.isGstEnabled}
              taxRate={cafe.taxRate}
              onUpdateCartQuantity={updateCartQuantity}
              onRemoveFromCart={removeFromCart}
              onPlaceOrder={placeOrder}
              onCancelOrder={cancelOrder}
              onAdvanceMockStatus={advanceMockOrderStatus}
              onOpenSplitBill={() => {
                setIsMobileOrderOpen(false);
                setIsSplitBillOpen(true);
              }}
              onOpenNicknameSheet={() => {
                setIsMobileOrderOpen(false);
                setIsNicknameOpen(true);
              }}
            />
          </div>
        </div>
      )}

      <ModifierModal
        item={customizingItem}
        onClose={() => setCustomizingItem(null)}
        onConfirm={addToCart}
      />

      <NicknameSheet
        isOpen={isNicknameOpen}
        initialNickname={session.nickname}
        initialOrderType={session.orderType}
        initialTableId={session.tableId}
        tables={tables}
        onClose={() => setIsNicknameOpen(false)}
        onConfirm={setGuestSession}
      />

      <SplitBillModal
        isOpen={isSplitBillOpen}
        billTotalPaise={billTotalPaise}
        activeOrders={activeOrders}
        onClose={() => setIsSplitBillOpen(false)}
      />
    </div>
  );
}
