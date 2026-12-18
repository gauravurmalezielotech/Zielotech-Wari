package com.saraplast;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;

@SpringBootApplication
public class SaraplastEnterpriseApplication {

    @Value("${server.port:8080}")
    private String port;

    @Value("${app.auto-open-browser:true}")
    private boolean autoOpenBrowser;

    public static void main(String[] args) {
        SpringApplication.run(SaraplastEnterpriseApplication.class, args);
    }

    @EventListener(ApplicationReadyEvent.class)
    public void openLoginPage() {
        if (!autoOpenBrowser) {
            return;
        }
        String url = "http://localhost:" + port + "/login";
        String os = System.getProperty("os.name").toLowerCase();
        try {
            if (os.contains("win")) {
                new ProcessBuilder("rundll32", "url.dll,FileProtocolHandler", url).start();
            } else if (os.contains("mac")) {
                new ProcessBuilder("open", url).start();
            }
        } catch (Exception e) {
            System.out.println("Could not auto-open browser. Open manually: " + url);
        }
    }
}