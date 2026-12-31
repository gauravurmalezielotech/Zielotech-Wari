package com.saraplast.controller.web;

import com.saraplast.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.HashMap;
import java.util.Map;

@Controller
public class PageController {

    @Value("${app.cookie.secure:false}")
    private boolean cookieSecure;

    @GetMapping("/")
    public String root() {
        return "redirect:/login";
    }

    @GetMapping("/login")
    public String login(HttpServletResponse response) {
        expireCookie(response, JwtAuthenticationFilter.GATEWAY_COOKIE);
        expireCookie(response, JwtAuthenticationFilter.ACCESS_COOKIE);
        return "login";
    }

    @GetMapping("/portals")
    public String portals() {
        return "portals";
    }

    @PostMapping("/portals")
    public String portalsPost() {
        return "redirect:/portals";
    }

    private void expireCookie(HttpServletResponse response, String name) {
        ResponseCookie cookie = ResponseCookie.from(name, "")
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .sameSite("Lax")
                .maxAge(0)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    // Helper: Store logged-in user and selected portal in session
    private void savePortalSession(HttpSession session, String username, String email,
                                   String portalCode, String portalName, String defaultUser) {
        String resolvedUser = (username != null && !username.isBlank()) ? username.trim()
                : (email != null && !email.isBlank()) ? email.trim() : null;

        if (resolvedUser != null) {
            session.setAttribute("loggedInUsername", resolvedUser);
        } else if (session.getAttribute("loggedInUsername") == null) {
            session.setAttribute("loggedInUsername", defaultUser);
        }

        session.setAttribute("selectedPortalCode", portalCode);
        session.setAttribute("selectedPortalName", portalName);
    }

    // Step 2: Portal-Specific Login Pages
    @GetMapping("/superadmin/login")
    public String superadminLogin(Model model) {
        model.addAttribute("portalCode", "SUPERADMIN");
        model.addAttribute("portalName", "Superadmin Portal");
        model.addAttribute("portalTagline", "System & Role Administration");
        model.addAttribute("themeClass", "theme-superadmin");
        model.addAttribute("dashboardUrl", "/superadmin/dashboard");
        return "portal-login";
    }
//Vendor Management=client separate login portal 
    @GetMapping("/client/login")
    public String clientLogin(
            @RequestParam(value = "vendorId", required = false) Long vendorId,
            @RequestParam(value = "company", required = false) String company,
            @RequestParam(value = "vendorName", required = false) String vendorName,
            HttpSession session,
            Model model) {

        if (vendorId != null) {
            session.setAttribute("activeVendorId", vendorId);
        }
        if (company != null && !company.isBlank()) {
            session.setAttribute("activeVendorCompany", company.trim());
        }
        if (vendorName != null && !vendorName.isBlank()) {
            session.setAttribute("activeVendorName", vendorName.trim());
        }

        String activeCompany = (company != null && !company.isBlank())
                ? company.trim()
                : (String) session.getAttribute("activeVendorCompany");

        model.addAttribute("portalCode", "CLIENT");
        model.addAttribute("portalName", (activeCompany != null && !activeCompany.isBlank())
                ? activeCompany + " Portal"
                : "Client Portal");
        model.addAttribute("portalTagline", (activeCompany != null && !activeCompany.isBlank())
                ? "Vendor Operations & Project Dashboard"
                : "Services & Applications");
        model.addAttribute("selectedCompany", activeCompany != null ? activeCompany : "");
        model.addAttribute("themeClass", "theme-client");
        model.addAttribute("dashboardUrl", "/client/dashboard");
        return "portal-login";
    }


    @GetMapping("/zp/login")
    public String zpLogin(Model model) {
        model.addAttribute("portalCode", "ZP");
        model.addAttribute("portalName", "ZP Portal");
        model.addAttribute("portalTagline", "Departments & Records");
        model.addAttribute("themeClass", "theme-zp");
        model.addAttribute("dashboardUrl", "/zp/dashboard");
        return "portal-login";
    }

    // Step 3: Handle POST Login Form & Redirect Cleanly
    @PostMapping("/superadmin/dashboard")
    public String superadminLoginSubmit(
            @RequestParam(value = "username", required = false) String username,
            HttpSession session) {
        savePortalSession(session, username, null, "SUPERADMIN", "Superadmin Portal", "superadmin");
        return "redirect:/superadmin/dashboard";
    }

    @PostMapping("/client/dashboard")
    public String clientLoginSubmit(
            @RequestParam(value = "username", required = false) String username,
            HttpSession session) {
        savePortalSession(session, username, null, "CLIENT", "Client Portal", "client_user");
        return "redirect:/client/dashboard";
    }

    @PostMapping("/zp/dashboard")
    public String zpLoginSubmit(
            @RequestParam(value = "username", required = false) String username,
            HttpSession session) {
        savePortalSession(session, username, null, "ZP", "ZP Portal", "zp_officer");
        return "redirect:/zp/dashboard";
    }

    // Logged-in User Profile Page
    @GetMapping("/superadmin/profile")
    public String superadminProfile(HttpSession session, Model model) {
        String sessionUser = (String) session.getAttribute("loggedInUsername");

        Map<String, String> userProfile = new HashMap<>();
        userProfile.put("firstName", "Rohan");
        userProfile.put("lastName", "Deshmukh");
        userProfile.put("email", (sessionUser != null && sessionUser.contains("@")) ? sessionUser : "rohan@zielotech.com");
        userProfile.put("phone", "+91 9823456701");
        userProfile.put("username", (sessionUser != null && !sessionUser.isBlank()) ? sessionUser : "rohan_admin");
        userProfile.put("role", "Superadmin");
        userProfile.put("portal", "Superadmin Portal");
        userProfile.put("status", "Active");
        userProfile.put("avatar", "/assets/img/profiles/avator1.jpg");

        model.addAttribute("userProfile", userProfile);
        return "superadmin/profile";
    }

    // Step 4: Render Dashboards via GET
    @GetMapping("/superadmin/dashboard")
    public String superadminDashboard(HttpSession session) {
        savePortalSession(session, null, null, "SUPERADMIN", "Superadmin Portal", "superadmin");
        return "superadmin/dashboard";
    }
//Vendor Management Dashboard Mapping
    @GetMapping("/client/dashboard")
    public String clientDashboard(
            @RequestParam(value = "vendorId", required = false) Long vendorId,
            @RequestParam(value = "company", required = false) String company,
            @RequestParam(value = "vendorName", required = false) String vendorName,
            HttpSession session) {

        if (vendorId != null) {
            session.setAttribute("activeVendorId", vendorId);
        }
        if (company != null && !company.isBlank()) {
            session.setAttribute("activeVendorCompany", company.trim());
        }
        if (vendorName != null && !vendorName.isBlank()) {
            session.setAttribute("activeVendorName", vendorName.trim());
        }

        String resolvedCompany = (String) session.getAttribute("activeVendorCompany");
        String resolvedVendor  = (String) session.getAttribute("activeVendorName");

        String portalLabel = (resolvedCompany != null && !resolvedCompany.isBlank())
                ? resolvedCompany + " Portal"
                : "Client Portal";

        savePortalSession(session, resolvedVendor, null, "CLIENT", portalLabel, "client_user");
        return "client/dashboard";
    }

    @GetMapping("/zp/dashboard")
    public String zpDashboard(HttpSession session) {
        savePortalSession(session, null, null, "ZP", "ZP Portal", "zp_officer");
        return "zp/dashboard";
    }

    // Superadmin Module Routes
    @GetMapping("/superadmin/users")
    public String superadminUsers() {
        return "superadmin/users";
    }

    @GetMapping("/superadmin/vendors")
    public String superadminVendors() {
        return "superadmin/vendors";
    }

    @GetMapping("/superadmin/zp")
    public String superadminZp() {
        return "superadmin/zp";
    }

    @GetMapping("/superadmin/roles")
    public String superadminRoles() {
        return "superadmin/roles";
    }

    @GetMapping("/superadmin/delete-account")
    public String superadminDeleteAccount() {
        return "superadmin/delete-account";
    }

    @GetMapping({"/superadmin/settings", "/superadmin/settings/security"})
    public String superadminSecuritySettings() {
        return "superadmin/security-settings";
    }

    @GetMapping("/superadmin/events")
    public String superadminEvents() {
        return "superadmin/events";
    }

    @GetMapping("/superadmin/projects")
    public String superadminProjects() {
        return "superadmin/projects";
    }

    @GetMapping("/superadmin/cities")
    public String superadminCities() {
        return "superadmin/cities";
    }
    
    // Client / Vendor Portal Modules
    @GetMapping("/client/admins")
    public String clientAdmins() {
        return "client/admins";
    }

    @GetMapping("/client/projects")
    public String clientProjects() {
        return "client/projects";
    }

    @GetMapping("/client/cities")
    public String clientCities() {
        return "client/cities";
    }

    @GetMapping("/client/sites")
    public String clientSites() {
        return "client/sites";
    }


    @GetMapping("/client/all-projects")
    public String clientAllProjects() {
        return "client/all-projects";
    }

    @GetMapping("/client/reports")
    public String clientReports() {
        return "client/reports";
    }

    @GetMapping("/client/area-report")
    public String clientAreaReport() {
        return "client/area-report";
    }
    
    @GetMapping("/client/upload-photos")
    public String uploadPhotos() {
        return "client/upload-photos";
    }

    
    
    @GetMapping("/superadmin/events/add")
    public String addEventPage() {
        return "superadmin/add-event";
    }

    @GetMapping("/superadmin/events/view")
    public String viewEventWorkspacePage() {
        return "superadmin/event-view";
    }


}
