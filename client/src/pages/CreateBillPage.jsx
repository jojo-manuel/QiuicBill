import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Plus,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import InvoicePreview from '../components/InvoicePreview';
import { numberToIndianWords } from '../utils/amountInWords';
import { downloadInvoicePdf, shareInvoicePdf } from '../utils/pdfGenerator';

function formatTodayDDMMYYYY() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function CreateBillPage() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const editingInvoice = location.state?.editInvoice || null;
  const defaults = user?.businessDefaults || {};

  const [invoiceId, setInvoiceId] = useState(editingInvoice?._id || null);
  const [invoiceNo, setInvoiceNo] = useState(editingInvoice?.invoiceNo || '');
  const [date, setDate] = useState(
    editingInvoice?.date || formatTodayDDMMYYYY()
  );
  const [to, setTo] = useState(editingInvoice?.to || '');

  const [shopName, setShopName] = useState(
    editingInvoice?.shopName ||
      defaults.shopName ||
      'Jojo Electronic, Kooroppada, Kottayam'
  );
  const [shopPhone, setShopPhone] = useState(
    editingInvoice?.shopPhone || defaults.shopPhone || '7510450407'
  );
  const [technicianName, setTechnicianName] = useState(
    editingInvoice?.technicianName ||
      defaults.technicianName ||
      'Bijo P Xaviour'
  );
  const [contactNo, setContactNo] = useState(
    editingInvoice?.contactNo || defaults.contactNo || '7994150407'
  );

  const [items, setItems] = useState(
    editingInvoice?.items?.length
      ? editingInvoice.items.map((it) => ({ ...it }))
      : [
          {
            itemNo: '1',
            serviceType: '',
            description: '',
            rate: '',
            quantity: '1',
          },
        ]
  );

  const [customWords, setCustomWords] = useState(
    editingInvoice?.amountInWords || ''
  );
  const [includeAccountDetails, setIncludeAccountDetails] = useState(
    editingInvoice ? editingInvoice.includeAccountDetails !== false : true
  );
  const [accountHoldersName, setAccountHoldersName] = useState(
    editingInvoice?.accountDetails?.accountHoldersName ||
      defaults.accountHoldersName ||
      'Bijo p Xavier'
  );
  const [accountNo, setAccountNo] = useState(
    editingInvoice?.accountDetails?.accountNo ||
      defaults.accountNo ||
      '40690101011784'
  );
  const [ifscCode, setIfscCode] = useState(
    editingInvoice?.accountDetails?.ifscCode ||
      defaults.ifscCode ||
      'KLGB0040690'
  );

  const [showShopInfo, setShowShopInfo] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!editingInvoice) {
      apiRequest('/invoices/next-number')
        .then((data) => setInvoiceNo(String(data.nextNumber)))
        .catch(() => setInvoiceNo('1'));
    }
  }, [editingInvoice]);

  const computedItems = useMemo(
    () =>
      items.map((item, idx) => {
        const rate = Number(item.rate) || 0;
        const quantity = Number(item.quantity) || 0;
        return {
          itemNo: item.itemNo || String(idx + 1),
          serviceType: item.serviceType,
          description: item.description,
          rate,
          quantity,
          total: Math.round(rate * quantity * 100) / 100,
        };
      }),
    [items]
  );

  const totalAmount = useMemo(
    () => computedItems.reduce((sum, item) => sum + item.total, 0),
    [computedItems]
  );

  const autoWords = useMemo(
    () => numberToIndianWords(totalAmount),
    [totalAmount]
  );

  const activeWords = customWords.trim() || autoWords;

  const invoicePayload = {
    invoiceNo: Number(invoiceNo) || 1,
    date,
    shopName,
    shopPhone,
    technicianName,
    contactNo,
    to,
    items: computedItems,
    totalAmount,
    amountInWords: activeWords,
    includeAccountDetails,
    accountDetails: {
      accountHoldersName,
      accountNo,
      ifscCode,
    },
  };

  function handleItemChange(index, field, value) {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  }

  function addItem() {
    setItems((prev) => [
      ...prev,
      {
        itemNo: String(prev.length + 1),
        serviceType: '',
        description: '',
        rate: '',
        quantity: '1',
      },
    ]);
  }

  function removeItem(index) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  function validateForm() {
    if (!to.trim()) {
      setStatusMsg({ type: 'error', text: 'Please enter Customer (To).' });
      return false;
    }
    if (computedItems.some((i) => !i.serviceType.trim())) {
      setStatusMsg({
        type: 'error',
        text: 'Please enter Service Type for every item.',
      });
      return false;
    }
    return true;
  }

  async function saveInvoice() {
    if (!validateForm()) return null;
    setSaving(true);
    setStatusMsg({ type: '', text: '' });
    try {
      let data;
      if (invoiceId) {
        data = await apiRequest(`/invoices/${invoiceId}`, {
          method: 'PUT',
          body: JSON.stringify(invoicePayload),
        });
      } else {
        data = await apiRequest('/invoices', {
          method: 'POST',
          body: JSON.stringify(invoicePayload),
        });
        setInvoiceId(data.invoice._id);
      }
      return data.invoice;
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.message || 'Failed to save invoice.',
      });
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAndDownload() {
    const saved = await saveInvoice();
    if (!saved) return;
    downloadInvoicePdf(saved);
    setStatusMsg({
      type: 'success',
      text: `Invoice #${saved.invoiceNo} saved & PDF downloaded.`,
    });
  }

  async function handleSaveAndShare() {
    const saved = await saveInvoice();
    if (!saved) return;
    try {
      const res = await shareInvoicePdf(saved);
      setStatusMsg({
        type: 'success',
        text: res.shared
          ? `Invoice #${saved.invoiceNo} shared!`
          : `Invoice #${saved.invoiceNo} saved & PDF downloaded.`,
      });
    } catch (err) {
      if (err.name !== 'AbortError') {
        downloadInvoicePdf(saved);
      }
    }
  }

  function handleResetNew() {
    setInvoiceId(null);
    setTo('');
    setCustomWords('');
    setDate(formatTodayDDMMYYYY());
    setItems([
      {
        itemNo: '1',
        serviceType: '',
        description: '',
        rate: '',
        quantity: '1',
      },
    ]);
    setStatusMsg({ type: '', text: '' });
    navigate('/', { replace: true, state: null });
    apiRequest('/invoices/next-number')
      .then((data) => setInvoiceNo(String(data.nextNumber)))
      .catch(() => {});
  }

  return (
    <div className="space-y-4 pb-28 md:pb-10">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {invoiceId ? `Edit Invoice #${invoiceNo}` : 'Create New Bill'}
          </h2>
          <p className="text-xs text-slate-500">
            Matches Jojo Electronic A4 PDF format
          </p>
        </div>
        {invoiceId && (
          <button
            type="button"
            onClick={handleResetNew}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            + New Bill
          </button>
        )}
      </div>

      {statusMsg.text && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
            statusMsg.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Invoice No, Date, Customer */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Invoice No
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Date (DD/MM/YYYY)
            </label>
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              placeholder="07/12/2026"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            To (Customer Name &amp; Place)
          </label>
          <input
            type="text"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="e.g. St Thomas College Canteen Podimattom Kanjirapally"
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </section>

      {/* Service Items */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Service Items</h3>
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-1 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-100"
          >
            <Plus className="h-4 w-4" />
            Add Item
          </button>
        </div>

        {items.map((item, idx) => {
          const itemTotal = computedItems[idx]?.total || 0;
          return (
            <div
              key={idx}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase text-slate-500">
                    Item No:
                  </span>
                  <input
                    type="text"
                    value={item.itemNo}
                    onChange={(e) =>
                      handleItemChange(idx, 'itemNo', e.target.value)
                    }
                    className="w-14 rounded-lg border border-slate-300 px-2 py-1 text-center text-sm font-semibold"
                  />
                </div>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Service Type
                </label>
                <input
                  type="text"
                  value={item.serviceType}
                  onChange={(e) =>
                    handleItemChange(idx, 'serviceType', e.target.value)
                  }
                  placeholder="e.g. Refrigerator repairing. / A/C repair"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">
                  Details / Note (optional)
                </label>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) =>
                    handleItemChange(idx, 'description', e.target.value)
                  }
                  placeholder="e.g. ( Compressor condenser stainer gas charging )."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Rate
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    value={item.rate}
                    onChange={(e) =>
                      handleItemChange(idx, 'rate', e.target.value)
                    }
                    placeholder="0"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-right font-semibold text-slate-900 outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Qty
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    value={item.quantity}
                    onChange={(e) =>
                      handleItemChange(idx, 'quantity', e.target.value)
                    }
                    placeholder="1"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-right font-semibold text-slate-900 outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Total
                  </label>
                  <div className="flex h-[46px] items-center justify-end rounded-xl bg-slate-100 px-3 font-bold text-slate-900">
                    ₹{itemTotal}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Total & Amount in Words */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <span className="text-sm font-bold text-slate-700">Grand Total</span>
          <span className="text-xl font-extrabold text-brand-700">
            ₹{totalAmount}
          </span>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Amount In Words (auto-filled, editable)
          </label>
          <input
            type="text"
            value={customWords}
            onChange={(e) => setCustomWords(e.target.value)}
            placeholder={autoWords}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600"
          />
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
          <span className="text-sm font-semibold text-slate-700">
            Include Bank Account Details
          </span>
          <input
            type="checkbox"
            checked={includeAccountDetails}
            onChange={(e) => setIncludeAccountDetails(e.target.checked)}
            className="h-5 w-5 rounded border-slate-300 text-brand-700 focus:ring-brand-600"
          />
        </label>
      </section>

      {/* Collapsible Shop & Technician Info */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setShowShopInfo((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-700"
        >
          <span>Shop, Technician &amp; Bank Info</span>
          {showShopInfo ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>

        {showShopInfo && (
          <div className="space-y-3 border-t border-slate-100 p-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Shop Name
              </label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Shop Phone
                </label>
                <input
                  type="text"
                  value={shopPhone}
                  onChange={(e) => setShopPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Technician Contact
                </label>
                <input
                  type="text"
                  value={contactNo}
                  onChange={(e) => setContactNo(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Technician Name
              </label>
              <input
                type="text"
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            {includeAccountDetails && (
              <div className="space-y-2 border-t border-slate-100 pt-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    value={accountHoldersName}
                    onChange={(e) => setAccountHoldersName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Account No
                    </label>
                    <input
                      type="text"
                      value={accountNo}
                      onChange={(e) => setAccountNo(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => setShowPreview(true)}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-3.5 text-sm font-bold text-slate-800 shadow-sm active:scale-[0.99] hover:bg-slate-50"
        >
          <Eye className="h-4 w-4" />
          Preview
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveAndDownload}
          className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl bg-brand-700 py-3.5 text-sm font-bold text-white shadow-md active:scale-[0.99] hover:bg-brand-600 disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save & Download PDF'}
        </button>
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={handleSaveAndShare}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 py-3 text-sm font-bold text-brand-700 active:scale-[0.99] hover:bg-brand-100 disabled:opacity-60"
      >
        <Share2 className="h-4 w-4" />
        Save &amp; Share PDF (WhatsApp / Mobile)
      </button>

      {/* Fullscreen Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-900/80 backdrop-blur-sm">
          <div className="flex items-center justify-between bg-white px-4 py-3 shadow">
            <h3 className="text-sm font-bold text-slate-900">
              Bill Preview (Invoice #{invoiceNo || 1})
            </h3>
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 sm:p-6">
            <div className="mx-auto max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl">
              <InvoicePreview invoice={invoicePayload} />
            </div>
          </div>
          <div className="flex gap-2 bg-white p-3 shadow-lg">
            <button
              type="button"
              onClick={() => {
                setShowPreview(false);
                handleSaveAndDownload();
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-700 py-3 text-sm font-bold text-white"
            >
              <Download className="h-4 w-4" />
              Save &amp; Download PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
