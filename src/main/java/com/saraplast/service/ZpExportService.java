package com.saraplast.service;

import com.lowagie.text.Anchor;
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
import com.saraplast.dto.superadmin.ZpManagementDtos.ZpResponse;
import org.apache.poi.common.usermodel.HyperlinkType;
import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CreationHelper;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.Hyperlink;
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
import java.util.Locale;

@Service
public class ZpExportService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");
    private static final String[] HEADERS = {
            "#", "ZP Name", "Type", "Pin Code", "State", "District", "Taluka", "City",
            "Role", "Portals", "Contact No", "Photo URLs", "Total Photos", "Status", "Created At"
    };

    public byte[] exportToExcel(List<ZpResponse> zps) {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            CreationHelper helper = workbook.getCreationHelper();
            Sheet sheet = workbook.createSheet("ZP Bodies");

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
            XSSFCellStyle linkStyle = createLinkStyle(workbook, null);
            XSSFCellStyle altLinkStyle = createLinkStyle(workbook, altColor);

            Row headerRow = sheet.createRow(0);
            headerRow.setHeightInPoints(24);
            for (int i = 0; i < HEADERS.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(HEADERS[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowIdx = 1;
            for (ZpResponse z : zps) {
                boolean isAlt = (rowIdx % 2 == 0);
                XSSFCellStyle rowStyle = isAlt ? altRowStyle : dataStyle;
                XSSFCellStyle rowWrapStyle = isAlt ? altWrapStyle : wrapStyle;
                XSSFCellStyle rowLinkStyle = isAlt ? altLinkStyle : linkStyle;

                List<String> photos = (z.photos() != null)
                        ? z.photos().stream().filter(this::isPresent).toList()
                        : List.of();

                String portalsStr = (z.assignedPortals() != null && !z.assignedPortals().isEmpty())
                        ? String.join(", ", z.assignedPortals())
                        : "ZP";

                Row row = sheet.createRow(rowIdx);
                row.setHeightInPoints(Math.min(Math.max(20, photos.size() * 15), 120));

                Cell c0 = row.createCell(0);
                c0.setCellValue(rowIdx);
                c0.setCellStyle(rowStyle);

                setTextCell(row.createCell(1), safe(z.zpName()), rowStyle);
                setTextCell(row.createCell(2), safe(z.zpType()), rowStyle);
                setTextCell(row.createCell(3), safe(z.pinCode()), rowStyle);
                setTextCell(row.createCell(4), safe(z.state()), rowStyle);
                setTextCell(row.createCell(5), safe(z.district()), rowStyle);
                setTextCell(row.createCell(6), safe(z.taluka()), rowStyle);
                setTextCell(row.createCell(7), safe(z.city()), rowStyle);
                setTextCell(row.createCell(8), safe(z.role()), rowStyle);
                setTextCell(row.createCell(9), portalsStr, rowStyle);
                setTextCell(row.createCell(10), safe(z.contactNo()), rowStyle);

                Cell photoCell = row.createCell(11);
                if (photos.isEmpty()) {
                    setTextCell(photoCell, "-", rowStyle);
                } else if (photos.size() == 1) {
                    setUrlCell(photoCell, photos.get(0), helper, rowLinkStyle, rowStyle);
                } else {
                    photoCell.setCellValue(String.join("\n", photos));
                    photoCell.setCellStyle(rowWrapStyle);
                }

                Cell countCell = row.createCell(12);
                countCell.setCellValue(photos.size());
                countCell.setCellStyle(rowStyle);

                setTextCell(row.createCell(13), safe(z.status()), rowStyle);
                setTextCell(row.createCell(14), formatDate(z.createdAt()), rowStyle);

                rowIdx++;
            }

            for (int i = 0; i < HEADERS.length; i++) {
                sheet.autoSizeColumn(i);
                sheet.setColumnWidth(i, Math.min(sheet.getColumnWidth(i) + 900, 12000));
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate ZP Excel report", ex);
        }
    }

    public byte[] exportToPdf(List<ZpResponse> zps) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate(), 18, 18, 24, 18);
            PdfWriter.getInstance(document, out);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new Color(15, 23, 42));
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 9, new Color(100, 116, 139));

            Paragraph title = new Paragraph("Saraplast Enterprise — ZP Management Report (Maharashtra)", titleFont);
            title.setSpacingAfter(4f);
            document.add(title);

            Paragraph meta = new Paragraph(
                    "Generated on: " + LocalDateTime.now().format(DATE_FMT) + "   |   Total ZP Records: " + zps.size(),
                    subFont
            );
            meta.setSpacingAfter(12f);
            document.add(meta);

            String[] pdfHeaders = {
                    "#", "ZP Name", "Type", "PIN", "District", "Taluka / City",
                    "Role & Portals", "Contact No", "Photos", "Total", "Status", "Created At"
            };

            PdfPTable table = new PdfPTable(pdfHeaders.length);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{
                    0.4f, 1.7f, 1.6f, 0.85f, 1.15f, 1.35f,
                    1.45f, 1.15f, 1.0f, 0.55f, 0.75f, 1.25f
            });
            table.setHeaderRows(1);

            Font thFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 7.5f, Color.WHITE);
            Color headerBg = new Color(30, 58, 138);
            Color borderColor = new Color(203, 213, 225);

            for (String h : pdfHeaders) {
                PdfPCell cell = new PdfPCell(new Phrase(h, thFont));
                cell.setBackgroundColor(headerBg);
                cell.setBorderColor(headerBg);
                cell.setPadding(5f);
                cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
                table.addCell(cell);
            }

            Font tdFont = FontFactory.getFont(FontFactory.HELVETICA, 7.5f, new Color(15, 23, 42));
            Font linkFont = FontFactory.getFont(FontFactory.HELVETICA, 7.5f, Font.UNDERLINE, new Color(29, 78, 216));
            Font activeFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 7.5f, new Color(21, 128, 61));
            Font inactiveFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 7.5f, new Color(185, 28, 28));
            Color altBg = new Color(248, 250, 252);

            if (zps.isEmpty()) {
                PdfPCell emptyCell = new PdfPCell(new Phrase("No ZP records found for the selected filters.", tdFont));
                emptyCell.setColspan(pdfHeaders.length);
                emptyCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                emptyCell.setPadding(14f);
                emptyCell.setBorderColor(borderColor);
                table.addCell(emptyCell);
            } else {
                int idx = 1;
                for (ZpResponse z : zps) {
                    Color rowBg = (idx % 2 == 0) ? altBg : Color.WHITE;

                    List<String> photos = (z.photos() != null)
                            ? z.photos().stream().filter(this::isPresent).toList()
                            : List.of();

                    String portalsStr = (z.assignedPortals() != null && !z.assignedPortals().isEmpty())
                            ? String.join(", ", z.assignedPortals())
                            : "ZP";

                    table.addCell(buildTextCell(String.valueOf(idx), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(z.zpName()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(z.zpType()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(z.pinCode()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(z.district()) + "\n(" + safe(z.state()) + ")", tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(z.taluka()) + " / " + safe(z.city()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(z.role()) + "\n[" + portalsStr + "]", tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(z.contactNo()), tdFont, rowBg, borderColor));
                    table.addCell(buildPhotoLinksCell(photos, linkFont, tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(String.valueOf(photos.size()), tdFont, rowBg, borderColor));

                    Font statusFont = "Active".equalsIgnoreCase(safe(z.status())) ? activeFont : inactiveFont;
                    table.addCell(buildTextCell(safe(z.status()), statusFont, rowBg, borderColor));
                    table.addCell(buildTextCell(formatDate(z.createdAt()), tdFont, rowBg, borderColor));

                    idx++;
                }
            }

            document.add(table);
            document.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate ZP PDF report", ex);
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

    private XSSFCellStyle createLinkStyle(XSSFWorkbook workbook, XSSFColor bgColor) {
        XSSFCellStyle style = createDataStyle(workbook, bgColor, false);
        XSSFFont font = workbook.createFont();
        font.setUnderline(org.apache.poi.ss.usermodel.Font.U_SINGLE);
        font.setColor(IndexedColors.BLUE.getIndex());
        style.setFont(font);
        return style;
    }

    private void setTextCell(Cell cell, String value, XSSFCellStyle style) {
        cell.setCellValue(value);
        cell.setCellStyle(style);
    }

    private void setUrlCell(Cell cell, String rawUrl, CreationHelper helper,
                            XSSFCellStyle linkStyle, XSSFCellStyle fallbackStyle) {
        if (!isValidHttpUrl(rawUrl)) {
            cell.setCellValue("-");
            cell.setCellStyle(fallbackStyle);
            return;
        }
        String trimmed = rawUrl.trim();
        cell.setCellValue(trimmed);
        try {
            Hyperlink hyperlink = helper.createHyperlink(HyperlinkType.URL);
            hyperlink.setAddress(trimmed);
            cell.setHyperlink(hyperlink);
            cell.setCellStyle(linkStyle);
        } catch (IllegalArgumentException ex) {
            cell.setCellStyle(fallbackStyle);
        }
    }

    private PdfPCell buildTextCell(String text, Font font, Color bg, Color borderColor) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(bg);
        cell.setBorderColor(borderColor);
        cell.setPadding(5f);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        return cell;
    }

    private PdfPCell buildPhotoLinksCell(List<String> urls, Font linkFont, Font tdFont,
                                         Color bg, Color borderColor) {
        if (urls == null || urls.isEmpty()) {
            return buildTextCell("-", tdFont, bg, borderColor);
        }
        Paragraph p = new Paragraph();
        int added = 0;
        for (int i = 0; i < urls.size(); i++) {
            String u = urls.get(i);
            if (!isValidHttpUrl(u)) continue;
            if (added > 0) p.add(new Phrase("\n", tdFont));
            Anchor anchor = new Anchor("Photo " + (i + 1), linkFont);
            anchor.setReference(u.trim());
            p.add(anchor);
            added++;
        }
        if (added == 0) {
            return buildTextCell("-", tdFont, bg, borderColor);
        }
        PdfPCell cell = new PdfPCell(p);
        cell.setBackgroundColor(bg);
        cell.setBorderColor(borderColor);
        cell.setPadding(5f);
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

    private boolean isPresent(String val) {
        return val != null && !val.isBlank();
    }

    private boolean isValidHttpUrl(String val) {
        if (!isPresent(val)) return false;
        String lower = val.trim().toLowerCase(Locale.ROOT);
        return lower.startsWith("http://") || lower.startsWith("https://");
    }

    private String safe(String val) {
        return isPresent(val) ? val : "-";
    }

    private String formatDate(LocalDateTime dt) {
        return dt == null ? "-" : dt.format(DATE_FMT);
    }
}