package com.saraplast.controller.web;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import com.saraplast.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;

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

    @PostMapping("/portals")
    public String portalsPost() {
        return "redirect:/portals";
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

    @GetMapping("/client/login")
    public String clientLogin(Model model) {
        model.addAttribute("portalCode", "CLIENT");
        model.addAttribute("portalName", "Client Portal");
        model.addAttribute("portalTagline", "Services & Applications");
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

    // Step 3: Handle POST Login Form & Redirect Cleanly (No Password in URL)
    @PostMapping("/superadmin/dashboard")
    public String superadminLoginSubmit() {
        return "redirect:/superadmin/dashboard";
    }

    @PostMapping("/client/dashboard")
    public String clientLoginSubmit() {
        return "redirect:/client/dashboard";
    }

    @PostMapping("/zp/dashboard")
    public String zpLoginSubmit() {
        return "redirect:/zp/dashboard";
    }

    // Step 4: Render Dashboards via GET
    @GetMapping("/superadmin/dashboard")
    public String superadminDashboard() {
        return "superadmin/dashboard";
    }

    @GetMapping("/client/dashboard")
    public String clientDashboard() {
        return "client/dashboard";
    }

    @GetMapping("/zp/dashboard")
    public String zpDashboard() {
        return "zp/dashboard";
    }
    
    //User page mapping 
    @GetMapping("/superadmin/users")
    public String superadminUsers() {
        return "superadmin/users"; // maps to /WEB-INF/views/superadmin/users.jsp
    }
    //Vendor page management
    @GetMapping("/superadmin/vendors")
    public String superadminVendors() {
        return "superadmin/vendors"; // maps to /WEB-INF/views/superadmin/vendors.jsp
    }
    
    //Zp page management
    @GetMapping("/superadmin/zp")
    public String superadminZp() {
        return "superadmin/zp"; // maps to /WEB-INF/views/superadmin/Zp.jsp
    }
    
    


}
