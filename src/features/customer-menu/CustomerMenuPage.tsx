import { useMemo, useRef, useState } from 'react';
import { Bell, ChevronLeft, ChevronRight, HelpCircle, ShoppingBag, Sparkles, X } from 'lucide-react';
import { BotanicalHeroHeader } from '@/features/customer-menu/components/BotanicalHeroHeader';
import { CategoryFilterStrip } from '@/features/customer-menu/components/CategoryFilterStrip';
import { ExploreMoodSection } from '@/features/customer-menu/components/ExploreMoodSection';
import { MenuCard } from '@/features/customer-menu/components/MenuCard';
import { ModifierModal } from '@/features/customer-menu/components/ModifierModal';
import {
  MOCK_CATEGORIES,
  MOCK_MENU_ITEMS,
  type MoodTag,
  type StorefrontMenuItem,
} from '@/features/customer-menu/data/mockCafeData';
import {
  NicknameSheet,
  OrderPanel,
  SplitBillModal,
  useGuestOrderState,
} from '@/features/ordering';
import type { DietTag } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

export function CustomerMenuPage() {
  const {
    cafe,
    tables,
    session,
    activeTable,
    setGuestSession,
    toggleGroupOrder,
    favoriteIds,
    toggleFavorite,
    instructionScope,
    setInstructionScope,
    orderInstructions,
    setOrderInstructions,
    callWaiter,
    cart,
    cartItemCount,
    cartSubtotalPaise,
    cartTaxPaise,
    cartTotalPaise,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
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
  const [selectedMood, setSelectedMood] = useState<MoodTag | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [pageIndex, setPageIndex] = useState(0);

  const [customizingItem, setCustomizingItem] = useState<StorefrontMenuItem | null>(null);
  const [isNicknameOpen, setIsNicknameOpen] = useState(false);
  const [isMobileOrderOpen, setIsMobileOrderOpen] = useState(false);
  const [isSplitBillOpen, setIsSplitBillOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [waiterToastVisible, setWaiterToastVisible] = useState(false);
  const [orderPanelTab, setOrderPanelTab] = useState<'cart' | 'track'>('cart');

  const menuSectionRef = useRef<HTMLElement | null>(null);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return MOCK_MENU_ITEMS.filter((item) => {
      if (selectedCategoryId !== 'all' && item.categoryId !== selectedCategoryId) return false;
      if (selectedDiet !== 'all' && item.dietTag !== selectedDiet) return false;
      if (selectedMood) {
        if (selectedMood === 'under_299' && item.pricePaise > 29900) return false;
        if (selectedMood !== 'under_299' && !item.moodTags.includes(selectedMood)) return false;
      }
      if (query) {
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc) return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategoryId, selectedDiet, selectedMood]);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePageIndex = Math.min(pageIndex, totalPages - 1);
  const visibleItems = filteredItems.slice(
    safePageIndex * pageSize,
    safePageIndex * pageSize + pageSize
  );

  const handleSelectNav = (nav: 'order' | 'my-order') => {
    if (nav === 'my-order') {
      setOrderPanelTab('track');
      setIsMobileOrderOpen(true);
    } else {
      setOrderPanelTab('cart');
      menuSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCallWaiter = () => {
    callWaiter();
    setWaiterToastVisible(true);
    window.setTimeout(() => setWaiterToastVisible(false), 3500);
  };

  const handleSelectMood = (mood: MoodTag | null) => {
    setSelectedMood(mood);
    setPageIndex(0);
    if (mood) {
      menuSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen pb-24 lg:pb-14">
      <BotanicalHeroHeader
        cafe={cafe}
        session={session}
        activeTable={activeTable}
        activeOrdersCount={activeOrders.length}
        activeNav={orderPanelTab === 'track' ? 'my-order' : 'order'}
        onSelectNav={handleSelectNav}
        onOpenNicknameSheet={() => setIsNicknameOpen(true)}
        onCallWaiter={handleCallWaiter}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      {waiterToastVisible && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-50 flex items-center gap-2.5 rounded-full border border-primary-border bg-surface px-4 py-2.5 text-xs font-semibold text-espresso shadow-card"
        >
          <Bell className="h-4 w-4 text-primary" strokeWidth={1.75} />
          <span>
            Staff notified for {activeTable ? activeTable.code : 'Counter'} · {session.nickname}
          </span>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          {/* Left column: Category Strip, Brewed Favorites, Explore by Mood */}
          <div className="space-y-8 pt-2">
            <CategoryFilterStrip
              categories={MOCK_CATEGORIES}
              selectedCategoryId={selectedCategoryId}
              selectedDiet={selectedDiet}
              searchQuery={searchQuery}
              onSelectCategory={(id) => {
                setSelectedCategoryId(id);
                setPageIndex(0);
              }}
              onSelectDiet={(diet) => {
                setSelectedDiet(diet);
                setPageIndex(0);
              }}
              onSearchChange={(q) => {
                setSearchQuery(q);
                setPageIndex(0);
              }}
            />

            <section ref={menuSectionRef} id="menu-grid" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl font-bold text-espresso">
                    Brewed Favorites
                  </h2>
                  <Sparkles className="h-5 w-5 text-amber-accent" strokeWidth={1.75} />
                  {selectedMood && (
                    <button
                      type="button"
                      onClick={() => setSelectedMood(null)}
                      className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary hover:bg-primary-border/50"
                    >
                      Mood filter active ×
                    </button>
                  )}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePageIndex === 0}
                      onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                      aria-label="Previous menu items"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-default bg-surface text-espresso hover:bg-surface-subtle disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      disabled={safePageIndex >= totalPages - 1}
                      onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
                      aria-label="Next menu items"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-default bg-surface text-espresso hover:bg-surface-subtle disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>
                )}
              </div>

              {visibleItems.length === 0 ? (
                <div className="cafe-card p-10 text-center">
                  <p className="font-display text-lg font-bold text-espresso">
                    No menu items match your filters
                  </p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Try clearing your search, category, or mood filter.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {visibleItems.map((item) => (
                    <MenuCard
                      key={item.id}
                      item={item}
                      isFavorite={favoriteIds.includes(item.id)}
                      onToggleFavorite={toggleFavorite}
                      onQuickAdd={(selected) => addToCart(selected, [], 1, '')}
                      onCustomize={(selected) => setCustomizingItem(selected)}
                    />
                  ))}
                </div>
              )}
            </section>

            <ExploreMoodSection selectedMood={selectedMood} onSelectMood={handleSelectMood} />
          </div>

          {/* Right column: Floating Your Order panel overlapping hero wave */}
          <div className="hidden lg:sticky lg:top-6 lg:-mt-20 lg:block">
            <OrderPanel
              session={session}
              cart={cart}
              cartItemCount={cartItemCount}
              cartSubtotalPaise={cartSubtotalPaise}
              cartTaxPaise={cartTaxPaise}
              cartTotalPaise={cartTotalPaise}
              orders={orders}
              billSubtotalPaise={billSubtotalPaise}
              billTaxPaise={billTaxPaise}
              billTotalPaise={billTotalPaise}
              isGstEnabled={cafe.isGstEnabled}
              taxRate={cafe.taxRate}
              instructionScope={instructionScope}
              orderInstructions={orderInstructions}
              activeTab={orderPanelTab}
              onTabChange={setOrderPanelTab}
              onChangeInstructionScope={setInstructionScope}
              onChangeOrderInstructions={setOrderInstructions}
              onToggleGroupOrder={toggleGroupOrder}
              onUpdateCartQuantity={updateCartQuantity}
              onRemoveFromCart={removeFromCart}
              onClearCart={clearCart}
              onPlaceOrder={placeOrder}
              onCancelOrder={cancelOrder}
              onAdvanceMockStatus={advanceMockOrderStatus}
              onOpenSplitBill={() => setIsSplitBillOpen(true)}
            />
          </div>
        </div>
      </main>

      {/* Mobile sticky bottom summary bar */}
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
                  ? `View Order (${cartItemCount})`
                  : `My Order · Bill #${session.billNumber}`}
              </span>
            </span>
            <span className="price">
              {formatINR(cartItemCount > 0 ? cartTotalPaise : billTotalPaise)}
            </span>
          </button>
        </div>
      )}

      {/* Mobile full-height order drawer */}
      {isMobileOrderOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-end lg:hidden"
          style={{ backgroundColor: 'var(--color-scrim)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile order drawer"
        >
          <div className="max-h-[90vh] overflow-y-auto rounded-t-[24px] bg-canvas p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-lg font-bold text-espresso">Your Order &amp; Bill</p>
              <button
                type="button"
                onClick={() => setIsMobileOrderOpen(false)}
                aria-label="Close order drawer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-surface text-ink-secondary"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            <OrderPanel
              session={session}
              cart={cart}
              cartItemCount={cartItemCount}
              cartSubtotalPaise={cartSubtotalPaise}
              cartTaxPaise={cartTaxPaise}
              cartTotalPaise={cartTotalPaise}
              orders={orders}
              billSubtotalPaise={billSubtotalPaise}
              billTaxPaise={billTaxPaise}
              billTotalPaise={billTotalPaise}
              isGstEnabled={cafe.isGstEnabled}
              taxRate={cafe.taxRate}
              instructionScope={instructionScope}
              orderInstructions={orderInstructions}
              activeTab={orderPanelTab}
              onTabChange={setOrderPanelTab}
              onChangeInstructionScope={setInstructionScope}
              onChangeOrderInstructions={setOrderInstructions}
              onToggleGroupOrder={toggleGroupOrder}
              onUpdateCartQuantity={updateCartQuantity}
              onRemoveFromCart={removeFromCart}
              onClearCart={clearCart}
              onPlaceOrder={placeOrder}
              onCancelOrder={cancelOrder}
              onAdvanceMockStatus={advanceMockOrderStatus}
              onOpenSplitBill={() => {
                setIsMobileOrderOpen(false);
                setIsSplitBillOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* Help Modal */}
      {isHelpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'var(--color-scrim)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-modal-title"
        >
          <div className="cafe-card w-full max-w-md space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-primary" strokeWidth={1.75} />
                <h2 id="help-modal-title" className="text-lg font-bold text-espresso">
                  How Ordering Works
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                aria-label="Close help"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle text-ink-secondary"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>1. Confirm your table &amp; nickname—no login or phone number required.</li>
              <li>2. Customize drinks/food and place your order directly to the kitchen.</li>
              <li>3. You can cancel or edit before preparation begins.</li>
              <li>4. Split your group bill anytime and settle via Cash or Cafe UPI QR.</li>
            </ul>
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
        initialGuestCountLabel={session.guestCountLabel}
        tables={tables}
        onClose={() => setIsNicknameOpen(false)}
        onConfirm={setGuestSession}
      />

      <SplitBillModal
        isOpen={isSplitBillOpen}
        billTotalPaise={billTotalPaise}
        cartTotalPaise={cartTotalPaise}
        activeOrders={activeOrders}
        cart={cart}
        onClose={() => setIsSplitBillOpen(false)}
      />
    </div>
  );
}
