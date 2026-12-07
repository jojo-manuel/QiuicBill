import { Fragment } from 'react';
import { numberToIndianWords } from '../utils/amountInWords';

export default function InvoicePreview({ invoice }) {
  const items = invoice.items || [];
  const totalAmount =
    invoice.totalAmount ??
    items.reduce((sum, i) => sum + (Number(i.total) || 0), 0);
  const amountInWords =
    invoice.amountInWords || numberToIndianWords(totalAmount);

  return (
    <div className="w-full overflow-x-auto bg-white p-2 sm:p-4">
      <div
        className="mx-auto min-w-[320px] max-w-[700px] bg-white text-[11px] leading-snug text-black sm:text-[13px]"
        style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
      >
        {/* Main Invoice Table */}
        <div className="border border-neutral-700">
          {/* Row 1: Invoice */}
          <div className="border-b border-neutral-700 py-1 text-center font-bold">
            Invoice
          </div>

          {/* Row 2: Shop Name & Phone */}
          <div className="border-b border-neutral-700 py-1.5 text-center font-bold">
            <div>{invoice.shopName}</div>
            <div>Ph {invoice.shopPhone}</div>
          </div>

          {/* Row 3: Meta Block */}
          <div className="space-y-1.5 border-b border-neutral-700 px-1.5 py-1.5">
            <div className="font-bold">Invoice No : {invoice.invoiceNo}</div>
            <div>
              <span className="font-bold">Date : </span>
              <span>{invoice.date}</span>
            </div>
            <div>
              <span className="font-bold">Technician Name : </span>
              <span>{invoice.technicianName}</span>
            </div>
            <div>
              <span className="font-bold">Contact No : </span>
              <span>{invoice.contactNo}</span>
            </div>
          </div>

          {/* Row 4: To */}
          <div className="border-b border-neutral-700 px-1.5 py-1">
            <span className="font-bold">To : </span>
            <span>{invoice.to}</span>
          </div>

          {/* Row 5: Items Table */}
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-neutral-700 font-bold">
                <th className="w-[11%] border-r border-neutral-700 px-1.5 py-1 text-left">
                  No
                </th>
                <th className="w-[43%] border-r border-neutral-700 px-1.5 py-1 text-left">
                  Service Type
                </th>
                <th className="w-[14%] border-r border-neutral-700 px-1.5 py-1 text-left">
                  Rate
                </th>
                <th className="w-[16%] border-r border-neutral-700 px-1.5 py-1 text-left">
                  Quantity
                </th>
                <th className="w-[16%] px-1.5 py-1 text-left">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <Fragment key={idx}>
                  <tr className="border-b border-neutral-700">
                    <td className="border-r border-neutral-700 px-1.5 py-1 text-right">
                      {item.itemNo || idx + 1}
                    </td>
                    <td className="border-r border-neutral-700 px-1.5 py-1">
                      {item.serviceType}
                    </td>
                    <td className="border-r border-neutral-700 px-1.5 py-1 text-right">
                      {item.rate}
                    </td>
                    <td className="border-r border-neutral-700 px-1.5 py-1 text-right">
                      {item.quantity}
                    </td>
                    <td className="px-1.5 py-1 text-right">{item.total}</td>
                  </tr>
                  {item.description?.trim() ? (
                    <tr className="border-b border-neutral-700">
                      <td className="border-r border-neutral-700 px-1.5 py-1" />
                      <td className="border-r border-neutral-700 px-1.5 py-1">
                        {item.description}
                      </td>
                      <td colSpan={3} className="px-1.5 py-1" />
                    </tr>
                  ) : null}
                </Fragment>
              ))}
            </tbody>
          </table>

          {/* Empty spacer area matching A4 proportion */}
          <div className="min-h-[140px] border-b border-neutral-700 sm:min-h-[220px]" />

          {/* Total Row */}
          <div className="flex border-b border-neutral-700 font-bold">
            <div className="w-[11%] border-r border-neutral-700 px-1.5 py-1" />
            <div className="flex w-[89%] items-center justify-between px-1.5 py-1">
              <span>Total:</span>
              <span>{totalAmount}</span>
            </div>
          </div>

          {/* Amount In words Row */}
          <div className="flex">
            <div className="w-[11%] border-r border-neutral-700 px-1.5 py-1" />
            <div className="flex w-[89%] flex-wrap items-center justify-between gap-2 px-1.5 py-1">
              <span className="font-bold">Amount In words:</span>
              <span className="text-right">{amountInWords}</span>
            </div>
          </div>
        </div>

        {/* Account Details Box */}
        {invoice.includeAccountDetails !== false && (
          <div className="mt-4 flex">
            <div className="w-[11%]" />
            <div className="w-[75%] border border-neutral-700 sm:w-[52%]">
              <div className="border-b border-neutral-700 px-1.5 py-1">
                Account Details
              </div>
              <div className="border-b border-neutral-700 px-1.5 py-1">
                Account Holders Name :{' '}
                {invoice.accountDetails?.accountHoldersName}
              </div>
              <div className="border-b border-neutral-700 px-1.5 py-1">
                Account No. : {invoice.accountDetails?.accountNo}
              </div>
              <div className="px-1.5 py-1">
                IFSE code :{invoice.accountDetails?.ifscCode}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
