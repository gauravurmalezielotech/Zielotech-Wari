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
import com.saraplast.dto.superadmin.VendorManagementDtos.VendorResponse;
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

@Service
public class VendorExportService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");
    private static final String[] HEADERS = {
            "#", "Company Name", "Vendor Name", "GST No", "Contact No", "Email ID",
            "Website URL", "Address", "Logo URL", "Banner URL", "Additional Photos",
            "Total Images", "Status", "Created At"
    };

    public byte[] exportToExcel(List<VendorResponse> vendors) {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            CreationHelper helper = workbook.getCreationHelper();
            Sheet sheet = workbook.createSheet("Vendors");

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
            for (VendorResponse v : vendors) {
                boolean isAlt = (rowIdx % 2 == 0);
                XSSFCellStyle rowStyle = isAlt ? altRowStyle : dataStyle;
                XSSFCellStyle rowWrapStyle = isAlt ? altWrapStyle : wrapStyle;
                XSSFCellStyle rowLinkStyle = isAlt ? altLinkStyle : linkStyle;

                List<String> additionalPhotos = (v.photos() != null)
                        ? v.photos().stream().filter(this::isPresent).toList()
                        : List.of();

                int totalImages = (isPresent(v.logoUrl()) ? 1 : 0)
                        + (isPresent(v.bannerUrl()) ? 1 : 0)
                        + additionalPhotos.size();

                Row row = sheet.createRow(rowIdx);
                row.setHeightInPoints(Math.min(Math.max(20, additionalPhotos.size() * 15), 120));

                // 0: #
                Cell c0 = row.createCell(0);
                c0.setCellValue(rowIdx);
                c0.setCellStyle(rowStyle);

                // 1-7: Core vendor details
                setTextCell(row.createCell(1), safe(v.companyName()), rowStyle);
                setTextCell(row.createCell(2), safe(v.clientName()), rowStyle);
                setTextCell(row.createCell(3), safe(v.gstNo()), rowStyle);
                setTextCell(row.createCell(4), safe(v.contactNo()), rowStyle);
                setTextCell(row.createCell(5), safe(v.emailId()), rowStyle);
                setTextCell(row.createCell(6), safe(v.websiteUrl()), rowStyle);
                setTextCell(row.createCell(7), safe(v.address()), rowWrapStyle);

                // 8: Logo URL (clickable hyperlink)
                setUrlCell(row.createCell(8), v.logoUrl(), helper, rowLinkStyle, rowStyle);

                // 9: Banner URL (clickable hyperlink)
                setUrlCell(row.createCell(9), v.bannerUrl(), helper, rowLinkStyle, rowStyle);

                // 10: Additional Photos
                Cell c10 = row.createCell(10);
                if (additionalPhotos.isEmpty()) {
                    setTextCell(c10, "-", rowStyle);
                } else if (additionalPhotos.size() == 1) {
                    setUrlCell(c10, additionalPhotos.get(0), helper, rowLinkStyle, rowStyle);
                } else {
                    c10.setCellValue(String.join("\n", additionalPhotos));
                    c10.setCellStyle(rowWrapStyle);
                }

                // 11: Total Images (Logo + Banner + Additional Photos)
                Cell c11 = row.createCell(11);
                c11.setCellValue(totalImages);
                c11.setCellStyle(rowStyle);

                // 12-13: Status & Created At
                setTextCell(row.createCell(12), safe(v.status()), rowStyle);
                setTextCell(row.createCell(13), formatDate(v.createdAt()), rowStyle);

                rowIdx++;
            }

            for (int i = 0; i < HEADERS.length; i++) {
                sheet.autoSizeColumn(i);
                sheet.setColumnWidth(i, Math.min(sheet.getColumnWidth(i) + 900, 12000));
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate Vendor Excel report", ex);
        }
    }

    public byte[] exportToPdf(List<VendorResponse> vendors) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate(), 20, 20, 26, 20);
            PdfWriter.getInstance(document, out);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new Color(15, 23, 42));
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 9, new Color(100, 116, 139));

            Paragraph title = new Paragraph("Saraplast Enterprise — Vendor Management Report", titleFont);
            title.setSpacingAfter(4f);
            document.add(title);

            Paragraph meta = new Paragraph(
                    "Generated on: " + LocalDateTime.now().format(DATE_FMT) + "   |   Total Companies: " + vendors.size(),
                    subFont
            );
            meta.setSpacingAfter(12f);
            document.add(meta);

            PdfPTable table = new PdfPTable(HEADERS.length);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{
                    0.4f, 1.55f, 1.25f, 1.35f, 1.2f, 1.6f,
                    1.3f, 1.55f, 0.9f, 0.9f, 1.05f, 0.7f, 0.85f, 1.35f
            });
            table.setHeaderRows(1);

            Font thFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 7.5f, Color.WHITE);
            Color headerBg = new Color(30, 58, 138);
            Color borderColor = new Color(203, 213, 225);

            String[] pdfHeaders = {
                    "#", "Company Name", "Vendor Name", "GST No", "Contact No", "Email ID",
                    "Website URL", "Address", "Logo", "Banner", "More Photos",
                    "Total", "Status", "Created At"
            };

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

            if (vendors.isEmpty()) {
                PdfPCell emptyCell = new PdfPCell(new Phrase("No vendor companies found for the selected filters.", tdFont));
                emptyCell.setColspan(HEADERS.length);
                emptyCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                emptyCell.setPadding(14f);
                emptyCell.setBorderColor(borderColor);
                table.addCell(emptyCell);
            } else {
                int idx = 1;
                for (VendorResponse v : vendors) {
                    Color rowBg = (idx % 2 == 0) ? altBg : Color.WHITE;

                    List<String> additionalPhotos = (v.photos() != null)
                            ? v.photos().stream().filter(this::isPresent).toList()
                            : List.of();

                    int totalImages = (isPresent(v.logoUrl()) ? 1 : 0)
                            + (isPresent(v.bannerUrl()) ? 1 : 0)
                            + additionalPhotos.size();

                    table.addCell(buildTextCell(String.valueOf(idx), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(v.companyName()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(v.clientName()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(v.gstNo()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(v.contactNo()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(v.emailId()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(v.websiteUrl()), tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(safe(v.address()), tdFont, rowBg, borderColor));
                    table.addCell(buildSingleLinkCell("View Logo", v.logoUrl(), linkFont, tdFont, rowBg, borderColor));
                    table.addCell(buildSingleLinkCell("View Banner", v.bannerUrl(), linkFont, tdFont, rowBg, borderColor));
                    table.addCell(buildPhotoLinksCell(additionalPhotos, linkFont, tdFont, rowBg, borderColor));
                    table.addCell(buildTextCell(String.valueOf(totalImages), tdFont, rowBg, borderColor));

                    Font statusFont = "Active".equalsIgnoreCase(safe(v.status())) ? activeFont : inactiveFont;
                    table.addCell(buildTextCell(safe(v.status()), statusFont, rowBg, borderColor));
                    table.addCell(buildTextCell(formatDate(v.createdAt()), tdFont, rowBg, borderColor));

                    idx++;
                }
            }

            document.add(table);
            document.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate Vendor PDF report", ex);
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

    private PdfPCell buildSingleLinkCell(String label, String url, Font linkFont, Font tdFont,
                                         Color bg, Color borderColor) {
        if (!isValidHttpUrl(url)) {
            return buildTextCell("-", tdFont, bg, borderColor);
        }
        Anchor anchor = new Anchor(label, linkFont);
        anchor.setReference(url.trim());
        Paragraph p = new Paragraph(anchor);
        PdfPCell cell = new PdfPCell(p);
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
        String lower = val.trim().toLowerCase();
        return lower.startsWith("http://") || lower.startsWith("https://");
    }

    private String safe(String val) {
        return isPresent(val) ? val : "-";
    }

    private String formatDate(LocalDateTime dt) {
        return dt == null ? "-" : dt.format(DATE_FMT);
    }
}