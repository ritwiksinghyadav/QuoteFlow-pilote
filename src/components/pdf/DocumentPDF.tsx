import { Document, Page, Text, View, StyleSheet, Font } from "@react-pdf/renderer";
import path from "path";
import { calcTotals, formatCurrency } from "@/lib/calculations";

// Helvetica (the default core PDF font) has no glyph for ₹ (U+20B9), so it
// silently drops the symbol. Noto Sans does, and is bundled locally so PDF
// generation doesn't depend on outbound network access at request time.
Font.register({
  family: "Noto Sans",
  fonts: [
    { src: path.join(process.cwd(), "public/fonts/NotoSans-Regular.ttf"), fontWeight: "normal" },
    { src: path.join(process.cwd(), "public/fonts/NotoSans-Bold.ttf"), fontWeight: "bold" },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    color: "#334155", // slate-700
    fontFamily: "Noto Sans",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9", // slate-100
    paddingBottom: 20,
    marginBottom: 20,
  },
  businessSection: {
    maxWidth: 260,
  },
  businessName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0f172a", // slate-900
    marginBottom: 4,
  },
  businessDetails: {
    fontSize: 9,
    color: "#64748b", // slate-500
    lineHeight: 1.4,
  },
  docTitleSection: {
    alignItems: "flex-end",
  },
  docBadge: {
    backgroundColor: "#e0e7ff", // indigo-100
    color: "#4f46e5", // indigo-600
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  docNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0f172a",
  },
  docSub: {
    fontSize: 10,
    color: "#64748b",
    marginTop: 2,
  },
  datesSection: {
    marginTop: 10,
    alignItems: "flex-end",
  },
  dateText: {
    fontSize: 8,
    color: "#64748b",
    marginBottom: 2,
  },
  boldText: {
    color: "#1e293b",
    fontWeight: "bold",
  },
  billToSection: {
    marginBottom: 20,
  },
  billToLabel: {
    fontSize: 8,
    color: "#94a3b8", // slate-400
    textTransform: "uppercase",
    fontWeight: "bold",
    marginBottom: 4,
  },
  clientName: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 4,
  },
  clientDetails: {
    fontSize: 9,
    color: "#64748b",
    lineHeight: 1.4,
  },
  // Table
  table: {
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#cbd5e1", // slate-300
    paddingBottom: 6,
    color: "#94a3b8",
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingVertical: 8,
    alignItems: "flex-start",
  },
  colDesc: {
    flex: 1,
    paddingRight: 10,
  },
  colQty: {
    width: 60,
    textAlign: "right",
    paddingHorizontal: 4,
  },
  colPrice: {
    width: 90,
    textAlign: "right",
    paddingHorizontal: 4,
  },
  colTotal: {
    width: 90,
    textAlign: "right",
  },
  itemTitle: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#1e293b",
  },
  itemDesc: {
    fontSize: 8,
    color: "#94a3b8",
    marginTop: 2,
  },
  // Bottom summary
  bottomSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 15,
  },
  notesSection: {
    flex: 1,
    marginRight: 20,
  },
  notesLabel: {
    fontSize: 8,
    color: "#94a3b8",
    textTransform: "uppercase",
    fontWeight: "bold",
    marginBottom: 4,
  },
  notesContent: {
    fontSize: 8,
    color: "#64748b",
    lineHeight: 1.3,
    marginBottom: 10,
  },
  totalsSection: {
    width: 200,
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
    fontSize: 9,
  },
  totalsLabel: {
    color: "#64748b",
  },
  totalsVal: {
    fontWeight: "bold",
    color: "#334155",
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#cbd5e1",
    paddingTop: 8,
    marginTop: 6,
    fontSize: 11,
    fontWeight: "bold",
  },
  grandTotalLabel: {
    color: "#0f172a",
  },
  grandTotalVal: {
    color: "#4f46e5", // indigo-600
  },
});

interface PDFProps {
  documentData: any;
}

