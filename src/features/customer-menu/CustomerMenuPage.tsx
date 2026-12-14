import { useMemo, useState } from 'react';
import { CartRail } from '@/features/customer-menu/components/CartRail';
import { CustomizationModal } from '@/features/customer-menu/components/CustomizationModal';
import {
  Header,
  type NavSectionId,
} from '@/features/customer-menu/components/Header';
import { HeroSection } from '@/features/customer-menu/components/HeroSection';
import { MenuSection } from '@/features/customer-menu/components/MenuSection';
import { SplitBillModal } from '@/features/customer-menu/components/SplitBillModal';
import { VibeSection } from '@/features/customer-menu/components/VibeSection';
import { MOCK_MENU_ITEMS } from '@/features/customer-menu/data/mockMenu';
import { useCartState } from '@/features/customer-menu/hooks/useCartState';
import type {
  DietFilter,
  DiscoveryFilter,
  MenuItem,
  VibeId,
} from '@/shared/types/pos';

export function CustomerMenuPage() {
  const cart = useCartState();
  const [activeSection, setActiveSection] = useState<NavSectionId>('discover');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [discoveryFilter, setDiscoveryFilter] =
    useState<DiscoveryFilter>('recommended');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<DietFilter>('all');
  const [activeVibe, setActiveVibe] = useState<VibeId | null>(null);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [isSplitOpen, setIsSplitOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return MOCK_MENU_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }

      if (selectedCategory === 'all' && !activeVibe && !query) {
        if (discoveryFilter === 'recommended' && !item.isRecommended) return false;
        if (discoveryFilter === 'bestsellers' && !item.isBestseller) return false;
        if (discoveryFilter === 'new_arrivals' && !item.isNewArrival) return false;
        if (discoveryFilter === 'seasonal' && !item.isSeasonal) return false;
        if (discoveryFilter === 'under_299' && item.pricePaise > 29900) return false;
      }

      if (activeVibe && (!item.vibeIds || !item.vibeIds.includes(activeVibe))) {
        return false;
      }

      if (dietFilter !== 'all' && item.dietTag !== dietFilter) {
        return false;
      }

      if (query) {
        const hay = `${item.name} ${item.description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }

      return true;
    });
  }, [selectedCategory, discoveryFilter, activeVibe, dietFilter, searchQuery]);

  const scrollToId = (id: string, navId: NavSectionId) => {
    setActiveSection(navId);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectFeatured = (menuItemId: string) => {
    const found = MOCK_MENU_ITEMS.find((m) => m.id === menuItemId);
    if (!found) return;
    if (found.modifiers.length > 0) {
      setCustomizingItem(found);
    } else {
      cart.addItem(found);
    }
  };

  const handleSelectVibe = (vibeId: VibeId | null) => {
    setActiveVibe(vibeId);
    if (vibeId) {
      setSelectedCategory('all');
      scrollToId('menu', 'menu');
    }
  };

  const handleSelectDiscovery = (filter: DiscoveryFilter) => {
    setDiscoveryFilter(filter);
    setSelectedCategory('all');
    setActiveVibe(null);
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setDiscoveryFilter('recommended');
    setSearchQuery('');
    setDietFilter('all');
    setActiveVibe(null);
  };

  return (
    <div className="min-h-screen">
      <Header
        activeSection={activeSection}
        cartCount={cart.itemCount}
        customerNickname={cart.customerNickname}
        onNavigate={(section) => {
          if (section === 'discover') scrollToId('discover', 'discover');
          else if (section === 'menu') scrollToId('menu', 'menu');
          else if (section === 'experiences') scrollToId('experiences', 'experiences');
          else scrollToId('cafe-footer', section);
        }}
        onToggleCart={() => setIsDrawerOpen((prev) => !prev)}
        onOrderNow={() => scrollToId('menu', 'menu')}
      />

      <div className="mx-auto flex max-w-[1920px] items-start">
        <main className="min-w-0 flex-1 space-y-10 px-4 py-6 pb-24 sm:px-6 lg:px-8 md:pb-10">
          <HeroSection
            onExploreMenu={() => scrollToId('menu', 'menu')}
            onFindSpot={() => scrollToId('experiences', 'experiences')}
            onSelectFeatured={handleSelectFeatured}
          />

          <VibeSection
            activeVibe={activeVibe}
            onSelectVibe={handleSelectVibe}
          />

          <MenuSection
            items={filteredItems}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            discoveryFilter={discoveryFilter}
            onSelectDiscovery={handleSelectDiscovery}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            dietFilter={dietFilter}
            onDietFilterChange={setDietFilter}
            activeVibe={activeVibe}
            onResetFilters={handleResetFilters}
            onQuickAdd={(item) => cart.addItem(item)}
            onOpenCustomize={(item) => setCustomizingItem(item)}
          />

          <footer
            id="cafe-footer"
            className="cafe-card flex flex-col justify-between gap-4 p-6 text-xs text-ink-secondary sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-display text-base font-bold text-espresso">
                The Brew Room — Café &amp; Kitchen
              </p>
              <p className="mt-1">
                QR Table Ordering • No login required • Pay via UPI QR or Cash at café
              </p>
            </div>
            <p className="text-ink-muted">
              Sample menu &amp; prices shown in INR (5% illustrative GST).
            </p>
          </footer>
        </main>

        <CartRail
          items={cart.items}
          itemCount={cart.itemCount}
          orderType={cart.orderType}
          onOrderTypeChange={cart.setOrderType}
          tableId={cart.tableId}
          onTableChange={cart.setTableId}
          customerNickname={cart.customerNickname}
          onNicknameChange={cart.updateNickname}
          isGroupOrder={cart.isGroupOrder}
          onGroupOrderToggle={cart.setIsGroupOrder}
          paymentMethod={cart.paymentMethod}
          onPaymentMethodChange={cart.setPaymentMethod}
          subtotalPaise={cart.subtotalPaise}
          taxPaise={cart.taxPaise}
          totalPaise={cart.totalPaise}
          onUpdateQuantity={cart.updateQuantity}
          onRemoveItem={cart.removeItem}
          onOpenSplitBill={() => setIsSplitOpen(true)}
          onPlaceOrder={cart.placeMockOrder}
          lastReceipt={cart.lastReceipt}
          onDismissReceipt={cart.dismissReceipt}
          isDrawerOpen={isDrawerOpen}
          onCloseDrawer={() => setIsDrawerOpen(false)}
          onOpenDrawer={() => setIsDrawerOpen(true)}
        />
      </div>

      <CustomizationModal
        item={customizingItem}
        onClose={() => setCustomizingItem(null)}
        onConfirm={(item, modIds, summary, unitPaise, qty, notes) => {
          cart.addItem(item, modIds, summary, unitPaise, qty, notes);
        }}
      />

      <SplitBillModal
        isOpen={isSplitOpen}
        items={cart.items}
        totalPaise={cart.totalPaise}
        onClose={() => setIsSplitOpen(false)}
      />
    </div>
  );
}
