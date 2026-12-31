package com.saraplast.service;

import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.saraplast.dto.superadmin.EventManagementDtos.EventResponse;
import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.VerticalAlignment;
import org.apache.poi.xssf.usermodel.XSSFCellStyle;
import org.apache.poi.xssf.usermodel.XSSFColor;
import org.apache.poi.xssf.usermodel.XSSFFont;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class EventExportService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");
    private static final String[] HEADERS = {
            "#", "Event Name", "Event Code", "Coordinator", "Contact No",
            "Status", "Description", "Created At", "Updated At"
    };

    public byte[] exportToExcel(List<EventResponse> events) {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Events");

            XSSFCellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFillForegroundColor(new XSSFColor(new byte[]{(byte) 30, (byte) 58, (byte) 138}, null));
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setAlignment(HorizontalAlignment.LEFT);
            headerStyle.setVerticalAlignment(VerticalAlignment.CENTER);
            applyThinBorders(headerStyle);

            XSSFFont headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerFont.setFontHeightInPoints((short) 11);
            headerStyle.setFont(headerFont);

            XSSFColor altColor = new XSSFColor(new byte[]{(byte) 248, (byte) 250, (byte) 252}, null);
            XSSFCellStyle dataStyle = createDataStyle(workbook, null, false);
            XSSFCellStyle altRowStyle = createDataStyle(workbook, altColor, false);
            XSSFCellStyle wrapStyle = createDataStyle(workbook, null, true);
            XSSFCellStyle altWrapStyle = createDataStyle(workbook, altColor, true);

            Row headerRow = sheet.createRow(0);
            headerRow.setHeightInPoints(24);
            for (int i = 0; i < HEADERS.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(HEADERS[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowIdx = 1;
            for (EventResponse e : events) {
                boolean isAlt = (rowIdx % 2 == 0);
                XSSFCellStyle rowStyle = isAlt ? altRowStyle : dataStyle;
                XSSFCellStyle rowWrapStyle = isAlt ? altWrapStyle : wrapStyle;

                Row row = sheet.createRow(rowIdx);
                row.setHeightInPoints(22);

                Cell c0 = row.createCell(0);
                c0.setCellValue(rowIdx);
                c0.setCellStyle(rowStyle);

                setTextCell(row.createCell(1), safe(e.eventName()), rowStyle);
                setTextCell(row.createCell(2), safe(e.eventCode()), rowStyle);
                setTextCell(row.createCell(3), safe(e.coordinator()), rowStyle);
                setTextCell(row.createCell(4), safe(e.contactNo()), rowStyle);
                setTextCell(row.createCell(5), safe(e.status()), rowStyle);
                setTextCell(row.createCell(6), safe(e.description()), rowWrapStyle);
                setTextCell(row.createCell(7), formatDate(e.createdAt()), rowStyle);
                setTextCell(row.createCell(8), formatDate(e.updatedAt()), rowStyle);

                rowIdx++;
            }

            for (int i = 0; i < HEADERS.length; i++) {
                sheet.autoSizeColumn(i);
                int maxWidth = (i == 6) ? 14000 : 10000;
                sheet.setColumnWidth(i, Math.min(sheet.getColumnWidth(i) + 900, maxWidth));
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate Events Excel report", ex);
        }
    }

    public byte[] exportToPdf(List<EventResponse> events) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate(), 18, 18, 24, 18);
            PdfWriter.getInstance(document, out);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new Color(15, 23, 42));
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 9, new Color(100, 116, 139));

            Paragraph title = new Paragraph("Saraplast Enterprise — Event Management Report", titleFont);
            title.setSpacingAfter(4f);
            document.add(title);

            Paragraph meta = new Paragraph(
                    "Generated on: " + LocalDateTime.now().format(DATE_FMT) + "   |   Total Events: " + events.size(),
                    subFont
            );
            meta.setSpacingAfter(12f);
            document.add(meta);

            String[] pdfHeaders = {
                    "#", "Event Name", "Event Code", "Coordinator", "Contact No",
                    "Status", "Description", "Created At"
            };

            PdfPTable table = new PdfPTable(pdfHeaders.length);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{0.4f, 1.9f, 1.15f, 1.3f, 1.15f, 0.9f, 2.4f, 1.3f});
            table.setHeaderRows(1);

            Font thFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8f, Color.WHITE);
            Color headerBg = new Color(30, 58, 138);
            Color borderColor = new Color(203, 213, 225);

            for (String h : pdfHeaders) {
                PdfPCell cell = new PdfPCell(new Phrase(h, thFont));
                cell.setBackgroundColor(headerBg);
                cell.setBorderColor(headerBg);
                cell.setPadding(6f);
                cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
                table.addCell(cell);
            }

            Font tdFont = FontFactory.getFont(FontFactory.HELVETICA, 8f, new Color(15, 23, 42));
            Font activeFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8f, new Color(21, 128, 61));
            Font upcomingFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8f, new Color(2, 132, 199));
            Font completedFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8f, new Color(71, 85, 105));
            Font cancelledFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8f, new Color(185, 28, 28));
            Color altBg = new Color(248, 250, 252);

            if (events.isEmpty()) {
                PdfPCell emptyCell = new PdfPCell(new Phrase("No events found for the selected filters.", tdFont));
                emptyCell.setColspan(pdfHeaders.length);
                emptyCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                emptyCell.setPadding(14f);
                emptyCell.setBorderColor(borderColor);
                table.addCell(emptyCell);
            } else {
                int idx = 1;
                for (EventResponse e : events) {
                    Color rowBg = (idx % 2 == 0) ? altBg : Color.WHITE;

                    table.addCell(buildTextCell(String.valueOf(idx), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(e.eventName()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(e.eventCode()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(e.coordinator()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(e.contactNo()), tdFont, rowBg, borderColor));

                    String statusStr = safe(e.status());
                    Font statusFont = "Active".equalsIgnoreCase(statusStr) ? activeFont
                            : ("Upcoming".equalsIgnoreCase(statusStr) ? upcomingFont
                            : ("Completed".equalsIgnoreCase(statusStr) ? completedFont : cancelledFont));
                    table.addCell(buildTextCell(statusStr, statusFont, rowBg, borderColor));

                    table.addCell(buildTextCell(safe(e.description()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(formatDate(e.createdAt()), tdFont, rowBg, borderColor));

                    idx++;
                }
            }

            document.add(table);
            document.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate Events PDF report", ex);
        }
    }

    private XSSFCellStyle createDataStyle(XSSFWorkbook workbook, XSSFColor bgColor, boolean wrapText) {
        XSSFCellStyle style = workbook.createCellStyle();
        if (bgColor != null) {
            style.setFillForegroundColor(bgColor);
            style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        }
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setWrapText(wrapText);
        applyThinBorders(style);
        return style;
    }

    private void setTextCell(Cell cell, String value, XSSFCellStyle style) {
        cell.setCellValue(value);
        cell.setCellStyle(style);
    }

    private PdfPCell buildTextCell(String text, Font font, Color bg, Color borderColor) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(bg);
        cell.setBorderColor(borderColor);
        cell.setPadding(5.5f);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        return cell;
    }

    private void applyThinBorders(XSSFCellStyle style) {
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        style.setTopBorderColor(IndexedColors.GREY_25_PERCENT.getIndex());
        style.setBottomBorderColor(IndexedColors.GREY_25_PERCENT.getIndex());
        style.setLeftBorderColor(IndexedColors.GREY_25_PERCENT.getIndex());
        style.setRightBorderColor(IndexedColors.GREY_25_PERCENT.getIndex());
    }

    private String safe(String val) {
        return (val != null && !val.isBlank()) ? val : "-";
    }

    private String formatDate(LocalDateTime dt) {
        return dt == null ? "-" : dt.format(DATE_FMT);
    }
}