export default function DocumentPDF({ documentData }: PDFProps) {
  const { business, client, items, taxes, discountType, discountValue, shipping, currency } = documentData;

  const totals = calcTotals(
    items,
    taxes,
    discountType,
    discountValue,
    shipping
  );

  const formatDateString = (d: any) => {
    if (!d) return "—";
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(d));
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.businessSection}>
            <Text style={styles.businessName}>{business?.name || "Business Name"}</Text>
            <Text style={styles.businessDetails}>
              {[
                business?.address,
                [business?.city, business?.state, business?.postalCode].filter(Boolean).join(", "),
                business?.country,
              ].filter(Boolean).join("\n")}
            </Text>
            {business?.taxId ? (
              <Text style={[styles.businessDetails, { marginTop: 4, fontWeight: "bold" }]}>
                TAX ID: {business.taxId}
              </Text>
            ) : null}
          </View>

          <View style={styles.docTitleSection}>
            <View style={styles.docBadge}>
              <Text>{documentData.type}</Text>
            </View>
            <Text style={styles.docNumber}>{documentData.number}</Text>
            {documentData.title ? <Text style={styles.docSub}>{documentData.title}</Text> : null}

            <View style={styles.datesSection}>
              <Text style={styles.dateText}>
                Date: <Text style={styles.boldText}>{formatDateString(documentData.issueDate)}</Text>
              </Text>
              {documentData.dueDate ? (
                <Text style={styles.dateText}>
                  Due Date: <Text style={styles.boldText}>{formatDateString(documentData.dueDate)}</Text>
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        {/* Bill To */}
        <View style={styles.billToSection}>
          <Text style={styles.billToLabel}>Bill To</Text>
          <Text style={styles.clientName}>{client?.name || "Client Name"}</Text>
          <Text style={styles.clientDetails}>
            {[
              client?.address,
              [client?.city, client?.state, client?.postalCode].filter(Boolean).join(", "),
              client?.country,
            ].filter(Boolean).join("\n")}
          </Text>
          {client?.email ? <Text style={styles.clientDetails}>{client.email}</Text> : null}
          {client?.phone ? <Text style={styles.clientDetails}>{client.phone}</Text> : null}
          {client?.taxId ? (
            <Text style={[styles.clientDetails, { marginTop: 4, fontWeight: "bold" }]}>
              TAX ID: {client.taxId}
            </Text>
          ) : null}
        </View>

        {/* Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colDesc}>Item Description</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colPrice}>Unit Price</Text>
            <Text style={styles.colTotal}>Total</Text>
          </View>

          {items.map((item: any, idx: number) => (
            <View key={idx} style={styles.tableRow}>
              <View style={styles.colDesc}>
                <Text style={styles.itemTitle}>{item.name}</Text>
                {item.description ? <Text style={styles.itemDesc}>{item.description}</Text> : null}
              </View>
              <Text style={styles.colQty}>
                {item.unit === "flat" ? "—" : `${item.quantity} ${item.unit || ""}`}
              </Text>
              <Text style={styles.colPrice}>
                {item.unit === "flat" ? "—" : formatCurrency(item.unitPrice, currency)}
              </Text>
              <Text style={styles.colTotal}>
                {formatCurrency(item.quantity * item.unitPrice, currency)}
              </Text>
            </View>
          ))}
        </View>

        {/* Bottom notes and totals */}
        <View style={styles.bottomSection}>
          <View style={styles.notesSection}>
            {documentData.notes ? (
              <View>
                <Text style={styles.notesLabel}>Notes</Text>
                <Text style={styles.notesContent}>{documentData.notes}</Text>
              </View>
            ) : null}
            {documentData.terms ? (
              <View>
                <Text style={styles.notesLabel}>Terms & Conditions</Text>
                <Text style={styles.notesContent}>{documentData.terms}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.totalsSection}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Subtotal</Text>
              <Text style={styles.totalsVal}>{formatCurrency(totals.subtotal, currency)}</Text>
            </View>

            {totals.discountAmount > 0 ? (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>Discount</Text>
                <Text style={[styles.totalsVal, { color: "#16a34a" }]}>
                  -{formatCurrency(totals.discountAmount, currency)}
                </Text>
              </View>
            ) : null}

            {taxes.map((tax: any, idx: number) => (
              <View key={idx} style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>
                  {tax.name} ({tax.rate}%)
                </Text>
                <Text style={styles.totalsVal}>
                  {formatCurrency(((totals.subtotal - totals.discountAmount) * tax.rate) / 100, currency)}
                </Text>
              </View>
            ))}

            {shipping > 0 ? (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>Shipping / Extra</Text>
                <Text style={styles.totalsVal}>{formatCurrency(shipping, currency)}</Text>
              </View>
            ) : null}

            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>Total Amount</Text>
              <Text style={styles.grandTotalVal}>{formatCurrency(totals.total, currency)}</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
