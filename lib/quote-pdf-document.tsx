import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";

import type { QuotePdfData } from "@/lib/quote-pdf-data";
import { formatMoney } from "@/lib/money";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#171717",
  },
  header: {
    marginBottom: 24,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#d4d4d8",
  },
  companyName: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
  },
  companyTagline: {
    fontSize: 10,
    color: "#52525b",
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  metaBlock: {
    width: "48%",
  },
  label: {
    fontSize: 8,
    color: "#71717a",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  value: {
    fontSize: 10,
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    marginBottom: 8,
  },
  table: {
    marginTop: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#d4d4d8",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f4f4f5",
    borderBottomWidth: 1,
    borderBottomColor: "#d4d4d8",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e4e4e7",
  },
  colQty: { width: "20%", padding: 8 },
  colRate: { width: "40%", padding: 8 },
  colAmount: { width: "40%", padding: 8, textAlign: "right" },
  headerText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#d4d4d8",
  },
  totalLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    marginRight: 16,
  },
  totalValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    minWidth: 100,
    textAlign: "right",
  },
});

function formatPdfDate(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

type QuotePdfDocumentProps = {
  quote: QuotePdfData;
};

export function QuotePdfDocument({ quote }: QuotePdfDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.companyName}>SUNKEY</Text>
          <Text style={styles.companyTagline}>Printed Circuit Boards</Text>
          <Text style={styles.companyTagline}>Sunkey Demo ERP · Quotation</Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaBlock}>
            <Text style={styles.label}>Quote No</Text>
            <Text style={styles.value}>{quote.quoteNumber}</Text>
            <Text style={[styles.label, { marginTop: 8 }]}>Date</Text>
            <Text style={styles.value}>{formatPdfDate(quote.date)}</Text>
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.label}>Customer</Text>
            <Text style={styles.value}>{quote.customer.name}</Text>
            <Text style={styles.value}>Code: {quote.customer.code}</Text>
            <Text style={styles.value}>GSTIN: {quote.customer.gstin}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Line items — {quote.project.boardName}</Text>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.colQty, styles.headerText]}>Quantity</Text>
            <Text style={[styles.colRate, styles.headerText]}>Rate</Text>
            <Text style={[styles.colAmount, styles.headerText]}>Amount</Text>
          </View>
          {quote.lineItems.map((item, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colRate}>
                {formatMoney(item.rateMinor, quote.currency)}
              </Text>
              <Text style={styles.colAmount}>
                {formatMoney(item.amountMinor, quote.currency)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalValue}>
            {formatMoney(quote.totalMinor, quote.currency)}
          </Text>
        </View>
      </Page>
    </Document>
  );
}

export async function renderQuotePdfBuffer(quote: QuotePdfData): Promise<Buffer> {
  return renderToBuffer(<QuotePdfDocument quote={quote} />);
}
