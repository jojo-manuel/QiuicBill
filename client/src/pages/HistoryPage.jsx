import { useEffect, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import InvoicePreview from '../components/InvoicePreview';
import { downloadInvoicePdf, shareInvoicePdf } from '../utils/pdfGenerator';

export default function HistoryPage() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [previewInvoice, setPreviewInvoice] = useState(null);

  async function loadInvoices(query = '') {
    setLoading(true);
    try {
      const qs = query.trim()
        ? `?search=${encodeURIComponent(query.trim())}`
        : '';
      const data = await apiRequest(`/invoices${qs}`);
      setInvoices(data.invoices || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInvoices();
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadInvoices(search);
  }

  async function handleDelete(id, invoiceNo) {
    if (!window.confirm(`Delete Invoice #${invoiceNo}?`)) return;
    try {
      await apiRequest(`/invoices/${id}`, { method: 'DELETE' });
      setInvoices((prev) => prev.filter((inv) => inv._id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete invoice.');
    }
  }

  return (
    <div className="space-y-4 pb-24 md:pb-8">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Saved Bills</h2>
        <p className="text-xs text-slate-500">
          Search, preview, download or share past invoices
        </p>
      </div>

      <form onSubmit={handleSearchSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, invoice no, service..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-600"
        >
          Search
        </button>
      </form>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading bills...
        </div>
      ) : invoices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No bills found.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-3 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white"
          >
            Create First Bill
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {invoices.map((inv) => (
            <div
              key={inv._id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                      #{inv.invoiceNo}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {inv.date}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                    {inv.to}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {inv.items?.map((i) => i.serviceType).join(', ')}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-base font-extrabold text-slate-900">
                    ₹{inv.totalAmount}
                  </div>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setPreviewInvoice(inv)}
                  className="flex items-center justify-center gap-1 rounded-xl bg-slate-100 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View
                </button>
                <button
                  type="button"
                  onClick={() => downloadInvoicePdf(inv)}
                  className="flex items-center justify-center gap-1 rounded-xl bg-brand-50 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  PDF
                </button>
                <button
                  type="button"
                  onClick={() => shareInvoicePdf(inv).catch(() => {})}
                  className="flex items-center justify-center gap-1 rounded-xl bg-emerald-50 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      navigate('/', { state: { editInvoice: inv } })
                    }
                    className="flex flex-1 items-center justify-center rounded-xl bg-amber-50 py-2 text-amber-700 hover:bg-amber-100"
                    aria-label="Edit"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(inv._id, inv.invoiceNo)}
                    className="flex flex-1 items-center justify-center rounded-xl bg-red-50 py-2 text-red-600 hover:bg-red-100"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewInvoice && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-900/80 backdrop-blur-sm">
          <div className="flex items-center justify-between bg-white px-4 py-3 shadow">
            <h3 className="text-sm font-bold text-slate-900">
              Invoice #{previewInvoice.invoiceNo}
            </h3>
            <button
              type="button"
              onClick={() => setPreviewInvoice(null)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 sm:p-6">
            <div className="mx-auto max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl">
              <InvoicePreview invoice={previewInvoice} />
            </div>
          </div>
          <div className="flex gap-2 bg-white p-3 shadow-lg">
            <button
              type="button"
              onClick={() => downloadInvoicePdf(previewInvoice)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-700 py-3 text-sm font-bold text-white"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
