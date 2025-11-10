// src/modules/VendorModule/CreateInvoice.jsx
import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  AlertCircle,
  DollarSign,
  Calendar,
  Hash
} from 'lucide-react';
import './CreateInvoice.css';

const CreateInvoice = () => {
  const [formData, setFormData] = useState({
    workOrderId: '',
    invoiceNumber: '',
    invoiceDate: '',
    lineItems: [{ description: '', quantity: 1, unitPrice: 0, amount: 0 }],
    attachments: [],
    notes: ''
  });

  const [workOrders, setWorkOrders] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [existingInvoices, setExistingInvoices] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateInvoice, setDuplicateInvoice] = useState(null);

  // Load sample data
  useEffect(() => {
    const loadData = async () => {
      const sampleData = {
        workOrders: [
          {
            id: 'WO-001',
            number: 'WO-2024-001',
            description: 'Office Supplies Purchase',
            vendorId: 'V001',
            totalAmount: 5000.00,
            remainingBalance: 3500.00,
            status: 'Active'
          },
          {
            id: 'WO-002',
            number: 'WO-2024-002',
            description: 'IT Equipment Maintenance',
            vendorId: 'V002',
            totalAmount: 15000.00,
            remainingBalance: 12000.00,
            status: 'Active'
          }
        ],
        vendors: [
          {
            id: 'V001',
            name: 'Global Office Supplies',
            email: 'contact@globaloffice.com',
            phone: '+1-555-0101'
          },
          {
            id: 'V002',
            name: 'Tech Solutions Inc',
            email: 'billing@techsolutions.com',
            phone: '+1-555-0102'
          }
        ],
        existingInvoices: [
          {
            id: 'INV-001',
            invoiceNumber: 'INV-2024-001',
            workOrderNumber: 'WO-2024-001',
            amount: 1500.00,
            status: 'Submitted'
          }
        ]
      };

      setWorkOrders(sampleData.workOrders);
      setVendors(sampleData.vendors);
      setExistingInvoices(sampleData.existingInvoices);
    };

    loadData();
  }, []);

  // Calculate totals
  const subtotal = formData.lineItems.reduce((sum, item) => sum + (item.amount || 0), 0);
  const tax = subtotal * 0.1;
  const totalAmount = subtotal + tax;

  // Get selected work order
  const selectedWorkOrder = workOrders.find(wo => wo.id === formData.workOrderId);

  // Check for duplicate invoice
  useEffect(() => {
    if (formData.invoiceNumber) {
      const duplicate = existingInvoices.find(
        inv => inv.invoiceNumber.toLowerCase() === formData.invoiceNumber.toLowerCase()
      );
      setDuplicateInvoice(duplicate || null);
    } else {
      setDuplicateInvoice(null);
    }
  }, [formData.invoiceNumber, existingInvoices]);

  // Validate work order balance
  const validateWorkOrderBalance = () => {
    if (!selectedWorkOrder) return true;
    return totalAmount <= selectedWorkOrder.remainingBalance;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleLineItemChange = (index, field, value) => {
    const updatedLineItems = [...formData.lineItems];
    updatedLineItems[index] = {
      ...updatedLineItems[index],
      [field]: value
    };

    if (field === 'quantity' || field === 'unitPrice') {
      const quantity = field === 'quantity' ? value : updatedLineItems[index].quantity;
      const unitPrice = field === 'unitPrice' ? parseFloat(value) || 0 : updatedLineItems[index].unitPrice;
      updatedLineItems[index].amount = quantity * unitPrice;
    }

    setFormData(prev => ({
      ...prev,
      lineItems: updatedLineItems
    }));
  };

  const addLineItem = () => {
    setFormData(prev => ({
      ...prev,
      lineItems: [...prev.lineItems, { description: '', quantity: 1, unitPrice: 0, amount: 0 }]
    }));
  };

  const removeLineItem = (index) => {
    if (formData.lineItems.length > 1) {
      setFormData(prev => ({
        ...prev,
        lineItems: prev.lineItems.filter((_, i) => i !== index)
      }));
    }
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.workOrderId) newErrors.workOrderId = 'Work Order is required';
    if (!formData.invoiceNumber) newErrors.invoiceNumber = 'Invoice number is required';
    if (!formData.invoiceDate) newErrors.invoiceDate = 'Invoice date is required';
    
    if (duplicateInvoice) {
      newErrors.invoiceNumber = `Duplicate invoice found: ${duplicateInvoice.invoiceNumber}`;
    }

    if (formData.attachments.length === 0) {
      newErrors.attachments = 'At least one attachment is required';
    }

    if (!validateWorkOrderBalance()) {
      newErrors.balance = `Invoice amount exceeds Work Order balance. Available: $${selectedWorkOrder.remainingBalance.toFixed(2)}`;
    }

    formData.lineItems.forEach((item, index) => {
      if (!item.description) {
        newErrors[`lineItem_${index}`] = 'Description is required';
      }
      if (item.amount <= 0) {
        newErrors[`lineItemAmount_${index}`] = 'Amount must be greater than 0';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const invoiceData = {
        ...formData,
        totalAmount,
        status: 'Submitted',
        submittedAt: new Date().toISOString()
      };

      console.log('Invoice submitted:', invoiceData);
      alert('Invoice submitted successfully!');
      
      setFormData({
        workOrderId: '',
        invoiceNumber: '',
        invoiceDate: '',
        lineItems: [{ description: '', quantity: 1, unitPrice: 0, amount: 0 }],
        attachments: [],
        notes: ''
      });
      
    } catch (error) {
      console.error('Submission error:', error);
      alert('Failed to submit invoice. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getVendorName = (vendorId) => {
    const vendor = vendors.find(v => v.id === vendorId);
    return vendor ? vendor.name : 'Unknown Vendor';
  };

  return (
    <div className="create-invoice-container">
      <div className="create-invoice-wrapper">
        {/* Header */}
        <div className="invoice-header">
          <div className="header-content">
            <div className="header-left">
              <div className="header-icon">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div className="header-text">
                <h1>Create Vendor Invoice</h1>
                <p>Submit invoice against work order</p>
              </div>
            </div>
            <div className="header-status">
              <div className="status-label">Status</div>
              <div className="status-value">
                <AlertCircle className="h-4 w-4 mr-1" />
                Draft
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Work Order Selection */}
          <div className="form-section">
            <h2 className="section-title">Work Order Details</h2>
            
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">
                  Select Work Order *
                </label>
                <select
                  value={formData.workOrderId}
                  onChange={(e) => handleInputChange('workOrderId', e.target.value)}
                  className={`form-select ${errors.workOrderId ? 'error' : ''}`}
                >
                  <option value="">Choose Work Order...</option>
                  {workOrders.map(wo => (
                    <option key={wo.id} value={wo.id}>
                      {wo.number} - {wo.description} (${wo.remainingBalance} available)
                    </option>
                  ))}
                </select>
                {errors.workOrderId && (
                  <p className="error-message">{errors.workOrderId}</p>
                )}
              </div>

              {selectedWorkOrder && (
                <div className="workorder-info">
                  <h3>Work Order Information</h3>
                  <div className="info-grid">
                    <div className="info-row">
                      <span className="text-blue-600">Vendor:</span>
                      <span className="font-medium">{getVendorName(selectedWorkOrder.vendorId)}</span>
                    </div>
                    <div className="info-row">
                      <span className="text-blue-600">Total Amount:</span>
                      <span>${selectedWorkOrder.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="info-row">
                      <span className="text-blue-600">Remaining Balance:</span>
                      <span className="text-green-600 font-medium">
                        ${selectedWorkOrder.remainingBalance.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Invoice Details */}
          <div className="form-section">
            <h2 className="section-title">Invoice Details</h2>
            
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label form-label-with-icon">
                  <Hash className="h-4 w-4" />
                  Invoice Number *
                </label>
                <input
                  type="text"
                  value={formData.invoiceNumber}
                  onChange={(e) => handleInputChange('invoiceNumber', e.target.value)}
                  className={`form-input ${errors.invoiceNumber ? 'error' : ''}`}
                  placeholder="e.g., INV-2024-001"
                />
                {errors.invoiceNumber && (
                  <p className="error-message">{errors.invoiceNumber}</p>
                )}
                {duplicateInvoice && (
                  <div className="alert-warning">
                    <div className="alert-warning-content">
                      <AlertCircle className="h-4 w-4" />
                      <span className="font-medium">Duplicate Invoice Detected</span>
                    </div>
                    <p>
                      Invoice {duplicateInvoice.invoiceNumber} already exists for Work Order {duplicateInvoice.workOrderNumber}
                    </p>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label form-label-with-icon">
                  <Calendar className="h-4 w-4" />
                  Invoice Date *
                </label>
                <input
                  type="date"
                  value={formData.invoiceDate}
                  onChange={(e) => handleInputChange('invoiceDate', e.target.value)}
                  className={`form-input ${errors.invoiceDate ? 'error' : ''}`}
                />
                {errors.invoiceDate && (
                  <p className="error-message">{errors.invoiceDate}</p>
                )}
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="form-section">
            <div className="line-items-header">
              <h2 className="section-title">Line Items</h2>
              <button
                type="button"
                onClick={addLineItem}
                className="add-item-btn"
              >
                Add Item
              </button>
            </div>

            <div className="space-y-4">
              {formData.lineItems.map((item, index) => (
                <div key={index} className="line-item">
                  <div className="form-group">
                    <label className="form-label">
                      Description *
                    </label>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
                      className={`form-input ${errors[`lineItem_${index}`] ? 'error' : ''}`}
                      placeholder="Item description"
                    />
                    {errors[`lineItem_${index}`] && (
                      <p className="error-message">{errors[`lineItem_${index}`]}</p>
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleLineItemChange(index, 'quantity', parseInt(e.target.value) || 1)}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      Unit Price
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.unitPrice}
                      onChange={(e) => handleLineItemChange(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      Amount
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <DollarSign className="h-4 w-4 text-gray-400" />
                      <input
                        type="number"
                        step="0.01"
                        value={item.amount.toFixed(2)}
                        readOnly
                        className="form-input"
                        style={{ backgroundColor: '#f9fafb' }}
                      />
                    </div>
                    {errors[`lineItemAmount_${index}`] && (
                      <p className="error-message">{errors[`lineItemAmount_${index}`]}</p>
                    )}
                  </div>
                  
                  <div className="form-group" style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1.5rem' }}>
                    {formData.lineItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLineItem(index)}
                        className="remove-item-btn"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="totals-section">
              <div className="totals-grid">
                <div className="total-item">
                  <div className="total-label">Subtotal:</div>
                  <div className="total-value">${subtotal.toFixed(2)}</div>
                </div>
                <div className="total-item">
                  <div className="total-label">Tax (10%):</div>
                  <div className="total-value">${tax.toFixed(2)}</div>
                </div>
                <div className="total-item">
                  <div className="total-label">Total:</div>
                  <div className="total-value total-amount">${totalAmount.toFixed(2)}</div>
                </div>
                {selectedWorkOrder && (
                  <div className="total-item">
                    <div className="total-label">WO Balance:</div>
                    <div className={`total-value ${
                      totalAmount <= selectedWorkOrder.remainingBalance ? 'text-green-600' : 'text-red-600'
                    }`}>
                      ${selectedWorkOrder.remainingBalance.toFixed(2)}
                    </div>
                  </div>
                )}
              </div>
              
              {errors.balance && (
                <div className="alert-warning">
                  <div className="alert-warning-content">
                    <AlertCircle className="h-4 w-4" />
                    <span className="font-medium">Work Order Balance Exceeded</span>
                  </div>
                  <p>{errors.balance}</p>
                </div>
              )}
            </div>
          </div>

          {/* Attachments */}
          <div className="form-section">
            <h2 className="section-title">Attachments</h2>
            
            <div className="file-upload-area">
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p>Upload invoice PDF, utility bills, or supporting documents</p>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={handleFileUpload}
                className="file-input"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="file-upload-btn"
              >
                <Upload className="h-4 w-4" />
                Choose Files
              </label>
              {errors.attachments && (
                <p className="error-message">{errors.attachments}</p>
              )}
            </div>

            {formData.attachments.length > 0 && (
              <div className="uploaded-files">
                <h3 className="form-label">Uploaded Files:</h3>
                {formData.attachments.map((file, index) => (
                  <div key={index} className="uploaded-file">
                    <div className="file-info">
                      <FileText className="h-5 w-5 text-gray-400" />
                      <span className="text-gray-700">{file.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(index)}
                      className="remove-file-btn"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="form-section">
            <h2 className="section-title">Additional Notes</h2>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows="4"
              className="form-textarea"
              placeholder="Any additional information or special instructions..."
            />
          </div>

          {/* Submit Button */}
          <div className="form-buttons">
            <button
              type="button"
              className="btn-secondary"
            >
              Save Draft
            </button>
            <button
              type="submit"
              disabled={isSubmitting || duplicateInvoice || !validateWorkOrderBalance()}
              className="btn-primary"
            >
              {isSubmitting ? (
                <>
                  <div className="loading-spinner"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Submit Invoice
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateInvoice;