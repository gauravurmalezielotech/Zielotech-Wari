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

import java.util.HashMap;
import java.util.Map;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.RequestParam;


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
//    @PostMapping("/superadmin/dashboard")
//    public String superadminLoginSubmit() {
//        return "redirect:/superadmin/dashboard";
//    }
    
 // Step 3: Store logged-in username in session on login submit
    @PostMapping("/superadmin/dashboard")
    public String superadminLoginSubmit(
            @RequestParam(value = "username", required = false) String username,
            HttpSession session) {

        if (username != null && !username.isBlank()) {
            session.setAttribute("loggedInUsername", username.trim());
        }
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

 // Logged-in User Profile Page
    @GetMapping("/superadmin/profile")
    public String superadminProfile(HttpSession session, Model model) {
        // Replace with DB lookup (e.g., userRepository.findByUsername(...)) in backend phase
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
        return "superadmin/profile"; // maps to /WEB-INF/views/superadmin/profile.jsp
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
    // Roles and permission management
    @GetMapping("/superadmin/roles")
    public String superadminRoles() {
        return "superadmin/roles"; // maps to /WEB-INF/views/superadmin/roles.jsp
    }
    
 // Delete Account Request Management
    @GetMapping("/superadmin/delete-account")
    public String superadminDeleteAccount() {
        return "superadmin/delete-account"; // maps to /WEB-INF/views/superadmin/delete-account.jsp
    }
    
 // System Settings -> Security Settings
    @GetMapping({"/superadmin/settings", "/superadmin/settings/security"})
    public String superadminSecuritySettings() {
        return "superadmin/security-settings"; // maps to /WEB-INF/views/superadmin/security-settings.jsp
    }
   
    


}
