import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderAPI } from '../services/api';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './InvoicePage.css';

const InvoicePage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const invoiceRef = useRef(null);
  const [order, setOrder] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [taxPercent, setTaxPercent] = useState(5);
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const { data } = await orderAPI.getOrderById(orderId);
      setOrder(data);
      
      // If order is already billed, fetch invoice data
      if (data.status === 'billed' && data.invoiceNumber) {
        setInvoice({
          invoiceNumber: data.invoiceNumber,
          orderDate: data.orderDate,
          billedDate: data.billedDate,
          tableNumber: data.tableNumber,
          customer: {
            name: data.customerId?.name || 'Customer',
            email: data.customerId?.email || ''
          },
          items: data.items,
          subtotal: data.totalAmount - (data.tax || 0) + (data.discount || 0),
          taxPercent: data.taxPercent || 5,
          tax: data.tax || 0,
          discount: data.discount || 0,
          total: data.totalAmount
        });
        setTaxPercent(data.taxPercent || 5);
        setDiscount(data.discount || 0);
      }
    } catch (err) {
      console.error('Failed to fetch order:', err);
      alert('Failed to load order');
      navigate('/owner/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvoice = async () => {
    if (!order) return;

    setGenerating(true);
    try {
      const { data } = await orderAPI.generateInvoice(orderId, {
        taxPercent,
        discount
      });
      setInvoice(data.invoice);
      await fetchOrder(); // Refresh order data
    } catch (err) {
      alert('Failed to generate invoice');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;

    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice-${invoice.invoiceNumber}.pdf`);
    } catch (err) {
      console.error('Failed to generate PDF:', err);
      alert('Failed to download PDF');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="loading-state">Loading invoice...</div>;
  }

  if (!order) {
    return <div className="error-state">Order not found</div>;
  }

  const restaurantInfo = {
    name: 'Delicious Restaurant',
    address: '123 Food Street, City, State - 12345',
    phone: '+91 1234567890',
    email: 'info@deliciousrestaurant.com'
  };

  return (
    <div className="invoice-page">
      <div className="invoice-header">
        <h1>Invoice Generator</h1>
        <div className="invoice-actions">
          {invoice && (
            <>
              <button onClick={handleDownloadPDF} className="action-btn download">
                📥 Download PDF
              </button>
              <button onClick={handlePrint} className="action-btn print">
                🖨️ Print
              </button>
            </>
          )}
          <button onClick={() => navigate('/owner/dashboard')} className="action-btn back">
            ← Back to Dashboard
          </button>
        </div>
      </div>

      {!invoice ? (
        <div className="invoice-generator">
          <div className="generator-card">
            <h2>Generate Invoice</h2>
            <p>Configure tax and discount before generating the invoice</p>
            
            <div className="form-group">
              <label>GST/Tax Percentage (%)</label>
              <input
                type="number"
                value={taxPercent}
                onChange={(e) => setTaxPercent(parseFloat(e.target.value) || 0)}
                min="0"
                max="100"
                step="0.1"
              />
            </div>

            <div className="form-group">
              <label>Discount (₹)</label>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                min="0"
                step="0.01"
              />
            </div>

            <button
              onClick={handleGenerateInvoice}
              disabled={generating}
              className="generate-btn"
            >
              {generating ? 'Generating...' : 'Generate Invoice'}
            </button>
          </div>
        </div>
      ) : (
        <div className="invoice-container" ref={invoiceRef}>
          <div className="invoice">
            {/* Restaurant Header */}
            <div className="invoice-restaurant-header">
              <h1>{restaurantInfo.name}</h1>
              <p>{restaurantInfo.address}</p>
              <p>Phone: {restaurantInfo.phone} | Email: {restaurantInfo.email}</p>
            </div>

            {/* Invoice Details */}
            <div className="invoice-details">
              <div className="invoice-number">
                <h2>INVOICE</h2>
                <p><strong>Invoice #:</strong> {invoice.invoiceNumber}</p>
              </div>
              <div className="invoice-meta">
                <p><strong>Date:</strong> {new Date(invoice.billedDate || invoice.orderDate).toLocaleDateString()}</p>
                <p><strong>Time:</strong> {new Date(invoice.billedDate || invoice.orderDate).toLocaleTimeString()}</p>
                <p><strong>Table:</strong> {invoice.tableNumber}</p>
                <p><strong>Customer:</strong> {invoice.customer.name}</p>
              </div>
            </div>

            {/* Items Table */}
            <table className="invoice-items-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td>₹{item.price.toFixed(2)}</td>
                    <td>₹{item.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="invoice-totals">
              <div className="total-row">
                <span>Subtotal:</span>
                <span>₹{invoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="total-row">
                <span>GST ({invoice.taxPercent}%):</span>
                <span>₹{invoice.tax.toFixed(2)}</span>
              </div>
              {invoice.discount > 0 && (
                <div className="total-row discount">
                  <span>Discount:</span>
                  <span>-₹{invoice.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="total-row final">
                <span><strong>Total Amount:</strong></span>
                <span><strong>₹{invoice.total.toFixed(2)}</strong></span>
              </div>
            </div>

            {/* Footer */}
            <div className="invoice-footer">
              <p>Thank you for dining with us!</p>
              <p>We hope to see you again soon.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoicePage;

