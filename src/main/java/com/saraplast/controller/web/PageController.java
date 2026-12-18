package com.saraplast.controller.web;

import jakarta.servlet.ServletContext;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
public class PageController {

    @GetMapping("/debug-jsp")
    @ResponseBody
    public String debugJsp(ServletContext ctx, Environment env) throws Exception {
        boolean fileExists = ctx.getResource("/WEB-INF/views/login.jsp") != null;
        boolean jasperLoaded;
        try {
            Class.forName("org.apache.jasper.servlet.JspServlet");
            jasperLoaded = true;
        } catch (ClassNotFoundException e) {
            jasperLoaded = false;
        }
        return "JSP found = " + fileExists
             + " | Real path = " + ctx.getRealPath("/WEB-INF/views/login.jsp")
             + " | Jasper loaded = " + jasperLoaded
             + " | Prefix = " + env.getProperty("spring.mvc.view.prefix")
             + " | Suffix = " + env.getProperty("spring.mvc.view.suffix");
    }

    @GetMapping({"/", "/login"})
    public String login() {
        return "login";
    }
}