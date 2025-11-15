import jsPDF from 'jspdf';

class PDFGenerator {
  constructor() {
    this.doc = null;
    this.margin = 40;
    this.pageWidth = 595.28; // A4 width in points
    this.pageHeight = 841.89; // A4 height in points
    this.contentWidth = this.pageWidth - (this.margin * 2);
    this.currentY = 0;
  }

  async generateQuotationPDF(quotationData, companyInfo, termsConditions) {
    return new Promise(async (resolve) => {
      this.doc = new jsPDF();

      this.currentY = this.margin;

      // Add header with logos
      await this.addHeader(quotationData, companyInfo);

      // Add customer details
      this.addCustomerDetails(quotationData.customer);

      // Add products table
      this.addProductsTable(quotationData.items);

      // Add totals
      this.addTotals(quotationData.totals);

      // Add terms and conditions
      this.addTermsConditions(termsConditions);

      // Add footer
      this.addFooter(companyInfo);

      resolve(this.doc);
    });
  }

  async addHeader(quotationData, companyInfo) {
    // Company logo (left side)
    if (companyInfo.companyLogo) {
      try {
        const companyImg = await this.loadImage(companyInfo.companyLogo);
        this.doc.addImage(companyImg, 'JPEG', this.margin, this.currentY, 40, 40);
      } catch (error) {
        console.warn('Could not load company logo:', error);
        // Add placeholder
        this.doc.setFillColor(200, 200, 200);
        this.doc.rect(this.margin, this.currentY, 40, 40, 'F');
        this.doc.setTextColor(100, 100, 100);
        this.doc.text('Company Logo', this.margin + 20, this.currentY + 20, { align: 'center' });
      }
    }

    // Company details next to logo
    const companyTextX = companyInfo.companyLogo ? this.margin + 45 : this.margin;

    this.doc.setFontSize(16);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text(companyInfo.companyName || companyInfo.name, companyTextX, this.currentY + 10);

    this.doc.setFontSize(10);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(companyInfo.companyAddress || companyInfo.address, companyTextX, this.currentY + 16);
    this.doc.text(`Phone: ${companyInfo.companyPhone || companyInfo.phone}`, companyTextX, this.currentY + 22);
    this.doc.text(`Email: ${companyInfo.companyEmail || companyInfo.email}`, companyTextX, this.currentY + 28);

    // Customer logo (right side) - if available
    if (quotationData.customer?.logo) {
      try {
        const customerImg = await this.loadImage(quotationData.customer.logo);
        this.doc.addImage(customerImg, 'JPEG', this.pageWidth - this.margin - 40, this.currentY, 40, 40);
      } catch (error) {
        console.warn('Could not load customer logo:', error);
      }
    }

    // Quotation details (right side)
    this.doc.setFontSize(18);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('QUOTATION', this.pageWidth - this.margin, this.currentY + 10, { align: 'right' });

    this.doc.setFontSize(10);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(`Quotation No: ${quotationData.quotationNo}`, this.pageWidth - this.margin, this.currentY + 20, { align: 'right' });
    this.doc.text(`Date: ${this.formatDate(quotationData.date)}`, this.pageWidth - this.margin, this.currentY + 26, { align: 'right' });
    this.doc.text(`Valid Until: ${this.formatDate(quotationData.validity)}`, this.pageWidth - this.margin, this.currentY + 32, { align: 'right' });

    this.currentY += 50;
  }

  addCustomerDetails(customer) {
    this.doc.setFontSize(12);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Customer Details:', this.margin, this.currentY);

    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(10);

    this.currentY += 8;
    this.doc.text(`Name: ${customer.name}`, this.margin, this.currentY);
    this.currentY += 6;
    this.doc.text(`Phone: ${customer.phone}`, this.margin, this.currentY);
    this.currentY += 6;

    if (customer.address) {
      const addressLines = this.doc.splitTextToSize(`Address: ${customer.address}`, this.contentWidth);
      addressLines.forEach(line => {
        this.doc.text(line, this.margin, this.currentY);
        this.currentY += 6;
      });
    }

    if (customer.gst) {
      this.doc.text(`GSTIN: ${customer.gst}`, this.margin, this.currentY);
      this.currentY += 6;
    }

    this.currentY += 10;
  }

