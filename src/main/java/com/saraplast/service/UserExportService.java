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
import com.saraplast.dto.superadmin.UserManagementDtos.UserResponse;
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
public class UserExportService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");
    private static final String[] HEADERS = {
            "#", "Full Name", "Username", "Phone No", "Role", "Status", "Created At", "Updated At"
    };

    public byte[] exportToExcel(List<UserResponse> users) {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Users");

            // Header style (corporate navy)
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

            // Regular data style
            XSSFCellStyle dataStyle = workbook.createCellStyle();
            dataStyle.setVerticalAlignment(VerticalAlignment.CENTER);
            applyThinBorders(dataStyle);

            // Alternating row style
            XSSFCellStyle altRowStyle = workbook.createCellStyle();
            altRowStyle.setFillForegroundColor(new XSSFColor(new byte[]{(byte) 248, (byte) 250, (byte) 252}, null));
            altRowStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            altRowStyle.setVerticalAlignment(VerticalAlignment.CENTER);
            applyThinBorders(altRowStyle);

            // Header Row
            Row headerRow = sheet.createRow(0);
            headerRow.setHeightInPoints(24);
            for (int i = 0; i < HEADERS.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(HEADERS[i]);
                cell.setCellStyle(headerStyle);
            }

            // Data Rows
            int rowIdx = 1;
            for (UserResponse u : users) {
                Row row = sheet.createRow(rowIdx);
                row.setHeightInPoints(20);
                XSSFCellStyle rowStyle = (rowIdx % 2 == 0) ? altRowStyle : dataStyle;

                String[] values = {
                        String.valueOf(rowIdx),
                        safe(u.name()),
                        "@" + safe(u.username()),
                        safe(u.phone()),
                        safe(u.role()),
                        safe(u.status()),
                        formatDate(u.createdAt()),
                        formatDate(u.updatedAt())
                };

                for (int col = 0; col < values.length; col++) {
                    Cell cell = row.createCell(col);
                    cell.setCellValue(values[col]);
                    cell.setCellStyle(rowStyle);
                }
                rowIdx++;
            }

            for (int i = 0; i < HEADERS.length; i++) {
                sheet.autoSizeColumn(i);
                sheet.setColumnWidth(i, Math.min(sheet.getColumnWidth(i) + 900, 12000));
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate Excel report", ex);
        }
    }

    public byte[] exportToPdf(List<UserResponse> users) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate(), 28, 28, 30, 28);
            PdfWriter.getInstance(document, out);
            document.open();

            // Title & Meta
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new Color(15, 23, 42));
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 9, new Color(100, 116, 139));

            Paragraph title = new Paragraph("Saraplast Enterprise — User Management Report", titleFont);
            title.setSpacingAfter(4f);
            document.add(title);

            Paragraph meta = new Paragraph(
                    "Generated on: " + LocalDateTime.now().format(DATE_FMT) + "   |   Total Records: " + users.size(),
                    subFont
            );
            meta.setSpacingAfter(14f);
            document.add(meta);

            // Table Setup
            PdfPTable table = new PdfPTable(HEADERS.length);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{0.6f, 2.2f, 1.8f, 1.8f, 1.4f, 1.2f, 2.0f, 2.0f});
            table.setHeaderRows(1);

            Font thFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);
            Color headerBg = new Color(30, 58, 138);
            Color borderColor = new Color(203, 213, 225);

            for (String h : HEADERS) {
                PdfPCell cell = new PdfPCell(new Phrase(h, thFont));
                cell.setBackgroundColor(headerBg);
                cell.setBorderColor(headerBg);
                cell.setPadding(7f);
                cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
                table.addCell(cell);
            }

            Font tdFont = FontFactory.getFont(FontFactory.HELVETICA, 8.5f, new Color(15, 23, 42));
            Font activeFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8.5f, new Color(21, 128, 61));
            Font inactiveFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8.5f, new Color(185, 28, 28));
            Color altBg = new Color(248, 250, 252);

            if (users.isEmpty()) {
                PdfPCell emptyCell = new PdfPCell(new Phrase("No users found for the selected filters.", tdFont));
                emptyCell.setColspan(HEADERS.length);
                emptyCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                emptyCell.setPadding(14f);
                emptyCell.setBorderColor(borderColor);
                table.addCell(emptyCell);
            } else {
                int idx = 1;
                for (UserResponse u : users) {
                    Color rowBg = (idx % 2 == 0) ? altBg : Color.WHITE;
                    String[] values = {
                            String.valueOf(idx),
                            safe(u.name()),
                            "@" + safe(u.username()),
                            safe(u.phone()),
                            safe(u.role()),
                            safe(u.status()),
                            formatDate(u.createdAt()),
                            formatDate(u.updatedAt())
                    };

                    for (int col = 0; col < values.length; col++) {
                        Font cellFont = tdFont;
                        if (col == 5) {
                            cellFont = "Active".equalsIgnoreCase(values[col]) ? activeFont : inactiveFont;
                        }
                        PdfPCell cell = new PdfPCell(new Phrase(values[col], cellFont));
                        cell.setBackgroundColor(rowBg);
                        cell.setBorderColor(borderColor);
                        cell.setPadding(6f);
                        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
                        table.addCell(cell);
                    }
                    idx++;
                }
            }

            document.add(table);
            document.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate PDF report", ex);
        }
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
        return (val == null || val.isBlank()) ? "-" : val;
    }

    private String formatDate(LocalDateTime dt) {
        return dt == null ? "-" : dt.format(DATE_FMT);
    }
}