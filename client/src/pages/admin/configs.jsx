import { StatusBadge } from '../../components/ui.jsx';
import { inr } from '../../lib/util.js';
import ResourceManager from './ResourceManager.jsx';

const yesNo = (v) => <StatusBadge value={v ? 'active' : 'hidden'} />;

export const Products = () => (
  <ResourceManager
    title="Products"
    noun="product"
    endpoint="/products"
    intro="Everything you change here shows on the website straight away. Upload a clear photo for each product. For second-hand devices keep stock at 1."
    defaults={{ is_active: true, is_featured: false, condition_label: 'New', stock: 1 }}
    columns={[
      { label: 'Photo', render: (r) => (r.image ? <img src={r.image} alt="" className="h-12 w-12 rounded object-cover" /> : <span className="flex h-12 w-12 items-center justify-center rounded bg-slate-100 text-xs text-slate-400">None</span>) },
      { label: 'Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { label: 'Category', key: 'category_name' },
      { label: 'Price', render: (r) => inr(r.price) },
      { label: 'Stock', render: (r) => <span className={r.stock <= 2 ? 'font-bold text-red-600' : ''}>{r.stock}</span> },
      { label: 'Shown', render: (r) => yesNo(r.is_active) },
      { label: 'Featured', render: (r) => (r.is_featured ? 'Yes' : '') },
    ]}
    fields={[
      { key: 'name', label: 'Product name', type: 'text', required: true, full: true },
      { key: 'category_id', label: 'Category', type: 'select', required: true, optionsEndpoint: '/admin/categories', optionLabel: (c) => `${c.section} - ${c.name}` },
      { key: 'brand', label: 'Brand', type: 'text' },
      { key: 'price', label: 'Selling price (₹)', type: 'number', required: true },
      { key: 'mrp', label: 'MRP (₹, optional)', type: 'number', hint: 'Shows a discount when higher than the price.' },
      { key: 'stock', label: 'Stock', type: 'number', required: true },
      { key: 'condition_label', label: 'Condition', type: 'select', options: ['New', 'Like new', 'Good', 'Fair', 'Refurbished'] },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'image', label: 'Photo', type: 'image' },
      { key: 'is_active', label: 'Show on website', type: 'checkbox' },
      { key: 'is_featured', label: 'Show on home page', type: 'checkbox' },
    ]}
  />
);

export const Categories = () => (
  <ResourceManager
    title="Categories"
    noun="category"
    endpoint="/categories"
    intro="Categories group your products in the shop. A category with products cannot be deleted. Switch it off instead."
    defaults={{ is_active: true, sort_order: 0, section: 'Mobile Accessories' }}
    columns={[
      { label: 'Section', key: 'section' },
      { label: 'Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { label: 'Order', key: 'sort_order' },
      { label: 'Shown', render: (r) => yesNo(r.is_active) },
    ]}
    fields={[
      { key: 'section', label: 'Section', type: 'select', required: true, options: ['Mobile Accessories', 'Laptop Accessories', 'Second-Hand Devices'] },
      { key: 'name', label: 'Category name', type: 'text', required: true },
      { key: 'sort_order', label: 'Order (small numbers first)', type: 'number' },
      { key: 'is_active', label: 'Show on website', type: 'checkbox' },
    ]}
  />
);

export const ServicesAdmin = () => (
  <ResourceManager
    title="Repair services"
    noun="service"
    endpoint="/services"
    intro="These appear on the Repair Services page. Leave the starting price empty to show 'Price after checking your device'."
    defaults={{ is_active: true, sort_order: 0, device_type: 'mobile' }}
    columns={[
      { label: 'Service', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { label: 'For', key: 'device_type' },
      { label: 'Starting price', render: (r) => (r.starting_price ? inr(r.starting_price) : 'After checking') },
      { label: 'Shown', render: (r) => yesNo(r.is_active) },
    ]}
    fields={[
      { key: 'name', label: 'Service name', type: 'text', required: true, full: true },
      { key: 'device_type', label: 'For', type: 'select', required: true, options: ['mobile', 'laptop', 'both'] },
      { key: 'starting_price', label: 'Starting price (₹, optional)', type: 'number' },
      { key: 'description', label: 'Short description', type: 'textarea' },
      { key: 'sort_order', label: 'Order', type: 'number' },
      { key: 'is_active', label: 'Show on website', type: 'checkbox' },
    ]}
  />
);

export const Ads = () => (
  <ResourceManager
    title="Scrolling advertisement"
    noun="message"
    endpoint="/ads"
    intro="These messages scroll across the top of every page. Add, edit, reorder or switch off messages here. Keep each one short."
    defaults={{ is_active: true, sort_order: 0 }}
    columns={[
      { label: 'Message', render: (r) => <span className="font-semibold text-slate-900">{r.text}</span> },
      { label: 'Order', key: 'sort_order' },
      { label: 'Shown', render: (r) => yesNo(r.is_active) },
    ]}
    fields={[
      { key: 'text', label: 'Message', type: 'text', required: true, full: true },
      { key: 'sort_order', label: 'Order (small numbers first)', type: 'number' },
      { key: 'is_active', label: 'Show on website', type: 'checkbox' },
    ]}
  />
);

export const Banners = () => (
  <ResourceManager
    title="Home page banners"
    noun="banner"
    endpoint="/banners"
    intro="Promotional banners shown on the home page. Add a photo for a picture banner, or leave it empty for a blue banner. The link can be a page like /shop or a full https:// address."
    defaults={{ is_active: true, sort_order: 0 }}
    columns={[
      { label: 'Image', render: (r) => (r.image ? <img src={r.image} alt="" className="h-12 w-20 rounded object-cover" /> : <span className="text-xs text-slate-400">Blue banner</span>) },
      { label: 'Title', render: (r) => <span className="font-semibold text-slate-900">{r.title}</span> },
      { label: 'Link', key: 'link' },
      { label: 'Shown', render: (r) => yesNo(r.is_active) },
    ]}
    fields={[
      { key: 'title', label: 'Title', type: 'text', required: true, full: true },
      { key: 'subtitle', label: 'Subtitle', type: 'text', full: true },
      { key: 'button_text', label: 'Button text', type: 'text' },
      { key: 'link', label: 'Link', type: 'text', hint: 'For example /shop or /book-repair' },
      { key: 'image', label: 'Banner photo', type: 'image' },
      { key: 'sort_order', label: 'Order', type: 'number' },
      { key: 'is_active', label: 'Show on website', type: 'checkbox' },
    ]}
  />
);

export const Coupons = () => (
  <ResourceManager
    title="Discounts and offers"
    noun="coupon"
    endpoint="/coupons"
    intro="Customers enter these codes at checkout."
    defaults={{ is_active: true, type: 'percent', min_order: 0 }}
    columns={[
      { label: 'Code', render: (r) => <span className="font-mono font-bold text-slate-900">{r.code}</span> },
      { label: 'Discount', render: (r) => (r.type === 'percent' ? `${Number(r.value)}%` : inr(r.value)) },
      { label: 'Minimum order', render: (r) => inr(r.min_order) },
      { label: 'Expires', render: (r) => r.expires_at || 'Never' },
      { label: 'Active', render: (r) => yesNo(r.is_active) },
    ]}
    fields={[
      { key: 'code', label: 'Code', type: 'text', required: true, hint: 'Letters and numbers only, like DIWALI10' },
      { key: 'type', label: 'Type', type: 'select', required: true, options: [{ value: 'percent', label: 'Percent off' }, { value: 'flat', label: 'Flat amount off' }] },
      { key: 'value', label: 'Value (% or ₹)', type: 'number', required: true },
      { key: 'min_order', label: 'Minimum order (₹)', type: 'number' },
      { key: 'expires_at', label: 'Last valid date (optional)', type: 'date' },
      { key: 'is_active', label: 'Active', type: 'checkbox' },
    ]}
  />
);

export const Staff = () => (
  <ResourceManager
    title="Staff accounts"
    noun="staff member"
    endpoint="/staff"
    allowEdit={false}
    canDelete={(r) => r.role === 'staff'}
    intro="Staff can manage orders, repairs and device-selling enquiries. They cannot change products, prices, settings or see revenue."
    defaults={{}}
    columns={[
      { label: 'Name', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
      { label: 'Email', key: 'email' },
      { label: 'Phone', key: 'phone' },
      { label: 'Role', render: (r) => <StatusBadge value={r.role} /> },
    ]}
    fields={[
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'email', label: 'Email (used to log in)', type: 'text', required: true },
      { key: 'phone', label: 'Mobile number', type: 'text', required: true },
      { key: 'password', label: 'Password (8+ characters)', type: 'password', required: true },
    ]}
  />
);