  addProductsTable(items) {
    const tableTop = this.currentY;
    const colWidths = [15, 80, 25, 25, 25, 25, 30, 30, 35]; // Column widths

    // Table header
    this.doc.setFillColor(240, 240, 240);
    this.doc.rect(this.margin, this.currentY, this.contentWidth, 10, 'F');

    this.doc.setFontSize(8);
    this.doc.setFont('helvetica', 'bold');

    const headers = ['S.No', 'Particulars', 'Width', 'Height', 'Qty', 'Add 6"', 'Sq.Ft', 'Rate', 'Amount'];
    let xPos = this.margin;

    headers.forEach((header, index) => {
      this.doc.text(header, xPos + 2, this.currentY + 6);
      xPos += colWidths[index];
    });

    this.currentY += 10;

    // Table rows
    this.doc.setFont('helvetica', 'normal');

    items.forEach((item, index) => {
      // Check if we need a new page
      if (this.currentY > this.pageHeight - 100) {
        this.doc.addPage();
        this.currentY = this.margin;
      }

      const rowData = [
        (index + 1).toString(),
        this.truncateText(item.particulars, 20),
        item.width ? `${item.width} ${item.widthUnit || 'm'}` : '-',
        item.height ? `${item.height} ${item.heightUnit || 'm'}` : '-',
        item.qty.toString(),
        item.add6Inch ? 'Yes' : 'No',
        item.sqft ? item.sqft.toFixed(2) : '-',
        item.rate ? `₹${item.rate}` : '-',
        item.amount ? `₹${item.amount.toFixed(2)}` : '-'
      ];

      xPos = this.margin;
      rowData.forEach((text, colIndex) => {
        this.doc.text(text, xPos + 2, this.currentY + 6);
        xPos += colWidths[colIndex];
      });

      // Add addons if any
      if (item.addons && item.addons.length > 0) {
        this.currentY += 4;
        this.doc.setFontSize(7);
        this.doc.setFont('helvetica', 'italic');
        item.addons.forEach(addon => {
          const addonText = `   + ${addon.name}: ₹${addon.price}`;
          this.doc.text(addonText, this.margin + 17, this.currentY + 6);
          this.currentY += 3;
        });
        this.doc.setFontSize(8);
        this.doc.setFont('helvetica', 'normal');
      }

      this.currentY += 8;
    });

    this.currentY += 5;
  }

  addTotals(totals) {
    const rightAlign = this.pageWidth - this.margin;

    this.doc.setFontSize(10);
    this.doc.setFont('helvetica', 'bold');

    this.doc.text(`Subtotal:`, rightAlign - 50, this.currentY, { align: 'right' });
    this.doc.text(`₹${totals.subtotal.toFixed(2)}`, rightAlign, this.currentY, { align: 'right' });
    this.currentY += 8;

    // GST Breakdown
    if (totals.gstBreakdown && totals.gstBreakdown.length > 0) {
      totals.gstBreakdown.forEach(gst => {
        this.doc.text(`GST ${gst.rate}:`, rightAlign - 50, this.currentY, { align: 'right' });
        this.doc.text(`₹${gst.gstAmount.toFixed(2)}`, rightAlign, this.currentY, { align: 'right' });
        this.currentY += 6;
      });
    }

    this.doc.text(`Total GST:`, rightAlign - 50, this.currentY, { align: 'right' });
    this.doc.text(`₹${totals.totalGST.toFixed(2)}`, rightAlign, this.currentY, { align: 'right' });
    this.currentY += 8;

    this.doc.setFontSize(12);
    this.doc.text(`Grand Total:`, rightAlign - 50, this.currentY, { align: 'right' });
    this.doc.text(`₹${totals.grandTotal.toFixed(2)}`, rightAlign, this.currentY, { align: 'right' });
    this.currentY += 8;

    if (totals.roundOff !== 0) {
      this.doc.setFontSize(10);
      this.doc.text(`Rounded Total:`, rightAlign - 50, this.currentY, { align: 'right' });
      this.doc.text(`₹${totals.roundedTotal.toFixed(2)}`, rightAlign, this.currentY, { align: 'right' });
      this.currentY += 8;
    }
  }

  addTermsConditions(terms) {
    if (this.currentY > this.pageHeight - 100) {
      this.doc.addPage();
      this.currentY = this.margin;
    }

    this.doc.setFontSize(10);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Terms & Conditions:', this.margin, this.currentY);
    this.currentY += 8;

    this.doc.setFontSize(8);
    this.doc.setFont('helvetica', 'normal');

    const lines = this.doc.splitTextToSize(terms, this.contentWidth);
    lines.forEach(line => {
      if (this.currentY > this.pageHeight - 30) {
        this.doc.addPage();
        this.currentY = this.margin;
      }
      this.doc.text(`• ${line}`, this.margin, this.currentY);
      this.currentY += 4;
    });

    this.currentY += 10;
  }

  addFooter(companyInfo) {
    const footerY = this.pageHeight - 20;

    this.doc.setFontSize(8);
    this.doc.setFont('helvetica', 'normal');
    this.doc.setTextColor(100, 100, 100);

    this.doc.text('Thank you for your business!', this.pageWidth / 2, footerY, { align: 'center' });
    this.doc.text(`Generated by ${companyInfo.companyName || companyInfo.name}`, this.pageWidth / 2, footerY + 6, { align: 'center' });
  }

  // Helper methods
  loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
  }

  truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }
}

export const pdfGenerator = new PDFGenerator();
