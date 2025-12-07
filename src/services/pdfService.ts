import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Sale } from '../types/sale';

export const PdfService = {
    generateReceipt: (sale: Sale, pharmacyName: string = "Adam's Manager", pharmacyAddress: string = "Lomé, Togo", pharmacyPhone: string = "") => {
        try {
            console.log("Generating PDF for sale:", sale.id);
            const doc = new jsPDF();

            // --- HEADER ---
            doc.setFontSize(18);
            doc.text(pharmacyName, 105, 20, { align: 'center' });

            doc.setFontSize(10);
            doc.text(pharmacyAddress, 105, 28, { align: 'center' });
            doc.text(`Tel: ${pharmacyPhone}`, 105, 33, { align: 'center' });

            doc.line(10, 38, 200, 38);

            // --- SALE INFO ---
            doc.setFontSize(12);
            doc.text(`Reçu de vente #${sale.id?.slice(0, 8).toUpperCase() || '??'}`, 14, 50);

            doc.setFontSize(10);
            const dateStr = sale.createdAt ? new Date(sale.createdAt).toLocaleString('fr-FR') : new Date().toLocaleString('fr-FR');
            doc.text(`Date: ${dateStr}`, 14, 58);
            doc.text(`Vendeur: ${sale.sellerName || 'N/A'}`, 14, 64);

            if (sale.customerName) {
                doc.text(`Client: ${sale.customerName}`, 14, 70);
            }

            // --- ITEMS TABLE ---
            const tableColumn = ["Produit", "Qté", "P.U.", "Total"];
            const tableRows: any[] = [];

            if (sale.items && Array.isArray(sale.items)) {
                sale.items.forEach(item => {
                    const itemData = [
                        item.productName,
                        item.quantity,
                        `${item.unitPrice.toLocaleString()} F`,
                        `${item.totalPrice.toLocaleString()} F`
                    ];
                    tableRows.push(itemData);
                });
            }

            // CORRECT USAGE for ES Modules: Pass doc as first argument
            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 80,
                theme: 'striped',
                headStyles: { fillColor: [66, 66, 66] },
                styles: { fontSize: 10, cellPadding: 3 },
                columnStyles: {
                    0: { cellWidth: 80 },
                    1: { halign: 'center' },
                    2: { halign: 'right' },
                    3: { halign: 'right' }
                }
            });

            // --- TOTALS ---
            const finalY = (doc as any).lastAutoTable?.finalY || 80;

            doc.setFontSize(12);
            doc.setFont("helvetica", "bold");
            doc.text(`TOTAL: ${sale.totalAmount.toLocaleString()} FCFA`, 190, finalY + 15, { align: 'right' });

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.text(`Mode de paiement: ${sale.paymentMethod}`, 190, finalY + 22, { align: 'right' });

            // --- FOOTER ---
            doc.setFontSize(8);
            doc.setTextColor(100);
            doc.text("Merci de votre confiance !", 105, 280, { align: 'center' });

            // Save the PDF
            doc.save(`Ticket_${sale.id?.slice(0, 8) || 'new'}.pdf`);
            console.log("PDF generated successfully");

        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Erreur lors de la génération du PDF. Vérifiez la console.");
        }
    }
};
