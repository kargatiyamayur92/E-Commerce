import { useState } from 'react';
import { X, SlidersHorizontal, MapPin, Send, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { closeSidebarForm } from '../../store/slices/uiSlice';
import {
  resetFilters,
  setSearchQuery,
  setSelectedCategoryId,
  setSortBy,
} from '../../store/slices/productSlice';
import { addressApi } from '../../api/address.api';
import { extractErrorMessage } from '../../utils/formatters';

/**
 * Attractive Liquid Glass slide-over Sidebar Form drawer.
 * Supports:
 * 1) Storefront Filter & Discovery Form
 * 2) Quick Add Shipping Address Form
 * 3) Quick Concierge / Contact Inquiry Form
 */
export default function SidebarFormDrawer() {
  const dispatch = useAppDispatch();
  const { sidebarFormOpen, sidebarFormMode } = useAppSelector((state) => state.ui);
  const { categories, searchQuery, selectedCategoryId, sortBy } = useAppSelector(
    (state) => state.products
  );
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const [addressForm, setAddressForm] = useState({
    fullName: '',
    mobile: '',
    addressLine: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
  });
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  if (!sidebarFormOpen) return null;

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login first to save an address');
      return;
    }
    setSubmitting(true);
    try {
      await addressApi.create(addressForm);
      toast.success('Shipping address saved successfully');
      setAddressForm({
        fullName: '',
        mobile: '',
        addressLine: '',
        city: '',
        state: '',
        country: 'India',
        postalCode: '',
      });
      dispatch(closeSidebarForm());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save address'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Thank you! Your inquiry has been recorded.');
    setContactForm({ name: '', email: '', subject: '', message: '' });
    dispatch(closeSidebarForm());
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={() => dispatch(closeSidebarForm())}
        className="fixed inset-0 backdrop-blur-sm transition-opacity"
      />

      {/* Liquid Glass Sidebar Panel */}
      <aside className="liquid-glass relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/20 p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            {sidebarFormMode === 'filter' && (
              <SlidersHorizontal className="h-5 w-5 text-cyan-400" />
            )}
            {sidebarFormMode === 'quick-address' && (
              <MapPin className="h-5 w-5 text-cyan-400" />
            )}
            {sidebarFormMode === 'quick-contact' && (
              <Send className="h-5 w-5 text-cyan-400" />
            )}
            <h2 className="font-display text-lg font-semibold text-white">
              {sidebarFormMode === 'filter' && 'Smart Filter & Search'}
              {sidebarFormMode === 'quick-address' && 'Quick Add Address'}
              {sidebarFormMode === 'quick-contact' && 'Concierge Support Form'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => dispatch(closeSidebarForm())}
            className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {sidebarFormMode === 'filter' && (
            <div className="space-y-5">
              <div>
                <label className="mb-1.5 block text-md font-medium uppercase tracking-wider text-slate-300">
                  Search Products
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                  placeholder="Search by name, brand, or description..."
                  className="glass-input py-4 placeholder:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium uppercase tracking-wider text-slate-300">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => dispatch(setSelectedCategoryId(null))}
                    className={`rounded-xl px-3.5 py-2 text-md font-medium transition ${
                      selectedCategoryId === null
                        ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50'
                        : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => dispatch(setSelectedCategoryId(cat.id))}
                      className={`rounded-xl px-3.5 py-2 text-md font-medium transition ${
                        selectedCategoryId === cat.id
                          ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50'
                          : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {cat.name || cat.description}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-md font-medium uppercase tracking-wider text-slate-300">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    dispatch(
                      setSortBy(
                        e.target.value as
                          | 'featured'
                          | 'price-asc'
                          | 'price-desc'
                          | 'name'
                      )
                    )
                  }
                  className="glass-input py-3"
                >
                  <option value="featured" className='text-black bg-[#fff]'>Featured</option>
                  <option value="price-asc" className='text-black bg-[#fff]'>Price: Low to High</option>
                  <option value="price-desc" className='text-black bg-[#ffffff]'>Price: High to Low</option>
                  <option value="name" className='text-black bg-[#f1f1f1]'>Name: A to Z</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    dispatch(resetFilters());
                    toast.success('Filters cleared');
                  }}
                  className="glass-btn-secondary flex-1"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(closeSidebarForm())}
                  className="glass-btn-secondary p-4 flex-1"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          )}

          {sidebarFormMode === 'quick-address' && (
            <form onSubmit={handleAddressSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Full Name</label>
                <input
                  required
                  value={addressForm.fullName}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, fullName: e.target.value })
                  }
                  placeholder="Full Name"
                  className="glass-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Mobile Number</label>
                <input
                  required
                  value={addressForm.mobile}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, mobile: e.target.value })
                  }
                  placeholder="Mobile Number"
                  className="glass-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Address Line</label>
                <textarea
                  required
                  rows={2}
                  value={addressForm.addressLine}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, addressLine: e.target.value })
                  }
                  placeholder="House no, street, landmark"
                  className="glass-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">City</label>
                  <input
                    required
                    value={addressForm.city}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, city: e.target.value })
                    }
                    className="glass-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">State</label>
                  <input
                    required
                    value={addressForm.state}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, state: e.target.value })
                    }
                    className="glass-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Postal Code</label>
                  <input
                    required
                    value={addressForm.postalCode}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, postalCode: e.target.value })
                    }
                    className="glass-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Country</label>
                  <input
                    required
                    value={addressForm.country}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, country: e.target.value })
                    }
                    className="glass-input"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="glass-btn-secondary bg-[#1d05d2] hover:bg-[#1d05d2] mt-2 w-full"
              >
                {submitting ? 'Saving...' : 'Save Shipping Address'}
              </button>
            </form>
          )}

          {sidebarFormMode === 'quick-contact' && (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <p className="text-xs text-slate-400">
                Have a question about an order, product variant, or bulk inquiry? Send a
                quick note right from this sidebar.
              </p>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Your Name</label>
                <input
                  required
                  value={contactForm.name}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, name: e.target.value })
                  }
                  placeholder="Enter your name"
                  className="glass-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Email</label>
                <input
                  required
                  type="email"
                  value={contactForm.email}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, email: e.target.value })
                  }
                  placeholder="you@example.com"
                  className="glass-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Subject</label>
                <input
                  required
                  value={contactForm.subject}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, subject: e.target.value })
                  }
                  placeholder="Order inquiry / Product help"
                  className="glass-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Message</label>
                <textarea
                  required
                  rows={4}
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, message: e.target.value })
                  }
                  placeholder="How can we help you today?"
                  className="glass-input"
                />
              </div>
              <button type="submit" className="glass-btn-primary w-full">
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
